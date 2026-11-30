"""Actual byte fixtures. No user or product artifacts."""
import hashlib
import io
import json
import os
import platform
import stat
import struct
import tempfile
import warnings
import zipfile
from pathlib import Path
from collector import collect, LIMITS


def zip_bytes(items, method=zipfile.ZIP_STORED):
    buf = io.BytesIO()
    with warnings.catch_warnings(), zipfile.ZipFile(buf, 'w', compression=method) as z:
        warnings.simplefilter('ignore', UserWarning)
        for name, data in items:
            z.writestr(name, data)
    return buf.getvalue()


def mutate(data, offset, new):
    return data[:offset]+new+data[offset+len(new):]


def main():
    plain = b'hello synthetic\n'
    normal = zip_bytes([('a.txt', plain), ('dir/b.json', b'{}')])
    nested = zip_bytes([('inner.zip', normal)])
    deep = zip_bytes([('outer.zip', nested)])
    link = zipfile.ZipInfo('link.txt')
    link.create_system = 3
    link.external_attr = (stat.S_IFLNK | 0o777) << 16
    cases = [
        ('B01','a.txt',plain,True,None),
        ('B02','a.zip',normal,True,None),
        ('B03','a.zip',nested,True,None),
        ('B04','a.zip',zip_bytes([('a.txt',plain)],zipfile.ZIP_DEFLATED),True,None),
        ('B05','a.txt',b'',True,None),
        ('B06','a.zip',deep,False,'DEPTH'),
        ('B07','a.zip',zip_bytes([('../x.txt',plain)]),False,'PATH'),
        ('B08','a.zip',zip_bytes([('/x.txt',plain)]),False,'PATH'),
        ('B09','a.zip',zip_bytes([('C:/x.txt',plain)]),False,'PATH'),
        ('B10','a.zip',zip_bytes([('a\\b.txt',plain)]),False,'PATH'),
        ('B11','a.zip',zip_bytes([('NUL.txt',plain)]),False,'PATH'),
        ('B12','a.zip',zip_bytes([('a.txt.',plain)]),False,'PATH'),
        ('B13','a.zip',zip_bytes([('a.txt:stream',plain)]),False,'PATH'),
        ('B14','a.zip',zip_bytes([('a.txt',plain),('a.txt',plain)]),False,'DUPLICATE'),
        ('B15','a.zip',zip_bytes([('A.txt',plain),('a.txt',plain)]),False,'DUPLICATE'),
        ('B16','a.zip',zip_bytes([('a.txt',plain),('a.txt/b.txt',plain)]),False,'DUPLICATE'),
        ('B17','a.zip',zip_bytes([(link,b'outside.txt')]),False,'LINK_OR_TYPE'),
        ('B18','a.zip',zip_bytes([('a.txt',b'SYNTHETIC_CREDENTIAL_MARKER')]),False,'MARKER'),
        ('B19','a.zip',zip_bytes([('a.txt',b'SYNTHETIC_TEST_PROFILE')]),False,'MARKER'),
        ('B20','a.txt',b'SYNTHETIC_TEST_TOOL',False,'MARKER'),
        ('B21','a.exe',b'MZsynthetic',False,'FORMAT'),
        ('B22','a.txt',b'MZsynthetic',False,'FORMAT'),
        ('B23','a.txt',normal,False,'FORMAT'),
        ('B24','a.txt',b'\xff',False,'UnicodeDecodeError'),
        ('B25','a.txt',b'a\0b',False,'FORMAT'),
        ('B26','a.zip',normal[:-1],False,'ZIP_END'),
        ('B27','a.zip',normal+b'x',False,'ZIP_END'),
        ('B28','a.zip',b'x'+normal,False,'ZIP_END'),
        ('B29','a.zip',zip_bytes([]),False,'COUNT'),
        ('B30','a.zip',zip_bytes([(f'{i}.txt',b'x') for i in range(32)]),False,'COUNT'),
        ('B31','a.txt',b'x'*(LIMITS['root']+1),False,'SIZE'),
        ('B32','a.zip',zip_bytes([('a.txt',b'x'*(LIMITS['entry']+1))],zipfile.ZIP_DEFLATED),False,'SIZE'),
        ('B33','a.zip',zip_bytes([(f'{i}.txt',b'x'*32768) for i in range(5)],zipfile.ZIP_DEFLATED),False,'TOTAL'),
        ('B34','a.zip',mutate(normal,30+len('a.txt'),b'X'),False,'BadZipFile'),
        ('B35','a.zip',mutate(normal,6,b'\x01\x00'),False,'ZIP_LAYOUT'),
        ('B36','a.zip',zip_bytes([('a.txt',plain)],zipfile.ZIP_BZIP2),False,'ZIP_FEATURE'),
        ('B37','a.zip',zip_bytes([('bad.zip',b'not zip')]),False,'ZIP_END'),
        ('B38','a.zip',zip_bytes([('a.txt',b'x'*LIMITS['entry'])],zipfile.ZIP_DEFLATED),True,None),
        ('B39','a.txt',b'x'*LIMITS['root'],True,None),
        ('B40','a.zip',zip_bytes([('folder/',b'')]),False,'PATH'),
        ('B41','a.zip',mutate(normal,30,b'z'),False,'ZIP_LAYOUT'),
        ('B47','a.zip',zip_bytes([('A/x.txt',plain),('a/y.txt',plain)]),False,'DUPLICATE'),
        ('B48','a.zip',zip_bytes([('inner.zip',zip_bytes([('x.txt',b'SYNTHETIC_CREDENTIAL_MARKER')]))]),False,'MARKER'),
        ('B49','a.zip',zip_bytes([('a.txt',plain),('dir/b.txt',plain)],zipfile.ZIP_DEFLATED),True,None),
    ]
    results = []
    with tempfile.TemporaryDirectory(prefix='pccare-r05-') as tmp:
        root = Path(tmp)
        fd = os.open(root, os.O_RDONLY | os.O_DIRECTORY | os.O_NOFOLLOW)
        try:
            for ident, name, data, eligible, reason in cases:
                path = root/name
                path.write_bytes(data)
                before = hashlib.sha256(data).hexdigest()
                actual = collect(fd, name)
                unchanged = path.read_bytes() == data
                expect_status = 'REVIEW_ELIGIBLE' if eligible else 'BLOCKED'
                passed = actual['status'] == expect_status and actual['reason'] == reason and unchanged
                if eligible:
                    passed &= actual['rootSha256'] == before and actual['entries'][0]['sha256'] == before
                else:
                    passed &= actual['entries'] == []
                passed &= actual['executionAuthorized'] is False and actual['publicationAuthorized'] is False and actual['merge']=='HOLD' and actual['release']=='NO-GO'
                if ident == 'B03':
                    passed &= len(actual['entries']) == 4 and actual['entries'][2]['parent']==1 and actual['entries'][2]['sha256']==hashlib.sha256(plain).hexdigest()
                results.append(dict(id=ident,expected=expect_status,expectedReason=reason,actual=actual,inputSha256=before,unchanged=unchanged,passed=passed))
                path.unlink()
            (root/'target.txt').write_bytes(plain)
            (root/'link.txt').symlink_to('target.txt')
            os.link(root/'target.txt',root/'hard.txt')
            os.mkfifo(root/'fifo.txt')
            for ident,name in [('B42','link.txt'),('B43','hard.txt'),('B44','fifo.txt'),('B45','missing.txt'),('B46','../outside.txt')]:
                actual=collect(fd,name)
                passed=actual['status']=='BLOCKED' and actual['entries']==[] and not actual['executionAuthorized'] and not actual['publicationAuthorized'] and actual['merge']=='HOLD' and actual['release']=='NO-GO'
                results.append(dict(id=ident,expected='BLOCKED',actual=actual,passed=passed))
            assert (root/'target.txt').read_bytes()==plain
        finally:
            os.close(fd)
    summary=dict(schema=1,environment=platform.platform(),python=platform.python_version(),limits=LIMITS,total=len(results),passed=sum(x['passed'] for x in results),failed=sum(not x['passed'] for x in results),skipped=0,results=results)
    print(json.dumps(summary,indent=2))
    return int(summary['failed'] != 0)


if __name__ == '__main__':
    raise SystemExit(main())
