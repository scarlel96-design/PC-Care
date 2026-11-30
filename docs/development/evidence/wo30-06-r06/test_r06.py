"""Independent deterministic synthetic ZIP regressions; no release authorization."""
import hashlib
import io
import json
import os
import struct
import tempfile
import zipfile
from pathlib import Path
from collector import collect


def zip_bytes(method=zipfile.ZIP_DEFLATED):
    buf = io.BytesIO()
    info = zipfile.ZipInfo('a.txt', (2020, 1, 1, 0, 0, 0))
    info.compress_type = method
    with zipfile.ZipFile(buf, 'w') as archive:
        archive.writestr(info, b'hello synthetic\n')
    return buf.getvalue()


def set_int(data, offset, value, fmt='<H'):
    out = bytearray(data)
    struct.pack_into(fmt, out, offset, value)
    return bytes(out)


def change_stream(data, replacement):
    cd = struct.unpack_from('<I', data, len(data)-6)[0]
    start = 30 + struct.unpack_from('<H', data, 26)[0]
    new = data[:start] + replacement + data[cd:]
    cd = start + len(replacement)
    new = set_int(new, 18, len(replacement), '<I')
    new = set_int(new, cd+20, len(replacement), '<I')
    return set_int(new, len(new)-6, cd, '<I')


def main():
    data = zip_bytes()
    cd = struct.unpack_from('<I', data, len(data)-6)[0]
    compressed = data[35:cd]
    cases = [
        ('R01', data, True),
        ('R02', zip_bytes(zipfile.ZIP_STORED), True),
        ('R03', change_stream(data, compressed+b'X'), False),
        ('R04', change_stream(data, compressed+compressed), False),
        ('R05', change_stream(data, compressed[:-1]), False),
        ('R06', set_int(data, 4, 63), False),
        ('R07', set_int(data, 10, 1), False),
        ('R08', set_int(data, 12, 1), False),
        ('R09', set_int(data, cd+34, 1), False),
        ('R10', set_int(data, cd+6, 63), False),
        ('R11', set_int(data, 14, 0, '<I'), False),
        ('R12', set_int(data, cd+42, 1, '<I'), False),
        ('R13', set_int(set_int(data, 4, 45), cd+6, 45), False),
        ('R14', set_int(set_int(data, 22, 1, '<I'), cd+24, 1, '<I'), False),
    ]
    results = []
    with tempfile.TemporaryDirectory() as tmp:
        fd = os.open(tmp, os.O_RDONLY | os.O_DIRECTORY | os.O_NOFOLLOW)
        try:
            path = Path(tmp)/'a.zip'
            for ident, fixture, eligible in cases:
                path.write_bytes(fixture)
                result = collect(fd, 'a.zip')
                expected = 'REVIEW_ELIGIBLE' if eligible else 'BLOCKED'
                authority = (result['executionAuthorized'] is False and result['publicationAuthorized'] is False
                             and result['merge'] == 'HOLD' and result['release'] == 'NO-GO')
                passed = (result['status'] == expected and authority and path.read_bytes() == fixture
                          and (eligible or not result['entries']))
                results.append(dict(id=ident, expected=expected, actual=result['status'], reason=result['reason'],
                                    sha256=hashlib.sha256(fixture).hexdigest(), authorityDenied=authority, passed=passed))
        finally:
            os.close(fd)
    print(json.dumps(results, indent=2))
    return int(not all(x['passed'] for x in results))


if __name__ == '__main__':
    raise SystemExit(main())
