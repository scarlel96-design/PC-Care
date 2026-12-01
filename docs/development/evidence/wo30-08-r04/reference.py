"""Synthetic-only diagnostic summary contract. Never opens real user roots."""
import json
import os
import stat
import tempfile
from pathlib import Path

LIMIT = 32768
ALLOWED = {'schema', 'status', 'module', 'count'}


def project(fd, name):
    if name != 'report.json':
        return 'BLOCKED_NAME', None
    try:
        opened = os.open(name, os.O_RDONLY | os.O_NOFOLLOW | os.O_NONBLOCK, dir_fd=fd)
        try:
            before = os.fstat(opened)
            if not stat.S_ISREG(before.st_mode) or before.st_nlink != 1:
                return 'BLOCKED_TYPE', None
            if before.st_size > LIMIT:
                return 'BLOCKED_SIZE', None
            with os.fdopen(opened, 'rb', closefd=False) as stream:
                raw = stream.read(LIMIT + 1)
            after = os.fstat(opened)
            identity = lambda x: (x.st_dev, x.st_ino, x.st_size, x.st_mtime_ns,
                                  x.st_ctime_ns, x.st_nlink)
            if len(raw) != before.st_size or identity(before) != identity(after):
                return 'STALE', None
        finally:
            os.close(opened)
        def unique(pairs):
            out = {}
            for key, value in pairs:
                if key in out:
                    raise ValueError('duplicate')
                out[key] = value
            return out
        obj = json.loads(raw.decode('utf-8', errors='strict'), object_pairs_hook=unique)
        if not isinstance(obj, dict) or not ALLOWED <= obj.keys():
            return 'BLOCKED_SCHEMA', None
        if (type(obj['schema']) is not int or obj['schema'] != 1
                or obj['status'] not in ('ok', 'partial', 'failed', 'unknown')
                or obj['module'] not in ('system', 'audio', 'driver', 'storage')
                or type(obj['count']) is not int or not 0 <= obj['count'] <= 10000):
            return 'BLOCKED_SCHEMA', None
        return 'REVIEW_ONLY', {k: obj[k] for k in sorted(ALLOWED)}
    except (OSError, UnicodeError, ValueError, RecursionError, TypeError):
        return 'BLOCKED_INPUT', None


def main():
    good = {'schema': 1, 'status': 'ok', 'module': 'system', 'count': 2}
    enc = lambda x: json.dumps(x, ensure_ascii=False).encode('utf-8')
    cases = [
        ('B01', enc(good), 'REVIEW_ONLY'),
        ('B02', enc({**good, 'username': 'SYNTHETIC_PRIVATE'}), 'REVIEW_ONLY'),
        ('B03', enc({**good, 'path': 'C:/SYNTHETIC_PRIVATE'}), 'REVIEW_ONLY'),
        ('B04', enc({**good, 'nested': {'token': 'SYNTHETIC_PRIVATE'}}), 'REVIEW_ONLY'),
        ('B05', enc({**good, 'status': 'SYNTHETIC_PRIVATE'}), 'BLOCKED_SCHEMA'),
        ('B06', enc({**good, 'module': 'unknown'}), 'BLOCKED_SCHEMA'),
        ('B07', enc({**good, 'count': True}), 'BLOCKED_SCHEMA'),
        ('B08', enc({**good, 'count': -1}), 'BLOCKED_SCHEMA'),
        ('B09', enc({**good, 'count': 10001}), 'BLOCKED_SCHEMA'),
        ('B10', enc({**good, 'schema': True}), 'BLOCKED_SCHEMA'),
        ('B11', enc({'schema': 1}), 'BLOCKED_SCHEMA'),
        ('B12', b'{"schema":1,"schema":1}', 'BLOCKED_INPUT'),
        ('B13', b'\xff\xfe', 'BLOCKED_INPUT'),
        ('B14', b'{', 'BLOCKED_INPUT'),
        ('B15', b'x' * (LIMIT + 1), 'BLOCKED_SIZE'),
        ('B16', b'[]', 'BLOCKED_SCHEMA'),
        ('B17', enc({**good, 'status': ['ok']}), 'BLOCKED_SCHEMA'),
        ('B18', enc({**good, 'count': 2.0}), 'BLOCKED_SCHEMA'),
        ('B19', enc({**good, 'status': 'partial'}), 'REVIEW_ONLY'),
        ('B20', enc({**good, 'status': 'unknown'}), 'REVIEW_ONLY'),
    ]
    rows = []
    def record(ident, actual, expected, safe):
        rows.append({'id': ident, 'actual': actual, 'expected': expected,
                     'passed': actual == expected and safe})
    with tempfile.TemporaryDirectory(prefix='pccare-synthetic-') as tmp:
        root = Path(tmp)
        fd = os.open(root, os.O_RDONLY | os.O_DIRECTORY | os.O_NOFOLLOW)
        try:
            path = root / 'report.json'
            for ident, raw, expected in cases:
                path.write_bytes(raw)
                status, summary = project(fd, path.name)
                safe = path.read_bytes() == raw and (summary is None or
                       (summary == {k: json.loads(raw)[k] for k in ALLOWED}
                        and 'SYNTHETIC_PRIVATE' not in json.dumps(summary)))
                record(ident, status, expected, safe)
            path.unlink()
            external = root / 'other.json'
            external.write_bytes(enc(good))
            path.symlink_to(external)
            record('B21', project(fd, path.name)[0], 'BLOCKED_INPUT', external.read_bytes() == enc(good))
            path.unlink()
            os.link(external, path)
            record('B22', project(fd, path.name)[0], 'BLOCKED_TYPE', external.read_bytes() == enc(good))
            path.unlink()
            path.mkdir()
            record('B23', project(fd, path.name)[0], 'BLOCKED_TYPE', path.is_dir())
            path.rmdir()
            record('B24', project(fd, '../report.json')[0], 'BLOCKED_NAME', True)
            record('B25', project(fd, 'report.json')[0], 'BLOCKED_INPUT', not path.exists())
            stage = root / 'existing-stage'
            stage.mkdir()
            marker = stage / 'preserve.txt'
            marker.write_bytes(b'synthetic original')
            try:
                stage.mkdir(exist_ok=False)
                actual = 'CREATED'
            except FileExistsError:
                actual = 'COLLISION'
            record('B26', actual, 'COLLISION', marker.read_bytes() == b'synthetic original')
            dest = root / 'existing-summary.json'
            dest.write_bytes(b'synthetic original')
            try:
                with dest.open('xb') as stream:
                    stream.write(enc(good))
                actual = 'CREATED'
            except FileExistsError:
                actual = 'COLLISION'
            record('B27', actual, 'COLLISION', dest.read_bytes() == b'synthetic original')
        finally:
            os.close(fd)
    print(json.dumps({'results': rows, 'executionAuthorized': False,
                      'publicationAuthorized': False, 'transmissionAuthorized': False}, indent=2))
    return int(not all(x['passed'] for x in rows))


if __name__ == '__main__':
    raise SystemExit(main())
