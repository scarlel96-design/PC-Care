namespace G02;

public class BaselineTests
{
    [Fact]
    public void Unpatched_reissue_publishes_immediately_and_invalidates_the_old_code()
    {
        using var vault = SyntheticVault.Create();
        var before = vault.HashStore();
        Assert.True(vault.Unwrap(vault.OriginalCodes[0]));

        var reissued = vault.Service.ReissueRecoveryCodes(SyntheticVault.Password);

        Assert.True(reissued.Success, reissued.Message);
        Assert.NotNull(reissued.RecoveryCodes);
        Assert.Equal(10, reissued.RecoveryCodes!.Count);
        Assert.NotEqual(before, vault.HashStore());
        Assert.False(vault.Unwrap(vault.OriginalCodes[0]));
        Assert.True(vault.Unwrap(reissued.RecoveryCodes[0]));
    }
}
