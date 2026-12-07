using System.Security.Cryptography;
using System.Text;
using Konscious.Security.Cryptography;
using SmartPerformanceDoctor.App.Services.Security;
using SmartPerformanceDoctor.SecurityLab.VaultV4;
using Xunit;

namespace Pccare.VaultHardening.G01;

public sealed class KdfCompatibilityTests
{
    [Theory]
    [InlineData(310_000, "3f0c6ce4566b5f254a175635ec88558c6f7dca2f4601a081361f3aca447e715e")]
    [InlineData(600_000, "ea308bfc830f028f9722e7366e687e9987604f73222e29125dbd519371ca7f1d")]
    public void Pbkdf2_sha512_matches_recorded_reference(int iterations, string expected)
    {
        var key = SecureVaultCrypto.DeriveKekWithIterations(SyntheticVault.Password, SyntheticVault.Salt32(), iterations);
        try
        {
            Assert.Equal(VaultKdfAlgorithm.Pbkdf2Sha512, VaultKdfParameters.LegacyPbkdf2(iterations).Algorithm);
            Assert.Equal(Convert.FromHexString(expected), key);
        }
        finally
        {
            CryptographicOperations.ZeroMemory(key);
        }
    }

    [Fact]
    public void Balanced_argon2id_matches_recorded_reference_and_profile()
    {
        var parameters = VaultKdfParameters.FromProfile(VaultKdfProfile.Balanced);
        Assert.Equal(VaultKdfAlgorithm.Argon2id, parameters.Algorithm);
        Assert.Equal(2, parameters.Iterations);
        Assert.Equal(65_536, parameters.MemoryKb);
        Assert.Equal(4, parameters.Parallelism);

        var lab = LabKdfParams.FromProfile(LabKdfProfile.Balanced);
        Assert.Equal(parameters.Iterations, lab.Iterations);
        Assert.Equal(parameters.MemoryKb, lab.MemoryKb);
        Assert.Equal(parameters.Parallelism, lab.Parallelism);

        var key = SecureVaultCrypto.DeriveKek(SyntheticVault.Password, SyntheticVault.Salt32(), parameters);
        try
        {
            Assert.Equal(Convert.FromHexString("498135461e19c44e25e9527bb3ded08c377b8b7819a9a69e4d42417ad0479aa9"), key);
        }
        finally
        {
            CryptographicOperations.ZeroMemory(key);
        }
    }

    [Fact]
    public void Older_labfast_stored_8mib_derives_as_64mib()
    {
        var salt = SyntheticVault.Salt32();
        var stored = LabVaultCrypto.DeriveArgon2id(SyntheticVault.Password, salt, 1, 8 * 1024, 1);
        var effective = LabVaultCrypto.DeriveArgon2id(SyntheticVault.Password, salt, 1, 64 * 1024, 1);
        var currentProfile = LabKdfParams.FromProfile(LabKdfProfile.LabFast);
        var current = LabVaultCrypto.DeriveArgon2id(
            SyntheticVault.Password,
            salt,
            currentProfile.Iterations,
            currentProfile.MemoryKb,
            currentProfile.Parallelism);
        var rawEight = RawArgon2(SyntheticVault.Password, salt, 1, 8 * 1024, 1);
        try
        {
            Assert.Equal(64 * 1024, currentProfile.MemoryKb);
            Assert.Equal(1, currentProfile.Iterations);
            Assert.Equal(1, currentProfile.Parallelism);
            Assert.Equal(effective, stored);
            Assert.Equal(effective, current);
            Assert.NotEqual(rawEight, stored);
        }
        finally
        {
            SyntheticVault.Zero(stored, effective, current, rawEight);
        }
    }

    [Fact]
    public void SecureVault_keeps_existing_argon2_floor_without_a_new_cap()
    {
        var salt = SyntheticVault.Salt32();
        var stored = new VaultKdfParameters(VaultKdfAlgorithm.Argon2id, 0, 8 * 1024, 0);
        var effective = new VaultKdfParameters(VaultKdfAlgorithm.Argon2id, 1, 64 * 1024, 1);
        var fromStored = SecureVaultCrypto.DeriveKek(SyntheticVault.Password, salt, stored);
        var fromEffective = SecureVaultCrypto.DeriveKek(SyntheticVault.Password, salt, effective);
        try
        {
            Assert.Equal(fromEffective, fromStored);
        }
        finally
        {
            SyntheticVault.Zero(fromStored, fromEffective);
        }
    }

    [Fact]
    public void Lab_parser_accepts_historical_labfast_and_rejects_out_of_range()
    {
        LabParserGuard.EnsureKdfParameters(1, 8 * 1024, 1);
        LabParserGuard.EnsureKdfParameters(2, 65_536, 4);
        LabParserGuard.EnsureKdfParameters(8, 512 * 1024, 16);
        Assert.Throws<CryptographicException>(() => LabParserGuard.EnsureKdfParameters(0, 65_536, 4));
        Assert.Throws<CryptographicException>(() => LabParserGuard.EnsureKdfParameters(9, 65_536, 4));
        Assert.Throws<CryptographicException>(() => LabParserGuard.EnsureKdfParameters(1, (8 * 1024) - 1, 1));
        Assert.Throws<CryptographicException>(() => LabParserGuard.EnsureKdfParameters(1, (512 * 1024) + 1, 1));
        Assert.Throws<CryptographicException>(() => LabParserGuard.EnsureKdfParameters(1, 65_536, 0));
        Assert.Throws<CryptographicException>(() => LabParserGuard.EnsureKdfParameters(1, 65_536, 17));
    }

    [Fact]
    public void Unchecked_integer_ids_narrow_into_known_algorithms()
    {
        Assert.Equal(VaultKdfAlgorithm.Pbkdf2Sha512, CastAlgorithm(256));
        Assert.Equal((int)VaultKdfAlgorithm.Pbkdf2Sha512, (int)CastAlgorithm(256));
        Assert.Equal(VaultKdfAlgorithm.Argon2id, CastAlgorithm(257));
        Assert.Equal(255, (int)CastAlgorithm(-1));
        Assert.False(Enum.IsDefined(CastAlgorithm(255)));
        Assert.False(Enum.IsDefined(CastAlgorithm(2)));
    }

    [Fact]
    public void Legacy_negative_sentinel_is_distinct_from_unknown_positive_ids()
    {
        const int legacy = -1;
        var selected = legacy >= 0
            ? new VaultKdfParameters(CastAlgorithm(legacy), 310_000, 0, 0)
            : VaultKdfParameters.LegacyPbkdf2(310_000);
        Assert.Equal(VaultKdfAlgorithm.Pbkdf2Sha512, selected.Algorithm);
        Assert.Equal(310_000, selected.Iterations);
        Assert.NotEqual(VaultKdfAlgorithm.Pbkdf2Sha512, CastAlgorithm(2));
        Assert.False(Enum.IsDefined(CastAlgorithm(2)));
    }

    private static VaultKdfAlgorithm CastAlgorithm(int id) => (VaultKdfAlgorithm)id;

    [Fact]
    public void ProfileHint_observed_labels_on_current_constants()
    {
        Assert.Equal(65_536, VaultKdfParameters.FromProfile(VaultKdfProfile.Balanced).MemoryKb);
        Assert.Equal(262_144, VaultKdfParameters.FromProfile(VaultKdfProfile.Strong).MemoryKb);
        Assert.Equal(524_288, VaultKdfParameters.FromProfile(VaultKdfProfile.Extreme).MemoryKb);
        Assert.Equal("Balanced", VaultKdfParameters.FromProfile(VaultKdfProfile.Balanced).ProfileHint);
        Assert.Equal("Extreme", VaultKdfParameters.FromProfile(VaultKdfProfile.Strong).ProfileHint);
        Assert.Equal("Extreme", VaultKdfParameters.FromProfile(VaultKdfProfile.Extreme).ProfileHint);
    }

    [Fact]
    public void Marker_numeric_parse_accepts_undefined_byte_values()
    {
        Assert.True(Enum.TryParse<VaultKdfAlgorithm>("0", out var zero));
        Assert.Equal(VaultKdfAlgorithm.Pbkdf2Sha512, zero);
        Assert.True(Enum.TryParse<VaultKdfAlgorithm>("1", out var one));
        Assert.Equal(VaultKdfAlgorithm.Argon2id, one);
        Assert.True(Enum.TryParse<VaultKdfAlgorithm>("2", out var two));
        Assert.False(Enum.IsDefined(two));
        Assert.True(Enum.TryParse<VaultKdfAlgorithm>("255", out var high));
        Assert.False(Enum.IsDefined(high));
        Assert.False(Enum.TryParse<VaultKdfAlgorithm>("256", out _));
        Assert.False(Enum.TryParse<VaultKdfAlgorithm>("-1", out _));
    }

    private static byte[] RawArgon2(string password, byte[] salt, int iterations, int memoryKb, int parallelism)
    {
        var pw = Encoding.UTF8.GetBytes(password);
        try
        {
            using var argon = new Argon2id(pw)
            {
                Salt = salt,
                Iterations = iterations,
                MemorySize = memoryKb,
                DegreeOfParallelism = parallelism
            };
            return argon.GetBytes(32);
        }
        finally
        {
            CryptographicOperations.ZeroMemory(pw);
        }
    }
}
