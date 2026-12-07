# R01 — technology decisions and source register

Status definitions: CANDIDATE = proposed for scoped validation, not adopted; HOLD = benefit/compatibility/evidence insufficient; EXCLUDE = out of scope; REUSE = already present, verify not redevelop. Effort/risk ordinal engineering estimate, no cost or speed measurement. All production changes require owner approval.

| ID | Proposal | Security effect | Effort / maintenance | Compatibility/data risk | Decision |
|---|---|---|---|---|---|
| C01 | Retain 128-bit fresh V5 slots; retain V3 256-bit key | already increased entropy | none/low | low | REUSE |
| C02 | Explicit owned-array finally in active v3/lab crypto, service and broker | reduce residual sensitive buffers on failure | low–medium/low | low if ownership correct | CANDIDATE priority 1 |
| C03 | Reject unknown modern KDF ID and validate cost before allocation | fail closed, reduce resource abuse | low–medium/low | medium if valid old tuples excluded | CANDIDATE priority 1 after fixture inventory |
| C04 | Strict legacy helper count/length/trailing, safe arithmetic; retain authenticated upper hash | framing robustness | low/low | medium malformed historical data; reachability unknown | CANDIDATE priority 1 if used, no format change |
| C05 | New/create/change password policy and locally checked blocklist | discourage predictable credentials | low–medium/low | new-only; never old unlock | CANDIDATE priority 2; list rights/perf pending |
| C06 | New Balanced 64 MiB/3/p4, separate historical reader tuples | increased guess cost, no new deps | low–medium/low | high if shared V6 tuple changed | HOLD pending bench and compat |
| C07 | Replace fast verifier only for new approved version; public slot selector + authenticated unwrap | removes cheap check on new stored secrets | medium/medium | high legacy migration/crash safety | HOLD; existing 128-bit fresh codes, no forced migration |
| C08 | Optional 256-bit new slot secret | higher theoretical margin | low–medium/low | UX, parser, reissue | HOLD; v3 already 256; marginal practical benefit for fresh 128 |
| C09 | Whole-store rollback / cross-session proof | detects stale consumed state | existing architecture reuse; high if new trusted anchor | high recovery risks | REUSE V6/receipts tests; HOLD new production anchor and global freshness claim |
| C10 | Lock lifecycle/cancel safe handoff, event tests | reduces live key exposure | low–medium/low | medium operation race | CANDIDATE after test; no forced deletion/kill |
| C11 | Wycheproof/RFC selected external vectors offline | independent primitive negative/known answers | low–medium/test-only | low | CANDIDATE; pin commit/file/license before import |
| C12 | NuGet Audit and full package/SBOM review | known advisory coverage | low/low | low read-only | REUSE; evidence gaps remain |
| C13 | Native locked/guarded memory | may reduce paging/dump exposure | medium–high/medium | page quota/failure/copies | HOLD; first fix ownership |
| C14 | libsodium secretstream/new crypto engine, Cryptomator/VeraCrypt engine reuse | no demonstrated net gain over existing contract | high/high | high format/interop | EXCLUDE replacement; reference only |
| C15 | ML-KEM/ML-DSA, kernel driver, layered algorithm redesign | not current local symmetric threat priority | high/high | high | EXCLUDE per user |

All seven adoption conditions require actual path, compatibility, reproducible proof and gate preservation. No candidate accepted into product; no external code/vectors copied. Product rights not determined. Existing AES/XChaCha/Argon/HKDF/HMAC architecture retained.

## External references reviewed 2026-12-07
| Source | Relevant use / limitation |
|---|---|
| [RFC 9106 §4/7.4](https://www.rfc-editor.org/rfc/rfc9106.html) | Argon2id choices 2 GiB/1/p4 and 64 MiB/3/p4; application-specific resource/latency evaluation; vectors later. Informational RFC, no automatic vault compliance. |
| [NIST SP 800-63B-4](https://pages.nist.gov/800-63-4/sp800-63b.html) | remote authentication guidance: single-factor min15, capacity >=64, Unicode code points, whole-password blocklist, no composition. Use as design reference, not mandatory certification for local offline vault. |
| [OWASP Password Storage](https://cheatsheetseries.owasp.org/cheatsheets/Password_Storage_Cheat_Sheet.html) | memory-hard password hashing and tuning; no need to add new engine. Web credential context differs. |
| [NIST SP 800-38D](https://csrc.nist.gov/pubs/sp/800/38/d/final) | AEAD/GCM; nonce uniqueness and key lifecycle require separate review. 2007 final page notes revision; no claim of compliance. |
| [RFC 9958](https://www.rfc-editor.org/rfc/rfc9958.html) | public-key transition context, June 2026 informational RFC. Keep PQC out of symmetric vault work. |
| [NIST PQC FAQ](https://csrc.nist.gov/projects/post-quantum-cryptography/faqs) | current symmetric AES key sizes remain usable under stated assumptions; no absolute future security. |
| [Project Wycheproof](https://github.com/C2SP/wycheproof) | JSON test vectors and repository Apache-2.0 displayed; pin individual files/license/notice before use; no vector imported or executed. |
| [libsodium secretstream](https://doc.libsodium.org/secret-key_cryptography/secretstream) | stream completeness/truncation/reordering and finality as comparison; not drop-in format. |
| [libsodium memory](https://doc.libsodium.org/memory_management) | zeroing and locking limits; native locked memory cannot guarantee full safety. |
| [Cryptomator architecture](https://docs.cryptomator.org/security/architecture/) and [security target](https://docs.cryptomator.org/security/security-target/) | threat boundary and transparent file handling; not protection against live malware. No engine adoption. |
| [VeraCrypt security model](https://veracrypt.io/en/Security%20Model.html) | distinguish locked-at-rest from live privileged attacker; no engine adoption. |
| [NuGet Audit](https://learn.microsoft.com/en-us/nuget/concepts/auditing-packages) | auditSources availability, transitive audit, NU1900/NU1905 distinguish lack of evidence; zero findings not no vulnerabilities. |

Reference content summarized; no external source redistributed. Exact vector versions/commits, dependency advisories and licenses not independently qualified. Prior manifest selected coordinates: Konscious.Security.Cryptography.Argon2/1.3.0, Konscious.Security.Cryptography.Argon2/1.3.1, Konscious.Security.Cryptography.Blake2/1.1.0, Konscious.Security.Cryptography.Blake2/1.1.1, System.Security.Cryptography.ProtectedData/10.0.10, System.Security.Cryptography.ProtectedData/9.0.0.