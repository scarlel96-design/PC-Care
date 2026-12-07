using System.Security.Cryptography;
using G = PcCare.VaultHardening.R14.SessionLifetimeGate;

namespace PcCare.VaultHardening.R15;

// Trusted synchronous callers only. This is not a process isolation boundary.
internal delegate void KeyAction(ReadOnlySpan<byte> vault, ReadOnlySpan<byte> metadata,
    ReadOnlySpan<byte> mac, ReadOnlySpan<byte> salt);

internal enum KeyUseOutcome { Rejected, Completed, CompletedAfterCloseRequest }

internal sealed class SessionKeyOwner
{
    private const int FieldSize = 32;
    private const int BufferSize = 4 * FieldSize;
    private readonly object _sync = new();
    private readonly G _gate = new();
    private byte[]? _keys;

    internal G.Phase State { get { lock (_sync) return _gate.State; } }

    // Copy the inputs. The caller retains responsibility for its input buffers.
    internal bool TryOpen(ReadOnlySpan<byte> vault, ReadOnlySpan<byte> metadata,
        ReadOnlySpan<byte> mac, ReadOnlySpan<byte> salt, long now)
    {
        if (vault.Length != FieldSize || metadata.Length != FieldSize ||
            mac.Length != FieldSize || salt.Length != FieldSize || now < 0)
            return false;

        lock (_sync)
        {
            if (_gate.State != G.Phase.Locked || _keys is not null) return false;
            byte[]? candidate = new byte[BufferSize];
            try
            {
                vault.CopyTo(candidate.AsSpan(0, FieldSize));
                metadata.CopyTo(candidate.AsSpan(FieldSize, FieldSize));
                mac.CopyTo(candidate.AsSpan(2 * FieldSize, FieldSize));
                salt.CopyTo(candidate.AsSpan(3 * FieldSize, FieldSize));
                var lease = _gate.TryBeginOpen();
                if (lease is null) return false;
                _keys = candidate;
                candidate = null;
                try
                {
                    if (!_gate.CompleteOpen(lease, true, true, now))
                        throw new InvalidOperationException("open acknowledgement rejected");
                    return true;
                }
                catch
                {
                    // Do not leave admission open after a failed acknowledgement.
                    _gate.RequestClose(G.CloseReason.Dispose);
                    _gate.CompleteOpen(lease, false, true, now);
                    RetireUnderLock();
                    throw;
                }
            }
            finally
            {
                if (candidate is not null) CryptographicOperations.ZeroMemory(candidate);
            }
        }
    }

    // Invoke only synchronous, trusted key operations. Do not retain key copies.
    // This method does not authorize publication or a durable transaction.
    internal KeyUseOutcome TryUse(long now, KeyAction action)
    {
        ArgumentNullException.ThrowIfNull(action);
        G.Lease lease;
        byte[] keys;
        lock (_sync)
        {
            var buffer = _keys;
            if (buffer is null) return KeyUseOutcome.Rejected;
            var acquired = _gate.TryEnter(now);
            if (acquired is null) return KeyUseOutcome.Rejected;
            lease = acquired;
            keys = buffer;
        }

        bool closing = false;
        try
        {
            action(keys.AsSpan(0, FieldSize), keys.AsSpan(FieldSize, FieldSize),
                keys.AsSpan(2 * FieldSize, FieldSize), keys.AsSpan(3 * FieldSize, FieldSize));
        }
        finally
        {
            lock (_sync)
            {
                closing = _gate.CloseRequested(lease);
                if (!_gate.Release(lease))
                    throw new InvalidOperationException("operation release rejected");
                RetireUnderLock();
            }
        }
        return closing ? KeyUseOutcome.CompletedAfterCloseRequest : KeyUseOutcome.Completed;
    }

    internal G.Phase RequestClose(bool dispose = false)
    {
        lock (_sync)
        {
            _gate.RequestClose(dispose ? G.CloseReason.Dispose : G.CloseReason.Manual);
            RetireUnderLock();
            return _gate.State;
        }
    }

    internal G.IdleStamp? CaptureIdleStamp()
    {
        lock (_sync) return _gate.CaptureIdleStamp();
    }

    internal bool TryTouch(long now)
    {
        lock (_sync) return _gate.TryTouch(now);
    }

    internal bool TryRequestIdleClose(G.IdleStamp stamp, long now, long idleDuration)
    {
        lock (_sync)
        {
            if (!_gate.TryRequestIdleClose(stamp, now, idleDuration)) return false;
            RetireUnderLock();
            return true;
        }
    }

    // Retire only after the gate confirms that the last operation has ended.
    private void RetireUnderLock()
    {
        var token = _gate.TryBeginRetirement();
        if (token is null) return;
        try
        {
            if (_keys is null) throw new InvalidOperationException("missing owned keys");
            CryptographicOperations.ZeroMemory(_keys);
            _keys = null;
        }
        catch
        {
            _gate.CompleteRetirement(token, false);
            throw;
        }
        if (!_gate.CompleteRetirement(token, true))
            throw new InvalidOperationException("retirement acknowledgement rejected");
    }
}
