using SmartPerformanceDoctor.Diagnostics.Idps;

var t = DateTimeOffset.Parse("2026-01-01T00:00:00Z");
var w = new ObservationWindow(t, t.AddMinutes(1), t.AddMinutes(2));
var now = w.End.AddSeconds(1);
var good = new ObservationInput(w, ProviderAccess.Available, IntervalCoverage.Complete,
    CleanupState.VerifiedAbsent, 0, 0, 0, 256, 256, 0, 0, false);
Guid Id(int n) => new(n, 0, 0, new byte[8]);
AssetMetadata?[] assets = [new(Id(1), AssetKind.Browser)];
var a = new Signal(Id(10), Id(100), Id(200), Id(1), 42, t.AddMinutes(-1), t.AddSeconds(10), SignalKind.AccessAnomaly);
var b = a with { EventId = Id(11), SourceId = Id(101), At = t.AddSeconds(20), Kind = SignalKind.EgressAnomaly };
var rule = ThreatStatus.ExpectedRule;
StatusOutput Eval(ReviewMemory? prior = null, Signal?[]? signals = null,
    ObservationInput? obs = null, DateTimeOffset? at = null, RuleReference? reference = null,
    CancellationToken cancellation = default) =>
    ThreatStatus.Evaluate(reference ?? rule, obs ?? good, assets, signals ?? [a,b], at ?? now, prior, cancellation);
int pass = 0, fail = 0;
void Check(string name, bool ok)
{
    Console.WriteLine($"{name}: {(ok ? "PASS" : "FAIL")}");
    if (ok) pass++; else fail++;
}
bool New(StatusOutput s) => s.State == ReviewState.ReviewCandidate && s.Notices.Count == 1
    && s.Notices[0].Notice == NoticeState.New;
bool Repeat(StatusOutput s) => s.State == ReviewState.ReviewCandidate && s.Notices.Count == 1
    && s.Notices[0].Notice == NoticeState.Repeat;
bool Empty(StatusOutput s, ReviewState state, StatusReason reason) =>
    s.State == state && s.Reason == reason && s.Notices.Count == 0 && s.Memory.Entries.Count == 0;
var first = Eval();
Check("T01_new", New(first));
Check("T02_repeat_visible", Repeat(Eval(first.Memory)));
Check("T03_reorder", Repeat(Eval(first.Memory, [b,a])));
Check("T04_new_event", New(Eval(first.Memory, [a,b with { EventId = Id(12) }])));
Check("T05_changed_source", New(Eval(first.Memory, [a,b with { SourceId = Id(102) }])));
Check("T06_changed_time", New(Eval(first.Memory, [a,b with { At = b.At.AddSeconds(1) }])));
Check("T07_changed_identity", New(Eval(first.Memory, [a with { ProcessId = 43 },b with { ProcessId = 43 }])));
Check("T08_rule_version", Empty(Eval(first.Memory, reference: rule with { Version = 2 }), ReviewState.Blocked, StatusReason.RuleMismatch));
Check("T09_rule_blob", Empty(Eval(first.Memory, reference: rule with { SourceBlob = "unknown" }), ReviewState.Blocked, StatusReason.RuleMismatch));
Check("T10_rule_id", Empty(Eval(first.Memory, reference: rule with { Id = "other" }), ReviewState.Blocked, StatusReason.RuleMismatch));
Check("T11_null_rule", Empty(ThreatStatus.Evaluate(null, good, assets, [a,b], now, first.Memory), ReviewState.Blocked, StatusReason.RuleMismatch));
Check("T12_time_reverse", Empty(Eval(first.Memory, at: now.AddTicks(-1)), ReviewState.Invalid, StatusReason.ClockReversal));
var reversed = Eval(first.Memory, at: now.AddTicks(-1));
Check("T13_high_water", Empty(Eval(reversed.Memory, at: now.AddTicks(-1)), ReviewState.Invalid, StatusReason.ClockReversal));
var lost = Eval(first.Memory, obs: good with { NativeLost = 1 });
Check("T14_loss_visible", Empty(lost, ReviewState.Degraded, StatusReason.ObservationUnavailable));
Check("T15_after_loss_new", New(Eval(lost.Memory)));
Check("T16_unknown", Empty(Eval(first.Memory, obs: good with { NativeLost = null }), ReviewState.Unknown, StatusReason.ObservationUnavailable));
Check("T17_denied", Empty(Eval(first.Memory, obs: good with { Access = ProviderAccess.Denied }), ReviewState.Blocked, StatusReason.ObservationUnavailable));
Check("T18_stale", Empty(Eval(first.Memory, at: w.Expires), ReviewState.Stale, StatusReason.ObservationUnavailable));
Check("T19_duplicate", Empty(Eval(first.Memory, [a,b with { EventId = a.EventId }]), ReviewState.Invalid, StatusReason.ObservationUnavailable));
Check("T20_cancelled", Empty(Eval(first.Memory, cancellation: new CancellationToken(true)), ReviewState.Cancelled, StatusReason.ObservationUnavailable));
var noMatch = Eval(first.Memory, [a]);
Check("T21_no_match", noMatch.State == ReviewState.ObservedNoMatch && noMatch.Notices.Count == 0);
Check("T22_gap_repeat", Repeat(Eval(noMatch.Memory)));
var later = good with { Window = w with { Expires = w.Expires.AddSeconds(30) } };
var renewed = Eval(first.Memory, obs: later);
Check("T23_no_sliding", Repeat(renewed) && renewed.Memory.Entries[0].Expires == w.Expires);
Check("T24_expired_new", New(Eval(renewed.Memory, obs: later, at: w.Expires)));
var shorter = good with { Window = w with { Expires = now.AddSeconds(1) } };
var shortened = Eval(first.Memory, obs: shorter);
Check("T25_shorter_lease", Repeat(shortened) && shortened.Memory.Entries[0].Expires == now.AddSeconds(1));
Check("T26_short_lease_expired", New(Eval(shortened.Memory, at: now.AddSeconds(1))));
Check("T27_excess_lease", Empty(Eval(first.Memory, obs: good with { Window = w with { Expires = w.End.AddMinutes(2).AddTicks(1) } }), ReviewState.Invalid, StatusReason.InvalidLifetime));
Check("T28_exact_lease", New(Eval(obs: good with { Window = w with { Expires = w.End.AddMinutes(2) } })));
Signal?[] Batch(int offset) => Enumerable.Range(1,128).SelectMany(i => new Signal?[] {
    a with { EventId = Id(offset + 2*i), ProcessId = i },
    b with { EventId = Id(offset + 2*i+1), ProcessId = i }
}).ToArray();
var one = Eval(signals: Batch(1000));
var two = Eval(one.Memory, Batch(2000));
Check("T29_capacity_exact", two.Memory.Entries.Count == 256 && !two.RetentionFull && two.Notices.Count == 128);
var over = Eval(two.Memory, Batch(3000));
Check("T30_capacity_visible", over.RetentionFull && over.Memory.Entries.Count == 256 && over.Notices.Count == 128
    && over.Notices.All(n => n.Notice == NoticeState.New));
Check("T31_overflow_not_suppressed", Eval(over.Memory, Batch(3000)).Notices.All(n => n.Notice == NoticeState.New));
Check("T32_retained_repeat", Eval(over.Memory, Batch(1000)).Notices.All(n => n.Notice == NoticeState.Repeat));
Check("T33_prior_immutable", first.Memory.Entries.Count == 1 && first.Memory.Entries[0].Expires == w.Expires);
Check("T34_future_observation", Empty(Eval(first.Memory, obs: good with { Window = w with { End = now.AddTicks(1) } }), ReviewState.Invalid, StatusReason.ObservationUnavailable));
Check("T35_no_observation", Empty(ThreatStatus.Evaluate(rule, null, assets, [a,b], now, first.Memory), ReviewState.Unknown, StatusReason.ObservationUnavailable));
Check("T36_empty_signals", Eval(first.Memory, []).State == ReviewState.ObservedNoMatch);
Check("T37_expired_pruned", Eval(two.Memory, [], later, w.Expires).Memory.Entries.Count == 0);
Check("T38_bad_rule_resets", New(Eval(Eval(first.Memory, reference: rule with { Version = 2 }).Memory)));
Console.WriteLine($"PASS={pass} FAIL={fail} SKIP=0");
return fail == 0 && pass == 38 ? 0 : 1;
