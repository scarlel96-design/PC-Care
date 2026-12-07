import json
import sys


def use_copy(source, action):
    owned = bytearray(source)
    try:
        return action(owned)
    finally:
        owned[:] = bytes(len(owned))


def transfer_key(acquire, encrypt):
    key = acquire()
    transferred = False
    try:
        cipher = encrypt(key)
        if cipher is None or cipher is key:
            raise ValueError('invalid output ownership')
        transferred = True
        return cipher, key
    finally:
        if not transferred:
            key[:] = bytes(len(key))


def fail(kind):
    raise kind('synthetic failure')


def cases():
    rows = []
    for label, error in [('success', None), ('error', ValueError), ('cancel', InterruptedError)]:
        source = bytearray(range(1, 33))
        original = bytes(source)
        refs = []
        def action(owned):
            refs.append(owned)
            if error:
                fail(error)
            return len(owned)
        caught = None
        value = None
        try:
            value = use_copy(source, action)
        except (ValueError, InterruptedError) as exc:
            caught = type(exc)
        rows.append({'id': 'copy-' + label, 'pass': caught is error and len(refs) == 1 and not any(refs[0]) and bytes(source) == original and (error is not None or value == 32)})
    for label in ['success', 'error', 'cancel', 'null', 'alias']:
        key = bytearray(range(1, 33))
        original = bytes(key)
        caught = None
        output = None
        def encrypt(owned):
            if label == 'error':
                fail(ValueError)
            if label == 'cancel':
                fail(InterruptedError)
            if label == 'null':
                return None
            if label == 'alias':
                return owned
            return bytearray([42])
        try:
            output = transfer_key(lambda: key, encrypt)
        except (ValueError, InterruptedError) as exc:
            caught = type(exc)
        if label == 'success':
            valid = caught is None and output[1] is key and bytes(key) == original and output[0] == bytearray([42])
            key[:] = bytes(len(key))
            valid = valid and not any(key)
        else:
            valid = caught is (InterruptedError if label == 'cancel' else ValueError) and not any(key) and output is None
        rows.append({'id': 'transfer-' + label, 'pass': valid})
    return rows


if __name__ == '__main__':
    results = cases()
    print(json.dumps({'python': sys.version.split()[0], 'cases': results, 'pass': sum(x['pass'] for x in results), 'fail': sum(not x['pass'] for x in results)}))
    sys.exit(0 if all(x['pass'] for x in results) else 1)
