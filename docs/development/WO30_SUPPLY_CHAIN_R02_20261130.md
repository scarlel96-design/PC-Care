# GPT-WO30-06-R02 — release staging and trust-boundary audit

## PRE-FLIGHT
Latest handoff 97964139408527b6de05c205d7dd252b72f78c86; R01 already COMPLETE (27 manifest paths, 26 workflows). Do not repeat R01. Product f1d4e7a4872aca8d1114183840441d687a8b5c5e; main cfdd715faf33490118ebe91ebaa504c98119c1e8; QA e61db33834770e42940f39ccb6c1714944925c0c. PRs 1–5 open draft; no separate Codex WO30 branch found. Owner GPT; dependency R01 COMPLETE. Only docs/development/**. No private key content collected, published or needed. No scripts executed or product artifacts generated.

## Actual static evidence
40 source paths read, all blob identifiers matched to nontruncated product tree. 14/14 exact lexical anchors matched in additional readback. See source-map.json. This is static review, not an evaluated call graph or actual Windows execution.
- Build -> source scan -> clean with KeepDist -> publish-runtime -> verify-runtime -> modular setup and v1 package -> release collector.
- Setup selects app publish first, runtime if applicable; prepares layout via robocopy exclusions or recursive fallback, sanitizes and verifies root structure. Then signs layout if requested, optionally adds MSI, packs ZIP, publishes setup host, optionally signs host and appends payload. A final artifact hash is emitted. Root artifacts directory is excluded or sanitized on the normal path. No evidence that actual private key shipped in installed product.
- Update producer copies runtime material, sanitizes and verifies layout, hashes entries and writes v1 ZIP. Legacy inspection explicitly returns content-only, CanApply=false; apply re-inspects and checks dispatch. Do not claim unsigned update bypass.
- Portable/source/consumer publication have separate staging paths; actual final recursive membership and test profile exclusion not established.
- Aegis runtime trust selection is distinct from BuildPublisherTrust compilation policy. Preserve public-key-only production policy and separate test signing from verifier. Do not publish real key material or promote test roots.

## Findings
### SC07-R02 — P0, STATIC_CONFIRMED_CONTRACT_MISMATCH
Evidence: create-update-package L92–105; legacy inspector L135–145; UpdateInstallerService L79–96.
Producer emits v1; legacy content-only inspection returns CanApply=false; apply re-inspects. No unsigned update bypass established. Existing v2 publisher authorization remains required.

### SC08-R02 — P0, CONDITIONAL_RUNTIME_CONTAMINATION
Evidence: publish-runtime L314–341; prepare-installer-layout L38–53,94–95; RuntimeLayout L281–283,339–378; sanitizer L49–55.
Signing-enabled runtime conditionally copies dev/test private key into runtime tree. Normal installer path excludes/removes root artifacts; direct evidence reduces final-installer concern. No recursive content/credential/profile gate at final artifact. Runtime itself remains a candidate for contamination; actual files unknown.

### SC15 — P0, STATIC_TRUST_SELECTION_CANDIDATE
Evidence: AegisSigningKeys L19–28,35–57; AegisManifestBuildSigner L83–101; BuildPublisherTrust L12–24.
Aegis verifier can select the public half of signing material discovered through environment or runtime candidate paths before pinned public key. Reviewed path has no explicit production profile fence. Separate from update-engine compile-time trust. Full caller/ACL/privilege exposure not established; do not infer an exploitable bypass.

### SC16 — P0, STATIC_STALE_ARTIFACT_SELECTION
Evidence: build L23,58–63; clean-workspace L34–40; create-pccare-release L22–46.
Build preserves dist and emits new package to ReleaseRoot, but release collector prefers existing dist package of same version. Conditional stale artifact selection; current actual presence not established. Require current-run exact path/hash and no implicit fallback.

### SC17 — P1, STATIC_INCOMPLETE_FINAL_GATE
Evidence: scan-private-key L9–38; verify-runtime-signatures L61–79; build-modular-setup L118–130; pack-embedded-setup-payload L17–24.
Source scan exclusions and unreadable-file handling are not final artifact scanning. Base host signing precedes appended bytes; final hash only proves content identity, not final Authenticode validity. Require verified final bytes and separate explicit unsigned manual route.

### SC18 — P1, STATIC_PROFILE_EXCLUSION_GAP
Evidence: Directory.Build.targets L2–13; build-app; LayoutFileFilter L7–42; package-portable L21; package-source-zip L22–59.
VM test marker exists; selected packaging and installer file filters do not explicitly inspect assembly build metadata or approved per-artifact membership. Legacy portable/source bundles have separate broad copy paths. Test/probe artifact exclusion remains unqualified.

## Proposed acceptance
Use a new isolated build directory with a current-run receipt binding source, profile, exact paths, digest and route. Require explicit per-artifact inventory and bounded recursive inspection of runtime, installer host, embedded ZIP/MSI, update ZIP and portable/source outputs. Reject unknown, unreadable, uninspectable or mismatched contents. Use harmless synthetic markers only; record finding class without secret values. Verify exact final artifact rather than only preappend host. Separate explicit unsigned manual installer support from authenticated in-app updates; commercial Authenticode purchase excluded, authentication and privileged gates retained. Require trusted publisher issuance, restore graph, dated advisory scan, SBOM and provenance.
14 negative/normal artifact review cases proposed in artifact-acceptance.json, all NOT RUN. No actual output, PowerShell execution, C# tests, artifact scanning or publisher issuance verified. No new product PASS. Parent 06 PARTIAL and closeout 10 PARTIAL. Phase 1 NO-GO, integration HOLD.
Next independent continuation R03: build a pure synthetic artifact-evidence acceptance reference checker with negative cases; not a production scanner or execution authority.
