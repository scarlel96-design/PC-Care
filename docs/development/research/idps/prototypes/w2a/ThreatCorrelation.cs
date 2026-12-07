namespace SmartPerformanceDoctor.Diagnostics.Idps;

// Research candidate. A review finding grants no execution authority.
public enum SignalKind { AccessAnomaly = 1, EgressAnomaly = 2 }
public enum ReviewState { Unknown, ObservedNoMatch, ReviewCandidate, Degraded, Blocked, Invalid, Stale, Cancelled }
public sealed record Signal(Guid EventId, Guid SourceId, Guid BootId, Guid AssetId,
    int ProcessId, DateTimeOffset ProcessBirth, DateTimeOffset At, SignalKind Kind);
public sealed record ReviewFinding(Guid AssetId, Guid BootId, int ProcessId,
    DateTimeOffset ProcessBirth, Guid AccessEventId, Guid EgressEventId);
public sealed record ThreatReview(ReviewState State, IReadOnlyList<ReviewFinding> Findings);

public static class ThreatCorrelation
{
    // Candidate bounds only. Measure and approve production limits separately.
    public const int MaxSignals = 256;
    public const int MaxAssets = 256;
    public static readonly TimeSpan MaxWindow = TimeSpan.FromMinutes(5);
    public static readonly TimeSpan MaxSeparation = TimeSpan.FromSeconds(30);

    private static ThreatReview Empty(ReviewState state) =>
        new(state, Array.Empty<ReviewFinding>());

    // Caller supplies stable synthetic arrays. No collection, policy or persistent storage.
    public static ThreatReview Evaluate(ObservationInput? observation,
        AssetMetadata?[]? assets, Signal?[]? signals, DateTimeOffset now,
        CancellationToken cancellation = default)
    {
        var health = ObservationHealth.Evaluate(observation, now, cancellation);
        if (health.State != ObservationState.Observed)
            return Empty(health.State switch
            {
                ObservationState.Degraded => ReviewState.Degraded,
                ObservationState.Blocked => ReviewState.Blocked,
                ObservationState.Invalid => ReviewState.Invalid,
                ObservationState.Stale => ReviewState.Stale,
                ObservationState.Cancelled => ReviewState.Cancelled,
                _ => ReviewState.Unknown
            });
        if (observation is null || assets is null || signals is null)
            return Empty(ReviewState.Unknown);
        var w = observation.Window;
        if (w.End - w.Start > MaxWindow || assets.Length > MaxAssets
            || signals.Length > MaxSignals || observation.Processed is not long processed
            || signals.Length > processed)
            return Empty(ReviewState.Invalid);

        var assetIds = new HashSet<Guid>();
        foreach (var asset in assets)
        {
            if (cancellation.IsCancellationRequested) return Empty(ReviewState.Cancelled);
            if (asset is null || asset.SyntheticId == Guid.Empty
                || !Enum.IsDefined(asset.Kind) || asset.Kind == AssetKind.Unknown
                || !assetIds.Add(asset.SyntheticId))
                return Empty(ReviewState.Invalid);
        }

        var eventIds = new HashSet<Guid>();
        var valid = new List<Signal>(signals.Length);
        // Reject the entire batch on uncertainty. Do not return partial findings.
        foreach (var signal in signals)
        {
            if (cancellation.IsCancellationRequested) return Empty(ReviewState.Cancelled);
            if (signal is null || signal.EventId == Guid.Empty || signal.SourceId == Guid.Empty
                || signal.BootId == Guid.Empty || !assetIds.Contains(signal.AssetId)
                || signal.ProcessId <= 0 || signal.ProcessBirth == default
                || signal.ProcessBirth > signal.At || signal.At < w.Start || signal.At >= w.End
                || !Enum.IsDefined(signal.Kind) || !eventIds.Add(signal.EventId))
                return Empty(ReviewState.Invalid);
            valid.Add(signal);
        }

        // Do not treat two signals from the same claimed source as corroboration.
        // Source IDs are not authenticated by this candidate.
        var findings = new List<ReviewFinding>();
        foreach (var group in valid.OrderBy(x => x.At).ThenBy(x => x.EventId)
            .GroupBy(x => (x.AssetId, x.BootId, x.ProcessId, x.ProcessBirth)))
        {
            if (cancellation.IsCancellationRequested) return Empty(ReviewState.Cancelled);
            var egress = group.Where(x => x.Kind == SignalKind.EgressAnomaly).ToArray();
            foreach (var access in group.Where(x => x.Kind == SignalKind.AccessAnomaly))
            {
                var match = egress.FirstOrDefault(x => x.SourceId != access.SourceId
                    && x.At >= access.At && x.At - access.At <= MaxSeparation);
                if (match is null) continue;
                findings.Add(new(access.AssetId, access.BootId, access.ProcessId,
                    access.ProcessBirth, access.EventId, match.EventId));
                break;
            }
        }

        if (cancellation.IsCancellationRequested) return Empty(ReviewState.Cancelled);
        // No match is not a clean verdict or proof of protection.
        return new(findings.Count == 0 ? ReviewState.ObservedNoMatch : ReviewState.ReviewCandidate,
            Array.AsReadOnly(findings.ToArray()));
    }
}
