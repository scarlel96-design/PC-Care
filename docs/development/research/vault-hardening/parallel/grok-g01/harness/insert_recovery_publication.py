"""Insert the V5 publication candidate into a disposable product checkout.

The committed artifact is the git diff this produces. This script is only the
editor used to build that diff from the pinned product file.
"""
from __future__ import annotations

import pathlib
import sys

SIGNATURE = (
    "    public static (IReadOnlyList<string> Codes, string Path) GenerateAndWrap(string vaultRoot, string vaultId, byte[] vmk,\n"
    "        bool authenticatedTestFormat = false)"
)
SIGNATURE_NEW = (
    "    public static (IReadOnlyList<string> Codes, string Path) GenerateAndWrap(string vaultRoot, string vaultId, byte[] vmk,\n"
    "        bool authenticatedTestFormat = false, Action<string>? fault = null)"
)
DIRECT = "            else File.WriteAllText(path, JsonSerializer.Serialize(store, new JsonSerializerOptions { WriteIndented = true }));"
DIRECT_NEW = "            else PublishLegacyStore(path, store, fault);"
ANCHOR = "    private static string PathOf(string vaultRoot, bool authenticated = false) =>"

METHODS = r'''    /// <summary>
    /// Publish a V5 recovery store without truncating the live file.
    /// VaultFileBoundary.PublishOpenedFile refuses an existing destination, so an update
    /// reuses the temp, flush, verify, and File.Replace sequence already used for this store.
    /// Codes are returned only after the live file verifies. A failed publish keeps the previous file.
    /// </summary>
    private static void PublishLegacyStore(string path, Store store, Action<string>? fault)
    {
        ValidateStore(store, authenticated: false, vaultId: "");
        var directory = Path.GetDirectoryName(path)!;
        Directory.CreateDirectory(directory);
        using var recoveryLease = VaultFileBoundary.OpenExclusive(directory, "consume.lock",
            !File.Exists(Path.Combine(directory, "consume.lock")));
        using var parent = VaultFileBoundary.PinDirectory(directory);
        var temporary = Guid.NewGuid().ToString("N") + ".recovery.tmp";
        var tempPath = Path.Combine(directory, temporary);
        var bytes = JsonSerializer.SerializeToUtf8Bytes(store, new JsonSerializerOptions { WriteIndented = true });
        var originalBytes = File.Exists(path) ? File.ReadAllBytes(path) : null;
        var published = false;
        try
        {
            using (var file = VaultFileBoundary.OpenWrite(directory, temporary, create: true))
            {
                fault?.Invoke("RecoveryTemporaryCreated");
                file.Stream.Write(bytes);
                fault?.Invoke("RecoveryDataWritten");
                file.Stream.Flush(true);
                file.Verify(bytes.Length, Convert.ToHexString(SHA256.HashData(bytes)));
            }

            parent.Validate();
            fault?.Invoke("RecoveryBeforeReplace");
            var staged = File.ReadAllBytes(tempPath);
            if (!staged.AsSpan().SequenceEqual(bytes))
                throw new InvalidDataException("incomplete recovery store");

            if (originalBytes is not null)
                File.Replace(tempPath, path, path + ".previous", false);
            else
                File.Move(tempPath, path);
            published = true;
            fault?.Invoke("RecoveryAfterReplace");
            parent.Validate();
            using var publishedFile = VaultFileBoundary.OpenRead(directory, Path.GetFileName(path));
            if (publishedFile.Stream.Length > 1024 * 1024)
                throw new InvalidDataException("recovery store exceeds budget");
            var actual = new byte[publishedFile.Stream.Length];
            publishedFile.Stream.ReadExactly(actual);
            if (!actual.AsSpan().SequenceEqual(bytes))
                throw new InvalidDataException("recovery publication mismatch");
            var verified = JsonSerializer.Deserialize<Store>(actual)
                ?? throw new InvalidDataException("empty recovery store");
            ValidateStore(verified, false, "");
            publishedFile.Validate();
        }
        catch (Exception ex)
        {
            if (!published)
            {
                TryDelete(tempPath);
                if (LiveStoreChanged(path, originalBytes))
                    throw new InvalidDataException("recovery publication outcome uncertain", ex);
                throw;
            }

            try
            {
                if (originalBytes is not null)
                {
                    var backup = path + ".previous";
                    if (!File.Exists(backup))
                        throw new InvalidDataException("recovery publication outcome uncertain", ex);
                    File.Replace(backup, path, null);
                    if (LiveStoreChanged(path, originalBytes))
                        throw new InvalidDataException("recovery publication outcome uncertain", ex);
                }
                else if (File.Exists(path))
                {
                    File.Delete(path);
                    if (File.Exists(path))
                        throw new InvalidDataException("recovery publication outcome uncertain", ex);
                }
            }
            catch (InvalidDataException)
            {
                throw;
            }
            catch (Exception restoreEx)
            {
                throw new InvalidDataException("recovery publication outcome uncertain", restoreEx);
            }

            throw;
        }
    }

    private static bool LiveStoreChanged(string path, byte[]? originalBytes)
    {
        if (originalBytes is null) return File.Exists(path);
        return !File.Exists(path) || !File.ReadAllBytes(path).AsSpan().SequenceEqual(originalBytes);
    }

    private static void TryDelete(string path)
    {
        try
        {
            if (File.Exists(path)) File.Delete(path);
        }
        catch (IOException)
        {
        }
        catch (UnauthorizedAccessException)
        {
        }
    }

'''


def main() -> None:
    path = pathlib.Path(sys.argv[1])
    text = path.read_text(encoding="utf-8")
    newline = "\r\n" if "\r\n" in text else "\n"
    text = text.replace("\r\n", "\n")
    for old, new, label in (
        (SIGNATURE, SIGNATURE_NEW, "signature"),
        (DIRECT, DIRECT_NEW, "direct write"),
    ):
        count = text.count(old)
        if count != 1:
            raise SystemExit(f"{label} matched {count} times")
        text = text.replace(old, new, 1)
    count = text.count(ANCHOR)
    if count != 1:
        raise SystemExit(f"anchor matched {count} times")
    text = text.replace(ANCHOR, METHODS + ANCHOR, 1)
    if newline == "\r\n":
        text = text.replace("\n", "\r\n")
    path.write_text(text, encoding="utf-8", newline="")


if __name__ == "__main__":
    main()
