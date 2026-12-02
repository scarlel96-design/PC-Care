# GPT-WO30-07-R02 — independent adversarial review

## PRE-FLIGHT
2026-12-02 KST. GPT owner. Handoff 269dd3ab19ae342875443758b1bc643727c0cc5a; product f1d4e7a4872aca8d1114183840441d687a8b5c5e; QA e61db33834770e42940f39ccb6c1714944925c0c; main 5e0875e06e617841d0f8854a2151d169cbbffb65. PR #1–5 open/draft; unchanged other heads. R01 complete. Allowed docs/development/** only. No product/QA/CI/test changes. Preserve NO-GO/HOLD and six AV3 gates. Task selected from live queue, not stale chat.

## Actual execution
Reconstructed candidate.mjs and controls.json in isolated Linux scratch directory. Git hash-object returned da464256fdfa64a6d36636b8ff1056e2f241b37e and a4a34fecd1c44f31423b7270d012719a173964a9, matching the remote R01 blobs. Node v22.16.0. Executed node review.mjs > results.json (exit 0), node original.mjs > original-results.json (exit 0). Original controls 32/32 pass; new 28 cases executed twice with identical rows. Every emitted diagnostic is REVIEW and points to an opening bracket. Exit 0 means collection completed, not that all expectations matched. No C# compilation. The published replay.mjs is a consolidated equivalent replay harness, not the two scratch scripts executed in this turn. Published JSON transcribed from actual local output. Historical 64 coordinates reconciled from stored R01 records, not source-rerun: 26 HIGH->HIGH, 10 REVIEW->REVIEW, 28 MISSED->REVIEW. Candidate bytes unchanged; no new historical coverage claim.

| New observations | Cases |
|---|---:|
| Match conditional advisory expectation | 6 |
| Excess REVIEW | 8 |
| Missing advisory | 9 |
| Unresolved without type binding/configuration | 5 |
| Total | 28 |

Cases use snippets and explicitly assigned advisory expectations, not compiler truth. A02 assumes alias targets unrelated type; A09/A10/A26 assume qualified/alias target is the intended catalog declaration. A07/A08/A14/A22/A24 remain unresolved. A20 and A22 overlap prior controls as sanity checks; do not call these 28 a fully held-out set. No statistical error rate.

## Findings
1. A01–A03: short name binding ignores shadowed declarations and aliases.
2. A04/A05/A25: CleanupPreview method-body scan includes nested local function and lambda return. A25 retains actual outer return but adds nested return.
3. A06/A24: preprocessor activity is not evaluated. A16 accepts an unclosed outer scope; A17 rejects a mismatched local delimiter.
4. A09–A13/A26/A27: qualified, global-qualified, spaced generic, local target-typed, expression-bodied and escaped identifiers are not generally supported.
5. A15: interpolated expression is masked with string content. A23: preceding comparison is conservatively excluded by angle-bracket guard.
6. A07/A08/A14/A22/A24 require semantic binding, arity/overloads, target type and active symbols; no verified verdict.

## Disposition and handoff
R02 COMPLETE as bounded adversarial audit, not candidate validation. Do not promote REVIEW to HIGH, auto-rewrite, or make the candidate a release gate. Keep R01 unchanged as an advisory reference. No further regex expansion: narrow patches risk excluding legitimate nested returns or active branches. A semantic candidate requires project-aware C# parse/binding (e.g. Roslyn), exact references, language version and preprocessor symbols, explicit unresolved classification, and disjoint compiled controls. Retain existing scanner and Windows compiler gate until separate approval. COD-WO30-E must perform same-source controlled SDK A/B and preserve logs; full checkout, semantic compiler, 344-suite rerun and Windows A/B NOT RUN this task.

No GPT READY item remains after R02. Next queue points to COD-WO30-B (PENDING, product owner); do not imply ownership transfer. GPT-WO30-02/06/10 remain PARTIAL. Reopen independent checkout/qualification only with new inputs or environment. Phase 1 NO-GO, integration HOLD.
