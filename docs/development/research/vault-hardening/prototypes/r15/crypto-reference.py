"""Optional existing-library cross-check; not a .NET or PC-Care test."""
import json
import cryptography
from cryptography.exceptions import InvalidTag
from cryptography.hazmat.primitives.ciphers.aead import AESGCM

key = bytes(32)
nonce = bytes(12)
plain = bytes(16)
expected = bytes.fromhex("cea7403d4d606b6e074ec5d3baf39d18d0d1c8a799996bf0265b98b5d48ab919")
aes = AESGCM(key)
assert aes.encrypt(nonce, plain, None) == expected
assert aes.decrypt(nonce, expected, None) == plain
checks = ["known_cipher_and_tag", "round_trip"]
for label, use_key, candidate in (
    ("bad_tag", key, expected[:-1] + bytes([expected[-1] ^ 1])),
    ("wrong_key", bytes([1]) + bytes(31), expected),
    ("bad_cipher", key, bytes([expected[0] ^ 1]) + expected[1:]),
):
    try:
        AESGCM(use_key).decrypt(nonce, candidate, None)
    except InvalidTag:
        checks.append(label)
    else:
        raise AssertionError(label)
print(json.dumps({"library": cryptography.__version__, "pass": checks, "count": len(checks)}))
