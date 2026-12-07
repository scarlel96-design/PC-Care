using System.Security.Cryptography;

namespace VaultHardening.R02;

// Synthetic ownership candidate. Do not use untrusted callbacks.
internal static class OwnedBufferCandidate
{
    // The caller retains its original array. The callback must not retain the copy.
    public static int UseCopy(byte[] source, Func<byte[], int> action)
    {
        var owned = (byte[])source.Clone();
        try { return action(owned); }
        finally { CryptographicOperations.ZeroMemory(owned); }
    }

    // Transfer the new key only after encryption succeeds.
    // The allocator must return a fresh, exclusively owned array.
    public static (byte[] Cipher, byte[] Key) TransferKey(
        Func<byte[]> acquire, Func<byte[], byte[]> encrypt)
    {
        var key = acquire() ?? throw new InvalidOperationException("Missing key.");
        var transferred = false;
        try
        {
            var cipher = encrypt(key);
            if (cipher is null || ReferenceEquals(cipher, key))
                throw new InvalidOperationException("Invalid output ownership.");
            transferred = true;
            return (cipher, key);
        }
        finally
        {
            if (!transferred)
                CryptographicOperations.ZeroMemory(key);
        }
    }
}
