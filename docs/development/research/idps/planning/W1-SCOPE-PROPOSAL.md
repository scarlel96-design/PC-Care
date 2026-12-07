# W1 — exact first-slice scope proposal (UNAPPROVED)

2026-12-07 KST. Product reference c9b84397f0dee2a3dc5f68888a7fa93304913aed. Additive pure contract/projection proposal within existing Windows-targeted diagnostics assembly. No product code created. Build compatibility unverified. Preserve Q0–Q6 and existing regression.

| Proposed new path | Responsibility |
|---|---|
| `src/SmartPerformanceDoctor.Diagnostics/Idps/ObservationContracts.cs` | Typed observation DTOs, source/window/lifetime/status; no execution permission |
| `src/SmartPerformanceDoctor.Diagnostics/Idps/ObservationHealth.cs` | Fail-closed health, unknown, loss, stale, bounded counters |
| `src/SmartPerformanceDoctor.Diagnostics/Idps/AssetMetadataProjection.cs` | Allowlisted synthetic asset metadata projection; no secrets or command lines |
| `src/SmartPerformanceDoctor.Diagnostics/Idps/ObservationSnapshotAdapter.cs` | Project supplied DiagnosticSnapshot, nullable native loss and bounded identity; never start collector |
| `tests/SmartPerformanceDoctor.Tests/IdpsObservationContractTests.cs` | Pure valid/invalid/unknown/loss/privacy/identity fixtures; no Windows calls |
All five paths absent in inspected product and QA trees. Verify implicit SDK compile inclusion on approved build; not proven. No existing source/test/project/package/App/UI/CI/vault/Aegis/update changes. No registry/file/process enumeration, policy writer, new service, new dependencies or external telemetry. Native sensors and real browser/AI discovery need later scoped approval. No continuous protection claim.

## Owner and Windows operator requirements
Confirm product rights and distribution scope. Record named implementer, exact five-file allowlist or approved revision, existing owner coordination, clean product checkout and separate branch. Approve implementation and separately approve Windows operations. Do not supersede COD-WO30-B. Establish dedicated disposable Windows guest/build, synthetic identities, isolation from production data and external egress, checkpoint, actual restore, synthetic before/after hashes and independent evidence copy. Use existing WO29/WO21/WO24 guidance only after operator review; observed checkpoint or RestoreExecuted alone is insufficient. Authenticate artifacts, resolve SBOM/notice/CVE and measure baseline before approving performance tolerances.

## Acceptance after approved entry
Preserve existing WO07/WO08/WO10 and applicable full regression. Test valid, missing, malformed, stale, loss, ambiguity, unexpected fields, privacy and cancellation. Verify no execution authority or AV3 changes. Use V01/V02/V14/V15 and original applicable case predicates; pure fixtures do not qualify 198 actual cases. Record exact commands and actual exit codes only after execution. Stop on safety failure and preserve evidence; revert only approved branch changes. W0 remains PARTIAL and W1 BLOCKED until entry evidence is complete.
