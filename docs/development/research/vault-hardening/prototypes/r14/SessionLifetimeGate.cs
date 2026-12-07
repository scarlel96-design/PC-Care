namespace PcCare.VaultHardening.R14;

// Coordinates ownership only. The caller owns keys, cancellation, and durable I/O.
public sealed class SessionLifetimeGate
{
    public enum Phase { Locked, Opening, Unlocked, Closing, Disposed, RetirementFailed }
    public enum CloseReason { Manual, Idle, Dispose }
    public sealed class Lease { internal Lease() { } }
    public sealed class IdleStamp { internal IdleStamp() { } }
    public sealed class Retirement { internal Retirement() { } }

    private readonly object _gate = new();
    private Phase _phase = Phase.Locked;
    private Lease? _owner;
    private bool _opening;
    private bool _publication;
    private bool _needsRetirement;
    private bool _disposeRequested;
    private Retirement? _retirement;
    private IdleStamp? _stamp;
    private long _lastActivity;

    public Phase State { get { lock (_gate) return _phase; } }

    public Lease? TryBeginOpen()
    {
        lock (_gate)
        {
            if (_phase != Phase.Locked || _disposeRequested) return null;
            _owner = new Lease();
            _opening = true;
            _phase = Phase.Opening;
            return _owner;
        }
    }

    // A failed open with possible residual keys requires retirement.
    // The caller must not report false if any installed key may remain.
    public bool CompleteOpen(Lease lease, bool success, bool keysMayRemain, long now)
    {
        lock (_gate)
        {
            if (!Owns(lease) || !_opening || (success && !keysMayRemain) || now < 0)
                return false;
            _owner = null;
            _opening = false;
            _needsRetirement = keysMayRemain;
            if (success && _phase == Phase.Opening)
            {
                _phase = Phase.Unlocked;
                Touch(now);
            }
            else
            {
                _phase = Phase.Closing;
                FinishEmptyClose();
            }
            return true;
        }
    }

    public Lease? TryEnter(long now)
    {
        lock (_gate)
        {
            if (_phase != Phase.Unlocked || _owner is not null || now < _lastActivity)
                return null;
            _owner = new Lease();
            Touch(now);
            return _owner;
        }
    }

    public bool CloseRequested(Lease lease)
    {
        lock (_gate) return !Owns(lease) || _phase == Phase.Closing;
    }

    // Admission is not a transaction commit. A caller must finish admitted I/O.
    public bool TryBeginPublication(Lease lease)
    {
        lock (_gate)
        {
            if (_phase != Phase.Unlocked || !Owns(lease) || _opening || _publication)
                return false;
            _publication = true;
            return true;
        }
    }

    public bool FinishPublication(Lease lease)
    {
        lock (_gate)
        {
            if (!Owns(lease) || !_publication) return false;
            _publication = false;
            return true;
        }
    }

    public bool Release(Lease lease)
    {
        lock (_gate)
        {
            if (!Owns(lease) || _opening || _publication) return false;
            _owner = null;
            FinishEmptyClose();
            return true;
        }
    }

    public IdleStamp? CaptureIdleStamp()
    {
        lock (_gate) return _phase == Phase.Unlocked ? _stamp : null;
    }

    public bool TryTouch(long now)
    {
        lock (_gate)
        {
            if (_phase != Phase.Unlocked || now < _lastActivity) return false;
            Touch(now);
            return true;
        }
    }

    // Use one trusted monotonic time source and one unit for both inputs.
    public bool TryRequestIdleClose(IdleStamp stamp, long now, long idleDuration)
    {
        lock (_gate)
        {
            if (_phase != Phase.Unlocked || stamp is null ||
                !ReferenceEquals(stamp, _stamp) || now < _lastActivity ||
                idleDuration <= 0 || now - _lastActivity < idleDuration)
                return false;
            CloseCore(false);
            return true;
        }
    }

    public Phase RequestClose(CloseReason reason)
    {
        lock (_gate)
        {
            // Idle requests require a current activity stamp.
            if (reason == CloseReason.Manual || reason == CloseReason.Dispose)
                CloseCore(reason == CloseReason.Dispose);
            return _phase;
        }
    }

    // The caller must retain exclusive key ownership until this token completes.
    public Retirement? TryBeginRetirement()
    {
        lock (_gate)
        {
            if (_phase != Phase.Closing || _owner is not null ||
                !_needsRetirement || _retirement is not null)
                return null;
            _retirement = new Retirement();
            return _retirement;
        }
    }

    // Call only after actual key erasure and cleanup. Failure blocks reopening.
    public bool CompleteRetirement(Retirement token, bool erased)
    {
        lock (_gate)
        {
            if (token is null || !ReferenceEquals(token, _retirement) ||
                _phase != Phase.Closing)
                return false;
            _retirement = null;
            if (!erased)
            {
                _phase = Phase.RetirementFailed;
                return true;
            }
            _needsRetirement = false;
            FinishEmptyClose();
            return true;
        }
    }

    private bool Owns(Lease lease) => lease is not null && ReferenceEquals(lease, _owner);

    private void Touch(long now)
    {
        _lastActivity = now;
        _stamp = new IdleStamp();
    }

    private void CloseCore(bool dispose)
    {
        _disposeRequested |= dispose;
        if (_phase == Phase.Disposed || _phase == Phase.RetirementFailed) return;
        _stamp = null;
        _phase = Phase.Closing;
        FinishEmptyClose();
    }

    private void FinishEmptyClose()
    {
        if (_phase == Phase.Closing && _owner is null &&
            !_needsRetirement && _retirement is null)
            _phase = _disposeRequested ? Phase.Disposed : Phase.Locked;
    }
}
