# GPT-WO30-08-R01 — remaining View XAML audit

## PRE-FLIGHT
GPT owner; handoff 179ab1cfc6eb86de820f27acb56f17fc314926d1; main 5e0875e06e617841d0f8854a2151d169cbbffb65; product f1d4e7a4872aca8d1114183840441d687a8b5c5e; QA e61db33834770e42940f39ccb6c1714944925c0c. PR #1–5 OPEN/DRAFT. Prior 08 COMPLETE; R01 READY. Allowed paths docs/development/**. Read repository instructions, prior UI inventory and GUI matrix. Use GitHub connector, read-only product tree and file content. No product edits, CI changes, privilege operations or release. No local Windows guest or actual GUI execution.

## Scope and method
Nontruncated product tree has 39 View XAML files. Previous 12 pins match the tree; retrieve every remaining 27 source file and compare returned blob IDs with tree. All 27 match. Read the full remaining markup; retrieve 18 associated source files and compare IDs; review relevant handlers, services and navigation sections. This is not independent byte hashing, XAML parsing, compiled UI, or proof of runtime reachability. Manual literal markup observations: 10 pages without a ScrollViewer marker; 11 request Light; zero explicit AutomationProperties, ThemeResource or adaptive markers in the 27 pages. ListView can provide scrolling; lack of page-level ScrollViewer is not proof of clipping. No explicit AutomationProperties is not proof of inaccessible controls. Prior UX01–10 retained; theme, generic resize and label issues extend existing findings rather than adding duplicate IDs. Original 14 color pairs not recalculated; SecurityCenter uses existing success/caution pairs directly. A bulk evidence publication attempt exceeded tool call limit; retry uses split calls, no additional execution claims.

## Additional findings (static observations; runtime qualification pending)
### UX11 — P1
SecurityCenterPage.xaml:84–88; SecurityCenterPage.xaml.cs:19–53.
At width <760, ProtectionStatusButton moves to row 1 column 0, already occupied by PurgePreparationButton. The latter is not repositioned. Actual rendering not tested.
Acceptance: Four unique visible grid cells in both layouts; keyboard reaches each once; no action from overlap.

### UX12 — P1
AdvancedCenterPage.xaml.cs:38–65,83–115.
Six status/log tools and eight developer tools assign row indexes 0–2 and 0–3 respectively; grid creates at most two RowDefinitions.
Acceptance: Allocate rows for every pair; verify Basic/Advanced/Developer layout and keyboard reachability.

### UX13 — P1
DeepScanSetupPage.xaml:14–21; DeepScanSetupPage.xaml.cs:16–24; PrecisionScanService.cs:17–26.
Five labels select only two implementations via SelectedIndex >= 2. Quick equals standard; deep equals pre-repair and post-repair. Duration labels not measured here.
Acceptance: Expose distinct verified modes or truthful labels; no unmeasured duration guarantee; preserve read-only behavior.

### UX14 — P0 candidate
ProgramProtectionCenterPage.xaml:10–12; ProgramProtectionCenterPage.xaml.cs:13–25,43–58; AegisMirrorService.cs:61–139.
Constructor and integrity-check button call Verify, which requests RunManualCheck(attemptRepair:true). Service can provision or regenerate baseline before its later AllowAutoRepair gate, and can restore if allowed. No actual mutation or trust bypass reproduced.
Acceptance: Separate observation from explicit authorized mutation; verify constructor and refresh have no unintended writes in supported modes; preserve trust and original data.

### UX15 — P0 candidate
RiskGatePage.xaml:12–24; RiskGatePage.xaml.cs:18–43; VerifiedRepairPage.xaml.cs:20–35; VerifiedRepairViewModel.cs:20–23,35–63.
Risk checkbox is not invalidated on action/plan or target change in reviewed handlers/setters. Apply requests carry boolean confirmation; no reviewed-plan binding in these UI paths. Downstream helper verification remains unqualified.
Acceptance: Invalidate approval on action/target/plan change; require fresh target-bound evidence and trusted helper gate; mock-only tests until qualified.

### UX16 — P1
RiskGatePage.xaml.cs:28–43; RepairWorkbenchViewModel.cs:18–41; AudioRepairPage.xaml.cs:36–45; DriverRepairPage.xaml.cs:36–45.
Second-resolution operation IDs and no local single-flight guard in these handlers; progress advertises cancellation for apply while page passes CancellationToken.None. Legacy driver/audio names redirect to UnifiedCare via AppNavigationService.cs:74–76.
Acceptance: Unique operation identity, truthful cancellation capability and duplicate-click behavior; establish route before testing; no production action.

### UX17 — P0 candidate
ErrorBundlePage.xaml:7–15,28; ErrorBundlePage.xaml.cs:23–33; ErrorBundleService.cs:11–58,71–106.
Bundle generation copies top-level app files and recursive Reports/RepairLogs; writes MachineName, UserName and BaseDirectory; no per-file choice or redaction shown in this path. No actual disclosure or uploaded bundle observed.
Acceptance: Allowlisted preview with explicit exclusions/redaction and collision-safe staging; synthetic data only; no external transmission.

### UX18 — P1
DashboardPage.xaml:23–42; FinalLockPage.xaml:9–11; AppNavigationService.cs:66–76.
Legacy dashboard hardcodes v16 and DPAPI, and FinalLock caption says v44. Dashboard by-name redirects to MacDashboard; FinalLock remains directly mapped and Developer menu exposes it. Effective reachability of legacy Dashboard not established.
Acceptance: Use actual build metadata or mark historical; do not imply gate completion; verify reachable pages and avoid altering unused aliases blindly.

## Evidence and test protocol
inventory.json records exact source pins, manual observations and findings. gui-supplement.json adds GUI33–40; original GUI01–32 unchanged. All 40 actual GUI scenarios remain NOT TESTED. Reuse the original test matrix rather than duplicating generic cases. No actual C#/WinUI compilation, product execution, restore, GUI, narrator, screenshot, DPI, or new regression run. Do not report runtime PASS from static observations. Retain original QA evidence and six AV3 false flags; no release authority. 

## Disposition
Scoped 27-file audit COMPLETE; cumulative 39/39 View XAML content-reviewed, not whole app accessibility qualification. Three P0 candidates UX14/15/17 require qualified product owner. COD-WO30-B/D own repair authorization/UI fixes; COD-WO30-A/D own Aegis mutation boundary; COD-WO30-D and designated security owner own bundle scope. Next GPT candidate GPT-WO30-08-R02: bounded read-only Aegis navigation/mutation contract audit for UX14, no production modifications. This follow-up is a new GPT-assigned preparation task, not product ownership. 02/06/10 PARTIAL. NO-GO/HOLD.
