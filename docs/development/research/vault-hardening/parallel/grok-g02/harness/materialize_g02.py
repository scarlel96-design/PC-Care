"""Copy the G02 candidate into a disposable product worktree and write a git diff.

Does not commit the product worktree. The stored patch is the review artifact.
"""

from __future__ import annotations

import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CANDIDATE = ROOT / "candidate" / "LabRecoveryReissue.cs"
PRODUCT = "c9b84397f0dee2a3dc5f68888a7fa93304913aed"


def repo_root() -> Path:
    return Path(subprocess.check_output(["git", "rev-parse", "--show-toplevel"], text=True).strip())


def read_text(path: Path) -> tuple[str, bytes]:
    data = path.read_bytes()
    newline = b"\r\n" if b"\r\n" in data else b"\n"
    return data.replace(b"\r\n", b"\n").decode("utf-8"), newline


def write_text(path: Path, text: str, newline: bytes) -> None:
    data = text.encode("utf-8")
    if newline == b"\r\n":
        data = data.replace(b"\n", b"\r\n")
    path.write_bytes(data)


def replace_once(path: Path, old: str, new: str) -> None:
    text, newline = read_text(path)
    count = text.count(old)
    if count != 1:
        raise SystemExit(f"{path}: expected one match, found {count} for {old[:60]!r}")
    write_text(path, text.replace(old, new, 1), newline)


def main() -> int:
    if len(sys.argv) != 2:
        print("usage: materialize_g02.py WORKTREE", file=sys.stderr)
        return 2
    worktree = Path(sys.argv[1])
    repo = repo_root()
    if not (worktree / ".git").exists():
        subprocess.check_call(["git", "-C", str(repo), "worktree", "add", "--detach", str(worktree), PRODUCT])
    subprocess.check_call(["git", "-C", str(worktree), "reset", "--hard", PRODUCT])
    subprocess.check_call(["git", "-C", str(worktree), "clean", "-fd"])
    src = worktree / "src"
    slots = src / "SmartPerformanceDoctor.SecurityLab" / "src" / "VaultV4" / "LabRecoverySlots.cs"
    replace_once(slots, "public static class LabRecoverySlots", "public static partial class LabRecoverySlots")
    old_wrap = """    public static (IReadOnlyList<string> Codes, string Path) GenerateAndWrap(string vaultRoot, string vaultId, byte[] vmk,
        bool authenticatedTestFormat = false)
    {
        var recoveryRoot = LabVaultCrypto.GenerateKey();
        try
        {
            var aadVmk = Encoding.UTF8.GetBytes(\"rec-vmk:\" + vaultId);
            var vmkWrap = Wrap(recoveryRoot, vmk, aadVmk);
            var salt = LabVaultCrypto.GenerateSalt(16);
            var store = new Store
            {
                SchemaVersion = authenticatedTestFormat ? 6 : 0,
                VaultId = authenticatedTestFormat ? vaultId : \"\",
                SaltHex = Convert.ToHexString(salt),
                VmkWrapNonceHex = Convert.ToHexString(vmkWrap.Nonce),
                VmkWrapTagHex = Convert.ToHexString(vmkWrap.Tag),
                VmkWrapCipherHex = Convert.ToHexString(vmkWrap.Cipher)
            };

            var codes = new List<string>();
            var kdf = LabKdfParams.FromProfile(LabKdfProfile.Balanced);
            for (var i = 0; i < 10; i++)
            {
                var raw = RandomNumberGenerator.GetBytes(16);
                var code = string.Join(\"-\", Enumerable.Range(0, 8)
                    .Select(offset => BitConverter.ToUInt16(raw, offset * 2).ToString(\"X4\")));
                CryptographicOperations.ZeroMemory(raw);
                codes.Add(code);
                var slotSalt = LabVaultCrypto.GenerateSalt(16);
                var kek = LabVaultCrypto.DeriveArgon2id(code, slotSalt, kdf.Iterations, kdf.MemoryKb, kdf.Parallelism);
                try
                {
                    var aad = Encoding.UTF8.GetBytes($\"rec-slot:{vaultId}:{i}\");
                    var wrapped = Wrap(kek, recoveryRoot, aad);
                    store.Slots.Add(new Slot
                    {
                        HashHex = HashCode(salt, code),
                        SaltHex = Convert.ToHexString(slotSalt),
                        Iterations = kdf.Iterations,
                        MemoryKb = kdf.MemoryKb,
                        Parallelism = kdf.Parallelism,
                        NonceHex = Convert.ToHexString(wrapped.Nonce),
                        TagHex = Convert.ToHexString(wrapped.Tag),
                        CipherHex = Convert.ToHexString(wrapped.Cipher),
                        Used = false
                    });
                }
                finally
                {
                    CryptographicOperations.ZeroMemory(kek);
                }
            }

            var path = PathOf(vaultRoot, authenticatedTestFormat);
"""
    new_wrap = """    public static (IReadOnlyList<string> Codes, string Path) GenerateAndWrap(string vaultRoot, string vaultId, byte[] vmk,
        bool authenticatedTestFormat = false)
    {
        var (codes, store, recoveryRoot) = BuildFreshStore(vaultId, vmk, authenticatedTestFormat);
        try
        {
            var path = PathOf(vaultRoot, authenticatedTestFormat);
"""
    replace_once(slots, old_wrap, new_wrap)
    destination = slots.parent / "LabRecoveryReissue.cs"
    text, _ = read_text(CANDIDATE)
    _, newline = read_text(slots)
    write_text(destination, text, newline)

    phase2 = src / "SmartPerformanceDoctor.SecurityLab" / "src" / "VaultV4" / "LabVaultService.Phase2.cs"
    replace_once(
        phase2,
        "public sealed partial class LabVaultService\n{",
        "public sealed partial class LabVaultService\n{\n    private readonly LabRecoverySlots.ReissueSession _recoveryReissue = new();",
    )
    old_reissue = """    /// <summary>
    /// Re-issue recovery slots without changing password (design §11 re-key recovery).
    /// Requires write session + password proof. Invalidates all previous one-time codes.
    /// </summary>
    public LabVaultOperationResult ReissueRecoveryCodes(string password)
    {
        using var operation = EnterOperation();
        if (_header?.Version == 6) return FailOp(\"시험 세대의 복구 자료를 보존합니다.\");
        EnsureWriteUnlocked();
        if (_header is null || _vmk is null)
        {
            return FailOp(\"금고가 잠겨 있습니다.\");
        }

        if (string.IsNullOrWhiteSpace(password))
        {
            return FailOp(\"복구 코드 재발급에는 현재 비밀번호 확인이 필요합니다.\");
        }

        var salt = Convert.FromHexString(_header.SaltHex);
        var kek = LabVaultCrypto.DeriveArgon2id(
            password,
            salt,
            _header.KdfIterations,
            _header.KdfMemoryKb,
            _header.KdfParallelism);
        try
        {
            var wrapped = new Wrapped(
                Convert.FromHexString(_header.WrappedVmkNonceHex),
                Convert.FromHexString(_header.WrappedVmkTagHex),
                Convert.FromHexString(_header.WrappedVmkCipherHex));
            try
            {
                var check = UnwrapKey(kek, wrapped, Encoding.UTF8.GetBytes(\"vmk:\" + _header.VaultId));
                if (!LabCryptoCompare.FixedTimeEquals(check, _vmk))
                {
                    CryptographicOperations.ZeroMemory(check);
                    return FailOp(\"비밀번호가 올바르지 않습니다.\");
                }

                CryptographicOperations.ZeroMemory(check);
            }
            catch (CryptographicException)
            {
                return FailOp(\"비밀번호가 올바르지 않습니다.\");
            }
        }
        finally
        {
            CryptographicOperations.ZeroMemory(kek);
            CryptographicOperations.ZeroMemory(salt);
        }

        var (codes, _) = LabRecoverySlots.GenerateAndWrap(_root, _header.VaultId, _vmk);
        _securityState = LabSecurityState.Unlocked;
        AppendAudit(\"recovery_reissue\", \"count=\" + codes.Count);
        RefreshIntegritySnapshot();
        var snap = LabRecoverySlots.Snapshot(_root);
        return new LabVaultOperationResult
        {
            Success = true,
            Message = \"복구 코드가 재발급되었습니다. 이전 코드는 모두 무효입니다. \" + snap.ToUiLine(),
            ProcessedCount = codes.Count,
            RecoveryCodes = codes,
            SecurityState = _securityState.ToString()
        };
    }
"""
    new_reissue = r'''    /// <summary>
    /// Immediate V5 reissue is closed. Callers use prepare, confirm, then commit.
    /// </summary>
    public LabVaultOperationResult ReissueRecoveryCodes(string password)
    {
        using var operation = EnterOperation();
        if (_header?.Version == 6) return FailOp("시험 세대의 복구 자료를 보존합니다.");
        if (string.IsNullOrWhiteSpace(password))
        {
            return FailOp("복구 코드 재발급에는 현재 비밀번호 확인이 필요합니다.");
        }

        return new LabVaultOperationResult
        {
            Success = false,
            Message = "즉시 재발급은 비활성화되었습니다. 준비, 보관 확인, 게시 순서를 사용하세요.",
            RecoveryReissueStatus = "Blocked",
            SecurityState = _securityState.ToString()
        };
    }

    public LabVaultOperationResult PrepareRecoveryReissue(string password, DateTimeOffset? utcNow = null, Action<string>? fault = null)
    {
        using var operation = EnterOperation();
        var denied = DenyReissue(password);
        if (denied is not null) return denied;
        return MapReissue(_recoveryReissue.Prepare(_root, _header!.VaultId, _vmk!, SessionToken(), true, utcNow ?? DateTimeOffset.UtcNow, fault));
    }

    public LabVaultOperationResult ConfirmRecoveryReissue(string proposalId, bool saved, DateTimeOffset? utcNow = null)
    {
        using var operation = EnterOperation();
        if (_header?.Version == 6) return FailOp("시험 세대의 복구 자료를 보존합니다.");
        return MapReissue(_recoveryReissue.Confirm(proposalId, saved, utcNow ?? DateTimeOffset.UtcNow));
    }

    public LabVaultOperationResult CommitRecoveryReissue(
        string proposalId,
        string password,
        DateTimeOffset? utcNow = null,
        CancellationToken cancellationToken = default,
        Action<string>? fault = null)
    {
        using var operation = EnterOperation();
        var denied = DenyReissue(password);
        if (denied is not null)
        {
            _recoveryReissue.Discard("Blocked");
            return new LabVaultOperationResult
            {
                Success = false,
                Message = denied.Message,
                RecoveryReissueStatus = "Blocked",
                SecurityState = _securityState.ToString()
            };
        }

        var result = _recoveryReissue.Commit(
            proposalId,
            _root,
            _header!.VaultId,
            _vmk!,
            SessionToken(),
            true,
            utcNow ?? DateTimeOffset.UtcNow,
            cancellationToken,
            fault);
        if (result.Status is "Committed" or "CommittedNeedsReview")
        {
            try
            {
                _securityState = LabSecurityState.Unlocked;
                AppendAudit("recovery_reissue", "count=" + (result.RecoveryCodes?.Count ?? 0));
                fault?.Invoke("Audit");
                RefreshIntegritySnapshot();
                fault?.Invoke("Refresh");
                _ = LabRecoverySlots.Snapshot(_root);
            }
            catch (Exception ex) when (ex is not OutOfMemoryException)
            {
                return MapReissue(new LabRecoverySlots.ReissueResult
                {
                    Status = "CommittedNeedsReview",
                    CodesActive = true,
                    ProposalId = result.ProposalId,
                    RecoveryCodes = result.RecoveryCodes,
                    Message = "새 복구 코드는 게시되었습니다. 이후 갱신 확인이 필요합니다."
                });
            }
        }

        return MapReissue(result);
    }

    public LabVaultOperationResult CancelRecoveryReissue()
    {
        using var operation = EnterOperation();
        return MapReissue(_recoveryReissue.Cancel());
    }

    private void DiscardRecoveryReissue(string status) => _recoveryReissue.Discard(status);

    private LabVaultOperationResult? DenyReissue(string password)
    {
        if (_header?.Version == 6) return FailOp("시험 세대의 복구 자료를 보존합니다.");
        try
        {
            EnsureWriteUnlocked();
        }
        catch (InvalidOperationException)
        {
            return FailOp("쓰기 세션이 아닙니다.");
        }

        if (_header is null || _vmk is null) return FailOp("금고가 잠겨 있습니다.");
        if (!PasswordMatches(password)) return FailOp("비밀번호가 올바르지 않습니다.");
        return null;
    }

    private string SessionToken() => $"{_unlockedAt.UtcTicks}:{_header!.VaultId}";

    private bool PasswordMatches(string password)
    {
        if (string.IsNullOrWhiteSpace(password) || _header is null || _vmk is null) return false;
        var salt = Convert.FromHexString(_header.SaltHex);
        var kek = LabVaultCrypto.DeriveArgon2id(
            password, salt, _header.KdfIterations, _header.KdfMemoryKb, _header.KdfParallelism);
        try
        {
            var wrapped = new Wrapped(
                Convert.FromHexString(_header.WrappedVmkNonceHex),
                Convert.FromHexString(_header.WrappedVmkTagHex),
                Convert.FromHexString(_header.WrappedVmkCipherHex));
            try
            {
                var check = UnwrapKey(kek, wrapped, Encoding.UTF8.GetBytes("vmk:" + _header.VaultId));
                try
                {
                    return LabCryptoCompare.FixedTimeEquals(check, _vmk);
                }
                finally
                {
                    CryptographicOperations.ZeroMemory(check);
                }
            }
            catch (CryptographicException)
            {
                return false;
            }
        }
        finally
        {
            CryptographicOperations.ZeroMemory(kek);
            CryptographicOperations.ZeroMemory(salt);
        }
    }

    private LabVaultOperationResult MapReissue(LabRecoverySlots.ReissueResult result) => new()
    {
        Success = result.Status is "Pending" or "Confirmed" or "Committed" or "CommittedNeedsReview",
        Message = result.Message,
        ProcessedCount = result.RecoveryCodes?.Count ?? 0,
        RecoveryCodes = result.RecoveryCodes,
        SecurityState = _securityState.ToString(),
        RecoveryProposalId = result.ProposalId,
        RecoveryCodesActive = result.CodesActive,
        RecoveryReissueStatus = result.Status
    };
'''
    replace_once(phase2, old_reissue, new_reissue)
    service = src / "SmartPerformanceDoctor.SecurityLab" / "src" / "VaultV4" / "LabVaultService.cs"
    replace_once(
        service,
        "        _securityState = LabSecurityState.Locked;\n    }",
        "        _securityState = LabSecurityState.Locked;\n        DiscardRecoveryReissue(\"Locked\");\n    }",
    )
    models = src / "SmartPerformanceDoctor.SecurityLab" / "src" / "VaultV4" / "LabVaultModels.cs"
    replace_once(
        models,
        "    public IReadOnlyList<string>? RecoveryCodes { get; init; }\n}",
        "    public IReadOnlyList<string>? RecoveryCodes { get; init; }\n    public string? RecoveryProposalId { get; init; }\n    public bool RecoveryCodesActive { get; init; }\n    public string RecoveryReissueStatus { get; init; } = \"\";\n}",
    )
    app_models = src / "SmartPerformanceDoctor.App" / "Models" / "Security" / "SecureVaultModels.cs"
    replace_once(
        app_models,
        "    public IReadOnlyList<string>? RecoveryCodes { get; init; }\n    public string VaultFormat { get; init; } = \"\";",
        "    public IReadOnlyList<string>? RecoveryCodes { get; init; }\n    public string? RecoveryProposalId { get; init; }\n    public bool RecoveryCodesActive { get; init; }\n    public string RecoveryReissueStatus { get; init; } = \"\";\n    public string VaultFormat { get; init; } = \"\";",
    )
    backend = src / "SmartPerformanceDoctor.App" / "Services" / "Security" / "SecureVaultLabBackend.cs"
    replace_once(
        backend,
        """        var result = _vault.ReissueRecoveryCodes(password);
        return new SecureVaultOperationResult
        {
            Success = result.Success,
            Message = result.Message,
            RecoveryCodes = result.RecoveryCodes,
            VaultFormat = AuthenticatedFormat,
            ProcessedCount = result.ProcessedCount
        };
    }
""",
        """        var result = _vault.ReissueRecoveryCodes(password);
        return MapRecovery(result);
    }

    public SecureVaultOperationResult PrepareRecoveryReissue(string password)
    {
        LabProductGate.EnsureEnabled("vault");
        EnsureVaultHandle();
        if (!_vault!.IsUnlocked) return Fail("금고를 연 뒤 복구 코드를 재발급하세요.");
        return MapRecovery(_vault.PrepareRecoveryReissue(password));
    }

    public SecureVaultOperationResult ConfirmRecoveryReissue(string proposalId, bool saved)
    {
        LabProductGate.EnsureEnabled("vault");
        EnsureVaultHandle();
        if (!_vault!.IsUnlocked) return Fail("금고를 연 뒤 복구 코드를 확인하세요.");
        return MapRecovery(_vault.ConfirmRecoveryReissue(proposalId, saved));
    }

    public SecureVaultOperationResult CommitRecoveryReissue(string proposalId, string password)
    {
        LabProductGate.EnsureEnabled("vault");
        EnsureVaultHandle();
        if (!_vault!.IsUnlocked) return Fail("금고를 연 뒤 복구 코드를 게시하세요.");
        return MapRecovery(_vault.CommitRecoveryReissue(proposalId, password));
    }

    public SecureVaultOperationResult CancelRecoveryReissue()
    {
        LabProductGate.EnsureEnabled("vault");
        EnsureVaultHandle();
        return _vault is null
            ? Fail("금고가 없습니다.")
            : MapRecovery(_vault.CancelRecoveryReissue());
    }

    private SecureVaultOperationResult MapRecovery(LabVaultOperationResult result) => new()
    {
        Success = result.Success,
        Message = result.Message,
        RecoveryCodes = result.RecoveryCodes,
        RecoveryProposalId = result.RecoveryProposalId,
        RecoveryCodesActive = result.RecoveryCodesActive,
        RecoveryReissueStatus = result.RecoveryReissueStatus,
        VaultFormat = AuthenticatedFormat,
        ProcessedCount = result.ProcessedCount
    };
""",
    )
    app_service = src / "SmartPerformanceDoctor.App" / "Services" / "Security" / "SecureVaultService.cs"
    replace_once(
        app_service,
        """        return _lab.ReissueRecoveryCodes(password);
    }
""",
        """        return _lab.ReissueRecoveryCodes(password);
    }

    public SecureVaultOperationResult PrepareLabRecoveryReissue(string password)
    {
        if (!IsLabVaultFormat) return Fail("복구 코드 재발급은 보안 금고 v5 Lab 경로에서만 지원됩니다.");
        return _lab.PrepareRecoveryReissue(password);
    }

    public SecureVaultOperationResult ConfirmLabRecoveryReissue(string proposalId, bool saved)
    {
        if (!IsLabVaultFormat) return Fail("복구 코드 재발급은 보안 금고 v5 Lab 경로에서만 지원됩니다.");
        return _lab.ConfirmRecoveryReissue(proposalId, saved);
    }

    public SecureVaultOperationResult CommitLabRecoveryReissue(string proposalId, string password)
    {
        if (!IsLabVaultFormat) return Fail("복구 코드 재발급은 보안 금고 v5 Lab 경로에서만 지원됩니다.");
        return _lab.CommitRecoveryReissue(proposalId, password);
    }

    public SecureVaultOperationResult CancelLabRecoveryReissue()
    {
        if (!IsLabVaultFormat) return Fail("복구 코드 재발급은 보안 금고 v5 Lab 경로에서만 지원됩니다.");
        return _lab.CancelRecoveryReissue();
    }
""",
    )
    view = src / "SmartPerformanceDoctor.App" / "ViewModels" / "SecureVaultViewModel.cs"
    replace_once(
        view,
        """        var result = _service.ReissueLabRecoveryCodes(password);
        StatusLine = result.Message;
        RefreshState();
        return result;
    }
""",
        """        var result = _service.ReissueLabRecoveryCodes(password);
        StatusLine = result.Message;
        RefreshState();
        return result;
    }

    public SecureVaultOperationResult PrepareRecoveryReissue(string password)
    {
        var result = _service.PrepareLabRecoveryReissue(password);
        StatusLine = result.Message;
        return result;
    }

    public SecureVaultOperationResult ConfirmRecoveryReissue(string proposalId, bool saved)
    {
        var result = _service.ConfirmLabRecoveryReissue(proposalId, saved);
        StatusLine = result.Message;
        return result;
    }

    public SecureVaultOperationResult CommitRecoveryReissue(string proposalId, string password)
    {
        var result = _service.CommitLabRecoveryReissue(proposalId, password);
        StatusLine = result.Message;
        RefreshState();
        return result;
    }

    public SecureVaultOperationResult CancelRecoveryReissue()
    {
        var result = _service.CancelLabRecoveryReissue();
        StatusLine = result.Message;
        return result;
    }
""",
    )
    page = src / "SmartPerformanceDoctor.App" / "Views" / "SecureVaultCenterPage.xaml.cs"
    old_page = """    private async void ReissueRecoveryCodes(object sender, RoutedEventArgs e)
    {
        if (!_viewModel.IsLabVaultFormat)
        {
            _viewModel.SetStatus(\"복구 코드 재발급은 v5 Lab 금고에서만 지원됩니다.\");
            return;
        }

        var passwordBox = new PasswordBox { PlaceholderText = \"현재 마스터 비밀번호 확인\" };
        var dialog = new ContentDialog
        {
            Title = \"복구 코드 재발급\",
            Content = new StackPanel
            {
                Spacing = 8,
                Children =
                {
                    new TextBlock
                    {
                        Text = \"이전 일회용 복구 코드는 모두 무효가 됩니다. 새 코드 10개가 발급됩니다.\",
                        TextWrapping = TextWrapping.Wrap
                    },
                    passwordBox
                }
            },
            PrimaryButtonText = \"재발급\",
            CloseButtonText = \"취소\",
            DefaultButton = ContentDialogButton.Close,
            XamlRoot = XamlRoot
        };

        if (await dialog.ShowAsync() != ContentDialogResult.Primary)
        {
            return;
        }

        var result = _viewModel.ReissueRecoveryCodes(passwordBox.Password);
        if (result.Success && result.RecoveryCodes is { Count: > 0 })
        {
            await ShowRecoveryKeyDialogAsync(
                \"복구 코드 재발급 완료\",
                \"이전 코드는 모두 무효입니다. 새 복구 코드 10개를 보관하세요.\\n\\n\"
                + string.Join(Environment.NewLine, result.RecoveryCodes));
        }
        else
        {
            _viewModel.SetStatus(result.Message);
        }
    }
"""
    new_page = r'''    private async void ReissueRecoveryCodes(object sender, RoutedEventArgs e)
    {
        if (!_viewModel.IsLabVaultFormat)
        {
            _viewModel.SetStatus("복구 코드 재발급은 v5 Lab 금고에서만 지원됩니다.");
            return;
        }

        var passwordBox = new PasswordBox { PlaceholderText = "현재 마스터 비밀번호 확인" };
        var dialog = new ContentDialog
        {
            Title = "복구 코드 재발급",
            Content = new StackPanel
            {
                Spacing = 8,
                Children =
                {
                    new TextBlock
                    {
                        Text = "새 코드는 보관 확인 후 게시됩니다. 게시 전에는 기존 코드가 유효합니다.",
                        TextWrapping = TextWrapping.Wrap
                    },
                    passwordBox
                }
            },
            PrimaryButtonText = "준비",
            CloseButtonText = "취소",
            DefaultButton = ContentDialogButton.Close,
            XamlRoot = XamlRoot
        };

        if (await dialog.ShowAsync() != ContentDialogResult.Primary)
        {
            return;
        }

        var prepared = _viewModel.PrepareRecoveryReissue(passwordBox.Password);
        if (!prepared.Success || prepared.RecoveryCodes is not { Count: > 0 } || string.IsNullOrEmpty(prepared.RecoveryProposalId))
        {
            _viewModel.SetStatus(prepared.Message);
            return;
        }

        var saved = new CheckBox { Content = "코드 10개를 안전한 곳에 보관했습니다." };
        var review = new ContentDialog
        {
            Title = "아직 활성화되지 않은 복구 코드",
            Content = new StackPanel
            {
                Spacing = 8,
                Children =
                {
                    new TextBlock
                    {
                        Text = "이 코드는 아직 활성화되지 않았습니다. 기존 코드가 계속 유효합니다.\n\n"
                            + string.Join(Environment.NewLine, prepared.RecoveryCodes),
                        TextWrapping = TextWrapping.Wrap
                    },
                    saved
                }
            },
            PrimaryButtonText = "보관 확인 후 게시",
            CloseButtonText = "취소",
            DefaultButton = ContentDialogButton.Close,
            XamlRoot = XamlRoot
        };
        if (await review.ShowAsync() != ContentDialogResult.Primary || saved.IsChecked != true)
        {
            _viewModel.CancelRecoveryReissue();
            _viewModel.SetStatus("재발급을 취소했습니다. 기존 복구 코드를 유지합니다.");
            return;
        }

        var confirmed = _viewModel.ConfirmRecoveryReissue(prepared.RecoveryProposalId, saved: true);
        if (!confirmed.Success)
        {
            _viewModel.CancelRecoveryReissue();
            _viewModel.SetStatus(confirmed.Message);
            return;
        }

        var committed = _viewModel.CommitRecoveryReissue(prepared.RecoveryProposalId, passwordBox.Password);
        _viewModel.SetStatus(committed.Message);
    }
'''
    replace_once(page, old_page, new_page)
    subprocess.check_call(["git", "-C", str(worktree), "add", "-A", "src"])
    patch = ROOT / "patches" / "G02-RecoveryReissue.patch"
    patch.parent.mkdir(parents=True, exist_ok=True)
    diff = subprocess.check_output(["git", "-C", str(worktree), "diff", "--cached", "--binary"], text=False)
    patch.write_bytes(diff)
    print(f"wrote {patch} ({len(diff)} bytes)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
