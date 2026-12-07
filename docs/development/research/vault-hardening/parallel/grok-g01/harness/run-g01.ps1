# Reproducible GROK-VAULT-G01 checks against pinned product c9b84397.
# Does not modify the research checkout's product source. Uses a detached worktree.
$ErrorActionPreference = "Continue"
$repo = (Resolve-Path (Join-Path $PSScriptRoot "..\..\..\..\..\..\..")).Path
$evidence = Join-Path $repo "docs\development\research\vault-hardening\parallel\grok-g01\evidence"
$worktree = Join-Path $env:TEMP "g01-product-c9b84397"
$product = "c9b84397f0dee2a3dc5f68888a7fa93304913aed"
$harness = Join-Path $repo "docs\development\research\vault-hardening\parallel\grok-g01\harness\G01.Harness.csproj"
$argon131 = Join-Path $repo "docs\development\research\vault-hardening\parallel\grok-g01\harness\Argon131\Argon131.csproj"
$r03 = Join-Path $repo "docs\development\research\vault-hardening\prototypes\r03\PC-Care-R03.patch"
$recovery = Join-Path $repo "docs\development\research\vault-hardening\parallel\grok-g01\patches\G01-V5-RecoveryPublication.patch"
New-Item -ItemType Directory -Force -Path $evidence | Out-Null

function Log([string]$name, [scriptblock]$action) {
    $log = Join-Path $evidence $name
    Write-Host "RUN $name"
    & $action *>&1 | Tee-Object -FilePath $log
    $code = $LASTEXITCODE
    Add-Content -Path (Join-Path $evidence "exit-codes.txt") -Value "$name $code"
    Write-Host "EXIT $name $code"
    return $code
}

Set-Content -Path (Join-Path $evidence "exit-codes.txt") -Value ""
"dotnet $((dotnet --version).Trim())" | Set-Content (Join-Path $evidence "environment.txt")
"python $((python --version) 2>&1)" | Add-Content (Join-Path $evidence "environment.txt")
"os $([Environment]::OSVersion.VersionString)" | Add-Content (Join-Path $evidence "environment.txt")
"research $(git -C $repo rev-parse HEAD)" | Add-Content (Join-Path $evidence "environment.txt")
"product-tip-qualification $(git -C $repo rev-parse origin/codex/pccare-wo30-product-qualification)" | Add-Content (Join-Path $evidence "environment.txt")
"r03-tip $(git -C $repo rev-parse origin/docs/gpt-vault-hardening-r03-20261207)" | Add-Content (Join-Path $evidence "environment.txt")
"main $(git -C $repo rev-parse origin/main)" | Add-Content (Join-Path $evidence "environment.txt")

if (-not (Test-Path (Join-Path $worktree ".git"))) {
    git -C $repo worktree add --detach $worktree $product
    if ($LASTEXITCODE -ne 0) { throw "worktree add failed" }
}
git -C $worktree checkout --force --detach $product
git -C $worktree reset --hard $product
git -C $worktree clean -fd -e bin -e obj
if ((git -C $worktree rev-parse HEAD) -ne $product) { throw "product SHA mismatch" }
"worktree $(git -C $worktree rev-parse HEAD)" | Add-Content (Join-Path $evidence "environment.txt")
git -C $worktree hash-object `
    "src/SmartPerformanceDoctor.App/Services/Security/SecureVaultCrypto.cs" `
    "src/SmartPerformanceDoctor.App/Services/Security/SecureVaultService.cs" `
    "src/SmartPerformanceDoctor.SecurityLab/src/VaultV4/LabCryptoBroker.cs" `
    | Set-Content (Join-Path $evidence "baseline-blobs.txt")

function Apply-Pinned([string]$name, [string]$patch) {
    $apply = Join-Path $PSScriptRoot "apply_pinned_patch.py"
    python $apply $worktree $patch --check
    $check = $LASTEXITCODE
    "$name-check $check" | Add-Content (Join-Path $evidence "exit-codes.txt")
    if ($check -ne 0) { throw "$name check failed ($check)" }
    python $apply $worktree $patch
    $code = $LASTEXITCODE
    "$name-apply $code" | Add-Content (Join-Path $evidence "exit-codes.txt")
    if ($code -ne 0) { throw "$name apply failed ($code)" }
}

Log "python-pbkdf2.txt" {
    python -c @"
import hashlib
password = b'PC-Care-R03-synthetic-only'
salt = bytes(range(32))
for n in (310000, 600000):
    print(n, hashlib.pbkdf2_hmac('sha512', password, salt, n, dklen=32).hex())
"@
}

function Test-Stage([string]$name, [string]$filter, [string]$extra) {
    Log $name {
        dotnet test $harness -c Debug --nologo --filter $filter -p:ProductRoot=$worktree $extra.Split(' ', [System.StringSplitOptions]::RemoveEmptyEntries)
    }
}

Test-Stage "01-kdf.txt" "FullyQualifiedName~KdfCompatibilityTests" ""
Test-Stage "02-recovery-compat.txt" "FullyQualifiedName~RecoveryCompatibilityTests" ""
Test-Stage "03-recovery-lock-before.txt" "FullyQualifiedName~RecoveryLockTests" ""

Apply-Pinned "r03" $r03

Log "04-argon131.txt" { dotnet run --project $argon131 -c Release -p:ProductRoot=$worktree --nologo -p:CheckForOverflowUnderflow=false }
Test-Stage "05-kdf-after-r03.txt" "FullyQualifiedName~KdfCompatibilityTests" ""
Test-Stage "06-r03.txt" "FullyQualifiedName~R03ReviewTests|FullyQualifiedName~VaultHardeningR03Tests" "-p:G01IncludeR03=true"

Apply-Pinned "recovery" $recovery

Test-Stage "07-recovery-lock-after.txt" "FullyQualifiedName~RecoveryLockTests" "-p:G01IncludeR03=true -p:G01IncludeRecovery=true"
Test-Stage "08-recovery-fault.txt" "FullyQualifiedName~RecoveryFaultTests" "-p:G01IncludeR03=true -p:G01IncludeRecovery=true"
Test-Stage "09-recovery-compat-after.txt" "FullyQualifiedName~RecoveryCompatibilityTests" "-p:G01IncludeR03=true -p:G01IncludeRecovery=true"

git -C $worktree hash-object "src/SmartPerformanceDoctor.SecurityLab/src/VaultV4/LabRecoverySlots.cs" | Set-Content (Join-Path $evidence "patched-blob.txt")
Get-FileHash -Algorithm SHA256 $r03, $recovery, (Join-Path $evidence "python-pbkdf2.txt"), (Join-Path $evidence "04-argon131.txt") |
    ForEach-Object { "$($_.Hash) $($_.Path)" } | Set-Content (Join-Path $evidence "file-hashes.txt")
Write-Host "DONE"
Get-Content (Join-Path $evidence "exit-codes.txt")
