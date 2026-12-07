using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using SmartPerformanceDoctor.SecurityLab.VaultV4;
using Xunit;

namespace G02;

// Copy into a uniquely owned candidate harness only. Synthetic vaults only.
public sealed class R16AdditionalTests
{
    private static DateTimeOffset Start => DateTimeOffset.UnixEpoch.AddHours(5);

    [Fact]
    public void Expired_proposal_cannot_revive_after_clock_reversal()
    {
        using var vault = SyntheticVault.Create();
        var before = vault.HashStore();
        var p = vault.Service.PrepareRecoveryReissue(SyntheticVault.Password, Start);
        Assert.Equal("Pending", p.RecoveryReissueStatus);
        Assert.Equal("Blocked", vault.Service.ConfirmRecoveryReissue(p.RecoveryProposalId!, true, Start.AddSeconds(121)).RecoveryReissueStatus);
        Assert.Equal("Blocked", vault.Service.ConfirmRecoveryReissue(p.RecoveryProposalId!, true, Start.AddSeconds(10)).RecoveryReissueStatus);
        Assert.Equal("Blocked", vault.Service.CommitRecoveryReissue(p.RecoveryProposalId!, SyntheticVault.Password, Start.AddSeconds(11)).RecoveryReissueStatus);
        Assert.Equal(before, vault.HashStore());
        Assert.True(vault.Unwrap(vault.OriginalCodes[0]));
    }

    [Fact]
    public void Expired_proposal_does_not_block_fresh_prepare()
    {
        using var vault = SyntheticVault.Create();
        var before = vault.HashStore();
        var p = vault.Service.PrepareRecoveryReissue(SyntheticVault.Password, Start);
        Assert.Equal("Pending", p.RecoveryReissueStatus);
        var fresh = vault.Service.PrepareRecoveryReissue(SyntheticVault.Password, Start.AddSeconds(121));
        Assert.Equal("Pending", fresh.RecoveryReissueStatus);
        Assert.NotEqual(p.RecoveryProposalId, fresh.RecoveryProposalId);
        Assert.Equal("Blocked", vault.Service.ConfirmRecoveryReissue(p.RecoveryProposalId!, true, Start.AddSeconds(122)).RecoveryReissueStatus);
        Assert.Equal(before, vault.HashStore());
    }

    [Fact]
    public void Observed_clock_reversal_discards_pending_proposal()
    {
        using var vault = SyntheticVault.Create();
        var before = vault.HashStore();
        var p = vault.Service.PrepareRecoveryReissue(SyntheticVault.Password, Start);
        Assert.Equal("Pending", p.RecoveryReissueStatus);
        Assert.Equal("Blocked", vault.Service.ConfirmRecoveryReissue(p.RecoveryProposalId!, true, Start.AddSeconds(-1)).RecoveryReissueStatus);
        Assert.Equal("Blocked", vault.Service.ConfirmRecoveryReissue(p.RecoveryProposalId!, true, Start.AddSeconds(1)).RecoveryReissueStatus);
        Assert.Equal(before, vault.HashStore());
    }

    [Fact]
    public void Displayed_codes_are_not_mutable_by_the_caller()
    {
        using var vault = SyntheticVault.Create();
        var p = vault.Service.PrepareRecoveryReissue(SyntheticVault.Password, Start);
        Assert.Equal("Pending", p.RecoveryReissueStatus);
        Assert.NotNull(p.RecoveryCodes);
        var initial = p.RecoveryCodes![0];
        if (p.RecoveryCodes is IList<string> list)
            Assert.Throws<NotSupportedException>(() => list[0] = "SYNTHETIC-NOT-A-CODE");
        var c = vault.Service.ConfirmRecoveryReissue(p.RecoveryProposalId!, true, Start.AddSeconds(1));
        Assert.Equal("Confirmed", c.RecoveryReissueStatus);
        Assert.Equal(initial, c.RecoveryCodes![0]);
        var result = vault.Service.CommitRecoveryReissue(p.RecoveryProposalId!, SyntheticVault.Password, Start.AddSeconds(2));
        Assert.True(result.RecoveryCodesActive);
        Assert.True(vault.Unwrap(initial));
    }

    [Fact]
    public void Foreign_live_substitution_after_preimage_check_is_not_published_over()
    {
        using var vault = SyntheticVault.Create();
        var before = File.ReadAllBytes(vault.StorePath);
        var held = vault.StorePath + ".r16-held";
        byte[] foreign = [9, 8, 7, 6];
        var p = vault.Service.PrepareRecoveryReissue(SyntheticVault.Password);
        Assert.Equal("Pending", p.RecoveryReissueStatus);
        Assert.Equal("Confirmed", vault.Service.ConfirmRecoveryReissue(p.RecoveryProposalId!, true).RecoveryReissueStatus);
        var changed = false;
        var result = vault.Service.CommitRecoveryReissue(p.RecoveryProposalId!, SyntheticVault.Password, fault: stage =>
        {
            if (stage != "BeforeReplace") return;
            File.Move(vault.StorePath, held);
            File.WriteAllBytes(vault.StorePath, foreign);
            changed = true;
        });
        Assert.True(changed, "Substitution did not execute; fixture is not qualified.");
        Assert.False(result.Success);
        Assert.False(result.RecoveryCodesActive);
        Assert.Equal(foreign, File.ReadAllBytes(vault.StorePath));
        Assert.Equal(before, File.ReadAllBytes(held));
    }

    [Fact]
    public void Unowned_previous_file_is_not_overwritten()
    {
        using var vault = SyntheticVault.Create();
        var backup = vault.StorePath + ".previous";
        byte[] foreign = [11, 12, 13, 14];
        File.WriteAllBytes(backup, foreign);
        var p = vault.Service.PrepareRecoveryReissue(SyntheticVault.Password);
        Assert.Equal("Pending", p.RecoveryReissueStatus);
        Assert.Equal("Confirmed", vault.Service.ConfirmRecoveryReissue(p.RecoveryProposalId!, true).RecoveryReissueStatus);
        _ = vault.Service.CommitRecoveryReissue(p.RecoveryProposalId!, SyntheticVault.Password);
        Assert.Equal(foreign, File.ReadAllBytes(backup));
    }
}
