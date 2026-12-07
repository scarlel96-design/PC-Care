using System.Security.Cryptography;
using SmartPerformanceDoctor.SecurityLab.Hardening;
using SmartPerformanceDoctor.SecurityLab.VaultV4;
using Xunit;

namespace Pccare.VaultHardening.G01;

public sealed class RecoveryLockTests
{
    [Fact]
    public void Reissue_while_consume_lock_is_held_preserves_the_live_store()
    {
        var root = SyntheticVault.CreateRoot();
        var vmk = SyntheticVault.Vmk();
        byte[]? opened = null;
        try
        {
            var (codes, path) = LabRecoverySlots.GenerateAndWrap(root, "synthetic-vault", vmk);
            var original = File.ReadAllBytes(path);
            var recoveryDir = Path.GetDirectoryName(path)!;
            using (VaultFileBoundary.OpenExclusive(
                recoveryDir,
                "consume.lock",
                !File.Exists(Path.Combine(recoveryDir, "consume.lock"))))
            {
                Assert.ThrowsAny<IOException>(() => LabRecoverySlots.GenerateAndWrap(root, "synthetic-vault", vmk));
                Assert.Equal(original, File.ReadAllBytes(path));
            }

            Assert.True(LabRecoverySlots.TryUnwrapVmk(root, "synthetic-vault", codes[0], out opened, out _, consume: false));
            Assert.Equal(vmk, opened);
        }
        finally
        {
            SyntheticVault.Zero(vmk, opened);
            SyntheticVault.DeleteRoot(root);
        }
    }
}
