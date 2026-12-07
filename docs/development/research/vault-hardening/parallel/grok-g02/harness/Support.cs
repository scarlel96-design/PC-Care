global using Xunit;
using System.Security.Cryptography;
using SmartPerformanceDoctor.SecurityLab.VaultV4;

[assembly: CollectionBehavior(DisableTestParallelization = true)]

namespace G02;

public sealed class SyntheticVault : IDisposable
{
    public const string Password = "G02-Synthetic-Only-99!";

    public LabVaultService Service { get; }
    public string VaultId { get; }
    public string[] OriginalCodes { get; }
    private bool _keepDirectory;

    public string Root => Service.Root;
    public string StorePath => Path.Combine(Root, "recovery", "recovery_slots.v5.json");

    private SyntheticVault(LabVaultService service, string vaultId, string[] codes)
    {
        Service = service;
        VaultId = vaultId;
        OriginalCodes = codes;
    }

    public static SyntheticVault Create()
    {
        var root = Path.Combine(Path.GetTempPath(), "g02-vaults", Guid.NewGuid().ToString("N"));
        Directory.CreateDirectory(root);
        var service = new LabVaultService(root);
        var created = service.Create(Password, LabKdfProfile.LabFast);
        if (!created.Success)
        {
            service.Dispose();
            throw new InvalidOperationException(created.Message);
        }

        var unlocked = service.Unlock(Password);
        if (!unlocked.Success)
        {
            service.Dispose();
            throw new InvalidOperationException(unlocked.Message);
        }

        return new SyntheticVault(service, created.VaultId, created.RecoveryCodes.ToArray());
    }

    public string HashStore() => Convert.ToHexString(SHA256.HashData(File.ReadAllBytes(StorePath)));

    public bool Unwrap(string code, bool consume = false)
    {
        var ok = LabRecoverySlots.TryUnwrapVmk(Root, VaultId, code, out var vmk, out _, consume);
        if (vmk is not null)
        {
            CryptographicOperations.ZeroMemory(vmk);
        }

        return ok;
    }

    public void KeepDirectory() => _keepDirectory = true;

    public void Dispose()
    {
        Service.Dispose();
        if (_keepDirectory || !Directory.Exists(Root))
        {
            return;
        }

        if (Directory.Exists(Root))
        {
            try
            {
                Directory.Delete(Root, recursive: true);
            }
            catch (IOException)
            {
            }
            catch (UnauthorizedAccessException)
            {
            }
        }
    }
}
