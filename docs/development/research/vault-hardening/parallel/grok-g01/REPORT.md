# GROK-VAULT-G01 independent verification

Status for GPT review: Phase 1 NO-GO, integration HOLD, W0 PARTIAL, W1 BLOCKED. This branch does not apply patches to product source, does not merge, and does not change AV3 flags.

## Preflight

| Pin | Value |
| --- | --- |
| Research branch | `docs/grok-vault-g01-20261207` from `e5dbfb5d6d18ccbef9f6b3719022e390c42b6659` |
| R03 tip checked at run time | `e5dbfb5d6d18ccbef9f6b3719022e390c42b6659` |
| Product checkout | detached `c9b84397f0dee2a3dc5f68888a7fa93304913aed` |
| Qualification tip | `c9b84397f0dee2a3dc5f68888a7fa93304913aed` (unchanged, work continued) |
| main | `220ce20cd43f4e2541f19345821dfc6bddfbc18b` (not modified) |
| Contract | `79b4022c631547b0efe9620d5b6cb7ca8848fb44` `GROK-VAULT-G01.md` (read only; R04 files not edited) |

Product blobs before any patch, Git hash-object:

- `SecureVaultCrypto.cs` `d1b989437ee6fe5998528269de5b319c570a722a`
- `SecureVaultService.cs` `c57c8c707068c2ff5a7367e67a0b5753301a6114`
- `LabCryptoBroker.cs` `11e028f6e1b7469d68de3cc92f0f8167e8a23229`

These match the R03 pin. App `CheckForOverflowUnderflow` evaluates to false.

Ownership stayed under `docs/development/research/vault-hardening/parallel/grok-g01/`. Product `src/`, product tests, CI, ledger files, R03 `PC-Care-R03.patch`, and R04 were not edited. The disposable worktree was `%TEMP%\g01-product-c9b84397`.

## How the recorded run was produced

```text
pwsh -NoProfile -File docs/development/research/vault-hardening/parallel/grok-g01/harness/run-g01.ps1
```

Environment from `evidence/environment.txt`: dotnet 10.0.404, Python 3.14.7, Windows NT 10.0.26300.0. The run completed in about 102 seconds. xUnit is serialized (`xunit.runner.json`). Inputs are the synthetic password and salt already published by R03 (`PC-Care-R03-synthetic-only`, salt bytes 0..31). No user vault, password, or recovery code was used.

`git apply` of the stored CRLF R03 patch does not match every worktree newline, and the LabCryptoBroker hunk is rejected by default `git apply` even when the preimage matches. `harness/apply_pinned_patch.py` converts each file section to that file's newlines and runs `git apply -C0`. It does not rewrite `prototypes/r03/PC-Care-R03.patch`. The same helper applied the V5 patch. ProfileHint was checked and not applied.

## Execution results

Authoritative exit codes are `evidence/exit-codes.txt`. Per-stage meaning is `evidence/stage-results.txt`. Console logs are `evidence/01-kdf.txt` through `evidence/09-recovery-compat-after.txt`. SHA-256 sums are `evidence/file-hashes.txt`.

| Stage | Result | Exit |
| --- | --- | --- |
| Python hashlib PBKDF2-SHA512 310000 and 600000 | PASS, matches R03 hex | 0 |
| 01 KDF compatibility, unpatched product | PASS 10/10 | 0 |
| 02 V5/V6 recovery compatibility, unpatched | PASS 3/3 | 0 |
| 03 consume.lock held during reissue, unpatched | FAIL 0/1, expected | 1 |
| R03 patch check and apply | PASS | 0 |
| 04 Argon2 1.3.1 exe over patched product crypto | PASS | 0 |
| 05 KDF compatibility after R03 | PASS 10/10 | 0 |
| 06 R03 review tests plus GPT `VaultHardeningR03Tests` | PASS 26/26 | 0 |
| V5 publication patch check and apply | PASS | 0 |
| 07 consume.lock held during reissue, patched | PASS 1/1 | 0 |
| 08 publication faults | PASS 6/6 | 0 |
| 09 V5/V6 compatibility after the V5 patch | PASS 3/3 | 0 |

Stage 03 failed with `Assert.ThrowsAny() Failure: No exception was thrown`, expected `System.IO.IOException`, at `RecoveryLockTests.cs:26`. Unpatched `GenerateAndWrap` reaches `File.WriteAllText` and returns. The same test passes after `G01-V5-RecoveryPublication.patch`.

Argon2id Konscious 1.3.1 (`evidence/04-argon131.txt`) on the product floor:

- Balanced `498135461e19c44e25e9527bb3ded08c377b8b7819a9a69e4d42417ad0479aa9`
- Stored 8 MiB and effective 64 MiB both `5fdeaeefe0592d35693ecb0f0f31919756bef6f9892c583d6496edebe9b1834f` (`labfast-floor-equal True`)
- Raw memory 8192 `1348cc20007a5ffcd504e394d254ea275a688cbb41ab876d05b7adef69a34b68` (`raw-8mib-differs True`)

The harness links Argon2 1.3.0, the SecurityLab version, and its KDF tests accepted the same recorded PBKDF2 and Balanced hex. Python `argon2` is not installed. That second implementation was not run. No package was installed.

## Task A — KDF

Product behavior that the tests executed:

- PBKDF2-SHA512 310000 and 600000 match hashlib and the R03 vectors.
- Balanced is Argon2id t=2, m=65536 KiB, p=4 on both SecureVault and Lab, and matches the R03 hex.
- Product `LabKdfProfile.LabFast` is `(1, 64 * 1024, 1)` at `LabVaultModels.cs:16`. `LabVaultCrypto.DeriveArgon2id` still floors memory to 64 MiB, so a stored 8192 KiB header derives the same key as 65536 KiB. Raw Argon2 memory 8192 does not.
- SecureVault `DeriveArgon2id` floors iterations to at least 1, memory to at least 64 MiB, and parallelism to at least 1. No upper cap was added.
- `LabParserGuard` still accepts historical LabFast `(1, 8192, 1)` and Balanced `(2, 65536, 4)`, and rejects iterations outside 1..8, memory outside 8192..524288 KiB, and parallelism outside 1..16. V5 slot validation stays wider (iterations 1..20, memory 8..1048576, parallelism 1..64). Those bounds were not tightened.
- V6 `ValidateStore` still requires the exact Balanced tuple. The compatibility test writes `authenticatedTestFormat: true`, reads schema 6, then changes `MemoryKb` from 65536 to 8192 and `TryUnwrap` with `requireAuthenticated: true` returns false.
- Unchecked casts, with the App property false: 256 becomes `Pbkdf2Sha512`, 257 becomes `Argon2id`, and -1 becomes 255, which is not a defined algorithm. `Enum.TryParse` of `"2"` and `"255"` succeeds and `IsDefined` is false. `"256"`, `"257"`, and `"-1"` fail.
- `ReadKeyEnvelope` casts `ms.ReadByte()` at `SecureVaultService.cs:2493`. A byte cannot be 256. The int DTO cast is at lines 2605–2611: values `>= 0` are cast, and negative values stay `LegacyPbkdf2`. The DTO default is -1 at line 2734. `ReadMarkerKdfAlgorithm` at line 3112 is an upgrade hint. It was not changed.

R03 review: `ParseKdfAlgorithm` plus the explicit PBKDF2 arm and the `>= 0` sentinel guard are the right fix for the int narrowing and for unknown ids 2 and 255. Tests reject -1, 2, 255, 256, 257, and `int.MaxValue`, and the known ids 0 and 1 still derive the recorded keys. No second KDF parser patch is included. Overlap with R03 is complete for this defect. `PC-Care-R03.patch` was not rewritten. Memory zeroing in that patch was executed only through the included GPT tests (AEAD bad tag, broker unwrap). This work does not extend R03.

ProfileHint on this product is display-only: `<= 70_000` is Balanced, `>= 200_000` is Extreme, otherwise Strong. Strong memory is 262144, so Strong currently reports Extreme. `KdfCompatibilityTests` records that label and passed. `patches/G01-ProfileHint-display.patch` changes the Extreme arm to `> DefaultArgon2MemoryKb`. It was `git apply --check` only. It is not an R03 overlap and it is not a KDF cost cap. Do not apply it in the same run as the characterization test.

No KDF cost ceiling was added. Historical vault unlock was not run: the tree has evidence JSON and AV3 vectors, not a provenance-complete vault with a known password.

## Task B — V5 recovery publication

Unpatched `LabRecoverySlots.GenerateAndWrap` writes V5 with `File.WriteAllText` at product line 101. The consume path and `WriteAuthenticatedStore` already use `VaultFileBoundary` temp, flush, verify, and `File.Replace`. V6 reissue is refused at `LabVaultService.Phase2.cs:146`. V5 `ReissueRecoveryCodes` is the explicit success path that invalidates previous codes.

`patches/G01-V5-RecoveryPublication.patch` changes only `LabRecoverySlots.cs`. The new `fault` argument is optional and last. V6 `WriteAuthenticatedStore` is not given that callback and its body is unchanged. The V5 publisher:

1. Validates the store before creating a file.
2. Holds `consume.lock` with the existing exclusive open, then pins the directory.
3. Writes indented PascalCase JSON to `*.recovery.tmp`, flushes, and verifies the hash.
4. Re-reads the temp before replace and refuses a short or different payload.
5. Uses `File.Replace` when the live file exists, otherwise `File.Move`.
6. Reads the live file back, checks the 1 MiB budget, and validates the store before `GenerateAndWrap` returns codes.
7. On an in-process failure before replace, deletes the temp and rethrows if the live bytes are unchanged.
8. On an in-process failure after replace, restores `.previous`, or deletes a file that did not exist before.
9. If the backup is missing or the restore does not match the original bytes, throws `InvalidDataException` (`recovery publication outcome uncertain`) and does not return codes.

Patched blob of `LabRecoverySlots.cs` in the disposable worktree: `11186734caac40ca40a24a2c21f44e4a0c8fedf7`.

Fault tests, all PASS after the patch:

| Case | Injection | Observed |
| --- | --- | --- |
| Write failure | `RecoveryTemporaryCreated` throws | Original bytes remain, temp removed, old code unwraps |
| Partial write | temp truncated to `{partial` at `RecoveryBeforeReplace` | Not published |
| Failure immediately before publish | throw at `RecoveryBeforeReplace` | Original preserved |
| Failure immediately after publish | throw at `RecoveryAfterReplace` | Original restored from `.previous` |
| Uncertain outcome | delete `.previous`, overwrite live with 3 bytes, throw | `recovery publication outcome uncertain`, no codes returned |
| Successful reissue | no fault | Old code fails, new code unwraps, foreign file unchanged, temp gone, `.previous` exists |
| Lock conflict | external `consume.lock` | Second publish throws `IOException`, live bytes unchanged |
| Sibling files | `unrelated.txt`, `outside.txt` | Bytes unchanged |
| Incomplete store | live file replaced with `{` | `TryUnwrap` returns false, foreign file kept |

A successful explicit reissue is allowed to invalidate old codes. A failed reissue does not.

## Residual risk

Process death after `File.Replace` returns and before the caller stores the new codes is not covered. The new store is already the live file, the new codes exist only in the return value, and the old codes no longer match. `.previous` still holds the previous bytes, and nothing in this patch restores them on the next process start. Closing that window needs a caller handshake or a new durable record. Neither is in this patch, and no new store format was added. In-process faults do roll back and do not return codes.

`WriteAuthenticatedStore` still has no rollback. That was left unchanged on purpose. Password-header and slot transactions are later work. V6 production activation, DPAPI, anchors, and AV3 flags were not touched.

If the uncertain-outcome injection has already deleted `.previous` and corrupted the live file, the live file stays corrupt and the exception is explicit. The patch does not hide that state.

## Reuse

- R03 patch, recorded hex, and `VaultHardeningR03Tests.cs` (compiled from the disposable tree, not copied over the R03 file)
- R01 inventory of `WO13VaultTransactionTests`, `WO16VaultStabilityTests`, and `WO16VaultProtectionTests` for fault names and the existing boundary. Those product suites were not re-run
- Product `VaultFileBoundary` exclusive lock, pin, temp write, verify, and `File.Replace` already used by V5 consume and V6 publish
- Existing package versions only: test SDK 17.12.0, xunit 2.9.2, runner 2.8.2, Argon2 1.3.0 in the harness, Argon2 1.3.1 and ProtectedData 10.0.10 in the 1.3.1 exe, ProtectedData 9.0.0 beside SecurityLab

## Not run

- Historical vault unlock
- Python argon2-cffi
- WO13, WO15, and WO16 product test assemblies
- Kill of the process between replace and return
- Any KDF memory ceiling, including a deliberate huge allocation
- ProfileHint candidate applied to the product tree

Static reading is not counted as PASS above. The only FAIL in the table is the expected unpatched lock result.

## Next work for GPT

Decide whether to take the unapplied V5 patch and the unapplied ProfileHint display patch. Do not treat R03 as something Grok rewrote. Keep the code-handoff crash window open until a separate design exists. Integration and approval stay with GPT.
