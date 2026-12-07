# Reproducible GROK-VAULT-G02 checks against pinned product c9b84397.
# Does not modify the research checkout's product source. Uses detached worktrees.
$ErrorActionPreference = "Continue"
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$OutputEncoding = [System.Text.Encoding]::UTF8
$repo = (Resolve-Path (Join-Path $PSScriptRoot "..\..\..\..\..\..\..")).Path
$evidence = Join-Path $repo "docs\development\research\vault-hardening\parallel\grok-g02\evidence"
$worktree = Join-Path $env:TEMP "g02-product-c9b84397"
$combined = Join-Path $env:TEMP "g02-r08-c9b84397"
$product = "c9b84397f0dee2a3dc5f68888a7fa93304913aed"
$harness = Join-Path $repo "docs\development\research\vault-hardening\parallel\grok-g02\harness\G02.Harness.csproj"
$killhost = Join-Path $repo "docs\development\research\vault-hardening\parallel\grok-g02\harness\killhost\G02.KillHost.csproj"
$patch = Join-Path $repo "docs\development\research\vault-hardening\parallel\grok-g02\patches\G02-RecoveryReissue.patch"
$r08 = Join-Path $repo "docs\development\research\vault-hardening\prototypes\r08\PC-Care-R03-R08-reviewed.patch"
$apply = Join-Path $PSScriptRoot "apply_pinned_patch.py"
New-Item -ItemType Directory -Force -Path $evidence | Out-Null
$env:G02_EVIDENCE = $evidence

function Log([string]$name, [scriptblock]$action) {
    $log = Join-Path $evidence $name
    Write-Host "RUN $name"
    & $action *>&1 | Tee-Object -FilePath $log
    $code = $LASTEXITCODE
    Add-Content -Path (Join-Path $evidence "exit-codes.txt") -Value "$name $code"
    Write-Host "EXIT $name $code"
    return $code
}

function Apply-Pinned([string]$name, [string]$tree, [string]$file) {
    $log = Join-Path $evidence "$name-apply.txt"
    python $apply $tree $file --check *>&1 | Tee-Object -FilePath $log
    $check = $LASTEXITCODE
    "$name-check $check" | Add-Content (Join-Path $evidence "exit-codes.txt")
    if ($check -ne 0) {
        $script:ApplyCode = $check
        return
    }
    python $apply $tree $file *>&1 | Tee-Object -FilePath $log -Append
    $script:ApplyCode = $LASTEXITCODE
    "$name-apply $($script:ApplyCode)" | Add-Content (Join-Path $evidence "exit-codes.txt")
}

Set-Content -Path (Join-Path $evidence "exit-codes.txt") -Value ""
@(
    "dotnet $((dotnet --version).Trim())"
    "python $((python --version) 2>&1)"
    "os $([Environment]::OSVersion.VersionString)"
    "git $((git --version) 2>&1)"
    "research $(git -C $repo rev-parse HEAD)"
    "branch $(git -C $repo rev-parse --abbrev-ref HEAD)"
    "product $product"
    "r08 $(git -C $repo rev-parse origin/docs/gpt-vault-hardening-r08-20261207)"
    "r09 $(git -C $repo rev-parse origin/docs/gpt-vault-hardening-r09-g01-review-20261207)"
    "r10 $(git -C $repo rev-parse origin/docs/gpt-vault-hardening-r10-20261207)"
    "g01 $(git -C $repo rev-parse origin/docs/grok-vault-g01-20261207)"
    "main $(git -C $repo rev-parse origin/main)"
) | Set-Content (Join-Path $evidence "environment.txt")

if (-not (Test-Path (Join-Path $worktree ".git"))) {
    git -C $repo worktree add --detach $worktree $product
    if ($LASTEXITCODE -ne 0) { throw "worktree add failed" }
}
git -C $worktree reset --hard $product
git -C $worktree clean -fd
if ((git -C $worktree rev-parse HEAD) -ne $product) { throw "product SHA mismatch" }
"worktree $(git -C $worktree rev-parse HEAD)" | Add-Content (Join-Path $evidence "environment.txt")

$blobs = @(
    "src/SmartPerformanceDoctor.SecurityLab/src/VaultV4/LabRecoverySlots.cs",
    "src/SmartPerformanceDoctor.SecurityLab/src/VaultV4/LabVaultService.Phase2.cs",
    "src/SmartPerformanceDoctor.SecurityLab/src/VaultV4/LabVaultService.cs",
    "src/SmartPerformanceDoctor.SecurityLab/src/VaultV4/LabVaultModels.cs",
    "src/SmartPerformanceDoctor.App/Models/Security/SecureVaultModels.cs",
    "src/SmartPerformanceDoctor.App/Services/Security/SecureVaultLabBackend.cs",
    "src/SmartPerformanceDoctor.App/Services/Security/SecureVaultService.cs",
    "src/SmartPerformanceDoctor.App/ViewModels/SecureVaultViewModel.cs",
    "src/SmartPerformanceDoctor.App/Views/SecureVaultCenterPage.xaml.cs"
)
git -C $worktree hash-object -- $blobs | Set-Content (Join-Path $evidence "baseline-blobs.txt")

Log "01-baseline.txt" {
    dotnet test $harness -c Debug --nologo --filter FullyQualifiedName~BaselineTests -p:ProductRoot=$worktree --results-directory $evidence --logger "trx;LogFileName=01-baseline.trx"
} | Out-Null

Apply-Pinned "g02" $worktree $patch
if ($script:ApplyCode -ne 0) { throw "G02 patch apply failed ($($script:ApplyCode))" }
git -C $worktree hash-object -- $blobs "src/SmartPerformanceDoctor.SecurityLab/src/VaultV4/LabRecoveryReissue.cs" | Set-Content (Join-Path $evidence "patched-blobs.txt")

Log "02-securitylab.txt" {
    dotnet build "$worktree\src\SmartPerformanceDoctor.SecurityLab\SmartPerformanceDoctor.SecurityLab.csproj" -c Debug --nologo
} | Out-Null
Log "03-app.txt" {
    dotnet build "$worktree\src\SmartPerformanceDoctor.App\SmartPerformanceDoctor.App.csproj" -c Debug -p:Platform=x64 --nologo
} | Out-Null
Log "04-killhost.txt" {
    dotnet build $killhost -c Debug --nologo -p:ProductRoot=$worktree
} | Out-Null
$env:G02_KILLHOST = Join-Path $repo "docs\development\research\vault-hardening\parallel\grok-g02\harness\killhost\bin\Debug\net10.0-windows\G02.KillHost.exe"
if (-not (Test-Path $env:G02_KILLHOST)) {
    $found = Get-ChildItem -Path (Join-Path $repo "docs\development\research\vault-hardening\parallel\grok-g02\harness\killhost\bin") -Filter G02.KillHost.exe -Recurse | Select-Object -First 1
    if ($found) { $env:G02_KILLHOST = $found.FullName }
}
"killhost $env:G02_KILLHOST" | Add-Content (Join-Path $evidence "environment.txt")

Log "05-candidate.txt" {
    dotnet test $harness -c Debug --nologo --filter "FullyQualifiedName~CandidateTests|FullyQualifiedName~KillTests" -p:ProductRoot=$worktree -p:G02Candidate=true --results-directory $evidence --logger "trx;LogFileName=05-candidate.trx"
} | Out-Null

Log "06-product-reissue-expected-fail.txt" {
    dotnet test "$worktree\tests\SmartPerformanceDoctor.SecurityLab.Tests\SmartPerformanceDoctor.SecurityLab.Tests.csproj" -c Debug --nologo --filter FullyQualifiedName~Phase2_legacy_password_change_blocked_and_readonly_unlock --results-directory $evidence --logger "trx;LogFileName=06-product-reissue.trx"
} | Out-Null

if (-not (Test-Path (Join-Path $combined ".git"))) {
    git -C $repo worktree add --detach $combined $product
}
git -C $combined reset --hard $product
git -C $combined clean -fd
Apply-Pinned "g02-on-r08-tree" $combined $patch
$r08code = $script:ApplyCode
if ($r08code -eq 0) {
    Apply-Pinned "r08" $combined $r08
    $r08code = $script:ApplyCode
}
"r08-combined-apply $r08code" | Add-Content (Join-Path $evidence "exit-codes.txt")
if ($r08code -eq 0) {
    Log "07-r08-build.txt" {
        dotnet build "$combined\src\SmartPerformanceDoctor.SecurityLab\SmartPerformanceDoctor.SecurityLab.csproj" -c Debug --nologo
    } | Out-Null
    Log "08-r08-smoke.txt" {
        dotnet test $harness -c Debug --nologo --filter FullyQualifiedName~Commit_activates_new_codes -p:ProductRoot=$combined -p:G02Candidate=true --results-directory $evidence --logger "trx;LogFileName=08-r08-smoke.trx"
    } | Out-Null
}
else {
    "07-r08-build.txt NOT RUN" | Add-Content (Join-Path $evidence "exit-codes.txt")
    "08-r08-smoke.txt NOT RUN" | Add-Content (Join-Path $evidence "exit-codes.txt")
}

Write-Host "G02 stages recorded in $evidence"
