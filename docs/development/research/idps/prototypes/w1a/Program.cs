using SmartPerformanceDoctor.Diagnostics;
using SmartPerformanceDoctor.Diagnostics.Idps;

var now = DateTimeOffset.Parse("2026-12-07T00:00:20Z", System.Globalization.CultureInfo.InvariantCulture);
var good = new ObservationInput(new(now.AddSeconds(-10), now.AddSeconds(-5), now.AddSeconds(30)),
    ProviderAccess.Available, IntervalCoverage.Complete, CleanupState.VerifiedAbsent,
    0, 0, 0, 5, 5, 0, 0, false);
var asset = new AssetInput(new Guid("00000000-0000-0000-0000-000000000001"), AssetKind.Browser, true);
var asset2 = new AssetInput(new Guid("00000000-0000-0000-0000-000000000002"), AssetKind.AiClient, true);
var stats = new EtwStatistics(0, 0, 0, 5, 5, 0, "VerifiedAbsent", "SessionCounterBeforeStop;TerminalIntervalUnknown",
    "General", false, 0, 0, 64, 64, 1, 2, new Dictionary<string, long>());
var snapshot = new DiagnosticSnapshot(now.AddSeconds(-10), 5, "Synthetic", [], [], 5, 0, 0, 0, 0, "Synthetic", [], null, 0)
    { EtwStatistics = stats };
bool H(ObservationInput? value, ObservationState expected, DateTimeOffset? at = null) =>
    ObservationHealth.Evaluate(value, at ?? now).State == expected;
bool A(IReadOnlyList<AssetInput?>? value, ObservationState expected, int count)
{
    var result = AssetMetadataProjection.Project(value);
    return result.Result.State == expected && result.Assets.Count == count;
}
bool S(DiagnosticSnapshot? value, ObservationState expected) =>
    ObservationSnapshotAdapter.Evaluate(value, now, TimeSpan.FromSeconds(30)).State == expected;
int passed = 0, failed = 0;
void Check(string name, Func<bool> predicate)
{
    try
    {
        if (predicate()) { passed++; Console.WriteLine("PASS " + name); }
        else { failed++; Console.WriteLine("FAIL " + name); }
    }
    catch (Exception e) { failed++; Console.WriteLine("FAIL " + name + " " + e.GetType().Name); }
}
Check("complete observation", () => H(good, ObservationState.Observed));
Check("null input", () => H(null, ObservationState.Unknown));
Check("unknown native loss", () => H(good with { NativeLost = null }, ObservationState.Unknown));
Check("queue loss", () => H(good with { QueueDropped = 1 }, ObservationState.Degraded));
Check("malformed loss", () => H(good with { Malformed = 1 }, ObservationState.Degraded));
Check("native loss", () => H(good with { NativeLost = 1 }, ObservationState.Degraded));
Check("unknown terminal", () => H(good with { TerminalCoverage = IntervalCoverage.Unknown }, ObservationState.Unknown));
Check("incomplete terminal", () => H(good with { TerminalCoverage = IntervalCoverage.Incomplete }, ObservationState.Degraded));
Check("permission denied", () => H(good with { Access = ProviderAccess.Denied }, ObservationState.Blocked));
Check("unsupported", () => H(good with { Access = ProviderAccess.Unsupported }, ObservationState.Blocked));
Check("unknown access", () => H(good with { Access = ProviderAccess.Unknown }, ObservationState.Unknown));
Check("negative count", () => H(good with { NativeLost = -1 }, ObservationState.Invalid));
Check("inconsistent accepted", () => H(good with { Accepted = 4 }, ObservationState.Invalid));
Check("processed exceeds accepted", () => H(good with { Processed = 6 }, ObservationState.Invalid));
Check("pending degrades", () => H(good with { Processed = 4, Pending = 1 }, ObservationState.Degraded));
Check("unattributed degrades", () => H(good with { Unattributed = 1 }, ObservationState.Degraded));
Check("range reduction", () => H(good with { RangeReduced = true }, ObservationState.Degraded));
Check("cleanup failed", () => H(good with { Cleanup = CleanupState.Failed }, ObservationState.Degraded));
Check("cleanup unknown", () => H(good with { Cleanup = CleanupState.Unknown }, ObservationState.Unknown));
Check("expired at boundary", () => H(good, ObservationState.Stale, good.Window.Expires));
Check("reversed window", () => H(good with { Window = good.Window with { Start = good.Window.End } }, ObservationState.Invalid));
Check("future end", () => H(good with { Window = good.Window with { End = now.AddSeconds(1) } }, ObservationState.Invalid));
Check("invalid enum", () => H(good with { Access = (ProviderAccess)99 }, ObservationState.Invalid));
Check("cancelled", () => ObservationHealth.Evaluate(good, now, new(true)).State == ObservationState.Cancelled);
Check("unknown processed", () => H(good with { Processed = null }, ObservationState.Unknown));
Check("safe arithmetic long max", () => H(good with { Accepted = long.MaxValue, Processed = long.MaxValue, Pending = 0 }, ObservationState.Observed));
Check("asset projection", () => A([asset], ObservationState.Observed, 1));
Check("empty assets", () => A([], ObservationState.Unknown, 0));
Check("missing assets", () => A(null, ObservationState.Unknown, 0));
Check("duplicate assets", () => A([asset, asset], ObservationState.Invalid, 0));
Check("invalid asset kind", () => A([asset with { Kind = (AssetKind)99 }], ObservationState.Invalid, 0));
Check("missing metadata no partial output", () => A([asset, asset2 with { MetadataAvailable = null }], ObservationState.Unknown, 0));
Check("empty asset id", () => A([asset with { SyntheticId = Guid.Empty }], ObservationState.Invalid, 0));
Check("asset count bound", () => A(Enumerable.Repeat<AssetInput?>(asset, 129).ToArray(), ObservationState.Invalid, 0));
Check("asset cancellation", () => AssetMetadataProjection.Project([asset], new(true)).Result.State == ObservationState.Cancelled);
Check("snapshot no terminal proof", () => S(snapshot, ObservationState.Unknown));
Check("snapshot loss", () => S(snapshot with { EtwStatistics = stats with { ApplicationQueueDropped = 1 } }, ObservationState.Degraded));
Check("snapshot denied", () => S(snapshot with { Errors = [new("ETW", "PermissionDenied")] }, ObservationState.Blocked));
Check("snapshot disabled", () => S(snapshot with { RequestedEtwProfile = "Disabled" }, ObservationState.Blocked));
Check("snapshot invalid duration", () => S(snapshot with { DurationSeconds = double.NaN }, ObservationState.Invalid));
Check("snapshot missing stats", () => S(snapshot with { EtwStatistics = null }, ObservationState.Unknown));
Check("snapshot null", () => S(null, ObservationState.Unknown));
Check("snapshot stale", () => ObservationSnapshotAdapter.Evaluate(snapshot, now.AddMinutes(2), TimeSpan.FromSeconds(30)).State == ObservationState.Stale);
Check("snapshot cancelled", () => ObservationSnapshotAdapter.Evaluate(snapshot, now, TimeSpan.FromSeconds(30), new(true)).State == ObservationState.Cancelled);
Console.WriteLine($"PASS={passed} FAIL={failed} SKIP=0");
return failed == 0 ? 0 : 1;
