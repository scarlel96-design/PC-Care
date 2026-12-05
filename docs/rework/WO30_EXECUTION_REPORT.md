# WO-30 product qualification

**WO-30: PARTIAL. Phase 1: NO-GO. Independent QA branch merge: HOLD.**

- Start: f1d4e7a4872aca8d1114183840441d687a8b5c5e (WO-29).
- Verified product source: 18b3c47df69d0340c8889580ef0b759262868f60.
- Verified product tree: 35f2da24756c12e4b4b922b705c12e18b21c0125.
- Branch: codex/pccare-wo30-product-qualification.
- [Windows CI run 47493194341](https://github.com/scarlel96-design/PC-Care/actions/runs/47493194341): success.
- The publication commit adds documentation and evidence only.

## Product improvements

The disk probe uses the exact provider health field. A device name that contains a warning word no longer triggers an alert.
Invalid capacity and unrecognized or missing health return unavailable. A disk alert does not authorize a change.
The service probe uses structured fields. A stopped automatic service requests review without claiming that startup failed.
System Care progress counts finished checks. Unavailable-only scans do not show a health grade.
A single memory sample does not justify an automatic action. Cancellation is checked between targets.
The result distinguishes partial work from completion.

## Validation

| Scope | PASS | FAIL | SKIP |
|---|---:|---:|---:|
| WO-29 Windows application baseline | 1445 | 0 | 111 |
| WO-30 Windows application | 1486 | 0 | 111 |
| WO-30 new cases, included above | 41 | 0 | 0 |
| SecurityLab, separate | 36 | 0 | 0 |
| Independent QA original, Windows Node 24.16.0 | 343 | 1 | 0 |
| Independent QA with explicit TAP for the child runner | 344 | 0 | 0 |

Restore succeeded. Release reported zero warnings and zero errors.
See [Windows evidence](evidence/wo30/WINDOWS_CI_RESULT.txt) and [QA evidence](evidence/wo30/VERIFICATION.txt).

## Independent QA integration decision

GitHub returned the requested QA tip e61db33834770e42940f39ccb6c1714944925c0c.
Ten commits add 62 files relative to WO-29. No product source or WO-30 changed path overlaps.
The [QA hardening report](https://github.com/scarlel96-design/PC-Care/blob/e61db33834770e42940f39ccb6c1714944925c0c/docs/qa/WO30_QA_HARDENING.md)
and [verification JSON](https://github.com/scarlel96-design/PC-Care/blob/e61db33834770e42940f39ccb6c1714944925c0c/docs/qa/WO30_QA_HARDENING_VERIFICATION.json)
record 14 QA findings and 344 passes on Node 22.16.0. This evidence applies to QA tools and fixtures.
On Node 24.16.0, the original child runner used the default reporter. The TAP parser returned a null count.
A separate copy that requests TAP explicitly passed all 344 cases. The original QA branch stayed unchanged.
The QA offline and strict reports retain PARTIAL status.

The SDK selector audit was reused in read-only mode.
Before the WO-30 workflow addition, it found 26 floating selectors, three unguarded exact selectors, and one guarded selector.
The WO-30 workflow asserts SDK 10.0.402 before restore. This audit does not replace the build.
PR #1 changes four separate AV3 guard paths. PR #2 contains the earlier QA pack. PR #3 targets that pack's workflow scope.
PR #4–6 contain separate documentation. All six were open at inspection.
Review individual QA tools before any integration. Include a Node-version check for the runner.

## Changed source paths

- .github/workflows/wo30-windows-validation.yml
- src/SmartPerformanceDoctor.App/Models/SystemCare/CareModels.cs
- src/SmartPerformanceDoctor.App/Services/SystemCare/CareHealthScorer.cs
- src/SmartPerformanceDoctor.App/Services/SystemCare/CareReportWriter.cs
- src/SmartPerformanceDoctor.App/Services/SystemCare/CareStorageObservation.cs
- src/SmartPerformanceDoctor.App/Services/SystemCare/CareSystemProbes.cs
- src/SmartPerformanceDoctor.App/Services/SystemCare/SystemCareService.cs
- src/SmartPerformanceDoctor.App/ViewModels/SystemCareViewModel.cs
- tests/SmartPerformanceDoctor.Tests/WO30CareObservationTests.cs

## Open work

Verify unsigned start, local installation limits, UAC cancellation, reboot, authenticated v5 extraction, and the required user flows in a disposable Windows VM.
Extend golden data to the outstanding diagnostic categories. Collect independent real-system observations.
Keep the WO-29 history allocation experiment off the product path. WO-30 does not establish a new performance improvement.
