# R01 — verification plan, existing tests first
All product cases below NOT RUN. IDs are proposed new coverage assertions, not test-count increase; reconcile with existing full tests before implementation. Run only applicable missing cases. No actual accounts or user vault. Keep 198 IDPS cases separate. No VM setup now. All real Windows/DPAPI/OS session scenarios deferred. Test code changes require product-owner scope approval.

## Existing reuse
- LabVaultCryptoHardeningTests.cs: concealed padding V2, 4096-byte unpadded, invalid count, oversized KDF.
- SecureVaultKdfTests.cs: roundtrip/tamper, distinct profiles, Argon output/determinism.
- VaultV4IntegrationTests.cs: recovery once, broker seal, stream matrix, AAD boundary, header tamper/recovery, session limits.
- WO12VaultReliabilityTests.cs: exact export, collision/foreign files, hash failure, cancellation, parent pin, duplicate sessions and read-only recovery.
- WO13VaultTransactionTests.cs: lock waits import, same-code session conflict, authenticated generation fault, no plaintext on stream auth failure, wrong length, truncation/trailing, HChaCha vector, V6 recovery tamper and failed consumption.
- WO16VaultStabilityTests.cs: pending receipt, reconciliation, invalid generation, V5 backup recovery in independent copy, cancellation, unresolved reservations.
- WO16VaultProtectionTests.cs: cleanup protection, all six gates false.
- WO16_VAULT_INTEGRITY.md and WO30_FEATURE_QUALIFICATION.md: historical results only. No rerun of baseline 1486 app, 36 SecurityLab.

## New coverage candidates and acceptance
| ID | Input / expected behavior | Environment |
|---|---|---|
| R01-T01 | new v5 code length and CSPRNG call; 128 bits nominal, no duplicate fixtures or logged codes | static + pure |
| T02 | historical 64-bit v5 and current 128-bit codes open correct synthetic vault with unchanged persisted parameters | C#/copy |
| T03 | v3 256-bit recovery formatting/read compatibility | C#/copy |
| T04 | invalid code and unused/used states do not authorize session or consume additional slot | C#/copy |
| T05 | same-code two sessions/processes; at most one successful consumption, originals preserved | Windows isolated |
| T06 | failure before/after consumption and reissue vs consume, restore/receipt consistency | isolated |
| T07 | rollback valid earlier snapshot/anchor; detect or explicitly report freshness unsupported, no global one-time claim | isolated |
| T08 | clean independent OS/account, legacy DPAPI blocked where appropriate; authorized recovery works only documented compatible route | Windows isolated |
| T09 | v3/lab password bytes/KEK and derived-key allocation failure injection; all owned arrays wiped or transferred once | pure C# |
| T10 | exception/cancel while chunk write/read, padded copy and output buffer; owned buffers wiped, caller input unchanged | pure C# |
| T11 | broker partial Unseal and EncryptObjectWithDek failure; seal state and temporary DEK ownership | pure C# |
| T12 | normal lock/dispose and exceptional creation/unwrap/rewrap; no leaked owned key buffer reference | C#/copy |
| T13 | unknown algorithm IDs and unsupported versions rejected before KDF, no fallback for modern unknown | pure C# |
| T14 | negative/overflow/excess costs, invalid lanes/salt, bounded concurrency; reject without expensive allocation | pure C# |
| T15 | all genuine historical tuples and legacy PBKDF2 defaults still unlock known fixtures | C#/copy |
| T16 | V6 old 2/65536/4 still accepted after hypothetical new Balanced; unsupported tuple fails | C#/copy |
| T17 | measured new Balanced latency and memory under one/parallel derivations vs current, no default change without approval | later measured |
| T18 | create/change min15 code points, long passphrase, whole-password blocklist and no external calls | pure C# |
| T19 | existing 8/12-character and Unicode passwords still unlock using unchanged bytes | C#/copy |
| T20 | weak predictable pattern score not treated as entropy/guarantee; no password logs | pure C# |
| T21 | empty file count=1 vs zero/negative/excess count | pure C# |
| T22 | delete/duplicate/reorder chunk, truncated header/payload, final count mismatch | pure C# + upper |
| T23 | trailing data, negative/oversize/overflow length; no partial success | pure C# |
| T24 | tag/AAD/wrong key/other vault mismatch; explicit suite/version and no unsafe fallback | pure C# + upper |
| T25 | authenticated expected length/content digest mismatch; never publish partial plaintext; existing destination/source unchanged | C#/copy |
| T26 | per-key nonce policy review, generated nonce length and source; test deterministic injection rejects forbidden reuse where applicable; not random uniqueness proof | source + pure |
| T27 | lock/session switch/sleep/exit/idle, new operation denied after lock | Windows isolated |
| T28 | active import/export/commit/cancel with lock pending, bounded safe completion, no lost source/destination | Windows isolated |
| T29 | external primitive vectors valid/invalid and relevant edge cases, exact pin/license and expected tags | pure C# |
| T30 | resolved package sources/audit reachability, package hash/publisher/notice, full SBOM; no unreviewed suppressions | approved supply check |

Hard safety acceptance: no unauthorized writes, no lost original, no implicit migration, no secret export, no weakening six AV3 gates, no unverified restored data published. Test independently defined expected values and preserve exact source SHA, fixture digest, environment, exit, and outputs. No default skip for required scenario. For C# pure work, build existing code only in approved isolated work path, no privileged OS action. Model runs in [checks](R01-CHECKS.json): 22/22 expected Booleans, framing/cost policy model only, not actual parser/crypto behavior. The limited model accepts only illustrative known tuples, not exhaustive supported reader policy. Do not replace genuine fixture inventory or actual unit tests with this model.