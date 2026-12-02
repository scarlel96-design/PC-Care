# GPT-WO30-02 — checkout QA preparation and source audit

Date: 2026-11-30. Owner: GPT. Result: PARTIAL. Integration HOLD. Phase 1 NO-GO.

## PRE-FLIGHT and boundaries

The main, WO-29 product, hardened QA and documentation HEADs matched the preceding state ledger. Open PRs #1–5 were observed. The QA reference is e61db33834770e42940f39ccb6c1714944925c0c. Product reference: f1d4e7a4872aca8d1114183840441d687a8b5c5e. Main reference: dbc374a69829fe6d3fd5fc78394d9a9763a4b407. Documentation parent: fbb65c72088fa92154600c08ac70fd9e131778f0. No product or QA source, tests, CI, release or production gates changed.

## Actual execution

Local Node.js v22.16.0. Reused the verified hardened QA package. The package contains 60 files; the local Git blob hash list matched the previously verified inventory. The pinned remote tree was retrieved again and was not truncated. This was a QA-only workspace, not a full Git checkout.

- `node --test tests/chatgpt-qa/*.test.mjs`: 344 PASS, 0 FAIL, 0 SKIP, exit 0. Log SHA-256: 88061f45e0db0167846f8b58b1fe47d491a787308754f61707020d77fad6a307.
- `node tools/chatgpt-qa/integrated-runner.mjs --root . --profile offline --strict`: PARTIAL, 4 PASS, 1 WARN, 8 SKIPPED, 0 BLOCKED, 0 ERROR, exit 1. Strict rejection is expected.
- `git ls-remote https://github.com/scarlel96-design/PC-Care.git HEAD`: exit 128, DNS resolution failed in the local execution environment. A full checkout was not acquired. No dotnet executable was available.
- Archive download could not be completed. No actual full-checkout CLI, hosted CI, Windows product or GUI test was performed.

The previous 8 skipped checks are retained: WO29 source/evidence, SDK workflow drift, build environment checkout, C# source guard, workflow trigger scope, change impact, UI static review, and premerge readiness. Independent remote inspection below is not a claim that those CLI checks ran.

## Direct remote evidence

Retrieve source blobs through the GitHub connector. Compare returned blob identifiers against the pinned, non-truncated tree. Inspect the actual source and historical JSON/text records. See [remote inspection](checkout-inputs/remote-source-evidence.json).

- AV3 source: all six required declarations are literal false. Historical gate records agree. ReadOnlyValidated remains present. This is source inspection, not a compiler or runtime proof.
- App: 1445 PASS / 0 FAIL / 111 SKIP; SecurityLab: 36 PASS / 0 FAIL / 0 SKIP. The three evidence source references match e638ca51ca0e12082df0d00dffb037a583e097c0. These are historical results.
- Central package declarations: 18 observed literal versions. Not a resolved dependency graph, vulnerability audit or evaluated MSBuild result.
- Recalculate historical 4096-transaction results from the original JSON rows: six observations per arm, 3,012,904,692 to 1,908,865,628 bytes median allocated, -36.64%; median elapsed 88,533.9141 to 80,346.9772 ms; ranges overlap. Native identity calls remain 1,003,935. Do not claim speed improvement.
- All 31 workflow blobs were read. 26 WO02–27 files contain a pull_request block without paths-ignore and use 10.0.x. Three WO28–29 files use 10.0.402 with a global.json write; two contain a version assertion. The two QA workflows contain no SDK selector. The old PR #3 scope proposal remains unmerged. These are line-level observations, not evaluated YAML, command ordering proof, actual SDK selection or event-engine tests. See [part 1](checkout-inputs/workflow-observations-01.json), [part 2](checkout-inputs/workflow-observations-02.json), [part 3](checkout-inputs/workflow-observations-03.json).

## Prepared inputs

Exact non-truncated Git tree comparisons generated [product paths](checkout-inputs/codex-files.txt), [QA paths](checkout-inputs/qa-files.txt), [XAML paths](checkout-inputs/ui-paths.txt) and [input manifest](checkout-inputs/input-manifest.json). 2,123 product paths, 62 QA paths, 51 app XAML paths, 670 src C# paths, 31 workflow files. No invalid or duplicate case-folded paths, overlapping ownership or QA paths outside scope were found by the independent path checks. Product delta includes historical evidence and docs. These are Git tree-derived inputs, not claims of semantic merge compatibility. No approval input was synthesized.

## Resume full checkout

Use a trusted, isolated complete clone. Fetch the documentation branch and the pinned product/QA references. Verify the checkout HEAD equals the input manifest QA SHA. Require a clean checkout, no sparse checkout and a complete file inventory. Do not assume the CLI's directory presence or workflow count checks prove completeness. Copy the three input lists from the documentation branch into a new local directory named qa-inputs; do not commit those copies to product branches. The paths must be repository-relative. Example from the root of the verified checkout:

```powershell
node tools/chatgpt-qa/integrated-runner.mjs --root . --profile checkout --strict --source-sha e61db33834770e42940f39ccb6c1714944925c0c --codex-files qa-inputs/codex-files.txt --qa-files qa-inputs/qa-files.txt --ui-paths qa-inputs/ui-paths.txt --output docs/qa/wo30-checkout-new-run.json
```

Use a fresh report path. Save stdout, stderr, exit code, tool versions and actual source hash. Do not supply fabricated premerge evidence. If premerge is skipped, retain PARTIAL or BLOCKED. The strict runner must not be bypassed. The workflow scope audit is expected to flag the unmerged historical scope proposal; do not modify the existing Windows workflows to obtain PASS. Recheck source refs if any branch changes. A complete local checkout alone does not prove Windows qualification.

## Disposition

The available local and direct remote checks are complete for this turn. The full checkout acceptance criterion remains open. Advance to independent GPT-WO30-03 (diagnostic quality and DNS execution authority audit) without waiting for a Windows environment. GPT-WO30-10 remains pending until dependency dispositions are resolved. No release or merge authorized.
