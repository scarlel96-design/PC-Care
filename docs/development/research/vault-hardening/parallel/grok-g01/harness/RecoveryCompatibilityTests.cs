using System.Security.Cryptography;
using System.Text.Json;
using SmartPerformanceDoctor.SecurityLab.VaultV4;
using Xunit;

namespace Pccare.VaultHardening.G01;

public sealed class RecoveryCompatibilityTests
{
    [Fact]
    public void V5_store_publishes_balanced_slots_and_leaves_foreign_files()
    {
        var root = SyntheticVault.CreateRoot();
        var vmk = SyntheticVault.Vmk();
        byte[]? opened = null;
        try
        {
            var recoveryDir = Path.Combine(root, "recovery");
            Directory.CreateDirectory(recoveryDir);
            var foreign = Path.Combine(recoveryDir, "unrelated.txt");
            var outside = Path.Combine(root, "outside.txt");
            File.WriteAllText(foreign, "keep");
            File.WriteAllText(outside, "keep-outside");
            var foreignHash = Convert.ToHexString(SHA256.HashData(File.ReadAllBytes(foreign)));
            var outsideHash = Convert.ToHexString(SHA256.HashData(File.ReadAllBytes(outside)));

            var (codes, path) = LabRecoverySlots.GenerateAndWrap(root, "synthetic-vault", vmk);
            Assert.Equal(10, codes.Count);
            Assert.Equal(Path.Combine(recoveryDir, "recovery_slots.v5.json"), path);
            Assert.True(File.Exists(path));
            Assert.DoesNotContain(Directory.GetFiles(recoveryDir), file => file.EndsWith(".recovery.tmp", StringComparison.OrdinalIgnoreCase));

            using var doc = JsonDocument.Parse(File.ReadAllBytes(path));
            var slots = doc.RootElement.GetProperty("Slots");
            Assert.Equal(10, slots.GetArrayLength());
            foreach (var slot in slots.EnumerateArray())
            {
                Assert.Equal(2, slot.GetProperty("Iterations").GetInt32());
                Assert.Equal(65_536, slot.GetProperty("MemoryKb").GetInt32());
                Assert.Equal(4, slot.GetProperty("Parallelism").GetInt32());
                Assert.False(slot.GetProperty("Used").GetBoolean());
            }

            Assert.True(LabRecoverySlots.TryUnwrapVmk(root, "synthetic-vault", codes[0], out opened, out _, consume: false));
            Assert.NotNull(opened);
            Assert.Equal(vmk, opened);
            Assert.Equal(foreignHash, Convert.ToHexString(SHA256.HashData(File.ReadAllBytes(foreign))));
            Assert.Equal(outsideHash, Convert.ToHexString(SHA256.HashData(File.ReadAllBytes(outside))));
            Assert.Equal("keep-outside", File.ReadAllText(outside));
        }
        finally
        {
            SyntheticVault.Zero(vmk, opened);
            SyntheticVault.DeleteRoot(root);
        }
    }

    [Fact]
    public void V6_recovery_slots_keep_exact_balanced_tuple()
    {
        var root = SyntheticVault.CreateRoot();
        var vmk = SyntheticVault.Vmk();
        byte[]? opened = null;
        try
        {
            var (codes, path) = LabRecoverySlots.GenerateAndWrap(root, "synthetic-vault", vmk, authenticatedTestFormat: true);
            Assert.Equal(Path.Combine(root, "recovery", "recovery_slots.v6.json"), path);
            using (var doc = JsonDocument.Parse(File.ReadAllBytes(path)))
            {
                Assert.Equal(6, doc.RootElement.GetProperty("SchemaVersion").GetInt32());
                Assert.Equal("synthetic-vault", doc.RootElement.GetProperty("VaultId").GetString());
                Assert.Equal(64, doc.RootElement.GetProperty("MacHex").GetString()!.Length);
                foreach (var slot in doc.RootElement.GetProperty("Slots").EnumerateArray())
                {
                    Assert.Equal(2, slot.GetProperty("Iterations").GetInt32());
                    Assert.Equal(65_536, slot.GetProperty("MemoryKb").GetInt32());
                    Assert.Equal(4, slot.GetProperty("Parallelism").GetInt32());
                }
            }

            Assert.True(LabRecoverySlots.TryUnwrapVmk(
                root, "synthetic-vault", codes[0], out opened, out _, consume: false, requireAuthenticated: true));
            Assert.Equal(vmk, opened);

            var json = File.ReadAllText(path);
            var mutated = json.Contains("\"MemoryKb\":65536", StringComparison.Ordinal)
                ? json.Replace("\"MemoryKb\":65536", "\"MemoryKb\":8192", StringComparison.Ordinal)
                : json.Replace("\"MemoryKb\": 65536", "\"MemoryKb\": 8192", StringComparison.Ordinal);
            Assert.NotEqual(json, mutated);
            File.WriteAllText(path, mutated);
            byte[]? rejected = null;
            try
            {
                Assert.False(LabRecoverySlots.TryUnwrapVmk(
                    root, "synthetic-vault", codes[0], out rejected, out _, consume: false, requireAuthenticated: true));
                Assert.Null(rejected);
            }
            finally
            {
                SyntheticVault.Zero(rejected);
            }
        }
        finally
        {
            SyntheticVault.Zero(vmk, opened);
            SyntheticVault.DeleteRoot(root);
        }
    }

    [Fact]
    public void Incomplete_v5_json_is_rejected_without_touching_foreign_files()
    {
        var root = SyntheticVault.CreateRoot();
        var recoveryDir = Path.Combine(root, "recovery");
        Directory.CreateDirectory(recoveryDir);
        var foreign = Path.Combine(recoveryDir, "unrelated.txt");
        File.WriteAllText(foreign, "keep");
        File.WriteAllText(Path.Combine(recoveryDir, "recovery_slots.v5.json"), "{");
        try
        {
            Assert.False(LabRecoverySlots.TryUnwrapVmk(root, "synthetic-vault", "AAAA-BBBB", out var opened, out _));
            Assert.Null(opened);
            Assert.Equal("keep", File.ReadAllText(foreign));
        }
        finally
        {
            SyntheticVault.DeleteRoot(root);
        }
    }
}
