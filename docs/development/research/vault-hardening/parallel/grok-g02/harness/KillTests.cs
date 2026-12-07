using System.Diagnostics;
using System.Security.Cryptography;
using System.Text;
using SmartPerformanceDoctor.SecurityLab.VaultV4;

namespace G02;

public class KillTests
{
    [Fact]
    public async Task Process_kill_before_confirm_keeps_the_old_store()
    {
        await AssertKilled("before-confirm", "PREPARED", expectNewStore: false);
    }

    [Fact]
    public async Task Process_kill_after_confirm_before_replace_keeps_the_old_store()
    {
        await AssertKilled("after-confirm", "CONFIRMED", expectNewStore: false);
    }

    [Fact]
    public async Task Process_kill_after_replace_keeps_the_new_store()
    {
        await AssertKilled("after-replace", "REPLACED", expectNewStore: true);
    }

    private static async Task AssertKilled(string mode, string marker, bool expectNewStore)
    {
        var exe = Environment.GetEnvironmentVariable("G02_KILLHOST");
        Assert.True(File.Exists(exe), "G02_KILLHOST");
        using var created = SyntheticVault.Create();
        var root = created.Root;
        var vaultId = created.VaultId;
        var oldCode = created.OriginalCodes[0];
        var before = created.HashStore();
        created.KeepDirectory();
        created.Dispose();

        var codeFile = Path.Combine(Path.GetTempPath(), "g02-codes", Guid.NewGuid().ToString("N") + ".txt");
        Directory.CreateDirectory(Path.GetDirectoryName(codeFile)!);
        try
        {
            using var process = new Process();
            process.StartInfo = new ProcessStartInfo(exe!)
            {
                UseShellExecute = false,
                RedirectStandardOutput = true,
                RedirectStandardError = true
            };
            process.StartInfo.ArgumentList.Add(mode);
            process.StartInfo.ArgumentList.Add(root);
            process.StartInfo.ArgumentList.Add(SyntheticVault.Password);
            process.StartInfo.ArgumentList.Add(codeFile);
            var errors = new StringBuilder();
            var seen = new TaskCompletionSource<string>(TaskCreationOptions.RunContinuationsAsynchronously);
            process.OutputDataReceived += (_, args) =>
            {
                if (args.Data == marker)
                {
                    seen.TrySetResult(args.Data);
                }
            };
            process.ErrorDataReceived += (_, args) =>
            {
                if (args.Data is not null)
                {
                    errors.AppendLine(args.Data);
                }
            };
            Assert.True(process.Start());
            process.BeginOutputReadLine();
            process.BeginErrorReadLine();
            var completed = await Task.WhenAny(seen.Task, Task.Delay(TimeSpan.FromMinutes(6)));
            Assert.True(completed == seen.Task, errors.ToString());
            process.Kill(entireProcessTree: true);
            Assert.True(process.WaitForExit(20_000));

            var proposed = File.ReadAllLines(codeFile);
            Assert.Equal(10, proposed.Length);
            var store = Path.Combine(root, "recovery", "recovery_slots.v5.json");
            var after = Convert.ToHexString(SHA256.HashData(File.ReadAllBytes(store)));
            using var vault = new LabVaultService(root);
            Assert.True(vault.Unlock(SyntheticVault.Password).Success, "restart unlock");
            var oldWorks = Unwrap(root, vaultId, oldCode);
            var newWorks = Unwrap(root, vaultId, proposed[0]);
            if (expectNewStore)
            {
                Assert.NotEqual(before, after);
                Assert.False(oldWorks);
                Assert.True(newWorks);
                Assert.Equal(before, Convert.ToHexString(SHA256.HashData(File.ReadAllBytes(store + ".previous"))));
            }
            else
            {
                Assert.Equal(before, after);
                Assert.True(oldWorks);
                Assert.False(newWorks);
                Assert.False(File.Exists(store + ".previous"));
            }

            Array.Clear(proposed);
            Record(mode, "PASS");
        }
        finally
        {
            if (File.Exists(codeFile))
            {
                File.Delete(codeFile);
            }

            if (Directory.Exists(root))
            {
                Directory.Delete(root, recursive: true);
            }
        }
    }

    private static bool Unwrap(string root, string vaultId, string code)
    {
        var ok = LabRecoverySlots.TryUnwrapVmk(root, vaultId, code, out var vmk, out _, consume: false);
        if (vmk is not null)
        {
            CryptographicOperations.ZeroMemory(vmk);
        }

        return ok;
    }

    private static void Record(string mode, string status)
    {
        var directory = Environment.GetEnvironmentVariable("G02_EVIDENCE");
        if (string.IsNullOrEmpty(directory))
        {
            return;
        }

        Directory.CreateDirectory(directory);
        File.AppendAllText(Path.Combine(directory, "case-status.txt"), "kill " + mode + "=" + status + Environment.NewLine);
    }
}
