namespace SmartPerformanceDoctor.Diagnostics.Idps;

// The source blob identifies the reviewed candidate. It does not authenticate a publisher.
public sealed record RuleReference(string Id, int Version, string SourceBlob);
public enum StatusReason { Evaluated, RuleMismatch, ClockReversal, ObservationUnavailable, InvalidLifetime }
public enum NoticeState { New, Repeat }
public sealed record ReviewNotice(ReviewFinding Finding, NoticeState Notice);
public sealed record StatusOutput(ReviewState State, StatusReason Reason,
    IReadOnlyList<ReviewNotice> Notices, bool RetentionFull, ReviewMemory Memory);

public sealed class ReviewMemory
{
    internal sealed record Entry(Signal Access, Signal Egress, DateTimeOffset Expires);
    internal DateTimeOffset At { get; }
    internal IReadOnlyList<Entry> Entries { get; }
    internal ReviewMemory(DateTimeOffset at, IEnumerable<Entry> entries)
    {
        At = at;
        Entries = Array.AsReadOnly(entries.ToArray());
    }
}

public static class ThreatStatus
{
    public static readonly RuleReference ExpectedRule =
        new("access-egress-correlation", 1, "bb7957aebfa3ec3c3bba04dd782d023b012d1745");
    public const int MaxRetained = 256;
    public static readonly TimeSpan MaxEvidenceLifetime = TimeSpan.FromMinutes(2);

    private static StatusOutput Empty(ReviewState state, StatusReason reason,
        DateTimeOffset now, ReviewMemory? prior)
    {
        // Preserve the time high-water mark. Clear suppression on unavailable evidence.
        var at = prior is not null && prior.At > now ? prior.At : now;
        return new(state, reason, Array.Empty<ReviewNotice>(), false,
            new ReviewMemory(at, Array.Empty<ReviewMemory.Entry>()));
    }

    // Use stable synthetic input arrays. No persistent store, external rule or executor.
    public static StatusOutput Evaluate(RuleReference? rule, ObservationInput? observation,
        AssetMetadata?[]? assets, Signal?[]? signals, DateTimeOffset now,
        ReviewMemory? prior = null, CancellationToken cancellation = default)
    {
        if (cancellation.IsCancellationRequested)
            return Empty(ReviewState.Cancelled, StatusReason.ObservationUnavailable, now, prior);
        if (prior is not null && now < prior.At)
            return Empty(ReviewState.Invalid, StatusReason.ClockReversal, now, prior);
        if (rule != ExpectedRule)
            return Empty(ReviewState.Blocked, StatusReason.RuleMismatch, now, prior);

        // Recompute W2A. Do not accept an externally supplied review finding.
        var review = ThreatCorrelation.Evaluate(observation, assets, signals, now, cancellation);
        if (review.State is not (ReviewState.ReviewCandidate or ReviewState.ObservedNoMatch))
            return Empty(review.State, StatusReason.ObservationUnavailable, now, prior);
        if (observation is null || signals is null
            || observation.Window.Expires - observation.Window.End > MaxEvidenceLifetime)
            return Empty(ReviewState.Invalid, StatusReason.InvalidLifetime, now, prior);

        var entries = prior?.Entries.Where(e => now < e.Expires).ToList()
            ?? new List<ReviewMemory.Entry>();
        var byId = signals.OfType<Signal>().ToDictionary(s => s.EventId);
        var notices = new List<ReviewNotice>(review.Findings.Count);
        bool full = false;
        foreach (var finding in review.Findings)
        {
            if (cancellation.IsCancellationRequested)
                return Empty(ReviewState.Cancelled, StatusReason.ObservationUnavailable, now, prior);
            var access = byId[finding.AccessEventId];
            var egress = byId[finding.EgressEventId];
            int index = entries.FindIndex(e => e.Access == access && e.Egress == egress);
            if (index >= 0)
            {
                // Never extend retention on a repeat. Respect a shorter evidence lease.
                var entry = entries[index];
                if (observation.Window.Expires < entry.Expires)
                    entries[index] = entry with { Expires = observation.Window.Expires };
                notices.Add(new(finding, NoticeState.Repeat));
            }
            else
            {
                notices.Add(new(finding, NoticeState.New));
                // If full, keep all review findings visible. Do not suppress new notices.
                if (entries.Count >= MaxRetained) full = true;
                else entries.Add(new(access, egress, observation.Window.Expires));
            }
        }
        if (cancellation.IsCancellationRequested)
            return Empty(ReviewState.Cancelled, StatusReason.ObservationUnavailable, now, prior);
        return new(review.State, StatusReason.Evaluated, Array.AsReadOnly(notices.ToArray()),
            full, new ReviewMemory(now, entries));
    }
}
