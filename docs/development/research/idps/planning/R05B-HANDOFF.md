# R05B — proposed developer handoff

2026-12-07 KST. No work assignment accepted. No product implementation approval. Existing COD-WO30-B remains next product work item. Preserve all AV3 gates false, package publisher trust, same-volume publication, data preservation, approval, identity and rollback contracts. Use [R04B design](../evidence/R04B-REPORT-20261207.md), [R05A qualification contract](../evidence/R05A-REPORT-20261207.md), [case applicability](R05B-APPLICABILITY.md) and [oracle](R05B-EVIDENCE-ORACLE.md). The following work packages are proposed, not entries in the existing product queue.

| Package | Logical scope and deliverable | Entry and exit | Proposed owner |
|---|---|---|---|
| W0 | Confirm exact baseline, license, owner, approved path allowlist and Q0–Q6; clean isolated guest and restoration proof | No candidate execution until approved; record baseline SHA, evidence and signed approval reference | Product owner + Windows owner |
| W1 | M1/M2 read-only identity/capability and event/health adapter; retain TraceEvent 3.2.8 | W0; V01/V02/V14 observation, identity/coverage/privacy tests, existing regression | Windows owner implementation; GPT review |
| W2 | M3/M7 typed correlation, local status and bounded logs; no executor path | W1; deterministic fixtures, unknown/loss visible, no new privilege, V02/V14/V15 | GPT contract and review; approved local developer |
| W3 | M4/M5/M6 scoped authorization, policy adapter, own generation journal/rollback | W1–2 qualified; separate explicit mutation approval; V07–10 and V15; no general command bridge | Windows owner, independent review |
| W4 | Conditional native effects and provider session scope V03–06; normal workload V11–12 | Required scoped implementation qualified; no production account; gap and limitations explicit | Windows/hardware owner |
| W5 | Optional upgrade or rule engines (E only), one justified capability at a time | Measured gap, independent supply/compatibility and approval, rollback, repeat V11–15 | Product owner + Windows owner |
| W6 | Evidence review, final regression, unresolved veto and disposition ledger | All applicable tests and evidence, no outstanding critical failures, owner approval; no auto merge/release | Independent GPT reviewer + product owner |

W4 read-only or benign fixture subset can run before W3 under W0 scope; mutation tests cannot. X cases deny excluded behavior; no candidate installation. Source edits only after actual file ownership transfer; exact file allowlist intentionally UNSET until call graph and target scope confirmed. Do not edit production or QA files from this proposal. GPT owns detailed design/oracles/review; Codex only approved local build/implementation and Windows-dependent tests. No numeric token savings claim.

## Baseline and threshold approval form — UNAPPROVED
Complete before candidate measurement. Record: owner and approval reference; exact product/candidate and fixture digests; Windows SKU/build and security policy; hardware/driver/VM identity; synthetic data; workload/version; metric/unit; paired cold/warm methodology; baseline observations and variance; proposed tolerance and rationale; sample size and statistic/confidence method; missing/unsupported-data behavior; expected negative outcomes; rollback and evidence paths. Five paired repetitions is a proposed minimum from R05A, not statistical sufficiency. All actual tolerances remain UNSET. Do not tune threshold after observing candidate performance without a new approved protocol and rerun.

| Metric group | Baseline | Allowed delta | Sample size / acceptance |
|---|---|---|---|
| CPU idle/work, RSS/commit | UNMEASURED | UNSET | pending approved protocol |
| Disk IOPS/bytes, p50/p95/p99 access latency | UNMEASURED | UNSET | pending |
| Boot/browser start, build time | UNMEASURED | UNSET | pending |
| FPS/1% low/frame times, GPU | UNMEASURED | UNSET | hardware qualification |
| Network throughput/latency, VM workloads | UNMEASURED | UNSET | pending |
| Detection error/coverage/loss | UNMEASURED | UNSET | fixed population/denominator and expected result; distinguish intended loss test |
| Nine hard safety counters | UNMEASURED | 0 violations | full applicable scope; unknown is not zero |

## Execution and evidence disposition
For each of 198 IDs use original source predicate, scope class, primary V and related assertions; identify test environment, exact fixture, authority, expected outcome, command/actual exit or reason for no exit, observed data, reviewer and artifact digest. Confirm signed publisher evidence independently. A PASS cannot be inferred from a syntactically valid record, expected exit alone, historical CI or pure prototype. Preserve all NOT RUN IDs until actual execution; mark unavailable required tests BLOCKED. No default skip. Do not treat the 15 parent V contracts as an additional count. Product adoption requires all applicable veto evidence, independent review and explicit authorization. Stop on any safety failure; preserve evidence and restore only verified own state or disposable guest. No automatic trust promotion, policy disablement or secret export.

## Decisions still required
Owner: establish distribution license and supported Windows/feature matrix, accept scoped research-to-implementation work, approve isolated environment and performance budgets. Windows owner: prove isolation/restore and record supported hardware; no real user data. Reviewer: verify per-case cross-family predicates and artifact manifests. Existing ISSUE-01–10 retained; ISSUE-04–07 directly gate technology adoption. User approval needed for official entrypoint/merge and any change to product scope. No actual owner acceptance in this record.
