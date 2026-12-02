# GPT-WO30-04 — independent diagnostic golden fixtures

## PRE-FLIGHT
Owner GPT. Dependency GPT-WO30-03 COMPLETE. Allowed paths docs/development/** only. Handoff b7744d1577280d0ffb4a1c2f8191e70128f9e860; product f1d4e7a4872aca8d1114183840441d687a8b5c5e; QA e61db33834770e42940f39ccb6c1714944925c0c; main cfdd715faf33490118ebe91ebaa504c98119c1e8. Main advanced by two archive commits since the previous ledger; compare returned only three docs/chat-history paths. Product/QA heads unchanged. PRs #1–5 remain drafts/open; WO30 branch search exhausted and no Codex WO30 branch returned. PR #5 body is stale; queue and pinned files take precedence. No local checkout is available in this connector workflow. Existing draft handoff branch is used to preserve one queue; no main merge or product edits.

## Acceptance and results
40 explicitly labeled synthetic golden cases (10 categories × 4), plus 19 adversarial input/authorization boundaries. JS isolate execution of runCases(cases,classify): 59/59 PASS, 0 FAIL, 0 SKIP. Each category includes NORMAL, PROBLEM, UNKNOWN. No case can authorize execution. Expected labels were specified in scenario rows independently of evaluation of the oracle; not an external reviewer or real reference measurement. The oracle is a proposed review-only truth table over normalized synthetic observations, not a production classifier, measurement provider, threshold calibration, or security boundary. 100% coverage is a conservative fixture choice, not an established universal product standard. NORMAL is scoped to the scenario; not proof of whole-PC health. Unqualified references must not enter TP/FP/FN/TN; no precision/recall is asserted.

## Reuse of existing evidence
- WO30_WORK_ORDER B requires startup, cache, storage, memory, CPU, services, Windows updates, network, drivers and audio.
- Product SystemCareService.cs blob dda9302d4d64c9f0d5463cd8b73caed87a8de8da: startup 741+, memory 1579+, service 1646+, cache 1877+, DNS 1972–2023. CareFindingQualityGate.cs blob 8f94a722759238c7b0cfd11a199b7c980dfb3004: lines 21–23, 38–98; DG01–04 review candidates must not grant execution.
- WO10_INDEPENDENT_ACCURACY.md blob a8fb68db96ccfd2213fe1afc4944daf03ab94f1b and WO09_DIAGNOSTIC_ACCURACY.md blob a42d67e689e3cf8141fc04c16b107c64b3148102: workload execution does not qualify independent truth; CPU reference gaps and unqualified data excluded. Preserve existing test datasets; this set is supplemental.

## Product handoff and DG01–DG08 coverage
- DG01/DG02: G30–G32 and B01–B19 test scoped review-only policy, not C# reproduction. DNS timeout/probe error cannot establish cache cause. G30 is synthetic; actual cache-specific cause must be independently measured.
- DG03/DG04: B07–B09/B16/B19 reject stale, changed, conflicting or caller-asserted approval. All results canExecute=false. Real issuance/consumption, dispatcher, general RiskAccepted and concurrency checks remain required.
- DG05: auto-apply while IsBusy and UI lifecycle must be tested in actual product; do not activate it before DG01–04 are fixed. DG06: hung command, cancellation, deadline and bounded output tests remain required. DG07: missing/unknown observations must not become healthy; fixtures test unknown classification, not the actual health scorer. DG08: mixed action success/failure/cancellation and rollback result tests remain required; oracle performs no actions. These four product behavior cases are tracked in product-test-plan.json and NOT TESTED.
- Map raw provider measurements to typed signals using a separately reviewed adapter. Verify target identity, provenance, independent reference and aligned windows. Run isolated Windows trials, freeze expected labels before execution, retain raw reference evidence. Do not derive labels from product outputs. If no independent reference is qualified, classify UNKNOWN. Do not weaken existing tests or assert actual accuracy from synthetic agreement.

## Reproduction and evidence
- cases.json: 40 golden and 19 boundary cases. oracle.mjs: pure reference evaluator. run.mjs: Node replay runner (not executed here). results.json: actual JS isolate results; no process exit code available in isolate, no Node invocation claimed. product-test-plan.json: future C# / Windows scenarios.
- Replay: node docs/development/evidence/wo30-04/run.mjs. Existing 344 QA tests unchanged, not rerun. Actual C# product and Windows/hosted CI NOT TESTED. Git publication verified separately.

Independent fixture preparation COMPLETE. Actual diagnostic accuracy, product fixes and integration remain NOT TESTED/HOLD. Phase 1 NO-GO. GPT-WO30-05 next; GPT-WO30-02 remains PARTIAL; COD-WO30-B requires separate ownership and real product regression.
