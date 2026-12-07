using System.Security.Cryptography;
using VaultHardening.R02;

int pass = 0, fail = 0;
byte[] Seed() => Enumerable.Range(1, 32).Select(i => (byte)i).ToArray();
bool Zero(byte[]? bytes) => bytes is not null && bytes.All(x => x == 0);
void Check(string id, Func<bool> test)
{
    try
    {
        if (test()) { pass++; Console.WriteLine("PASS " + id); }
        else { fail++; Console.WriteLine("FAIL " + id); }
    }
    catch (Exception e) { fail++; Console.WriteLine("FAIL " + id + " " + e.GetType().Name); }
}
foreach (var mode in new[] { "success", "error", "cancel" })
{
    Check("copy-" + mode, () =>
    {
        var source = Seed();
        byte[]? observed = null;
        bool correct;
        try
        {
            int count = OwnedBufferCandidate.UseCopy(source, owned =>
            {
                observed = owned;
                if (mode == "error") throw new InvalidOperationException();
                if (mode == "cancel") throw new OperationCanceledException();
                return owned.Length;
            });
            correct = mode == "success" && count == 32;
        }
        catch (InvalidOperationException) { correct = mode == "error"; }
        catch (OperationCanceledException) { correct = mode == "cancel"; }
        return correct && Zero(observed) && source.SequenceEqual(Seed());
    });
}
foreach (var mode in new[] { "success", "error", "cancel", "null", "alias" })
{
    Check("transfer-" + mode, () =>
    {
        var key = Seed();
        try
        {
            var result = OwnedBufferCandidate.TransferKey(() => key, owned =>
            {
                if (mode == "error") throw new InvalidOperationException();
                if (mode == "cancel") throw new OperationCanceledException();
                if (mode == "null") return null!;
                if (mode == "alias") return owned;
                return new byte[] { 42 };
            });
            var valid = mode == "success" && ReferenceEquals(result.Key, key)
                && key.SequenceEqual(Seed()) && result.Cipher.SequenceEqual(new byte[] { 42 });
            CryptographicOperations.ZeroMemory(result.Key);
            return valid && Zero(key);
        }
        catch (InvalidOperationException) { return (mode is "error" or "null" or "alias") && Zero(key); }
        catch (OperationCanceledException) { return mode == "cancel" && Zero(key); }
    });
}
Console.WriteLine($"PASS={pass} FAIL={fail} SKIP=0");
return fail == 0 ? 0 : 1;
