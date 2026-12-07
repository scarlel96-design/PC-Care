using System.Security.Cryptography;
using SmartPerformanceDoctor.SecurityLab.VaultV4;
using Xunit;

namespace Pccare.VaultHardening.G01;

public sealed class RecoveryFaultTests
{
    [Fact]
    public void Write_failure_keeps_the_existing_store_and_withholds_new_codes()
    {
        AssertPublishRejected(
            "RecoveryTemporaryCreated",
            _ => throw new IOException("write failed"),
            expectUncertain: false);
    }

    [Fact]
    public void Partial_staged_store_is_not_published()
    {
        AssertPublishRejected(
            "RecoveryBeforeReplace",
            directory =>
            {
                var temp = Directory.GetFiles(directory, "*.recovery.tmp").Single();
                File.WriteAllBytes(temp, "{partial"u8.ToArray());
            },
            expectUncertain: false);
    }

    [Fact]
    public void Failure_immediately_before_publish_preserves_the_original()
    {
        AssertPublishRejected(
            "RecoveryBeforeReplace",
            _ => throw new IOException("before publish"),
            expectUncertain: false);
    }

    [Fact]
    public void Failure_immediately_after_publish_restores_the_original()
    {
        AssertPublishRejected(
            "RecoveryAfterReplace",
            _ => throw new IOException("after publish"),
            expectUncertain: false);
    }

    [Fact]
    public void Uncertain_publication_does_not_return_new_codes()
    {
        AssertPublishRejected(
            "RecoveryAfterReplace",
            directory =>
            {
                var live = Path.Combine(directory, "recovery_slots.v5.json");
                File.Delete(live + ".previous");
                File.WriteAllBytes(live, [1, 2, 3]);
                throw new IOException("backup missing");
            },
            expectUncertain: true);
    }

    [Fact]
    public void Successful_reissue_replaces_only_the_store_and_returns_working_codes()
    {
        var root = SyntheticVault.CreateRoot();
        var vmk = SyntheticVault.Vmk();
        byte[]? firstOpen = null;
        byte[]? secondOpen = null;
        try
        {
            var recoveryDir = Path.Combine(root, "recovery");
            Directory.CreateDirectory(recoveryDir);
            var foreign = Path.Combine(recoveryDir, "unrelated.txt");
            File.WriteAllText(foreign, "keep");
            var (first, path) = LabRecoverySlots.GenerateAndWrap(root, "synthetic-vault", vmk, fault: null);
            var (second, _) = LabRecoverySlots.GenerateAndWrap(root, "synthetic-vault", vmk, fault: null);
            Assert.Equal(10, second.Count);
            Assert.DoesNotContain(Directory.GetFiles(recoveryDir), file => file.EndsWith(".recovery.tmp", StringComparison.OrdinalIgnoreCase));
            Assert.Equal("keep", File.ReadAllText(foreign));
            Assert.True(File.Exists(path + ".previous"));
            Assert.False(LabRecoverySlots.TryUnwrapVmk(root, "synthetic-vault", first[0], out firstOpen, out _, consume: false));
            Assert.True(LabRecoverySlots.TryUnwrapVmk(root, "synthetic-vault", second[0], out secondOpen, out _, consume: false));
            Assert.Equal(vmk, secondOpen);
        }
        finally
        {
            SyntheticVault.Zero(vmk, firstOpen, secondOpen);
            SyntheticVault.DeleteRoot(root);
        }
    }

    private static void AssertPublishRejected(string phase, Action<string> fault, bool expectUncertain)
    {
        var root = SyntheticVault.CreateRoot();
        var vmk = SyntheticVault.Vmk();
        byte[]? opened = null;
        try
        {
            var (codes, path) = LabRecoverySlots.GenerateAndWrap(root, "synthetic-vault", vmk);
            var original = File.ReadAllBytes(path);
            var directory = Path.GetDirectoryName(path)!;
            var thrown = Record.Exception(() => LabRecoverySlots.GenerateAndWrap(
                root,
                "synthetic-vault",
                vmk,
                fault: name =>
                {
                    if (name == phase) fault(directory);
                }));
            Assert.NotNull(thrown);
            if (expectUncertain)
            {
                var uncertain = thrown as InvalidDataException ?? thrown.InnerException as InvalidDataException;
                Assert.NotNull(uncertain);
                Assert.Contains("recovery publication outcome uncertain", uncertain.Message, StringComparison.Ordinal);
            }
            else
            {
                Assert.Equal(original, File.ReadAllBytes(path));
                Assert.DoesNotContain(Directory.GetFiles(directory), file => file.EndsWith(".recovery.tmp", StringComparison.OrdinalIgnoreCase));
                Assert.True(LabRecoverySlots.TryUnwrapVmk(root, "synthetic-vault", codes[0], out opened, out _, consume: false));
                Assert.Equal(vmk, opened);
            }
        }
        finally
        {
            SyntheticVault.Zero(vmk, opened);
            SyntheticVault.DeleteRoot(root);
        }
    }
}
