using System.Reflection;
using System.Runtime.InteropServices;
using System.Security.Cryptography;
using System.Text;
using SmartPerformanceDoctor.SecurityLab.Hardening;
using SmartPerformanceDoctor.SecurityLab.VaultV4;

namespace G02;

public class CandidateTests
{
    [Fact]
    public void Prepare_and_confirm_keep_the_old_store_until_cancel()
    {
        using var vault = SyntheticVault.Create();
        var before = vault.HashStore();
        Assert.False(File.Exists(vault.StorePath + ".previous"));
        Assert.True(vault.Unwrap(vault.OriginalCodes[0]));

        var closed = vault.Service.ReissueRecoveryCodes(SyntheticVault.Password);
        Assert.False(closed.Success);
        Assert.Equal("Blocked", closed.RecoveryReissueStatus);
        Assert.Equal(before, vault.HashStore());

        var whitespace = vault.Service.ReissueRecoveryCodes("   ");
        Assert.False(whitespace.Success);
        Assert.Equal(before, vault.HashStore());

        var wrongPassword = vault.Service.PrepareRecoveryReissue("Wrong-Password-99!");
        Assert.False(wrongPassword.Success);
        Assert.Equal(before, vault.HashStore());

        Assert.Throws<InvalidOperationException>(() => vault.Service.PrepareRecoveryReissue(
            SyntheticVault.Password,
            fault: name =>
            {
                if (name == "Prepared")
                {
                    throw new InvalidOperationException("prepared");
                }
            }));
        Assert.Equal(before, vault.HashStore());

        var prepared = vault.Service.PrepareRecoveryReissue(SyntheticVault.Password);
        Assert.True(prepared.Success, prepared.Message);
        Assert.Equal("Pending", prepared.RecoveryReissueStatus);
        Assert.False(prepared.RecoveryCodesActive);
        Assert.Equal(10, prepared.RecoveryCodes!.Count);
        Assert.False(string.IsNullOrEmpty(prepared.RecoveryProposalId));
        Assert.Equal(before, vault.HashStore());
        Assert.False(vault.Unwrap(prepared.RecoveryCodes[0]));

        var second = vault.Service.PrepareRecoveryReissue(SyntheticVault.Password);
        Assert.Equal("Blocked", second.RecoveryReissueStatus);
        Assert.Equal(before, vault.HashStore());

        Assert.Equal("Blocked", vault.Service.ConfirmRecoveryReissue("wrong-id", true).RecoveryReissueStatus);
        Assert.Equal("Blocked", vault.Service.ConfirmRecoveryReissue(prepared.RecoveryProposalId!, false).RecoveryReissueStatus);
        var confirmed = vault.Service.ConfirmRecoveryReissue(prepared.RecoveryProposalId!, true);
        Assert.Equal("Confirmed", confirmed.RecoveryReissueStatus);
        Assert.False(confirmed.RecoveryCodesActive);
        Assert.Equal("Confirmed", vault.Service.ConfirmRecoveryReissue(prepared.RecoveryProposalId!, true).RecoveryReissueStatus);
        Assert.Equal(before, vault.HashStore());
        Assert.True(vault.Unwrap(vault.OriginalCodes[1]));

        Assert.Equal("Cancelled", vault.Service.CancelRecoveryReissue().RecoveryReissueStatus);
        Assert.Equal("Blocked", vault.Service.ConfirmRecoveryReissue(prepared.RecoveryProposalId!, true).RecoveryReissueStatus);
        Assert.Equal(before, vault.HashStore());
        Assert.False(vault.Unwrap(prepared.RecoveryCodes[0]));

        var restartedRoot = vault.Root;
        var restartedId = vault.VaultId;
        var oldCode = vault.OriginalCodes[2];
        vault.Service.Dispose();
        using var restarted = new LabVaultService(restartedRoot);
        Assert.True(restarted.Unlock(SyntheticVault.Password).Success);
        Assert.Equal("Blocked", restarted.CommitRecoveryReissue(prepared.RecoveryProposalId!, SyntheticVault.Password).RecoveryReissueStatus);
        Assert.Equal(before, Convert.ToHexString(SHA256.HashData(File.ReadAllBytes(vault.StorePath))));
        Assert.True(LabRecoverySlots.TryUnwrapVmk(restartedRoot, restartedId, oldCode, out var vmk, out _, consume: false));
        if (vmk is not null)
        {
            CryptographicOperations.ZeroMemory(vmk);
        }
    }

    [Fact]
    public void Commit_activates_new_codes_and_does_not_restore_previous()
    {
        using var vault = SyntheticVault.Create();
        var before = vault.HashStore();
        var sibling = Path.Combine(vault.Root, "recovery", "sibling.txt");
        File.WriteAllText(sibling, "foreign-sibling");
        var prepared = PrepareConfirmed(vault);
        var committed = vault.Service.CommitRecoveryReissue(prepared.RecoveryProposalId!, SyntheticVault.Password);

        Assert.True(committed.Success, committed.Message);
        Assert.Equal("Committed", committed.RecoveryReissueStatus);
        Assert.True(committed.RecoveryCodesActive);
        Assert.NotEqual(before, vault.HashStore());
        Assert.Equal("foreign-sibling", File.ReadAllText(sibling));
        Assert.False(vault.Unwrap(vault.OriginalCodes[0]));
        Assert.True(vault.Unwrap(prepared.RecoveryCodes![0], consume: true));
        Assert.False(vault.Unwrap(prepared.RecoveryCodes[0], consume: true));
        Assert.True(vault.Unwrap(prepared.RecoveryCodes[1]));
        Assert.Equal("Blocked", vault.Service.CommitRecoveryReissue(prepared.RecoveryProposalId!, SyntheticVault.Password).RecoveryReissueStatus);

        var live = vault.HashStore();
        File.WriteAllBytes(vault.StorePath + ".previous", new byte[] { 9, 9, 9 });
        Assert.Equal("Blocked", new LabRecoverySlots.ReissueSession().RejectRestore().Status);
        Assert.Equal(live, vault.HashStore());

        var root = vault.Root;
        var vaultId = vault.VaultId;
        var surviving = prepared.RecoveryCodes[2];
        vault.Service.Dispose();
        using var reopened = new LabVaultService(root);
        Assert.True(reopened.Unlock(SyntheticVault.Password).Success);
        Assert.Equal(live, Convert.ToHexString(SHA256.HashData(File.ReadAllBytes(Path.Combine(root, "recovery", "recovery_slots.v5.json")))));
        Assert.True(LabRecoverySlots.TryUnwrapVmk(root, vaultId, surviving, out var vmk, out _, consume: false));
        if (vmk is not null)
        {
            CryptographicOperations.ZeroMemory(vmk);
        }

        Assert.False(reopened.ChangePassword(SyntheticVault.Password, "G02-Synthetic-Only-98!").Success);
    }

    [Fact]
    public void Wrong_commit_id_is_one_shot_and_keeps_the_old_store()
    {
        using var vault = SyntheticVault.Create();
        var before = vault.HashStore();
        var prepared = PrepareConfirmed(vault);
        Assert.Equal("Blocked", vault.Service.CommitRecoveryReissue("wrong-id", SyntheticVault.Password).RecoveryReissueStatus);
        Assert.Equal(before, vault.HashStore());
        Assert.Equal("Blocked", vault.Service.CommitRecoveryReissue(prepared.RecoveryProposalId!, SyntheticVault.Password).RecoveryReissueStatus);
        Assert.True(vault.Unwrap(vault.OriginalCodes[0]));
        Assert.False(vault.Unwrap(prepared.RecoveryCodes![0]));
    }

    [Fact]
    public void Expired_commit_keeps_the_old_store()
    {
        using var vault = SyntheticVault.Create();
        var before = vault.HashStore();
        var now = DateTimeOffset.UnixEpoch.AddHours(5);
        var prepared = vault.Service.PrepareRecoveryReissue(SyntheticVault.Password, now);
        Assert.Equal("Pending", prepared.RecoveryReissueStatus);
        Assert.Equal("Blocked", vault.Service.ConfirmRecoveryReissue(prepared.RecoveryProposalId!, true, now.AddSeconds(121)).RecoveryReissueStatus);
        Assert.Equal("Confirmed", vault.Service.ConfirmRecoveryReissue(prepared.RecoveryProposalId!, true, now.AddSeconds(10)).RecoveryReissueStatus);
        Assert.Equal("Blocked", vault.Service.CommitRecoveryReissue(prepared.RecoveryProposalId!, SyntheticVault.Password, now.AddSeconds(121)).RecoveryReissueStatus);
        Assert.Equal(before, vault.HashStore());
        Assert.True(vault.Unwrap(vault.OriginalCodes[0]));
    }

    [Fact]
    public void Wrong_password_at_commit_discards_the_proposal()
    {
        using var vault = SyntheticVault.Create();
        var before = vault.HashStore();
        var prepared = PrepareConfirmed(vault);
        var rejected = vault.Service.CommitRecoveryReissue(prepared.RecoveryProposalId!, "Wrong-Password-99!");
        Assert.False(rejected.Success);
        Assert.Equal("Blocked", rejected.RecoveryReissueStatus);
        Assert.Equal(before, vault.HashStore());
        Assert.Equal("Blocked", vault.Service.CommitRecoveryReissue(prepared.RecoveryProposalId!, SyntheticVault.Password).RecoveryReissueStatus);
        Assert.True(vault.Unwrap(vault.OriginalCodes[0]));
    }

    [Fact]
    public void Cancelled_commit_keeps_the_old_store()
    {
        using var vault = SyntheticVault.Create();
        var before = vault.HashStore();
        var prepared = PrepareConfirmed(vault);
        using var cancellation = new CancellationTokenSource();
        cancellation.Cancel();
        var result = vault.Service.CommitRecoveryReissue(
            prepared.RecoveryProposalId!,
            SyntheticVault.Password,
            cancellationToken: cancellation.Token);
        Assert.Equal("Blocked", result.RecoveryReissueStatus);
        Assert.Equal(before, vault.HashStore());
        Assert.False(vault.Unwrap(prepared.RecoveryCodes![0]));
    }

    [Fact]
    public void Lock_discards_the_proposal()
    {
        using var vault = SyntheticVault.Create();
        var before = vault.HashStore();
        var prepared = PrepareConfirmed(vault);
        vault.Service.Lock();
        var result = vault.Service.CommitRecoveryReissue(prepared.RecoveryProposalId!, SyntheticVault.Password);
        Assert.False(result.Success);
        Assert.Equal("Blocked", result.RecoveryReissueStatus);
        Assert.True(vault.Service.Unlock(SyntheticVault.Password).Success);
        Assert.Equal(before, vault.HashStore());
        Assert.True(vault.Unwrap(vault.OriginalCodes[0]));
        Assert.False(vault.Unwrap(prepared.RecoveryCodes![0]));
    }

    [Fact]
    public void Fault_before_replace_keeps_the_old_store()
    {
        using var vault = SyntheticVault.Create();
        var before = vault.HashStore();
        var prepared = PrepareConfirmed(vault);
        var result = vault.Service.CommitRecoveryReissue(prepared.RecoveryProposalId!, SyntheticVault.Password, fault: name =>
        {
            if (name == "BeforeReplace")
            {
                throw new InvalidOperationException("before");
            }
        });
        Assert.Equal("NotCommitted", result.RecoveryReissueStatus);
        Assert.False(result.Success);
        Assert.Equal(before, vault.HashStore());
        Assert.Empty(Directory.GetFiles(Path.GetDirectoryName(vault.StorePath)!, "*.recovery.tmp"));
        Assert.True(vault.Unwrap(vault.OriginalCodes[0]));
    }

    [Fact]
    public void Fault_after_replace_keeps_the_new_store_for_review()
    {
        AssertNeedsReview(vault => name =>
        {
            if (name == "AfterReplace")
            {
                throw new InvalidOperationException("after");
            }
        });
    }

    [Fact]
    public void Audit_failure_keeps_the_new_store_for_review()
    {
        AssertNeedsReview(vault => name =>
        {
            if (name == "Audit")
            {
                throw new InvalidOperationException("audit");
            }
        });
    }

    [Fact]
    public void Refresh_failure_keeps_the_new_store_for_review()
    {
        AssertNeedsReview(vault => name =>
        {
            if (name == "Refresh")
            {
                throw new InvalidOperationException("refresh");
            }
        });
    }

    [Fact]
    public void Missing_backup_keeps_the_new_store_for_review()
    {
        AssertNeedsReview(vault => name =>
        {
            if (name == "AfterReplace")
            {
                File.Delete(vault.StorePath + ".previous");
            }
        });
    }

    [Fact]
    public void Unknown_corruption_is_not_success_and_is_not_restored()
    {
        using var vault = SyntheticVault.Create();
        var sibling = Path.Combine(vault.Root, "recovery", "sibling.txt");
        File.WriteAllText(sibling, "foreign-sibling");
        var prepared = PrepareConfirmed(vault);
        var result = vault.Service.CommitRecoveryReissue(prepared.RecoveryProposalId!, SyntheticVault.Password, fault: name =>
        {
            if (name == "Unknown")
            {
                File.WriteAllBytes(vault.StorePath, new byte[] { 1, 2, 3 });
                throw new InvalidOperationException("unknown");
            }
        });

        Assert.False(result.Success);
        Assert.Equal("OutcomeUncertain", result.RecoveryReissueStatus);
        Assert.False(result.RecoveryCodesActive);
        Assert.Equal("foreign-sibling", File.ReadAllText(sibling));
        Assert.Equal(new byte[] { 1, 2, 3 }, File.ReadAllBytes(vault.StorePath));
        Assert.False(vault.Unwrap(vault.OriginalCodes[0]));
        Assert.False(vault.Unwrap(prepared.RecoveryCodes![0]));
        Assert.Equal("Blocked", new LabRecoverySlots.ReissueSession().RejectRestore().Status);
        Assert.Equal(new byte[] { 1, 2, 3 }, File.ReadAllBytes(vault.StorePath));
    }

    [Fact]
    public void Oversized_store_is_not_replaced()
    {
        using var vault = SyntheticVault.Create();
        var original = File.ReadAllBytes(vault.StorePath);
        var oversized = new byte[(1024 * 1024) + 1];
        original.CopyTo(oversized, 0);
        File.WriteAllBytes(vault.StorePath, oversized);
        var before = vault.HashStore();

        var prepared = vault.Service.PrepareRecoveryReissue(SyntheticVault.Password);

        Assert.False(prepared.Success);
        Assert.Equal("Blocked", prepared.RecoveryReissueStatus);
        Assert.Equal(before, vault.HashStore());
        Assert.Empty(Directory.GetFiles(Path.GetDirectoryName(vault.StorePath)!, "*.recovery.tmp"));
        File.WriteAllBytes(vault.StorePath, original);
        Assert.True(vault.Unwrap(vault.OriginalCodes[0]));
    }

    [Fact]
    public void Rewritten_file_identity_blocks_commit()
    {
        using var vault = SyntheticVault.Create();
        var prepared = PrepareConfirmed(vault);
        var bytes = File.ReadAllBytes(vault.StorePath);
        File.Delete(vault.StorePath);
        File.WriteAllBytes(vault.StorePath, bytes);
        var rewritten = vault.HashStore();

        var result = vault.Service.CommitRecoveryReissue(prepared.RecoveryProposalId!, SyntheticVault.Password);

        Assert.Equal("Blocked", result.RecoveryReissueStatus);
        Assert.Equal(rewritten, vault.HashStore());
        Assert.True(vault.Unwrap(vault.OriginalCodes[0]));
        Assert.False(vault.Unwrap(prepared.RecoveryCodes![0]));
    }

    [Fact]
    public void Hardlink_substitution_does_not_modify_the_foreign_file()
    {
        using var vault = SyntheticVault.Create();
        var prepared = PrepareConfirmed(vault);
        var foreign = Path.Combine(vault.Root, "foreign.bin");
        File.WriteAllBytes(foreign, Encoding.UTF8.GetBytes("foreign-not-a-vault"));
        var foreignHash = Convert.ToHexString(SHA256.HashData(File.ReadAllBytes(foreign)));
        File.Delete(vault.StorePath);
        Assert.True(CreateHardLink(vault.StorePath, foreign, IntPtr.Zero), "hardlink");

        var result = vault.Service.CommitRecoveryReissue(prepared.RecoveryProposalId!, SyntheticVault.Password);

        Assert.False(result.Success);
        Assert.False(result.RecoveryCodesActive);
        Assert.Equal("OutcomeUncertain", result.RecoveryReissueStatus);
        Assert.Equal(foreignHash, Convert.ToHexString(SHA256.HashData(File.ReadAllBytes(foreign))));
        Assert.Equal(foreignHash, Convert.ToHexString(SHA256.HashData(File.ReadAllBytes(vault.StorePath))));
    }

    [Fact]
    public void Reparse_substitution_does_not_modify_the_foreign_file()
    {
        var probe = Path.Combine(Path.GetTempPath(), "g02-reparse", Guid.NewGuid().ToString("N"));
        Directory.CreateDirectory(probe);
        try
        {
            var target = Path.Combine(probe, "target");
            File.WriteAllText(target, "x");
            File.CreateSymbolicLink(Path.Combine(probe, "link"), target);
        }
        catch (Exception ex) when (ex is IOException or UnauthorizedAccessException)
        {
            RecordStatus("reparse", "NOT RUN " + ex.GetType().Name);
            return;
        }
        finally
        {
            Directory.Delete(probe, recursive: true);
        }

        using var vault = SyntheticVault.Create();
        var prepared = PrepareConfirmed(vault);
        var foreign = Path.Combine(vault.Root, "foreign.bin");
        File.WriteAllBytes(foreign, Encoding.UTF8.GetBytes("foreign-not-a-vault"));
        var foreignHash = Convert.ToHexString(SHA256.HashData(File.ReadAllBytes(foreign)));
        File.Delete(vault.StorePath);
        File.CreateSymbolicLink(vault.StorePath, foreign);

        var result = vault.Service.CommitRecoveryReissue(prepared.RecoveryProposalId!, SyntheticVault.Password);

        Assert.False(result.Success);
        Assert.False(result.RecoveryCodesActive);
        Assert.Equal("OutcomeUncertain", result.RecoveryReissueStatus);
        Assert.Equal(foreignHash, Convert.ToHexString(SHA256.HashData(File.ReadAllBytes(foreign))));
        RecordStatus("reparse", "PASS");
    }

    [Fact]
    public void Held_consume_lock_blocks_commit()
    {
        using var vault = SyntheticVault.Create();
        var before = vault.HashStore();
        var prepared = PrepareConfirmed(vault);
        var directory = Path.GetDirectoryName(vault.StorePath)!;
        using var lease = VaultFileBoundary.OpenExclusive(
            directory,
            "consume.lock",
            !File.Exists(Path.Combine(directory, "consume.lock")));

        var result = vault.Service.CommitRecoveryReissue(prepared.RecoveryProposalId!, SyntheticVault.Password);

        Assert.Equal("Blocked", result.RecoveryReissueStatus);
        Assert.False(result.Success);
        lease.Dispose();
        Assert.Equal(before, vault.HashStore());
        Assert.True(vault.Unwrap(vault.OriginalCodes[0]));
    }

    [Fact]
    public void Consume_between_confirm_and_commit_wins()
    {
        using var vault = SyntheticVault.Create();
        var prepared = PrepareConfirmed(vault);
        Assert.True(vault.Unwrap(vault.OriginalCodes[0], consume: true));
        var consumed = vault.HashStore();

        var result = vault.Service.CommitRecoveryReissue(prepared.RecoveryProposalId!, SyntheticVault.Password);

        Assert.Equal("Blocked", result.RecoveryReissueStatus);
        Assert.Equal(consumed, vault.HashStore());
        Assert.False(vault.Unwrap(vault.OriginalCodes[0]));
        Assert.True(vault.Unwrap(vault.OriginalCodes[1]));
        Assert.False(vault.Unwrap(prepared.RecoveryCodes![0]));
    }

    [Fact]
    public void V6_header_and_direct_authenticated_generation_stay_unchanged()
    {
        using var vault = SyntheticVault.Create();
        var before = vault.HashStore();
        var header = typeof(LabVaultService).GetField("_header", BindingFlags.Instance | BindingFlags.NonPublic)!.GetValue(vault.Service);
        header!.GetType().GetProperty("Version")!.SetValue(header, 6);
        var refused = vault.Service.PrepareRecoveryReissue(SyntheticVault.Password);
        Assert.False(refused.Success);
        Assert.Equal("시험 세대의 복구 자료를 보존합니다.", refused.Message);
        Assert.Equal(before, vault.HashStore());
        header.GetType().GetProperty("Version")!.SetValue(header, 5);

        var blocked = vault.Service.ChangePassword(SyntheticVault.Password, "G02-Synthetic-Only-98!");
        Assert.False(blocked.Success);
        Assert.Contains("차단", blocked.Message);
        Assert.Equal(before, vault.HashStore());

        var vmk = ((byte[])typeof(LabVaultService).GetField("_vmk", BindingFlags.Instance | BindingFlags.NonPublic)!.GetValue(vault.Service)!).ToArray();
        try
        {
            var side = Path.Combine(vault.Root, "v6-side");
            var (codes, path) = LabRecoverySlots.GenerateAndWrap(side, vault.VaultId, vmk, authenticatedTestFormat: true);
            Assert.Equal(Path.Combine(side, "recovery", "recovery_slots.v6.json"), path);
            Assert.True(LabRecoverySlots.TryUnwrapVmk(side, vault.VaultId, codes[0], out var opened, out _, consume: false, requireAuthenticated: true));
            if (opened is not null)
            {
                CryptographicOperations.ZeroMemory(opened);
            }

            Assert.True(LabRecoverySlots.TryUnwrapVmk(side, vault.VaultId, codes[0], out var used, out _, consume: true, requireAuthenticated: true));
            if (used is not null)
            {
                CryptographicOperations.ZeroMemory(used);
            }

            Assert.False(LabRecoverySlots.TryUnwrapVmk(side, vault.VaultId, codes[0], out _, out _, consume: false, requireAuthenticated: true));
        }
        finally
        {
            CryptographicOperations.ZeroMemory(vmk);
        }

        Assert.Equal(before, vault.HashStore());
    }

    private static LabVaultOperationResult PrepareConfirmed(SyntheticVault vault)
    {
        var before = vault.HashStore();
        var prepared = vault.Service.PrepareRecoveryReissue(SyntheticVault.Password);
        Assert.Equal("Pending", prepared.RecoveryReissueStatus);
        var confirmed = vault.Service.ConfirmRecoveryReissue(prepared.RecoveryProposalId!, true);
        Assert.Equal("Confirmed", confirmed.RecoveryReissueStatus);
        Assert.Equal(before, vault.HashStore());
        return prepared;
    }

    private static void AssertNeedsReview(Func<SyntheticVault, Action<string>> fault)
    {
        using var vault = SyntheticVault.Create();
        var before = vault.HashStore();
        var sibling = Path.Combine(vault.Root, "recovery", "sibling.txt");
        File.WriteAllText(sibling, "foreign-sibling");
        var prepared = PrepareConfirmed(vault);
        var result = vault.Service.CommitRecoveryReissue(prepared.RecoveryProposalId!, SyntheticVault.Password, fault: fault(vault));
        Assert.True(result.Success, result.Message);
        Assert.Equal("CommittedNeedsReview", result.RecoveryReissueStatus);
        Assert.True(result.RecoveryCodesActive);
        Assert.NotEqual(before, vault.HashStore());
        Assert.Equal("foreign-sibling", File.ReadAllText(sibling));
        Assert.False(vault.Unwrap(vault.OriginalCodes[0]));
        Assert.True(vault.Unwrap(prepared.RecoveryCodes![0]));
    }

    private static void RecordStatus(string name, string status)
    {
        var directory = Environment.GetEnvironmentVariable("G02_EVIDENCE");
        if (string.IsNullOrEmpty(directory))
        {
            return;
        }

        Directory.CreateDirectory(directory);
        File.AppendAllText(Path.Combine(directory, "case-status.txt"), name + "=" + status + Environment.NewLine);
    }

    [DllImport("kernel32.dll", CharSet = CharSet.Unicode, SetLastError = true, EntryPoint = "CreateHardLinkW")]
    private static extern bool CreateHardLink(string fileName, string existingFileName, IntPtr securityAttributes);
}
