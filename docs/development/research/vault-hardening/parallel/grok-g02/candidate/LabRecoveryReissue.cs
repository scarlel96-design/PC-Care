using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using SmartPerformanceDoctor.SecurityLab.Hardening;

namespace SmartPerformanceDoctor.SecurityLab.VaultV4;

public static partial class LabRecoverySlots
{
    public const int ReissueLifetimeSeconds = 120;

    public sealed class ReissueResult
    {
        public required string Status { get; init; }
        public bool CodesActive { get; init; }
        public string? ProposalId { get; init; }
        public IReadOnlyList<string>? RecoveryCodes { get; init; }
        public string Message { get; init; } = "";
    }

    /// <summary>
    /// One in-memory V5 reissue. Plaintext codes are not written. The live store
    /// changes only in Commit after confirmation, and only when the preimage still matches.
    /// </summary>
    public sealed class ReissueSession
    {
        private Proposal? _pending;

        public ReissueResult Prepare(
            string vaultRoot,
            string vaultId,
            byte[] vmk,
            string sessionToken,
            bool authorized,
            DateTimeOffset utcNow,
            Action<string>? fault = null)
        {
            if (_pending is not null || !authorized || string.IsNullOrEmpty(sessionToken))
            {
                return Blocked("복구 코드 제안을 시작하지 못했습니다.");
            }

            var path = PathOf(vaultRoot, authenticated: false);
            if (!TryReadLive(path, out var preimage, out var identity, out var reason))
            {
                return Blocked(reason);
            }

            fault?.Invoke("Prepared");
            var (codes, store, recoveryRoot) = BuildFreshStore(vaultId, vmk, authenticated: false);
            try
            {
                ValidateStore(store, authenticated: false, vaultId: "");
                var staged = JsonSerializer.SerializeToUtf8Bytes(store, new JsonSerializerOptions { WriteIndented = true });
                var proposal = new Proposal
                {
                    Id = Guid.NewGuid().ToString("N"),
                    VaultRoot = vaultRoot,
                    VaultId = vaultId,
                    SessionToken = sessionToken,
                    ExpiresUtc = utcNow.AddSeconds(ReissueLifetimeSeconds),
                    Preimage = preimage,
                    FileIdentity = identity,
                    Staged = staged,
                    Codes = codes.ToArray()
                };
                _pending = proposal;
                return new ReissueResult
                {
                    Status = "Pending",
                    ProposalId = proposal.Id,
                    RecoveryCodes = proposal.Codes,
                    Message = "새 복구 코드는 아직 활성화되지 않았습니다. 보관한 뒤에만 게시됩니다."
                };
            }
            finally
            {
                CryptographicOperations.ZeroMemory(recoveryRoot);
            }
        }

        public ReissueResult Confirm(string proposalId, bool saved, DateTimeOffset utcNow)
        {
            var pending = _pending;
            if (pending is null || proposalId != pending.Id || utcNow >= pending.ExpiresUtc || !saved)
            {
                return Blocked("복구 코드 보관 확인이 되지 않았습니다.");
            }

            pending.Confirmed = true;
            return new ReissueResult
            {
                Status = "Confirmed",
                ProposalId = pending.Id,
                RecoveryCodes = pending.Codes,
                Message = "보관 확인은 저장 증명이 아닙니다. 게시 전까지 기존 코드가 유효합니다."
            };
        }

        public ReissueResult Commit(
            string proposalId,
            string vaultRoot,
            string vaultId,
            byte[] vmk,
            string sessionToken,
            bool authorized,
            DateTimeOffset utcNow,
            CancellationToken cancellationToken = default,
            Action<string>? fault = null)
        {
            var pending = _pending;
            _pending = null;
            if (pending is null)
            {
                return Blocked("게시할 복구 코드 제안이 없습니다.");
            }

            try
            {
                if (!pending.Confirmed
                    || pending.Id != proposalId
                    || utcNow >= pending.ExpiresUtc
                    || !authorized
                    || sessionToken != pending.SessionToken
                    || vaultRoot != pending.VaultRoot
                    || vaultId != pending.VaultId
                    || cancellationToken.IsCancellationRequested)
                {
                    return Blocked("복구 코드 게시를 거절했습니다.");
                }

                var status = Publish(pending, cancellationToken, fault);
                var active = status is "Committed" or "CommittedNeedsReview";
                return new ReissueResult
                {
                    Status = status,
                    CodesActive = active,
                    ProposalId = pending.Id,
                    RecoveryCodes = active ? pending.Codes : null,
                    Message = status switch
                    {
                        "Committed" => "새 복구 코드가 게시되었습니다. 이전 코드는 더 이상 유효하지 않습니다.",
                        "CommittedNeedsReview" => "새 복구 코드는 게시되었습니다. 이후 갱신 확인이 필요합니다.",
                        "NotCommitted" => "게시 전에 중단되어 기존 복구 코드를 유지합니다.",
                        "OutcomeUncertain" => "복구 코드 게시 결과를 확정할 수 없습니다. 성공으로 처리하지 않습니다.",
                        _ => "복구 코드 게시를 거절했습니다."
                    }
                };
            }
            finally
            {
                pending.Clear();
            }
        }

        public ReissueResult Cancel()
        {
            var pending = _pending;
            _pending = null;
            pending?.Clear();
            return new ReissueResult
            {
                Status = "Cancelled",
                Message = "복구 코드 재발급을 취소했습니다. 기존 코드를 유지합니다."
            };
        }

        public ReissueResult Discard(string status)
        {
            var pending = _pending;
            _pending = null;
            pending?.Clear();
            return new ReissueResult
            {
                Status = status,
                Message = "대기 중인 복구 코드 제안을 폐기했습니다."
            };
        }

        public ReissueResult RejectRestore() =>
            Blocked("이전 복구 저장소를 자동으로 되돌리지 않습니다.");

        private static ReissueResult Blocked(string message) =>
            new() { Status = "Blocked", Message = message };

        private static string Publish(Proposal pending, CancellationToken cancellationToken, Action<string>? fault)
        {
            var path = PathOf(pending.VaultRoot, authenticated: false);
            var directory = Path.GetDirectoryName(path)!;
            string? tempPath = null;
            var published = false;
            try
            {
                if (cancellationToken.IsCancellationRequested)
                {
                    return "NotCommitted";
                }

                using var recoveryLease = VaultFileBoundary.OpenExclusive(
                    directory,
                    "consume.lock",
                    !File.Exists(Path.Combine(directory, "consume.lock")));
                using var parent = VaultFileBoundary.PinDirectory(directory);
                using (var live = VaultFileBoundary.OpenRead(directory, Path.GetFileName(path)))
                {
                    if (live.Stream.Length != pending.Preimage.Length
                        || live.Stream.Length is <= 0 or > 1024 * 1024
                        || live.Identity != pending.FileIdentity)
                    {
                        return "Blocked";
                    }

                    var actual = new byte[live.Stream.Length];
                    live.Stream.ReadExactly(actual);
                    if (!actual.AsSpan().SequenceEqual(pending.Preimage))
                    {
                        return "Blocked";
                    }

                    live.Validate(pending.FileIdentity);
                }

                parent.Validate();
                fault?.Invoke("BeforeReplace");
                if (cancellationToken.IsCancellationRequested)
                {
                    return "NotCommitted";
                }

                var temporary = Guid.NewGuid().ToString("N") + ".recovery.tmp";
                tempPath = Path.Combine(directory, temporary);
                using (var file = VaultFileBoundary.OpenWrite(directory, temporary, create: true))
                {
                    file.Stream.Write(pending.Staged);
                    file.Stream.Flush(true);
                    file.Verify(pending.Staged.Length, Convert.ToHexString(SHA256.HashData(pending.Staged)));
                }

                var written = File.ReadAllBytes(tempPath);
                if (!written.AsSpan().SequenceEqual(pending.Staged))
                {
                    throw new InvalidDataException("incomplete recovery store");
                }

                File.Replace(tempPath, path, path + ".previous", ignoreMetadataErrors: false);
                tempPath = null;
                published = true;
                fault?.Invoke("Unknown");

                using var publishedFile = VaultFileBoundary.OpenRead(directory, Path.GetFileName(path));
                if (publishedFile.Stream.Length != pending.Staged.Length || publishedFile.Stream.Length > 1024 * 1024)
                {
                    return "OutcomeUncertain";
                }

                var now = new byte[publishedFile.Stream.Length];
                publishedFile.Stream.ReadExactly(now);
                if (!now.AsSpan().SequenceEqual(pending.Staged))
                {
                    return "OutcomeUncertain";
                }

                publishedFile.Validate();
                parent.Validate();
                fault?.Invoke("AfterReplace");
                if (!BackupMatchesPreimage(path, pending.Preimage))
                {
                    return "CommittedNeedsReview";
                }

                return "Committed";
            }
            catch (IOException)
            {
                TryDelete(tempPath);
                return published
                    ? (LiveEquals(path, pending.Staged) ? "CommittedNeedsReview" : "OutcomeUncertain")
                    : (LiveEquals(path, pending.Preimage) ? "Blocked" : "OutcomeUncertain");
            }
            catch (Exception)
            {
                TryDelete(tempPath);
                if (!published)
                {
                    return LiveEquals(path, pending.Preimage) ? "NotCommitted" : "OutcomeUncertain";
                }

                return LiveEquals(path, pending.Staged) ? "CommittedNeedsReview" : "OutcomeUncertain";
            }
        }

        private static bool BackupMatchesPreimage(string path, byte[] preimage)
        {
            var backup = path + ".previous";
            if (!File.Exists(backup))
            {
                return false;
            }

            var bytes = File.ReadAllBytes(backup);
            return bytes.AsSpan().SequenceEqual(preimage);
        }

        private static bool LiveEquals(string path, byte[] expected)
        {
            if (!File.Exists(path))
            {
                return false;
            }

            var bytes = File.ReadAllBytes(path);
            return bytes.AsSpan().SequenceEqual(expected);
        }

        private static bool TryReadLive(string path, out byte[] bytes, out string identity, out string reason)
        {
            bytes = [];
            identity = "";
            reason = "복구 저장소를 확인하지 못했습니다.";
            var directory = Path.GetDirectoryName(path);
            if (string.IsNullOrEmpty(directory) || !File.Exists(path))
            {
                reason = "기존 복구 저장소가 없습니다.";
                return false;
            }

            using var recoveryLease = VaultFileBoundary.OpenExclusive(
                directory,
                "consume.lock",
                !File.Exists(Path.Combine(directory, "consume.lock")));
            using var parent = VaultFileBoundary.PinDirectory(directory);
            using var file = VaultFileBoundary.OpenRead(directory, Path.GetFileName(path));
            if (file.Stream.Length is <= 0 or > 1024 * 1024)
            {
                reason = "복구 저장소 크기가 허용 범위를 벗어났습니다.";
                return false;
            }

            identity = file.Identity;
            bytes = new byte[file.Stream.Length];
            file.Stream.ReadExactly(bytes);
            file.Validate(identity);
            parent.Validate();
            reason = "";
            return true;
        }

        private static void TryDelete(string? path)
        {
            try
            {
                if (!string.IsNullOrEmpty(path) && File.Exists(path))
                {
                    File.Delete(path);
                }
            }
            catch (IOException)
            {
            }
            catch (UnauthorizedAccessException)
            {
            }
        }

        private sealed class Proposal
        {
            public required string Id { get; init; }
            public required string VaultRoot { get; init; }
            public required string VaultId { get; init; }
            public required string SessionToken { get; init; }
            public required DateTimeOffset ExpiresUtc { get; init; }
            public bool Confirmed { get; set; }
            public required byte[] Preimage { get; init; }
            public required string FileIdentity { get; init; }
            public required byte[] Staged { get; init; }
            public required string[] Codes { get; init; }

            public void Clear()
            {
                CryptographicOperations.ZeroMemory(Preimage);
                CryptographicOperations.ZeroMemory(Staged);
            }
        }
    }

    private static (List<string> Codes, Store Store, byte[] RecoveryRoot) BuildFreshStore(
        string vaultId,
        byte[] vmk,
        bool authenticated)
    {
        var recoveryRoot = LabVaultCrypto.GenerateKey();
        var aadVmk = Encoding.UTF8.GetBytes("rec-vmk:" + vaultId);
        var vmkWrap = Wrap(recoveryRoot, vmk, aadVmk);
        var salt = LabVaultCrypto.GenerateSalt(16);
        var store = new Store
        {
            SchemaVersion = authenticated ? 6 : 0,
            VaultId = authenticated ? vaultId : "",
            SaltHex = Convert.ToHexString(salt),
            VmkWrapNonceHex = Convert.ToHexString(vmkWrap.Nonce),
            VmkWrapTagHex = Convert.ToHexString(vmkWrap.Tag),
            VmkWrapCipherHex = Convert.ToHexString(vmkWrap.Cipher)
        };
        var codes = new List<string>();
        var kdf = LabKdfParams.FromProfile(LabKdfProfile.Balanced);
        for (var i = 0; i < 10; i++)
        {
            var raw = RandomNumberGenerator.GetBytes(16);
            var code = string.Join("-", Enumerable.Range(0, 8)
                .Select(offset => BitConverter.ToUInt16(raw, offset * 2).ToString("X4")));
            CryptographicOperations.ZeroMemory(raw);
            codes.Add(code);
            var slotSalt = LabVaultCrypto.GenerateSalt(16);
            var kek = LabVaultCrypto.DeriveArgon2id(code, slotSalt, kdf.Iterations, kdf.MemoryKb, kdf.Parallelism);
            try
            {
                var aad = Encoding.UTF8.GetBytes($"rec-slot:{vaultId}:{i}");
                var wrapped = Wrap(kek, recoveryRoot, aad);
                store.Slots.Add(new Slot
                {
                    HashHex = HashCode(salt, code),
                    SaltHex = Convert.ToHexString(slotSalt),
                    Iterations = kdf.Iterations,
                    MemoryKb = kdf.MemoryKb,
                    Parallelism = kdf.Parallelism,
                    NonceHex = Convert.ToHexString(wrapped.Nonce),
                    TagHex = Convert.ToHexString(wrapped.Tag),
                    CipherHex = Convert.ToHexString(wrapped.Cipher),
                    Used = false
                });
            }
            finally
            {
                CryptographicOperations.ZeroMemory(kek);
            }
        }

        return (codes, store, recoveryRoot);
    }
}
