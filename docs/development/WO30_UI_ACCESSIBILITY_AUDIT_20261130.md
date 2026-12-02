# GPT-WO30-08 — UI/UX and accessibility static audit

## PRE-FLIGHT
Owner GPT. Dependency GPT-WO30-01 COMPLETE. Handoff a99cf00dc01217a97332392f8ad6dbb83ad3e155; product f1d4e7a4872aca8d1114183840441d687a8b5c5e; QA e61db33834770e42940f39ccb6c1714944925c0c; main cfdd715faf33490118ebe91ebaa504c98119c1e8. Current refs unchanged; PR #1–5 open/draft; no separate Codex WO30 branch found. Allowed paths docs/development/** only. No product UI, tests, CI, trust, or AV3 changes. Read-only source review and numerical color contrast calculation. Actual interactive Windows guest unavailable.

## Source scope and positive evidence
Nontruncated product tree: 51 app XAML files, 39 Views XAML paths. Inspect 12 selected core pages, shell, shared styles, navigation, progress and recovery code, existing GUI probe. 27 remaining view XAML paths were not content-reviewed in this task. On the 12 pages, all declare ScrollViewer; six contain explicit AutomationProperties attributes (53 occurrences total), six do not; no explicit ThemeResource or AdaptiveTrigger/VisualStateManager.VisualStateGroups markers in those 12 files. These are lexical counts, not UI Automation coverage; standard controls may infer accessible names, and dynamic controls/code-behind can add them. See inventory.json for blob pins and counts.

Existing support: vault has VaultStatus live setting and accessible entry list; secure delete has named controls and explicit confirmation; device purge execution starts disabled; storage production cleanup starts disabled; performance measurement has named start/stop/status; update file picker restores focus; recovery window uses UIA IDs and rechecks CanRequestRecovery before request. Preserve these contracts and existing safety flags.

## Findings / proposed improvements
| ID | Priority | Source evidence | Acceptance |
|---|---|---|---|
| UX01 | P1 | App.xaml RequestedTheme=Light; MacDesignTokens, PccDesignSystem, Theme and fallback use static light colors; no theme dictionaries in reviewed token files. | Retain macOS-inspired geometry and semantic palette; support or explicitly disclose theme behavior; verify actual dark and Windows contrast theme, dynamic theme updates. |
| UX02 | P1 | MacNavigationButton.xaml/.cs: symbol/title text and selected background/foreground; no explicit selected UIA semantics in this control. MainWindow.xaml.cs builds glyph-only window buttons at L230–235; custom MacTrafficLights XAML 14x14 circles with tooltips, not proof active shell uses them. | Verify name/role/selection, focus, keyboard, hit area, Windows maximize/restore and system menu. Add explicit semantic names and selected state where absent. |
| UX03 | P1 | MainWindow.xaml.cs fixed 244-DIP sidebar columns; MacDashboardPage fixed 300-DIP buttons; UnifiedCare/SystemCare/Care multi-column grids; UnifiedCare/SystemCare disable horizontal scrolling. | Verify narrow widths, scaling, text enlargement, keyboard access. Add responsive breakpoint or accessible alternate flow if actual clipping observed; preserve safety controls. |
| UX04 | P1 | AnimationDirector.cs sets CenterPoint only; comment defers hover events. Styles/Animations.xaml defines 220 ms opacity storyboard. UnifiedCarePage.xaml.cs L20–31, 210–247 smooths progress via 16 ms timer, no explicit OS reduced-motion check in reviewed class. | Establish single motion policy, honor OS preference, retain final states and focus, cancel superseded animation. Do not infer shared-element/continuity implementation from resource presence. |
| UX05 | P0 candidate | UnifiedCareViewModel.cs L113–116 calls progressTracker.Complete before choosing Completed vs partial status; UnifiedCarePage rounds displayed progress. | Ensure 100% completion is distinct from success; test partial failure, cancellation, unavailable measurements and actual tracker semantics; do not claim confirmed misleading runtime state. |
| UX06 | P1 | UnifiedCarePage XAML has no explicit AutomationProperties and uses status/progress controls. Code-behind unload stops animation and cancels, disables inputs while running. | Verify names, live announcements, cancellation completion, page changes, stale result prevention and focus restoration. No new execution on navigation without current authorization. |
| UX07 | P1 | SecureVaultCenterPage has several PasswordBox/TextBox placeholders without explicit labels in the examined markup, plus named status/list. DevicePurgeCenterPage authorization/confirmation TextBoxes use placeholders. | Verify persistent visible labels and UIA accessible name; protect secret fields and evidence redaction; preserve existing explicit approval and blocked execution. |
| UX08 | P0 candidate | UpdateRecoveryWindow.cs has read-only reconcile, explicit request recheck, separate UAC cancel/launch messages. Status uses UIA ID; reviewed lines do not show live-setting declaration. UpdateStatusPage handles picker cancellation/focus. | Test unknown/deferred state and invalid evidence disable request; verify live announcement and no false success; preserve helper-side authorization. Test isolated guest only. |
| UX09 | P1 | scripts/verify-design-language.ps1 checks MainWindow.xaml for MacTrafficLights, 진단 and PlaceholderText; actual MainWindow.xaml is only a Window stub and shell built in code-behind. | Legacy static gate checks stale locations; update separately to reflect real shell and meaningful assertions. No PowerShell invocation claimed. |
| UX10 | P1 | GuiProbe Program.cs has four explicit modes, returns PARTIAL for actual limited probes and NOT TESTED without arguments (exit 0). WO29_GUI_ACCESSIBILITY.md explicitly NOT TESTED. | Require JSON status and guiExecuted, not exit code alone; extend qualified guest tests to keyboard, screen reader, DPI, motion, navigation and terminal state. |

## Numerical contrast audit
Calculated opaque declared sRGB pairs with relative luminance, not screenshot analysis. 14 selected token pairs; 9 below 4.5:1 normal-text design target. A pair below target is a review candidate; actual use, text size, gradient interpolation, compositing and rendered states must be verified. Mac secondary/sidebar and accent button are candidate pairs; Pcc selected navigation and danger/primary button pairs are directly grounded in selected styles/code. Preserve design language while adjusting semantic token contrast. Do not claim WCAG conformance or actual visual failure from token arithmetic alone.

- Mac text / panel: #111827 on #FDFDFE, 17.45:1 (meets 4.5 target).
- Mac secondary / panel: #667085 on #FDFDFE, 4.89:1 (meets 4.5 target).
- Mac secondary / sidebar: #667085 on #DDE2EA, 3.82:1 (below 4.5 target).
- Mac accent button white / accent: #FFFFFF on #0A84FF, 3.65:1 (below 4.5 target).
- Pcc text / surface: #17233C on #FEFFFF, 15.62:1 (meets 4.5 target).
- Pcc muted / surface: #718096 on #FEFFFF, 4.01:1 (below 4.5 target).
- Pcc muted / muted surface: #718096 on #F7F9FC, 3.81:1 (below 4.5 target).
- Selected navigation text / selection: #2478F2 on #EAF3FF, 3.72:1 (below 4.5 target).
- Primary button white / gradient start: #FFFFFF on #3488F7, 3.49:1 (below 4.5 target).
- Primary button white / gradient end: #FFFFFF on #1D6DDD, 4.90:1 (meets 4.5 target).
- Danger button white / danger: #FFFFFF on #D84449, 4.34:1 (below 4.5 target).
- Success text / soft success: #16A36A on #EAF8F2, 2.96:1 (below 4.5 target).
- Caution text / soft caution: #B3730A on #FFF7E7, 3.67:1 (below 4.5 target).
- Hero white / lightest gradient stop: #FFFFFF on #176CD1, 5.12:1 (meets 4.5 target).

## Experience continuity design (PROPOSED A12)
Keep existing shell and feature mapping. Use one semantic palette for light/dark/contrast with system overrides, one typography/spacing scale, and accessible selection/focus states. Use navigation context and operation identity rather than animation as source of truth. Restore safe selection, scroll and focus only if the target still exists. Never retain expired authorization across page changes. Keep status vocabulary consistent: ready, running, cancellation requested, cancelled, partial, failed, recovery required, verified original, restored, completed. Keep UI progress separate from execution authority and result. Use short optional transitions under a single reduced-motion policy. Do not rewrite or replace WinUI shell in this task.

## Actual GUI protocol
32 cases in gui-matrix.json, all NOT TESTED. Require verified disposable VM/checkpoint, independent test SID, synthetic data and exact product SHA. Reuse existing GuiProbe read-only modes. Capture UIA Name/ControlType/IsEnabled/focus/value and actual Narrator output; redact secrets, paths and user identifiers. Verify 100/125/150/200% DPI, text enlargement, narrow window, monitor changes, light/dark/contrast, OS animation preference. Record exact environment, screenshots, commands, exit codes and state evidence. No real destructive device purge; use mocks or read-only support analysis. Do not execute privileged recovery except separately approved fixture under qualified owner. Do not use automation exit code as sole proof.

## Disposition
Independent selected-source audit and GUI matrix COMPLETE within approved task scope. Whole-application accessibility conformance, actual screenshots, Windows GUI, DPI, Narrator and motion behavior NOT TESTED. 27 remaining view XAML paths not reviewed; no broad compliance claim. Existing QA 344, diagnostic 59 and recovery 81 tests not rerun. No code change. Next GPT-WO30-09; GPT-WO30-02 and GPT-WO30-06 PARTIAL. Integration HOLD; Phase 1 NO-GO.
