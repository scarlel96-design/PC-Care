using SmartPerformanceDoctor.Diagnostics;

namespace SmartPerformanceDoctor.Diagnostics.Idps;

public static class ObservationSnapshotAdapter
{
    // Accept supplied data only. Never start a diagnostic session.
    public static ObservationResult Evaluate(DiagnosticSnapshot? snapshot, DateTimeOffset now,
        TimeSpan lifetime, CancellationToken cancellation = default)
    {
        if (cancellation.IsCancellationRequested)
            return new(ObservationState.Cancelled, ObservationReason.Cancelled);
        if (snapshot is null)
            return new(ObservationState.Unknown, ObservationReason.MissingEvidence);
        if (!double.IsFinite(snapshot.DurationSeconds) || snapshot.DurationSeconds <= 0
            || lifetime <= TimeSpan.Zero || lifetime > TimeSpan.FromMinutes(5)
            || snapshot.Errors is null || snapshot.Errors.Count > 128)
            return new(ObservationState.Invalid, ObservationReason.InvalidInput);
        ObservationWindow window;
        try
        {
            var end = snapshot.StartedUtc.AddSeconds(snapshot.DurationSeconds);
            window = new(snapshot.StartedUtc, end, end.Add(lifetime));
        }
        catch (ArgumentOutOfRangeException)
        {
            return new(ObservationState.Invalid, ObservationReason.InvalidInput);
        }
        var access = ProviderAccess.Unknown;
        if (snapshot.RequestedEtwProfile == "Disabled")
            access = ProviderAccess.Unsupported;
        else if (snapshot.Errors.Any(e => e?.Provider == "ETW" && e.Code == "PermissionDenied"))
            access = ProviderAccess.Denied;
        else if (snapshot.EtwStatistics is not null
            && !snapshot.Errors.Any(e => e is null || e.Provider.StartsWith("ETW", StringComparison.Ordinal)))
            access = ProviderAccess.Available;
        var stats = snapshot.EtwStatistics;
        var cleanup = stats?.SessionCleanupStatus switch
        {
            "VerifiedAbsent" => CleanupState.VerifiedAbsent,
            "Failed" => CleanupState.Failed,
            _ => CleanupState.Unknown
        };
        // Existing collector cannot prove the terminal interval. Preserve unknown.
        var input = new ObservationInput(window, access, IntervalCoverage.Unknown, cleanup,
            stats?.NativeEtwEventsLost, stats?.ApplicationQueueDropped, stats?.MalformedEvents,
            stats?.EventsAccepted, stats?.EventsProcessed, stats?.EventsPendingAtStop,
            stats?.UnattributedEvents, stats?.RangeReduced);
        return ObservationHealth.Evaluate(input, now, cancellation);
    }
}
