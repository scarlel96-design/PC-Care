using System.Security.Cryptography;
using System.Text;
using Konscious.Security.Cryptography;
using SmartPerformanceDoctor.App.Services.Security;

const string password = "PC-Care-R03-synthetic-only";
var salt = Enumerable.Range(0, 32).Select(i => (byte)i).ToArray();

foreach (var iterations in new[] { 310_000, 600_000 })
{
    var key = SecureVaultCrypto.DeriveKekWithIterations(password, salt, iterations);
    Console.WriteLine($"pbkdf2-sha512 {iterations} {Convert.ToHexString(key).ToLowerInvariant()}");
    CryptographicOperations.ZeroMemory(key);
}

var balanced = SecureVaultCrypto.DeriveKek(password, salt, VaultKdfParameters.FromProfile(VaultKdfProfile.Balanced));
Console.WriteLine($"argon2id-balanced-app {Convert.ToHexString(balanced).ToLowerInvariant()}");
CryptographicOperations.ZeroMemory(balanced);

var storedFast = SecureVaultCrypto.DeriveKek(
    password,
    salt,
    new VaultKdfParameters(VaultKdfAlgorithm.Argon2id, 1, 8 * 1024, 1));
var effectiveFast = SecureVaultCrypto.DeriveKek(
    password,
    salt,
    new VaultKdfParameters(VaultKdfAlgorithm.Argon2id, 1, 64 * 1024, 1));
Console.WriteLine($"argon2id-labfast-stored-8mib {Convert.ToHexString(storedFast).ToLowerInvariant()}");
Console.WriteLine($"argon2id-labfast-effective-64mib {Convert.ToHexString(effectiveFast).ToLowerInvariant()}");
Console.WriteLine($"labfast-floor-equal {storedFast.AsSpan().SequenceEqual(effectiveFast)}");

var raw = Raw(password, salt, 1, 8 * 1024, 1);
Console.WriteLine($"argon2id-raw-8mib {Convert.ToHexString(raw).ToLowerInvariant()}");
Console.WriteLine($"raw-8mib-differs {!raw.AsSpan().SequenceEqual(storedFast)}");
CryptographicOperations.ZeroMemory(storedFast);
CryptographicOperations.ZeroMemory(effectiveFast);
CryptographicOperations.ZeroMemory(raw);

static byte[] Raw(string password, byte[] salt, int iterations, int memoryKb, int parallelism)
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
