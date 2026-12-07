namespace SmartPerformanceDoctor.Diagnostics.Idps;

public static class ObservationHealth
{
    public static ObservationResult Evaluate(ObservationInput? input, DateTimeOffset now,
        CancellationToken cancellation = default)
    {
        if (cancellation.IsCancellationRequested)
            return new(ObservationState.Cancelled, ObservationReason.Cancelled);
        if (input is null)
            return new(ObservationState.Unknown, ObservationReason.MissingEvidence);
        var w = input.Window;
        if (w is null || w.Start >= w.End || w.End > now || w.Expires <= w.End
            || !Enum.IsDefined(input.Access) || !Enum.IsDefined(input.TerminalCoverage)
            || !Enum.IsDefined(input.Cleanup))
            return new(ObservationState.Invalid, ObservationReason.InvalidInput);
        long?[] counts = [input.NativeLost, input.QueueDropped, input.Malformed,
            input.Accepted, input.Processed, input.Pending, input.Unattributed];
        if (counts.Any(n => n is < 0))
            return new(ObservationState.Invalid, ObservationReason.InvalidInput);
        if (input.Accepted is long a && input.Processed is long q && q > a
            || input.Accepted is long b && input.Pending is long d && d > b
            || input.Accepted is long total && input.Processed is long done
                && input.Pending is long pending && total - done != pending)
            return new(ObservationState.Invalid, ObservationReason.InvalidInput);
        if (input.Access == ProviderAccess.Denied)
            return new(ObservationState.Blocked, ObservationReason.PermissionDenied);
        if (input.Access == ProviderAccess.Unsupported)
            return new(ObservationState.Blocked, ObservationReason.Unsupported);
        if (now >= w.Expires)
            return new(ObservationState.Stale, ObservationReason.Expired);
        if (input.NativeLost is > 0 || input.QueueDropped is > 0 || input.Malformed is > 0
            || input.Pending is > 0 || input.Unattributed is > 0 || input.RangeReduced == true
            || input.Cleanup == CleanupState.Failed || input.TerminalCoverage == IntervalCoverage.Incomplete)
            return new(ObservationState.Degraded, ObservationReason.LossOrIncomplete);
        if (input.Access != ProviderAccess.Available || input.TerminalCoverage != IntervalCoverage.Complete
            || input.Cleanup != CleanupState.VerifiedAbsent || input.RangeReduced != false
            || counts.Any(n => !n.HasValue))
            return new(ObservationState.Unknown, ObservationReason.MissingEvidence);
        return new(ObservationState.Observed, ObservationReason.CompleteObservation);
    }
}
