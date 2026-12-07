# R03 — implementation candidate, exact source patch

2026-12-07 KST. [Preflight](R03-PREFLIGHT.md), [actual patch](prototypes/r03/PC-Care-R03.patch), [results](R03-RESULT.json), [handoff](R03-HANDOFF.md). User requested concurrent implementation and verification. Actual C# changes authored as a unified diff against product c9b84397f0dee2a3dc5f68888a7fa93304913aed, not applied to product branch. Three existing source files and one proposed new Xunit test file. Eight exact source hunks + one test-file hunk. No product ownership transfer, new dependencies, profile, format, migration, host or AV3 change.

| Hunk | Actual implementation |
|---|---|
| KDF-01 | Explicit enum switch; parse int before byte enum cast; unknown values throw CryptographicException. |
| KDF-02 | ReadKeyEnvelope parses raw byte through explicit guard, including EOF. |
| MEM-01 | Clear allocated plaintext if AES-GCM constructor/decrypt fails. |
| MEM-02 | Clear recovery payload and KEK in finally; original JSON properties, DPAPI and writer preserved. |
| MEM-03-KDF-03 | Check nonnegative recovery DTO algorithm before enum narrowing (e.g. 256/257 cannot wrap to 0/1). Decode arrays one at a time; wipe untransferred arrays and JSON/KEK in finally. Preserve historical negative legacy branch and successful returned ownership. |
| MEM-04 | Clear broker unwrap output on exception. |
| MEM-05 | Clear owned DEK on failed encryption; transfer only on success. |
| MEM-06 | Clear HKDF PRK on exceptional expand path; preserve labels and output. |

Selected actual callers: SecureVaultService reads raw KDF ID (ReadKeyEnvelope:2493), and authenticated recovery JSON uses int DTO default -1 (2726–2737). Explicit range check prevents silent narrowing; no demonstrated unlock bypass. LabVaultService:599 calls broker UnwrapDek and :731 calls Unseal; EncryptObjectWithDek caller inventory incomplete. V3 primary layered path not direct legacy chunk-helper caller; existing SecureVaultKdfTests calls it. C04 remains HOLD, no framing change. Existing WO15 synthetic trusted recovery tests cover replay/anchor and recovery receipts; they do not prove default V5 global freshness. No complete historical fixture inventory. No change to KDF minima/maxima, version branching, Strong/Extreme/Balanced, old negative recovery sentinel, V5 reissue transaction, DPAPI portability, session ownership or nonce/AAD. Remaining M03 layered import, M04 envelope caller cleanup, M06 partial session mirrors and LabVaultCrypto buffered chunks need separate exact patch and tests. Do not infer memory erasure beyond owned arrays; base64 strings and runtime copies remain.

## Executed
3/3 source blob pins in non-truncated product tree; serialized patch forward/reverse exact full-text match; 11/11 structural assertions. This is a JS unified diff context check, not git apply --check. Python 3.13.5 hashlib and argon2-cffi 25.1.0 computed 3 independent deterministic reference outputs, exit 0. No product C# output yet; test expected values in patch, not product passes. 16 Xunit case definitions: 2 known IDs, 6 invalid raw IDs, 2 invalid enums, 2 PBKDF2 reference values, 1 Balanced reference, 1 AES-GCM success/failure, 1 broker HKDF/wrap, 1 broker DEK transfer round trip. Tests do not directly observe freed buffers or force internal allocations to fail; add approved fault injection separately. C# compiler unavailable, no C# tests run. Existing genuine-format and real Windows cases NOT RUN, no claim of full compatibility. R03 PARTIAL, adoption HOLD, Phase 1 NO-GO.