# IDPS-W0-ENV — independent evidence review

2026-12-07 KST. Reviewer GPT. Scope: remote evidence reconciliation, not independent Windows execution. [Preflight](W0-ENV-REVIEW-PREFLIGHT-20261207.md). Codex submission d3f51a48fbc437cde52e148011d61e25de99a3d0, tree d97de8e6e82bb315b48c7ade9c97076d75296de5. [Execution report](W0-ENVIRONMENT-REPORT-20261207.md), [results](W0-ENVIRONMENT-RESULT-20261207.json), [NuGet manifest](W0-RESOLVED-NUGET-20261207.json). Product source c9b84397f0dee2a3dc5f68888a7fa93304913aed; no change authorization.

## Remote integrity and scope
Direct parent 15d375e4b38cf3ec2a81837d9607bc74120c606a. Two non-truncated Git trees compared; exactly seven research-only blob paths changed, zero deletions reported. All seven remote readback blob IDs match the submitted tree. Five structural assertions passed: non-truncation, exact delta, readback, direct ancestry, append-only diff. Product, QA, main and prior research refs unchanged at observation. Report and result blobs e54b6f10c49b46b7a0aa4f90465dfdcca6c23e38 and a36f0f2f4ba89cdb1c2e8a168eb83534a9c8c2ee. Manifest blob f923bfc32337af036d6a78040b9d19212154bea9.

## NuGet digest discrepancy resolved
Fetched exact GitHub manifest bytes as base64. SHA-256 implementation in connector JS checked against empty and abc known vectors. Raw LF bytes: 37198; 584 LF and zero CR; no BOM. SHA-256 8aecd2a445fee89e5ff222b1dedf296b094f67f4be259f4fe4e6975c0021590b. This differs from submitted file digest. Converting each LF to CRLF produces 37782 bytes, SHA-256 0447a51eac3688bbb883b95a169d7a58964a3be8408055d83a0d8046793cf2e0, exactly the recorded value. This establishes equivalence under the stated line-ending transformation, not identity of the raw bytes. Preserve both digests and encoding; future evidence records should state byte representation. No original record rewritten. No actual binary or package content hash independently verified.

## Dependency and build evidence
Parsed both JSON files. Project map contains 18 keys, all present in pinned product tree. Union of per-target package coordinates is 119, exactly matches 119 manifest keys; missing 0, unreferenced 0; all 119 hash strings match SHA-512 base64 shape (format, not authenticity). TraceEvent 3.2.8 and Windows App SDK 2.2.0 present. Advisory records identical in both JSON files: 18 projects, exit 0, findings 0, problems 0, SDK 10.0.404. Restore/build recorded SDK 10.0.402, exits 0/0, release warnings/errors 0/0, clean checkout reported, three binary hashes recorded. Accept as submitted host-build evidence, not independently reproduced. Raw private logs, SDK ZIP, actual binary bytes, resolved package archives, feed configuration and raw advisory output not independently available in this review. No zero-vulnerability or full SBOM claim. No app execution or regression rerun. Historical GitHub CI run 47493194341 at head 18b3c47df69d0340c8889580ef0b759262868f60, job 145590350207, success. Actual fetched job log identifies SDK 10.0.402 and ZIP size 300755826 bytes, consistent with submission; older commit, no credit as current product regression. Local ledger-copy rollback path is not remotely accessible and is not VM restore proof.

## Gate reconciliation
| Gate | Disposition | Remaining prerequisite |
|---|---|---|
| Q0 | PARTIAL | Owner/rights, supported Windows scope, precise file ownership and write approval |
| Q1 | BLOCKED | Dedicated disposable guest, observed isolation, synthetic accounts and restricted transport; executable presence does not establish sandbox availability |
| Q2 | BLOCKED | Actual approved checkpoint restoration, pre/post synthetic digest equality and independent evidence copy |
| Q3 | PARTIAL | Host restore and inventory evidence accepted as limited; approved license/rights, full SBOM/notice, authenticated artifacts, CVE applicability |
| Q4 | PARTIAL | Host build evidence accepted as limited; qualified guest and paired baseline still required |
| Q5 | BLOCKED | Actual baseline and preapproved tolerances; single 71.86 s build observation is not budget evidence |
| Q6 | PARTIAL | Remote review completed for submitted scope; actual approvals, authenticated run evidence, privacy and guest evidence still incomplete |

All 198 actual qualification cases remain NOT RUN. Existing 32/46 prototype checks and 352 historical observations separate. Evidence index historical “A 신규 Windows 시험 0” is interpreted as qualification tests, not denial of this host build; this review distinguishes them without rewriting historical record. No new Windows command, exit code, product test or Codex invocation. W0 PARTIAL; W1 BLOCKED; adoption/integration HOLD; Phase 1 NO-GO. COD-WO30-B unchanged.

## Next execution task
IDPS-W0-GUEST: assigned Windows operator only after explicit approval. Establish a disposable licensed guest (do not treat Sandbox as a checkpoint-capable VM). Verify isolation and checkpoint restoration on exact authorized guest ID, using synthetic files and before/after hashes; record modification marker disappearance, actual commands, exit codes, hypervisor and guest build, sanitized evidence. No host feature enablement, existing VM restore, administrator elevation, security-policy change or real credentials without separate approval. If no suitable guest exists, report BLOCKED and required operator action, not PASS. Then Q3/Q4/Q5 owner and baseline evidence, scoped W1 authorization. No duplicate restore/build unless baseline changes or evidence needs replay.
