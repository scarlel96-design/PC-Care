# Codex / qualified Windows owner handoff
Product f1d4e7a4872aca8d1114183840441d687a8b5c5e; QA e61db33834770e42940f39ccb6c1714944925c0c; docs/gpt-development-handoff-20261130. Read AGENTS.md, START_HERE.md, STATE.json and WORK_QUEUE.json. Refresh refs; establish exact approved ownership/allowlist and clean separate branch before edits. No default-main assumption.

## COD-WO30-A — Deployment and trust (P0, BLOCKED_PENDING_ENVIRONMENT)
Evidence: SC06–SC10, A04/A09.
Acceptance: Verify isolated guest/SID, supported unsigned and authenticated boundaries, release artifact dev/test key exclusion and test profile exclusion, v1/v2 issuance, UAC rejection and approved privileged restore.
Prohibitions: No purchased Authenticode requirement; no trust bypass, test root promotion or unknown overwrite.

## COD-WO30-B — Diagnostics and recovery (P0, PENDING)
Evidence: DG01–08, A01/A03, 34/59/81 fixtures.
Acceptance: Claim exact product/test paths. Reproduce DG01–04; implement typed evidence and trusted issue/consume. Keep DG05 auto apply disabled pending safety. Test DG06–08, 40 golden +19 boundary cases, transaction adapters, cancellation, partial failure, original preservation.
Prohibitions: Do not treat synthetic oracle as authorization; preserve native journal and existing tests.

## COD-WO30-C — Windows qualification (P0, BLOCKED_PENDING_ENVIRONMENT)
Evidence: WO29 readiness, A05, GUI matrix.
Acceptance: Verify checkpoint rollback and SID; actual install/scan/exit, preview, permitted recovery, UAC rejection, reboot, v5 extraction with hashes; 40 GUI scenarios (GUI01–32 plus GUI33–40; all NOT TESTED); physical interruption only on qualified fixtures.
Prohibitions: No live user files or AV3 writes; process termination is not reboot/power loss.

## COD-WO30-D — UI improvements (P1, PENDING)
Evidence: UX01–18, A12, R02–R05 acceptance contracts.
Acceptance: Claim UI paths; reproduce status issues; improve focus, labels, layout, contrast, theme, reduced motion, truthful progress. Coordinate C for GUI tests.
Prohibitions: No navigation-driven authorization, secret exposure or safety weakening.

## COD-WO30-E — SDK, CI and performance (P0, PENDING)
Evidence: 64 locations, SDK A/B, SC01–05/10, A07.
Acceptance: Acquire full checkout and run strict QA with genuine inputs; controlled A-B-B-A same materials; inspect compiler/analyzer; locked restore, dated advisory scan, SBOM/provenance in coordination with A; repeat strict ACL history experiment.
Prohibitions: No analyzer suppression, fake approval, automatic historical workflow edits or performance claims on partial evidence.

Resolve environment/ownership first. P0 A/B/E isolated work, C qualified guest, D after safety contracts. No implicit parallel write permission. Use checkout-inputs and WO30_CHECKOUT_QA_20261130.md for strict QA; evidence/wo30-03/04/05 for expected outcomes, not actual C# results; 06 inventory, 07 compiler coordinates/A-B plan, 08 GUI matrix, 09 gap and performance ledger. No duplicate research instead of execution.
Submit exact source/parent/diff, allowlist, reproduction and regression, commands, environment, exit codes, PASS/FAIL/SKIP, raw evidence hashes, CI URL, rollback plan, remaining risks. Read back remote. Required product reports: docs/rework/WO30_EXECUTION_REPORT.md, WO30_FEATURE_QUALIFICATION.md, WO30_UNSIGNED_DEPLOYMENT.md, docs/rework/evidence/wo30/. Distinguish original verified from restored, launched from completed, safe candidate from authorized, logical Clear from physical assurance. Keep unknown data, AV3 false, same-volume and authenticated boundaries. No main merge. Independent review and explicit approval required. NO-GO/HOLD.

R06 supplement: reuse the 49-case unchanged regression and 14 deterministic new cases; six metadata cases corrected in the fixture candidate. Never treat mutable collector records as authorization. COD-WO30-A/E must verify actual artifacts, trusted evidence ingestion, authenticated issuer/current-run binding, restore, advisory and SBOM. Prototype is not production qualification. Remaining XAML review completed by R01; historical note superseded.

R01 UI supplement: UX11–18 and GUI33–40 in docs/development/WO30_UI_ACCESSIBILITY_R01_20261130.md. Cumulative 39/39 View XAML reviewed; actual GUI01–40 NOT TESTED. Prioritize UX14 mutation boundary, UX15 stale confirmation and UX17 diagnostic bundle privacy. Preserve all authority gates; do not claim runtime proof. Reuse prior UX01–10 and GUI01–32.

R02 supplement: docs/development/WO30_AEGIS_OBSERVATION_R02_20261201.md. GUI36 observation must not provision, repair quorum, regenerate baseline, write policy/report, change global trust or request restore. Separate background authority. Use synthetic contract only as reference; do not treat it as authorization. Preserve existing authentication and data safety.

R03 supplement: docs/development/WO30_REPAIR_CONSENT_R03_20261201.md. Reuse DG/TX; validate dry-run protocol before apply, target-bound consent, request correlation, unique operation IDs, truthful cancellation and verified terminal results. Preserve native helper defenses. GUI37–38 remain NOT TESTED.

R04 supplement: docs/development/WO30_ERROR_BUNDLE_R04_20261201.md. GUI39 requires explicit scope, structured projection, native identity, exclusive staging, no overwrite and separate sharing consent. Linux synthetic file reference only, no actual ZIP or Windows qualification. Preserve original data and existing authorization.

R05 UI preparation closeout: docs/development/WO30_UI_CLOSEOUT_R05_20261201.md. Preserve GUI01–40 as NOT TESTED; use R02–R05 acceptance contracts, prioritize UX14/15/17 and keep historical Final Lock distinct from current release qualification. No product authority.

R01 consolidated reconciliation: docs/development/WO30_EVIDENCE_RECONCILIATION_R01_20261201.md. Current acceptance requires both GUI matrices and native evidence. 02/06/10 remain PARTIAL. Original 49 collector regression counted once in current 63; historical source pins retained. No automatic merge or approval.

CsWinRT R01 candidate: docs/development/WO30_CSWINRT_CANDIDATE_R01_20261201.md. 64/64 known historical locations after advisory union, no promotion to HIGH; 32/32 lexical controls, one new unmatched candidate, no semantic or held-out accuracy. Reuse as a reference only; current QA unchanged, controlled A/B required.


CsWinRT R02: WO30_CSWINRT_ADVERSARIAL_R02_20261202.md. Reuse exact R01 advisory only; 32 original controls reexecuted, 28 new probes demonstrate limitations (6 match, 8 excess, 9 miss, 5 unresolved). Require project-aware semantic binding and independent compiled controls before integration. No HIGH promotion, no product or QA changes. SDK A/B remains NOT RUN.
