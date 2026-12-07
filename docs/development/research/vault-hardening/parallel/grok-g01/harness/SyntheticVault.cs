using System.Security.Cryptography;

namespace Pccare.VaultHardening.G01;

internal static class SyntheticVault
{
    internal const string Password = "PC-Care-R03-synthetic-only";

    internal static byte[] Salt32() => Enumerable.Range(0, 32).Select(i => (byte)i).ToArray();

    internal static byte[] Vmk() => Enumerable.Range(1, 32).Select(i => (byte)i).ToArray();

    internal static string CreateRoot()
    {
        var root = Path.Combine(Path.GetTempPath(), "g01-vault-" + Guid.NewGuid().ToString("N"));
        Directory.CreateDirectory(root);
        return root;
    }

    internal static void DeleteRoot(string root)
    {
        try
        {
            if (Directory.Exists(root)) Directory.Delete(root, recursive: true);
        }
        catch (IOException)
        {
        }
        catch (UnauthorizedAccessException)
        {
        }
    }

    internal static void Zero(params byte[]?[] buffers)
    {
        foreach (var buffer in buffers)
        {
            if (buffer is not null) CryptographicOperations.ZeroMemory(buffer);
        }
    }
}
