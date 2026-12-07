# IDPS-PURE-VERIFY — execution handoff

Use existing SDK 10.0.402. No VM, admin, installation or host changes. Verify detached clean candidate af81541b7b74ae64aaef75304e377b72db45bf5b and product c9b84397f0dee2a3dc5f68888a7fa93304913aed. Confirm product Contracts.cs Git blob 1ca836d182b17114495c7472699e2d6ebea87dac and all 14 candidate blobs in evidence. Run from candidate root after replacing placeholder:

```powershell
dotnet --version
dotnet run --project docs/development/research/idps/prototypes/w1a/W1A.Prototype.csproj -c Release -p:ProductSourceRoot=<absolute-pinned-product-root>
dotnet run --project docs/development/research/idps/prototypes/w2a/W2A.Prototype.csproj -c Release
dotnet run --project docs/development/research/idps/prototypes/w2b/W2B.Prototype.csproj -c Release
node docs/development/research/idps/prototypes/w2a/oracle.mjs
node docs/development/research/idps/prototypes/w2b/oracle.mjs
```

Record exact commands, environment, stdout/stderr, individual exit codes, counts and SHA-256. Expected 44/42/38 C# and 40/23 JS; not observed. Stop promotion on baseline failure. Preserve evidence. Separate prototype fixes only for PV-01/02/03/09; decide PV-04. Update rule blob pin if W2A changes. No product, QA, CI, dependencies, AV3, host, VM, main, release or native sensor operation. No actual user data. Existing COD-WO30-B unchanged. Submit draft PR, no merge. W0 PARTIAL/W1 W2 BLOCKED/198 NOT RUN/NO-GO/HOLD remain.
