# R11 — bounded R08 execution handoff

Use existing verified tools; do not install or modify host/VM. In separate clean owned detached product checkout c9b84397f0dee2a3dc5f68888a7fa93304913aed, use read-only CLI from R11 research checkout:

```powershell
node <R11-checkout>/docs/development/research/vault-hardening/prototypes/r11/verify-r08.mjs <product-checkout> <R11-checkout>
```

Replace placeholders. Require exit 0 and 50 forward/50 reverse. Verify Git object pin 28d9be10fbca884e27aea5c8767fac548805ec30 and all source pins. Preserve exact patch bytes; handle LF/CRLF explicitly, never silently relax context. Run git apply --check on reviewed R08 only. Stop on failure and record exact output. Apply in owned disposable worktree only after scope approval. Run targeted 36 test cases with project tests/SmartPerformanceDoctor.Tests/SmartPerformanceDoctor.Tests.csproj, filter FullyQualifiedName~VaultHardeningR03Tests|FullyQualifiedName~VaultHardeningR04Tests|FullyQualifiedName~VaultHardeningR05Tests|FullyQualifiedName~VaultHardeningR06Tests|FullyQualifiedName~VaultHardeningR07Tests. Record per-class TRX counts; expected 16/10/5/3/2. Run applicable WO13VaultTransactionTests, WO15TrustedRecoveryTests, WO16VaultProtectionTests and WO16VaultStabilityTests separately. Record environment, command, exit, source and patch pins, SHA-256 raw logs. Stop on unexpected outcome. Do not run real user vault or actual legacy migration. Do not combine G02 until approved. Historical fixture, live-key ownership, crash/reopen and Windows qualification remain required. No product release, main merge, AV3 activation or approval change.
