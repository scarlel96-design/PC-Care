# GPT-WO30-05 — common recovery transaction contract (PROPOSED)

## PRE-FLIGHT
Owner GPT. Dependency GPT-WO30-01 COMPLETE. Allowed paths docs/development/** only. Handoff ae9a16aca9cef919e2dfb3c24b49f5ebd1a97600, product f1d4e7a4872aca8d1114183840441d687a8b5c5e, QA e61db33834770e42940f39ccb6c1714944925c0c, main cfdd715faf33490118ebe91ebaa504c98119c1e8. All three baseline refs unchanged. PR #1–5 open/draft, separate Codex WO30 branch search returned none. No local product checkout. Use existing handoff draft branch, preserve product ownership. Do not modify AV3 flags, CI, source or release gates.

## Existing implementation and gap analysis

| ID | Verified source at product SHA | Existing contract | Proposed extension / limitation |
| --- | --- | --- | --- |
| TX01 | UpdateTransaction.cs L9–59, 68–80 | Stage, identity, hash, backup, mutation and cancellation fields; explicit fault points | Preserve native updater state and receipts. Map only to common lifecycle; do not replace its journal. |
| TX02 | RecoveryReconciliation.cs L12–57, 59–107 | Read-only reconciliation; trusted journal, signed package, pinned handles, backup/identity verification, UnknownContent; lock deferral | Common observation interface. CanRequestRecovery is not execution authorization. Never overwrite unknown or process partially trusted batch. |
| TX03 | RecoveryPlanner.cs L6–52 | PlannedOnly, ReviewOnly/Blocked, DryRun false and zero mutations | Keep planning isolated. New execution service requires independently verified action-specific authorization, not plan status. |
| TX04 | CareRollbackService.cs L16–48, 51–95, 115–141 | Quarantine records contain paths/length/hash; verifies current bytes for modern record, refuses overwrite; legacy map fallback; File.Move then journal update | Candidate gap: no file/root identity, authenticated journal, operation lock, explicit pre-restore durable intent or post-move hash in this class. Legacy fallback can use mapping without modern hash. Verify callers and actual boundaries before declaring vulnerability. No change to legacy path in this work. |
| TX05 | UpdateRecoveryCoordinator.cs Inspect/Reconcile/LaunchElevatedRecovery/LaunchLegacy | Distinct launch status, existing strict ACL and bootstrap paths; legacy request checks consent/backup | Launch is not completed restore; UAC cancel is distinct; preserve trusted bootstrap and existing approval revalidation. |

Source blobs: UpdateTransaction.cs c28314ea2f1cddce096e171071e5b6cb74a725fe; RecoveryReconciliation.cs 3daaedc604e9a5f4288d0ee5491c01615817a5e0; RecoveryPlanner.cs 3a2be0075056b1a1b6fb14585859f45b5f763d5c; CareRollbackService.cs 423570c606e888d951e5aac9363d37c8f571b6b0; UpdateRecoveryCoordinator.cs 33c2fcc153335459dae220ad882d8575a8f29b3a.

## Proposed shared contract A01 (not production approval)
1. Define a typed descriptor: action, target identity, owner, scope, policy revision, expected pre/post state, rollback capability, evidence digest, deadline. Bind approval to these exact fields. Revalidate at execution boundary under exclusive operation lock. Keep issuer/consumer trusted; caller booleans are not credentials.
2. Adapter maps lifecycle to native subsystem. Do not migrate existing journals in place. Updater retains publisher verification, signed scope, ACL, same-volume and attestation requirements. Planner remains read-only. Quarantine uses a separate adapter, not updater privilege. AV3 and secure deletion excluded. Irreversible actions require separate approved contract and never claim rollback.
3. Record authenticated durable intent and verified pre-state before first mutation; record per-action intent before each subsequent write. Validate opened identities and boundary before and after each step. Use no-overwrite publication and verify result. Journal persistence failure blocks the next mutation. Physical durability requires actual storage qualification.
4. On cancellation before mutation, prove no mutation before reporting cancellation. After mutation stop new work, retain evidence, reconcile under lock. Never infer safe rollback from cancellation alone. Record apply/recovery mutation attempts separately from bytes verified.
5. Observe all targets before proposing recovery. Unknown content, identity mismatch, untrusted journal or scope, conflicting destination, invalid backup or multiple pending transactions block the whole modeled batch. Sharing violation is deferred; retry requires fresh observation. Original verified means no copy; updated verified existing file may be reviewed for backup restoration; verified new file may be reviewed for removal; absent new file needs no write. No model output grants authority.
6. Persist rollback intent before restoration; preserve unknown content and backups. Verify each restored target and final durable receipt before marking Restored. Reconcile a crash during restoration; no automatic replay of an uncertain write. Keep status for partial failure, cancellation and manual review independent of overall batch completion.
7. Use bounded histories and explicit coverage; do not use a fixed count as an OS guarantee. Retain audit logs and distinguish verified original bytes from successful apply. Common status does not establish actual improvement.
8. Keep native commit attestation, protected storage, actual OS privileges and trusted publisher checks mandatory where applicable. Authenticode purchase exclusion does not weaken those gates.

## Lifecycle mapping
PLANNED -> PREPARED -> APPLYING -> VERIFYING -> COMMITTED; failures after preparation -> RECOVERY_REQUIRED -> ROLLING_BACK -> RESTORED or RECOVERY_REQUIRED. Read-only reconciliation can return ORIGINAL_VERIFIED_PENDING, RECOVERY_REQUIRED, DEFERRED or MANUAL_REVIEW. Native original-state verification is separate from restored content and successful update. The reference model deliberately does not implement direct conversion of ORIGINAL_VERIFIED_PENDING to terminal state: native durable disposition must decide. Terminal states cannot reopen by model event. A new authorized transaction needs new identity. Restart uses durable records and fresh observation, not prior in-memory state. States are semantic projections, not exact UpdateStage or wire schema values.

## Existing evidence and regression obligations
WO11_RECOVERY_TRANSACTION.md: synthetic quarantine; exclusive lock, Prepared before rename, exact identity/hash, separate final deletion consent. Local same-owner key and physical durability limitations remain.
WO10_RECOVERY_EXECUTION_DESIGN.md: test executor is not product executor.
WO27_RECOVERY_DISPOSITION.md: distinct apply/recovery mutation flags, clear/persist pre-mutation marker before restoration, OriginalStateVerified not successful update.
WO29_INTERNAL_RECOVERY_CRASH.md: 26 read-path interruption cases historical, unknown content retained. WO29_CROSS_VOLUME_DURABILITY.md: two experimental approaches, production PUBLISH-SAME-VOLUME-REQUIRED retained.
Do not reinterpret any prior test as new execution. Product integration tests must prove adapters preserve all native invariants, including cancellation, legacy map provenance, reparse/ACL/file identity, exclusive lease, stale approval, journal fault, final receipt, actual process crash/reboot, batch partial failure and power interruption. Existing 344 QA tests and 59 diagnostic fixtures unchanged and not rerun.

## Actual synthetic execution
48 transition cases and 25 reconciliation cases; 73/73 PASS, 0 FAIL, 0 SKIP. Expected results declared in fixture rows independently of evaluation. Executed runCases in JavaScript isolate; no OS process exit code. Node replay provided but NOT RUN. Model is pure and never performs file, registry or privileged operations, never grants execution. It does not implement journal authentication, physical durability, actual file locking, atomicity, complete crash-sequence exploration, or actual product adapter. All booleans are synthetic evidence assertions, not trusted authorization. Product compatibility is design mapping only, not executed integration proof.

Replay: node docs/development/evidence/wo30-05/run.mjs
Evidence: cases.json, reference-model.mjs, run.mjs, results.json in evidence/wo30-05/.
Independent design/fixture task COMPLETE; product implementation PROPOSED; real C#/Windows, hosted CI and full checkout NOT TESTED. Integration HOLD / Phase 1 NO-GO. GPT-WO30-06 next. GPT-WO30-02 remains PARTIAL.

## Follow-up review

Initial 73/73 result is retained in commit ab8b7a8cfe2f7ddace0323adf7a26071be8e9436. Static predicate comparison found two fail-open synthetic preparation inputs: unspecified AV3 flag and unspecified publisher applicability. Require explicit AV3=false and a verified, explicitly typed publisher-applicability policy in both prepare/apply. A policy that excludes publisher verification must be established by the actual trusted adapter, not the caller. Added eight boundary cases; final rerun 56 transition + 25 reconciliation = 81 PASS / 0 FAIL / 0 SKIP in JS isolate. No execution authority, product execution or Node replay. The source of truth for the final count is results.json. This correction does not implement trusted policy binding across events; real adapters must bind the policy revision and verify independently.
