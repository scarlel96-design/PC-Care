# IDPS-PURE-REVIEW — independent cross-slice review

2026-12-07 KST. Base af81541b7b74ae64aaef75304e377b72db45bf5b. [Preflight](IDPS-PURE-REVIEW-PREFLIGHT-20261207.md), [evidence](IDPS-PURE-REVIEW-RESULT-20261207.json), [SDK handoff](IDPS-PURE-VERIFY-HANDOFF-20261207.md). SDK unavailable; no dotnet/csc/mcs; SDK and raw GitHub DNS probes returned no address. No installation. Read 14 prototype files and pinned product Contracts.cs; see blob identities in evidence. Replayed stored 40 W2A and 23 W2B model cases in JS isolate using function copies matched to remote text (whitespace-normalized). 63/63 PASS; not Node execution of saved file or C# tests. The models take preclassified health and simplified identities.

| ID | Finding | Disposition |
|---|---|---|
| PV-01 | W1A empty asset projection Unknown; W2A accepts empty assets and zero signals as ObservedNoMatch. Model discrepancy. | Align semantics or explicitly distinguish verified-empty inventory. |
| PV-02 | W1A max assets 128; W2A max 256. Model accepts 129. | Resolve shared bound or document separate scope. Not measured performance defect. |
| PV-03 | W2A earliest one pair per identity and W2B exact chosen-pair repeat means later new egress can retain previous pair and mark Repeat. Representative-pair model demonstrates behavior. | Define bounded evidence-change identity and explicit omitted evidence status. W2A documented cap; no real detection failure established. |
| PV-04 | W2B memory lacks observation-window identity. Same pair in changed window is Repeat. | Policy question: separate replay from independent fresh evidence. Not confirmed defect. |
| PV-09 | W1A adapter invokes e.Provider.StartsWith; malformed runtime null Provider can throw despite nonnullable declaration. | Static potential exception; add fixture and fail-closed guard after baseline execution. |
| PV-10 | Rule reference and source IDs do not authenticate actual publisher or sensor. | Previously declared limitation; retain HOLD. |

Eight additional model cases: four control matches (PV-05–08), four cross-contract/policy differences (PV-01–04); these are not C# failures. No source/test modification. Actual 124 C# tests and 198 qualification cases NOT RUN. Node file replay NOT RUN. No Codex invocation. W0 PARTIAL, W1/W2 BLOCKED, Phase 1 NO-GO, integration HOLD. Grok G01 not observed by branch-name check. Next run pinned SDK baseline, then resolve PV-01/02/03/09 and decide PV-04. No new uncompiled candidate chain; use other eligible independent scope if SDK unavailable.
