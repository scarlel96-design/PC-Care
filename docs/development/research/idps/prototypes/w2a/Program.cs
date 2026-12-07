using SmartPerformanceDoctor.Diagnostics.Idps;

var start = DateTimeOffset.Parse("2026-01-01T00:00:00Z");
var end = start.AddMinutes(2);
var now = end.AddSeconds(1);
var window = new ObservationWindow(start, end, end.AddMinutes(1));
var good = new ObservationInput(window, ProviderAccess.Available, IntervalCoverage.Complete,
    CleanupState.VerifiedAbsent, 0, 0, 0, 4, 4, 0, 0, false);
Guid Id(int n) => new(n, 0, 0, new byte[8]);
var assets = new AssetMetadata?[] { new(Id(1), AssetKind.Browser), new(Id(2), AssetKind.AiClient) };
var a = new Signal(Id(10), Id(100), Id(200), Id(1), 42, start.AddMinutes(-1),
    start.AddSeconds(10), SignalKind.AccessAnomaly);
var b = a with { EventId = Id(11), SourceId = Id(101), At = start.AddSeconds(20),
    Kind = SignalKind.EgressAnomaly };
int pass = 0, fail = 0;
void Check(string name, ReviewState expected, int count, ObservationInput? health,
    AssetMetadata?[]? inventory, Signal?[]? events, CancellationToken token = default)
{
    var actual = ThreatCorrelation.Evaluate(health, inventory, events, now, token);
    bool ok = actual.State == expected && actual.Findings.Count == count;
    Console.WriteLine($"{name}: {(ok ? "PASS" : "FAIL")} {actual.State} {actual.Findings.Count}");
    if (ok) pass++; else fail++;
}
void Pair(string name, ReviewState expected, params Signal?[] items) =>
    Check(name, expected, expected == ReviewState.ReviewCandidate ? 1 : 0, good, assets, items);

Pair("T01_pair", ReviewState.ReviewCandidate, a, b);
Pair("T02_reordered", ReviewState.ReviewCandidate, b, a);
Pair("T03_empty", ReviewState.ObservedNoMatch);
Pair("T04_single", ReviewState.ObservedNoMatch, a);
Pair("T05_same_source", ReviewState.ObservedNoMatch, a, b with { SourceId = a.SourceId });
Pair("T06_other_asset", ReviewState.ObservedNoMatch, a, b with { AssetId = Id(2) });
Pair("T07_other_boot", ReviewState.ObservedNoMatch, a, b with { BootId = Id(201) });
Pair("T08_other_pid", ReviewState.ObservedNoMatch, a, b with { ProcessId = 43 });
Pair("T09_pid_reuse", ReviewState.ObservedNoMatch, a, b with { ProcessBirth = start });
Pair("T10_reverse_time", ReviewState.ObservedNoMatch, a, b with { At = start.AddSeconds(9) });
Pair("T11_boundary", ReviewState.ReviewCandidate, a, b with { At = a.At.AddSeconds(30) });
Pair("T12_beyond", ReviewState.ObservedNoMatch, a, b with { At = a.At.AddSeconds(30).AddTicks(1) });
Pair("T13_duplicate", ReviewState.Invalid, a, b with { EventId = a.EventId });
Pair("T14_null", ReviewState.Invalid, a, b, null);
Pair("T15_unknown_kind", ReviewState.Invalid, a, b with { Kind = (SignalKind)99 });
Pair("T16_unknown_asset", ReviewState.Invalid, a, b with { AssetId = Id(3) });
Pair("T17_empty_source", ReviewState.Invalid, a, b with { SourceId = Guid.Empty });
Pair("T18_empty_boot", ReviewState.Invalid, a, b with { BootId = Guid.Empty });
Pair("T19_empty_event", ReviewState.Invalid, a, b with { EventId = Guid.Empty });
Pair("T20_bad_pid", ReviewState.Invalid, a, b with { ProcessId = 0 });
Pair("T21_future_birth", ReviewState.Invalid, a, b with { ProcessBirth = b.At.AddTicks(1) });
Pair("T22_before_window", ReviewState.Invalid, a, b with { At = start.AddTicks(-1) });
Pair("T23_end_exclusive", ReviewState.Invalid, a, b with { At = end });
Pair("T24_start_inclusive", ReviewState.ReviewCandidate, a with { At = start }, b);
Pair("T25_one_per_identity", ReviewState.ReviewCandidate, a, b, b with { EventId = Id(12) });
Check("T26_lost", ReviewState.Degraded, 0, good with { NativeLost = 1 }, assets, [a,b]);
Check("T27_unknown_loss", ReviewState.Unknown, 0, good with { NativeLost = null }, assets, [a,b]);
Check("T28_denied", ReviewState.Blocked, 0, good with { Access = ProviderAccess.Denied }, assets, [a,b]);
Check("T29_expiry", ReviewState.Stale, 0, good with { Window = window with { Expires = now } }, assets, [a,b]);
Check("T30_no_health", ReviewState.Unknown, 0, null, assets, [a,b]);
Check("T31_no_assets", ReviewState.Unknown, 0, good, null, [a,b]);
Check("T32_no_events", ReviewState.Unknown, 0, good, assets, null);
Check("T33_duplicate_asset", ReviewState.Invalid, 0, good, [assets[0],assets[0]], [a,b]);
Check("T34_null_asset", ReviewState.Invalid, 0, good, [null], [a,b]);
Check("T35_unknown_asset_kind", ReviewState.Invalid, 0, good, [new(Id(1), AssetKind.Unknown)], [a,b]);
Check("T36_cancelled", ReviewState.Cancelled, 0, good, assets, [a,b], new CancellationToken(true));
Check("T37_signal_budget", ReviewState.Invalid, 0, good, assets, new Signal?[257]);
Check("T38_asset_budget", ReviewState.Invalid, 0, good, new AssetMetadata?[257], [a,b]);
Check("T39_window_budget", ReviewState.Invalid, 0,
    good with { Window = window with { Start = start.AddMinutes(-5) } }, assets, [a,b]);
Check("T40_two_identities", ReviewState.ReviewCandidate, 2, good, assets,
    [a,b,a with { EventId = Id(13), AssetId = Id(2) }, b with { EventId = Id(14), AssetId = Id(2) }]);
var first = ThreatCorrelation.Evaluate(good, assets, [a,b,b with { EventId = Id(12) }], now);
var second = ThreatCorrelation.Evaluate(good, assets, [b with { EventId = Id(12) },b,a], now);
bool stable = first.Findings.Count == 1 && first.Findings.SequenceEqual(second.Findings)
    && first.Findings[0].AccessEventId == a.EventId && first.Findings[0].EgressEventId == b.EventId;
Console.WriteLine($"T41_determinism: {(stable ? "PASS" : "FAIL")}");
if (stable) pass++; else fail++;
Check("T42_processed_budget", ReviewState.Invalid, 0, good with { Accepted = 1, Processed = 1 }, assets, [a,b]);
Console.WriteLine($"PASS={pass} FAIL={fail} SKIP=0");
return fail == 0 && pass == 42 ? 0 : 1;
