# W0 — owner acceptance and first implementation scope

2026-12-07 KST. UNAPPROVED; template and explicit pending decisions. [Readiness](../evidence/W0-READINESS-20261207.md), [handoff](R05B-HANDOFF.md), [final research](../integrated-research/FINAL-RESEARCH-REPORT-20261207.md). Do not interpret this template as signed authorization.

| Decision | Required owner record | Current value |
|---|---|---|
| Distribution rights | Owner-approved product license or documented private-use/distribution authority and dependency obligations | UNSET; do not infer public domain |
| Execution owner | Named authorized Windows operator and accepted scope | UNASSIGNED |
| Reference source | Recheck product SHA, clean checkout, artifact identity; record divergence | Proposed c9b84397f0dee2a3dc5f68888a7fa93304913aed |
| Scope | Exact supported Windows editions/builds and excluded environments; test guest only | UNSET |
| W1 write paths | Exact file allowlist, existing owner relinquishment/coordination, work branch, rollback | UNSET; no writes authorized |
| Test environment | Disposable guest ID, isolation proof, synthetic fixtures, no host data access, no production egress | UNVERIFIED |
| Recovery | Checkpoint identifier, restore demonstration and before/after synthetic data integrity | UNVERIFIED |
| Supply | Approved authenticated artifact, resolved SBOM/notice, CVE applicability and issuer policy | UNVERIFIED |
| Baseline | Actual source/artifact, OS/provider, hardware and paired workload metrics | UNMEASURED |
| Budget | Approved predeclared performance/coverage tolerances, sample size and method | UNSET |
| Evidence | Sanitized evidence manifest, independent reviewer, signed approval reference | UNVERIFIED |

## Proposed first W1 scope
Implement only M1 inventory/capability and M2 event/health adapters in a separately approved product work item. Prefer existing TraceEvent 3.2.8 and typed metadata. Standard-user read-only, bounded buffers, explicit unsupported/unknown/loss, process birth identity and evidence expiry. No policy writer, arbitrary command bridge, secret DB parsing, external telemetry, new service/driver or new dependency. Do not expand Aegis or existing update execution authority. Do not change existing CI or regression. Derive exact source paths after call graph and ownership review; candidate list in readiness report is read-only evidence, not approved allowlist. Existing COD-WO30-B owns product diagnosis/execution and remains separate.

Acceptance after authorization: V01 discovery and boundary, V02 health/loss/lifecycle, V14 privacy, V15 regression; applicable original per-case predicates and nine zero-violation safety counters. For observation, report emitted/observed/lost/unknown rather than asserting prevention. Use original 198-case ledger; no skipped tests by default. Stop and preserve evidence on safety failure; restore only verified own state or guest checkpoint. No production GO.

## Next actions
1. Product owner: confirm rights and supported scope; assign Windows owner; approve exact W1 boundaries only after W0 prerequisites.
2. Windows owner: establish isolated disposable environment and restore evidence before any candidate execution.
3. Product owner and reviewer: authenticate baseline artifacts and approve measured workload/threshold contract.
4. Reviewer: reconcile Q0–Q6 evidence, record decision and report W0 PASS only with complete applicable proof.
5. Start W1 only after separate scoped authorization and verified entry conditions.

User can authorize preparation now without authorizing changes to the daily-use host. No actual VM or license selection was made here. No product code or test execution. Existing six AV3 flags remain closed.
