# GPT-WO30-07 — CsWinRT1032 source-location coverage and SDK comparison

## PRE-FLIGHT
Owner GPT; dependency GPT-WO30-01 COMPLETE. Handoff b6b90f3df0c1a9517f8b2ec43a8a51835bb92282; product f1d4e7a4872aca8d1114183840441d687a8b5c5e; QA e61db33834770e42940f39ccb6c1714944925c0c; main cfdd715faf33490118ebe91ebaa504c98119c1e8. Refs unchanged; PR #1–5 open/draft; separate Codex WO30 branch not found in search. Allowed paths docs/development/**. No product, QA scanner, test, workflow or trust changes. No local Windows checkout. GitHub connector read and JavaScript isolate only.

## Actual diagnostic reproduction of historical evidence (not a new build)
Re-read actual job logs from WO23 job 139054659704/run 45570191416 and WO02 job 139054661095/run 45570191526. Each contains 128 CsWinRT1032 emissions at 64 distinct path/line/column positions across 23 C# source files. Both sets are identical. Each position has two emissions in WO23; deduplicate by path, line and column. The previous 26-job record is historical evidence; the other 24 logs were not re-read this task. Re-read successful WO29 job 138940048642/run 45535219952; zero CsWinRT1032 emissions. Failed log SDK installation reports 10.0.404; successful log installs 10.0.402 and contains the exact SDK assertion command. Installed version is not proof of every failing invocation's effective SDK. Raw logs not committed and byte hashes not captured.

Fetched all 23 full C# files at failed SHA 74d62eaab3ce8e45fca5f0c35432b21c09e346ab. All 64 logged coordinates point to the opening collection-expression bracket. Compared three nontruncated Git trees: all 785 src/** blob paths and object IDs match between failed SHA, tested WO29 SHA e638ca51ca0e12082df0d00dffb037a583e097c0, and current product SHA. All 23 diagnostic-file blobs match all three trees. This is source-path equivalence, not complete build-input equivalence.

## Actual static guard execution
Pinned guard tools/chatgpt-qa/cswinrt-static.mjs at e61db33834770e42940f39ccb6c1714944925c0c, blob 324b6a69733228789cb9b00160d8054f343c9889. The JavaScript isolate executed the copied scanCSharp and its helper functions after checking exact source text for all ten functions and three regex constants. No source edits or Node CLI execution. Two source batches used temporary unreferenced Git blobs containing only existing source and parsed coordinates; those blobs are not included in the commit. The first broad call exceeded the connector limit; split batches succeeded.

| Classification | Unique historical locations | Share |
|---|---:|---:|
| HIGH | 26 | 40.625% |
| REVIEW only | 10 | 15.625% |
| Missed | 28 | 43.75% |
| Any detection | 36 | 56.25% |

38 distinct scanner positions were emitted on the 23 files: 36 match historical compiler coordinates, two do not. The two extra review candidates are StorageInventory.cs:36:66 HIGH and StorageProtectionRegistry.cs:44:20 REVIEW. Do not label them false positives without semantic compilation. Do not extrapolate precision or recall beyond this known-positive set and compiler configuration. The previous six abbreviated fixtures did not establish full historical recall. Existing tests unchanged; no new unit-test count or build PASS claimed.

## Gaps and candidate improvements
- BuiltInProductModules.cs: 8 missed positions, positional constructor arguments. 6 high and 6 advisory detected.
- DriverAudioSystemRepairIntelligenceService.cs: 9 missed nested argument positions, 1 high detected.
- AegisMirrorService.cs: 2 missed object-initializer assignments; EngineClient.cs: 3 missed positions.
- Six remaining single-position misses: PrecisionScanService, StoragePurgeReadiness, StorageInventory, SystemStabilityProbe, SecureDeleteCenterPage, UpdateStatusPage.
- Preserve existing scanner as a narrow advisory source-risk check. It lacks full cross-file type inference, target-typed constructors, object initializers, overload resolution and generated-code context. Prefer a Roslyn semantic-model companion with exact compiler/generator settings over expanding unqualified regex rules. Add all 64 compiler coordinates as regression data plus explicit concrete-type and valid mutable-interface negative controls. Test exact locations and unknown cases; do not suppress diagnostics or auto-rewrite source. Actual semantic target and fix must be verified by compiler.
- Scanner results cannot replace a Windows compile gate. Do not turn on strict release gating based on this partial recall.

## Actual workflow comparison
WO02 failed workflow blob 2e1f35415aec92479b255526a1faa2cda0c04469: windows-latest, floating 10.0.x; app project Release x64 with --disable-build-servers.
WO23 failed workflow blob 42b96c277fc3d714620183002f5cbcb3d253bcda: windows-latest, floating 10.0.x; solution Release x64.
WO29 successful workflow blob 84217696e1ccadec8f29b2ca1053f41664b60cd6: windows-latest, exact 10.0.402, generated global.json rollForward disable and explicit dotnet --version guard; solution Release x64. WO23 and WO29 restore/build primary commands match; WO02 build target and flags differ.
Historical SDK drift report records 26 floating workflows and three newer exact selectors, of which two have version guards. Only these three workflow contents were re-read here. No workflow edits.
SDK version drift remains a plausible hypothesis. Restore graph, compiler/analyzer versions, project settings, generated source, runner state and exact checkout must be controlled. The two failed jobs' identical positions and all matching src blobs strengthen the observation but do not demonstrate SDK causality.

## Controlled A/B protocol (NOT RUN)
See evidence/wo30-07/sdk-ab-plan.json. Use a checkpointed clean Windows environment. Repeat A-B-B-A on exact failed SHA with identical verified package materials; independently isolated caches and workspaces. Write global.json with selected version and rollForward disable in each disposable workspace. Verify dotnet --version before restore and build. Keep the repository source tree unchanged except the recorded generated configuration. Use the same restore and solution Release x64 command, without disabling analyzers. Record and compare evaluated dependency graph, package hashes, compiler and CsWinRT analyzer/generator identities, Windows SDK, effective MSBuild properties, generated source, commands, binary logs and normalized diagnostics. If restore graphs or other materials differ, mark confounded and repeat only after control. Do not rely on an unlocked restore for reproducibility; WO30-06 remains PARTIAL. Restrict access to binlogs before publication; retain original hashes and redact sensitive fields in public derivatives.
Require repeated A pass/B fail with identical controlled inputs to support toolchain dependence. Even then, isolate the specific compiler/generator change before asserting root cause. If both pass, both fail, or results vary, preserve uncertainty. Run actual full app and SecurityLab regression after any separately approved minimal product correction. Keep all existing gates.

## Disposition
Independent static location mapping and A/B protocol COMPLETE. Actual A/B and product correction NOT TESTED / NOT IMPLEMENTED; COD-WO30-E remains PENDING with Windows environment and approved ownership required. Existing 344 QA, 59 diagnostic and 81 recovery-model tests not rerun. GPT-WO30-02 and GPT-WO30-06 remain PARTIAL. Next GPT-WO30-08. Integration HOLD / Phase 1 NO-GO.
