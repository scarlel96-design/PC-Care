# IDPS-W0 — bounded source-scope and VM handoff review

2026-12-07 KST. GPT documentation only. Base 2758f9c2451747d259ea6c6e9032f226ee366409; product c9b84397f0dee2a3dc5f68888a7fa93304913aed. W0 PARTIAL, W1 BLOCKED, integration HOLD, Phase 1 NO-GO. COD-WO30-B ownership unchanged. [Preflight](W0-SCOPE-PREFLIGHT-20261207.md), [exact first slice proposal](../planning/W1-SCOPE-PROPOSAL.md).

## Actual checks
Eight selected source/evidence blobs match the non-truncated product tree. QA equality is not qualification.
| Path | Product blob | Same QA |
|---|---|---|
| `src/SmartPerformanceDoctor.Diagnostics/EtwCollector.cs` | 89f4e31477fa7fb3d0395532a90c359600b458c6 | true |
| `src/SmartPerformanceDoctor.Diagnostics/PerformanceCollector.cs` | 46f36391c01f6ccd116fb43c742de68494b6ef90 | true |
| `src/SmartPerformanceDoctor.Diagnostics/Contracts.cs` | 1ca836d182b17114495c7472699e2d6ebea87dac | true |
| `src/SmartPerformanceDoctor.Diagnostics/ProcessIdentityRegistry.cs` | 00791f101fbe98db48f8f31c9533cb790ae7273a | true |
| `src/SmartPerformanceDoctor.App/Services/SystemCare/StorageInventory.cs` | 66948aa8fda5ff386092231d00792385d971ba89 | true |
| `src/SmartPerformanceDoctor.App/Views/PerformanceDiagnosticsPage.xaml.cs` | ee5372fa0a86fc58a9c8308c3504ef2395677d24 | true |
| `docs/rework/evidence/wo29/VM_ENVIRONMENT_RESULT.json` | 2000178206e998980eb41ab735c64d4471371edf | true |
| `scripts/wo24-checkpoint.ps1` | 9c467a06ac33efef0d9293ef1961dafde4e08da3 | true |
Connector JS assertions: {"trees":true,"pins":true,"privilege":true,"finite":true,"loss":true,"identity":true,"storage":true,"ui":true,"vm":true,"restore":true,"absent":true}. All 11 passed. Initial larger batch exceeded tool call limit; no successful checks or publication from that batch are counted. Reduced batch verified the selected eight exact pins. No shell/OS exit code, C# build, test, VM execution, new runtime credit or Codex. Other files read earlier in this session are contextual evidence only.

## Design corrections
- EtwCollector.Start requires TraceEventSession.IsElevated(); otherwise PermissionDenied. W1 first slice cannot assume standard-user live ETW. Consume already-supplied typed snapshots; no Start call, second session, UAC or new service.
- PerformanceDiagnosticsPage calls PerformanceCollector.CollectAsync and cancels/invalidate on unload. Collector has a session gate, deadline and disposal. Finite diagnostics are not continuous IDPS. Do not automatically start periodic collection.
- EtwCollector.Lost uses nullable native counter fallback; GetStatistics retains nullable loss and terminal interval unknown. Lost=0 is not proof of complete coverage. Preserve component counters and cleanup/coverage state. ProcessIdentityRegistry session-local identity and 4096-entry bound do not provide authorization.
- StorageInventory is cleanup-oriented, bounded and CanExecute false. Reuse boundary concepts only; no actual user-file scan or assertion of browser/AI discovery.
- Existing WO07/08/10 test sources were read earlier: queue overflow, identity/PID reuse, disabled ETW, privacy and reference qualification tests exist. Do not modify or claim rerun. Existing diagnostics project references TraceEvent and CsWin32. Preserve versions and project references.
- WO29 VM result remains NOT TESTED. Earlier wo21-prepare-vm script requires explicit Execute and checks checkpoint existence. wo24-checkpoint.ps1 requires exact VM/checkpoint IDs and dedicated VM for restore; records GuestBytesVerified=false even if restore executed. Neither is fresh isolation or guest data restoration proof. No host changes here.

## Exit
Proposed five new paths absent in product and QA trees; no existing file replacement. Q0/Q3/Q6 PARTIAL, Q1/Q2/Q4/Q5 BLOCKED. No Q gate PASS. All 198 actual qualification cases NOT RUN. This bounded source-scope review does not authorize implementation. Next action requires product owner acceptance, rights confirmation, exact paths/ownership and actual Windows operator isolation/restore/baseline evidence. Do not manufacture further preparation tasks without new evidence.