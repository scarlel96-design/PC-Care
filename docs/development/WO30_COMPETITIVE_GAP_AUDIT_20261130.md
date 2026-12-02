# GPT-WO30-09 — competitor evidence refresh and A01–A12 gap ledger

## PRE-FLIGHT
Owner GPT. Dependency GPT-WO30-01 COMPLETE. Handoff d3862d8eeb199cdbcc99df594071e447b4947cbd; product f1d4e7a4872aca8d1114183840441d687a8b5c5e; QA e61db33834770e42940f39ccb6c1714944925c0c; main cfdd715faf33490118ebe91ebaa504c98119c1e8; historical competition PR #4 8fb37eccef5a829b162fd34bdc3473ccc098a4f5. Refs unchanged; all PR #1–5 draft/open; separate Codex WO30 branch not found. Allowed paths docs/development/**. This is a supplement to PR #4, not a rewrite of its historical ledger; no product/QA or PR #4 branch edits. No release or merger approval.

## Evidence chronology
PR #4 records initial 277 PASS, 0 FAIL, 0 SKIP (9533e3888db13291f48e7cdd96ce84ac14c30991). Preserve that result as historical. Hardened QA e61db33834770e42940f39ccb6c1714944925c0c reports 277 + 21 reproduced + 46 new = 344 PASS, no FAIL/SKIP; handoff QA_REVALIDATION_20261130 records 344 re-execution and 60 matching files. Separate 59 synthetic diagnostic and 81 synthetic recovery cases, not additions to the 344 QA suite. WO29 historical Windows: app 1445 PASS/0 FAIL/111 SKIP; SecurityLab 36 PASS; no new Windows execution. Offline integrated QA 4 PASS/1 WARN/8 SKIP; HOLD. No aggregate test count implying full product coverage.

## Scoped competitor refresh
Official public documentation/repository pages checked 2026-11-30; historical WO28 pinned license and comparison documents re-read. See external-sources.json for exact URLs, observations and reuse restrictions. Public feature statements are not verified binary behavior. No competitor app was executed, no benchmark against competitors, no third-party code/rules/driver/binary adopted. No comparative superiority or equivalence asserted.
- Cryptomator and VeraCrypt: distinguish recovery credentials, header/metadata recovery and verified data extraction. PC-Care already has independent read-only export.
- BleachBit and WinUtil: compare declarative selection, preview and change/restore UX. Do not import arbitrary actions or treat a restore point as guaranteed rollback.
- SDelete, ShredOS and Blancco: separate logical file Clear from device-level assurance, report verification scope and errors. No new destructive function authorized.
- WPR/WPA, Process Lasso, WizTree: measure cause and response, avoid claimed speed rankings. Use independently qualified reference and incremental candidate observation.
- CCleaner and Microsoft PC Manager: public health-check/cleanup workflows are design references only. No claim of matching functionality.
- PowerToys: historical WO28 source reference and pinned MIT license preserved; current header fetch failed. No new source-level assertion.
- REA: official latest 6.10.1 (2026-11-20), release commit 8bb01b5 short; release notes cover evidence subject identity revision and package metadata expansion. Current main MIT license observed. Product benchmark retains historical 6.7.0 pin, prior verified tarball and synthetic MCP/CLI evidence; no upgrade or REA execution this task. Do not redistribute external analyzers based on REA's license. Automated post-release monitoring remains separate.

## A01–A12 current implementation mapping
### A01 — P0 / EXTEND_EXISTING
- Evidence: UpdateTransaction.cs / RecoveryReconciliation.cs / CareRollbackService.cs; WO30-05
- Existing: Existing updater transaction and recovery checks; quarantine contract differs.
- Remaining: Shared descriptor and trusted adapter; keep native journal; verify cancel/crash/unknown content.
- Reference: WinUtil restore-point workflow; not equivalent to per-file recovery.
- Proposed owner: COD-WO30-B/A

### A02 — P1 / EXTEND_EXISTING
- Evidence: EtwCollector.cs 89f4e31477fa7fb3d0395532a90c359600b458c6; WO08_ETW_LOSS_ANALYSIS; WO10_INDEPENDENT_ACCURACY
- Existing: ETW, bounded profiles, loss accounting and fallback exist; qualified CPU references 0/12 in historical WO10.
- Remaining: Bounded flight-recorder extension only after independent WPA reference and lost-event accounting; measure overhead.
- Reference: WPR/WPA; Process Lasso responsiveness as functional reference, not benchmark.
- Proposed owner: COD-WO30-B

### A03 — P0 / CORRECT_EXISTING
- Evidence: CareFindingQualityGate.cs 8f94a722759238c7b0cfd11a199b7c980dfb3004; WO30-03/04
- Existing: Structured evidence partly present; DNS branch and natural-language criteria flagged; 59 synthetic cases not C# proof.
- Remaining: Typed evidence, expiry, target-bound approval, dispatcher checks, actual golden references; no auto-action on unknown.
- Reference: WinUtil explicit preset choices; BleachBit preview separation.
- Proposed owner: COD-WO30-B

### A04 — P0 / QUALIFY_AND_EXTEND
- Evidence: SignedPackage.cs / BuildPublisherTrust.cs / WO30-06
- Existing: Authenticated v2 package implementation exists, production pins empty; v1 build and staging concerns.
- Remaining: Actual artifact inspection, locks/SBOM, provenance, v2 issuance, rotation/revocation; keep trust fail closed.
- Reference: TUF specification; no compliance assertion.
- Proposed owner: COD-WO30-A/E

### A05 — P1 / EXTEND_EXISTING
- Evidence: tools/SmartPerformanceDoctor.VaultRecovery/Program.cs cf979b9f87b611ebf9cc9eba15738346fd07be63; WO29_REBOOT_VAULT_EXTRACTION
- Existing: Existing standalone standard-user read-only export for lab v4/v5; 33 reopen checks x 4 synthetic files historical; not reboot.
- Remaining: Separate credential recovery from data recovery, verify extraction and backup generations; keep AV3 false.
- Reference: Cryptomator recovery key and VeraCrypt header recovery are different formats and semantics.
- Proposed owner: COD-WO30-C

### A06 — P1 / EXTEND_EXISTING
- Evidence: StorageInventory.cs 66948aa8fda5ff386092231d00792385d971ba89; WO17_STORAGE_INVENTORY
- Existing: Read-only UserTemp/isolated inventory, 512 entry budget, exact identity, preview and missing reasons exist.
- Remaining: USN incremental candidate with journal continuity/overflow fallback; do not claim no USN elsewhere from selected search; revalidate identity; no production cleanup activation.
- Reference: WizTree MFT reading and Windows USN API; no speed comparison.
- Proposed owner: COD-WO30-B

### A07 — P1 / QUALIFY_EXPERIMENT
- Evidence: WO29_HISTORY_ALLOCATION; HISTORY_ALLOCATION_RESULT.json d13730adec87ec42407f2a32717ba207fea5a1c7
- Existing: Isolated buffer reuse not selected in production; all 84 selected medians match; timing varies.
- Remaining: Repeat strict ACL and realistic hardware trials; preserve all native identity checks; no speed gate from historical medians.
- Reference: WPR/WPA and Process Lasso measurement goals only.
- Proposed owner: COD-WO30-D

### A08 — P1 / EXTEND_EXISTING
- Evidence: DriverAudioSystemRepairIntelligenceService.cs f9819230d1e44ca906056761af8c39e67058c1d7; WO10
- Existing: PnP, driver and endpoint/service repair plans already present; DPC/ISR reference qualification remains absent.
- Remaining: Correlate actual playback and latency, verify pre/post and safe rollback, no age-only driver replacement.
- Reference: CCleaner Driver Updater provides functional comparison; no vendor superiority.
- Proposed owner: COD-WO30-B

### A09 — P1 / QUALIFY_EXISTING
- Evidence: SecureDeleteCenterPage.xaml / DevicePurgeCenterPage.xaml.cs 5e062eac776b6e62ae68cb2ad54102198c8887b0; WO30-08
- Existing: File Clear and separate device analysis/approval paths exist; product media assurance unqualified.
- Remaining: Evidence must specify scope, device, method, verification failures and uncertainty; use synthetic or approved isolated media; no expanded executor scope.
- Reference: SDelete scope limitations, NIST 800-88r2, ShredOS, Blancco verification.
- Proposed owner: COD-WO30-A/B

### A10 — P2 / EXTEND_EXISTING_DEFER
- Evidence: EmbeddedLocalAiEngine.cs 9affb3caaaa5cee3699220e0b7fd977be2ef44f6; OpenSourceLlmInferenceService.cs b864f4843427debc4824d2bb2cea9b58bd24e9ee
- Existing: Embedded keyword heuristic already produces summaries and fixed confidence, inference service delegates to embedded implementation; not proof of model inference.
- Remaining: Label as heuristic, handle negation/missing data, calibrate or remove numerical confidence; optional LLM explanation only after P0; no execution authority.
- Reference: No third-party runtime/model adoption in this task.
- Proposed owner: separate approval

### A11 — P1 / EXTEND_EXISTING
- Evidence: ModuleRegistry.cs 199d1c89c6a89dfe500589abd4e14b95b1d448a0; DiagnosticLifecycle.cs 84f8d73beda9745dcdc045853e6cbc482a07bf80
- Existing: Module descriptors and diagnostic leases/cancel/complete exist; general isolation/resource lifecycle not demonstrated.
- Remaining: Extend existing registry with bounded lifecycle contract; no duplicate plugin engine; test ownership/cleanup.
- Reference: PowerToys historical module interface; current header fetch failed, retain prior pinned license evidence.
- Proposed owner: COD-WO30-B

### A12 — P1 / EXTEND_EXISTING
- Evidence: MacDesignTokens.xaml / PccDesignSystem.xaml / AnimationDirector.cs; WO30-08
- Existing: Existing design tokens and progress smoothing; 9/14 color pair candidates, 32 GUI cases unrun.
- Remaining: One semantic theme/motion policy, truthful statuses, keyboard/focus/DPI; preserve safety and current design.
- Reference: Microsoft PC Manager and CCleaner health check as public workflow references; no rendered comparison.
- Proposed owner: COD-WO30-C

This is a selected-source gap mapping, not a complete repository-wide absence proof. Prior WO30 audits and actual current product source were reused. All candidates require separate authorization and regression.

## Raw historical performance reanalysis
Source blob d13730adec87ec42407f2a32717ba207fea5a1c7; build source 6682a27f4e56fd497f81217292fa6ad1d30658a2. 36 historical observations; seven sizes; six repeats per arm at 4096, two per arm at smaller sizes. All 36 process exit codes zero, but zero-transaction state is InstallationUnattested; exit code is not verification. Recomputed six metric medians per arm and size: 84/84 exact match. JavaScript isolate arithmetic on raw rows, not new execution of Windows benchmark.
| Transactions | Allocated bytes change | Elapsed median change | CPU median change | Peak sampled working set change |
|---:|---:|---:|---:|---:|
| 0 | -31.45% | -0.89% | 50.00% | -0.57% |
| 1 | -29.21% | 0.13% | 34.29% | -1.70% |
| 10 | -34.13% | 3.81% | 0.00% | -5.10% |
| 100 | -35.88% | 24.42% | 17.51% | -5.99% |
| 500 | -36.51% | -0.19% | -2.68% | -8.02% |
| 1000 | -36.55% | -1.76% | 0.33% | -10.36% |
| 4096 | -36.64% | -9.25% | -10.21% | -1.27% |
4096: cumulative allocations 3,012,904,692 -> 1,908,865,628 bytes (-36.64%); peak sampled working set 145,647,616 -> 143,800,320 bytes (-1.27%); elapsed median 88,533.9141 -> 80,346.9772 ms (-9.25%). Native identity calls historical summary 1,003,935 per arm; peak handles 12,574 unchanged, handles-after median 272. Both arms' elapsed time trends downward; 100 transaction median +24.42%, 10 +3.81%, 1 +0.13%. No consistent speed improvement proven. strictAcl=false in historical experiment; ProductionSelected=false. Require qualified actual strict-ACL and realistic-device repeated comparison before adopting. Retain raw data, phase overlap and environmental caveats; no claim of current startup time or RAM reduction of 36.64%.

## Priority and disposition
P0 A01/A03/A04 first, including actual product fixes and real release prerequisites. P1 A02/A05–A09/A11/A12 extend existing functions instead of duplicate implementation; A10 optional defer. Existing 12 architecture items mapped; no new product work approved. Independent scoped comparison, gap mapping and historical numerical recalculation COMPLETE. Actual cross-product runtime, licensing of every transitive component, Windows performance, binary analysis and actual product qualification NOT TESTED. No full market survey; domestic commercial vendors and Veeam not rechecked in this scope. Integration HOLD; Phase 1 NO-GO. Next GPT-WO30-10; two prior PARTIAL tasks remain open.
