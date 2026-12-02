"""Read-only synthetic fixture collector. Not a production security scanner."""
import hashlib
import io
import os
import re
import stat
import struct
import zipfile
import zlib

LIMITS = dict(root=65536, entry=32768, total=131072, count=32, depth=2)
MARKERS = (b'SYNTHETIC_CREDENTIAL_MARKER', b'SYNTHETIC_TEST_PROFILE', b'SYNTHETIC_TEST_TOOL')


class Blocked(Exception):
    pass


def require(ok, code):
    if not ok:
        raise Blocked(code)


def digest(data):
    return hashlib.sha256(data).hexdigest()


def safe_name(name):
    require(isinstance(name, str) and 0 < len(name) <= 240, 'PATH')
    for part in name.split('/'):
        require(re.fullmatch(r'[A-Za-z0-9_.-]+', part) is not None
                and part not in ('.', '..') and not part.endswith('.')
                and not re.match(r'^(CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])(?:\.|$)', part, re.I), 'PATH')


def collect(root_fd, name):
    """Read one regular fixture from an already-open isolated directory."""
    rows = []
    total = 0
    root_hash = None

    def visit(data, member, parent, depth):
        nonlocal total
        require(depth <= LIMITS['depth'], 'DEPTH')
        require(len(rows) < LIMITS['count'], 'COUNT')
        total += len(data)
        require(total <= LIMITS['total'], 'TOTAL')
        kind = 'zip' if member.lower().endswith('.zip') else 'text'
        ident = len(rows)
        rows.append(dict(id=ident, parent=parent, name=member, depth=depth,
                         bytes=len(data), sha256=digest(data), kind=kind))
        if kind == 'text':
            require(member.lower().endswith(('.txt', '.json')), 'FORMAT')
            require(not data.startswith((b'PK', b'MZ', b'\xd0\xcf\x11\xe0')), 'FORMAT')
            require(not any(m in data for m in MARKERS), 'MARKER')
            data.decode('utf-8', errors='strict')
            require(b'\x00' not in data, 'FORMAT')
            return
        # Support only a canonical, single-disk ZIP subset. Do not extract.
        require(len(data) >= 22 and data[-22:-18] == b'PK\x05\x06', 'ZIP_END')
        disk, cd_disk, disk_n, count, cd_size, cd_start, comment = struct.unpack_from('<4H2IH', data, len(data)-18)
        require(disk == cd_disk == comment == 0 and disk_n == count
                and cd_start + cd_size == len(data)-22, 'ZIP_END')
        require(0 < count <= LIMITS['count']-len(rows), 'COUNT')
        with zipfile.ZipFile(io.BytesIO(data)) as archive:
            infos = archive.infolist()
            require(len(infos) == count and archive.start_dir == cd_start, 'ZIP_INDEX')
            # Verify that the directory has exactly the observed records.
            central = cd_start
            for info in infos:
                require(central+46 <= len(data)-22 and data[central:central+4] == b'PK\x01\x02', 'ZIP_INDEX')
                nl, xl, cl = struct.unpack_from('<3H', data, central+28)
                require(xl == cl == 0 and data[central+46:central+46+nl] == info.orig_filename.encode('ascii'), 'ZIP_INDEX')
                central += 46+nl
            require(central == len(data)-22, 'ZIP_INDEX')
            seen = set()
            prefixes = {}
            cursor = 0
            for info in sorted(infos, key=lambda x: x.header_offset):
                safe_name(info.orig_filename)
                require(info.orig_filename == info.filename, 'PATH')
                key = info.filename.lower()
                require(key not in seen and not any(key.startswith(x+'/') or x.startswith(key+'/') for x in seen), 'DUPLICATE')
                seen.add(key)
                parts = info.filename.split('/')
                for n in range(1, len(parts)):
                    prefix = '/'.join(parts[:n])
                    require(prefixes.setdefault(prefix.lower(), prefix) == prefix, 'DUPLICATE')
                mode = info.external_attr >> 16
                require(not info.is_dir() and stat.S_IFMT(mode) in (0, stat.S_IFREG)
                        and not info.external_attr & 0x410, 'LINK_OR_TYPE')
                require(info.volume == 0 and info.extract_version in (10, 20), 'ZIP_FEATURE')
                require(info.flag_bits == 0 and not info.extra and not info.comment
                        and info.compress_type in (zipfile.ZIP_STORED, zipfile.ZIP_DEFLATED), 'ZIP_FEATURE')
                require(info.file_size <= LIMITS['entry'] and info.compress_size <= LIMITS['root'], 'SIZE')
                require(info.header_offset == cursor and cursor+30 <= cd_start, 'ZIP_LAYOUT')
                sig, ver, flags, method, mt, md, crc, cs, us, nl, xl = struct.unpack_from('<4s5H3I2H', data, cursor)
                end = cursor+30+nl+xl+cs
                require(sig == b'PK\x03\x04' and flags == info.flag_bits and method == info.compress_type
                        and ver == info.extract_version
                        and mt == ((info.date_time[3] << 11) | (info.date_time[4] << 5) | (info.date_time[5] // 2))
                        and md == (((info.date_time[0]-1980) << 9) | (info.date_time[1] << 5) | info.date_time[2])
                        and (crc, cs, us) == (info.CRC, info.compress_size, info.file_size)
                        and xl == 0 and end <= cd_start
                        and data[cursor+30:cursor+30+nl] == info.filename.encode('ascii'), 'ZIP_LAYOUT')
                compressed = data[cursor+30+nl:end]
                if method == zipfile.ZIP_DEFLATED:
                    decoder = zlib.decompressobj(-15)
                    decoded = decoder.decompress(compressed, LIMITS['entry']+1)
                    require(decoder.eof and not decoder.unused_data and not decoder.unconsumed_tail
                            and len(decoded) == us, 'ZIP_STREAM')
                else:
                    require(cs == us, 'ZIP_STREAM')
                    decoded = compressed
                cursor = end
                with archive.open(info) as stream:
                    child = stream.read(LIMITS['entry']+1)
                    require(len(child) == info.file_size and len(child) <= LIMITS['entry']
                            and stream.read(1) == b'', 'SIZE')
                require(child == decoded and zlib.crc32(child) == crc, 'ZIP_STREAM')
                visit(child, info.filename, ident, depth+1)
            require(cursor == cd_start, 'ZIP_LAYOUT')

    try:
        safe_name(name)
        require('/' not in name, 'PATH')
        fd = os.open(name, os.O_RDONLY | os.O_NOFOLLOW | os.O_NONBLOCK, dir_fd=root_fd)
        with os.fdopen(fd, 'rb') as stream:
            before = os.fstat(stream.fileno())
            require(stat.S_ISREG(before.st_mode) and before.st_nlink == 1, 'LINK_OR_TYPE')
            require(before.st_size <= LIMITS['root'], 'SIZE')
            data = stream.read(LIMITS['root']+1)
            after = os.fstat(stream.fileno())
            require(len(data) == before.st_size and (before.st_dev, before.st_ino, before.st_size, before.st_mtime_ns, before.st_ctime_ns, before.st_nlink)
                    == (after.st_dev, after.st_ino, after.st_size, after.st_mtime_ns, after.st_ctime_ns, after.st_nlink), 'CHANGED')
        root_hash = digest(data)
        visit(data, name, None, 0)
        status, reason = 'REVIEW_ELIGIBLE', None
    except Blocked as exc:
        status, reason = 'BLOCKED', str(exc)
    except (OSError, ValueError, RuntimeError, NotImplementedError, zipfile.BadZipFile, struct.error, EOFError, UnicodeError, zlib.error) as exc:
        status, reason = 'BLOCKED', type(exc).__name__
    return dict(status=status, reason=reason, rootSha256=root_hash,
                entries=rows if status == 'REVIEW_ELIGIBLE' else [],
                executionAuthorized=False, publicationAuthorized=False, merge='HOLD', release='NO-GO')
