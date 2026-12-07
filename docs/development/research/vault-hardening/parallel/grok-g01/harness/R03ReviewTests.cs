using System.Security.Cryptography;
using SmartPerformanceDoctor.App.Services.Security;
using Xunit;

namespace Pccare.VaultHardening.G01;

public sealed class R03ReviewTests
{
    [Theory]
    [InlineData(0, VaultKdfAlgorithm.Pbkdf2Sha512)]
    [InlineData(1, VaultKdfAlgorithm.Argon2id)]
    public void Parse_keeps_known_algorithm_ids(int id, VaultKdfAlgorithm expected)
    {
        Assert.Equal(expected, SecureVaultCrypto.ParseKdfAlgorithm(id));
    }

    [Theory]
    [InlineData(-1)]
    [InlineData(2)]
    [InlineData(255)]
    [InlineData(256)]
    [InlineData(257)]
    [InlineData(int.MaxValue)]
    public void Parse_rejects_unknown_ids_that_a_byte_cast_would_narrow(int id)
    {
        Assert.Throws<CryptographicException>(() => SecureVaultCrypto.ParseKdfAlgorithm(id));
    }

    [Fact]
    public void Narrowed_256_and_257_are_rejected_instead_of_becoming_known_algorithms()
    {
        Assert.Equal(VaultKdfAlgorithm.Pbkdf2Sha512, CastAlgorithm(256));
        Assert.Equal(VaultKdfAlgorithm.Argon2id, CastAlgorithm(257));
        Assert.Throws<CryptographicException>(() => SecureVaultCrypto.ParseKdfAlgorithm(256));
        Assert.Throws<CryptographicException>(() => SecureVaultCrypto.ParseKdfAlgorithm(257));
        Assert.Throws<CryptographicException>(() => SecureVaultCrypto.DeriveKekWithParameters(
            SyntheticVault.Password,
            SyntheticVault.Salt32(),
            new VaultKdfParameters(CastAlgorithm(2), 1)));
    }

    private static VaultKdfAlgorithm CastAlgorithm(int id) => (VaultKdfAlgorithm)id;

    [Fact]
    public void Negative_legacy_sentinel_never_reaches_the_parser()
    {
        const int id = -1;
        var kdf = id >= 0
            ? new VaultKdfParameters(SecureVaultCrypto.ParseKdfAlgorithm(id), 310_000, 0, 0)
            : VaultKdfParameters.LegacyPbkdf2(310_000);
        Assert.Equal(VaultKdfAlgorithm.Pbkdf2Sha512, kdf.Algorithm);
        Assert.Equal(310_000, kdf.Iterations);
        Assert.Throws<CryptographicException>(() => SecureVaultCrypto.ParseKdfAlgorithm(id));
    }
}
