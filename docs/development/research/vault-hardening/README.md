# PC-Care — low-complexity vault security hardening
2026-12-07 KST. GPT-VAULT-R01 PARTIAL. User instructions: preserve SecureVault, SecurityLab V4/V5 and Astra Vault architecture, AES-256-GCM, XChaCha20-Poly1305, Argon2id, HKDF/HMAC-SHA256, OS CSPRNG, AEAD/key hierarchy, crash-safe commit/trusted anchor. Prioritize concrete security benefit, low dependency/complexity/maintenance/performance/data-loss cost; preserve existing codes/passwords/formats. Investigate recovery, key/plaintext lifetimes, passwords/KDF, chunks, session lock and independent standards/supply. No PQC, kernel driver or engine replacement now. No product/contract/format/gate/main changes without approval. Existing WO30/IDPS W1A priority preserved. No Codex in this task.
- [Preflight](PREFLIGHT-20261207.md)
- [Source and actual product path audit](R01-SOURCE-AUDIT.md)
- [Candidate decisions and external sources](R01-CANDIDATES.md)
- [Tests and existing evidence reuse](R01-TEST-PLAN.md)
- [Actual static and model results](R01-CHECKS.json)
- [Handoff](R01-HANDOFF.md)

No runtime defect exploitation, runtime qualification, new dependency, source or storage format change. Product Phase 1 NO-GO; AV3 six production gates false. Existing IDPS W0 PARTIAL/W1 product BLOCKED, VM deferred, W1A 44 C# tests pending. R01 covers all six requested themes at initial triage level; remaining full call graph, compatible fixtures, fault and platform tests, external vectors and rights verification are explicitly pending. No claim of full audit or adoption.

## R02 — ownership and recovery path audit
[R02 report](R02-AUDIT.md), [evidence](R02-RESULT.json), [handoff](R02-HANDOFF.md), [preflight](R02-PREFLIGHT.md). 7 source pins, 12 static checks, 8 actual Python ownership-model cases, 8 C# cases NOT RUN. R02 PARTIAL; no product or gate change. Next R03 precise caller/fixture review; no Codex.


## R03 — actual pinned C# patch candidate
[Implementation](R03-IMPLEMENTATION.md), [patch](prototypes/r03/PC-Care-R03.patch), [result](R03-RESULT.json), [handoff](R03-HANDOFF.md), [preflight](R03-PREFLIGHT.md). Three source paths and one new test file in unapplied patch; 11 structural checks, 3 independent KDF reference values, 16 C# test cases NOT RUN. R03 PARTIAL/adoption HOLD, no product/gate change. Next R04 active buffered crypto ownership.


## R04 — buffered chunk cleanup and parallel Grok work
[Implementation](R04-IMPLEMENTATION.md), [patch](prototypes/r04/PC-Care-R04.patch), [evidence](R04-RESULT.json), [handoff](R04-HANDOFF.md), [Grok G01](parallel/GROK-VAULT-G01.md). 1080 JS model comparisons, 3 independent reference frames, 10 C# definitions NOT RUN. R04 PARTIAL/adoption HOLD. Grok work order prepared, not dispatched. Next GPT R05 ownership; no product/gate changes.


## R05 — service-layer ownership implementation
[Report](R05-IMPLEMENTATION.md), [patch](prototypes/r05/PC-Care-R05.patch), [results](R05-RESULT.json), [handoff](R05-HANDOFF.md). 4 source hunks, 5 C# cases NOT RUN, 14 structural checks, 17 synthetic model checks. Cumulative R03/R04/R05 exact-text combination and reversal verified. Grok G01 not yet observed; no product/gate change. R05 PARTIAL/HOLD.


## R06 — legacy metadata and envelope ownership
[Report](R06-IMPLEMENTATION.md), [patch](prototypes/r06/PC-Care-R06.patch), [results](R06-RESULT.json), [handoff](R06-HANDOFF.md). 9 source hunks, 3 C# definitions NOT RUN, 13 structural and 11 model checks, R03–R06 combination verified in text. PARTIAL/HOLD; Grok scope reserved; next integration preparation and remaining bounded ownership.


## R07 — consolidated low-complexity candidate
[Report](R07-IMPLEMENTATION.md), [combined patch](prototypes/r07/PC-Care-R03-R07-combined.patch), [results](R07-RESULT.json), [handoff](R07-HANDOFF.md). 16 structural checks; 36 combined C# definitions NOT RUN, separate R02 8. Migration compatibility risk recorded, product unchanged. PARTIAL/HOLD; stop overlapping uncompiled patch growth.


## R08 — reviewed integration candidate
[Review](R08-REVIEW.md), [reviewed patch](prototypes/r08/PC-Care-R03-R08-reviewed.patch), [evidence](R08-RESULT.json), [handoff](R08-HANDOFF.md). 12 exact structural checks, six reference recomputations matched, migration synthetic mismatch observed; unsafe-to-assume live-key retirement deferred. 36 C# cases NOT RUN; PARTIAL/HOLD.

## R09 — G01 independent intake
[Review](R09-REVIEW.md), [evidence](R09-RESULT.json), [proposed G02](R09-HANDOFF.md). G01 #43 received; 59 submitted xUnit PASS + 1 expected baseline FAIL, 31 manifest entries reconciled (16 raw, 15 CRLF), 4 exact normalized hunks, 0 R08 target overlaps. R03 evidence accepted within scope; V5 adoption HOLD (receipt, rollback identity, revocation, harness gaps). ProfileHint separate candidate. Actual independent C#/Windows NOT RUN. No product/gate changes.

## R10 — receipt-before-publication candidate
[R10 design](R10-DESIGN.md), [model](prototypes/r10/receipt-model.mjs), [results](R10-RESULT.json), [G02 work order](parallel/GROK-VAULT-G02.md). 35/35 synthetic transitions PASS; C#/Windows NOT RUN. V5 reissue only; pre-confirmation, identity/session validation, no blind backup rollback; adoption HOLD.

## R11 — strict R08 verification tooling
[Review](R11-REVIEW.md), [results](R11-RESULT.json), [handoff](R11-HANDOFF.md), [tool](prototypes/r11/). Actual pure core 50 forward + 50 reverse and 13 negative cases PASS. Node CLI / git apply / C# NOT RUN; G02 scope reserved; adoption HOLD.

## R12 — session lifetime review
[Review](R12-REVIEW.md), [results](R12-RESULT.json), [model](prototypes/r12/session-lifetime-model.mjs), [handoff](R12-HANDOFF.md). 28/28 targeted model PASS; 16807 sequences, 19607 transitions, zero invariant violations in bounded synthetic scope. No product patch; runtime NOT RUN; G02 separate; HOLD.

## R13 — actual Git/Node section verification
[Review](R13-REVIEW.md), [results](R13-RESULT.json), [log](evidence/R13-GIT-NODE-LOG.txt). Exact broker source and R11 module pins; R08 extracted section 3/50 hunks actual git apply/check/reverse PASS, Node 3+3 hunks and 5 negative PASS; postimage/original byte match. Full patch/CLI/C#/Windows NOT RUN; HOLD.

## R14 — C# session lifetime coordination candidate
[Implementation](R14-IMPLEMENTATION.md), [evidence](R14-RESULT.json), [source and test project](prototypes/r14/). 12 structural checks PASS; 26 C# definitions NOT RUN. Standalone candidate, no actual key erasure or product adoption; HOLD.

## R15 — owned key buffer candidate and executed reference
[Implementation](R15-IMPLEMENTATION.md), [evidence](R15-RESULT.json), [qualification handoff](R15-HANDOFF.md), [source](prototypes/r15/). Private 128-byte owner over exact R14 gate; 24 C# test definitions NOT RUN. Actual independent Python 20 PASS (64 thread iterations inside one case), AESGCM 5 PASS, nine broken reference variants detected. Ten local source/evidence blobs match remote creation. No product patch, adoption HOLD.

## R16 — G02 independent review and narrow correction proposal
[Review](R16-REVIEW.md), [results](R16-RESULT.json), [G03 handoff](R16-G03-HANDOFF.md), [candidate and tests](prototypes/r16/). 34 raw SHA-256 matches, 15 normalized preimages, 23 test names matched. Two P0 candidates, five other findings, existing regression blocker. Eight correction hunks, six C# definitions NOT RUN; four source-derived model comparisons. G02 PARTIAL / HOLD.
