using PcCare.VaultHardening.R14;
using G = PcCare.VaultHardening.R14.SessionLifetimeGate;

int passed = 0;
void Check(string name, Action test)
{
    test();
    passed++;
    Console.WriteLine("PASS " + name);
}
void Require(bool value) { if (!value) throw new InvalidOperationException("assertion"); }
G Open()
{
    var g = new G();
    var lease = g.TryBeginOpen()!;
    Require(lease is not null && g.CompleteOpen(lease, true, true, 10));
    Require(g.State == G.Phase.Unlocked);
    return g;
}
void Retire(G g, G.Phase expected = G.Phase.Locked)
{
    var t = g.TryBeginRetirement()!;
    Require(t is not null && g.TryBeginRetirement() is null);
    Require(g.CompleteRetirement(t, true));
    Require(!g.CompleteRetirement(t, true) && g.State == expected);
}
Check("T01_open", () => { var g = Open(); Require(g.TryBeginOpen() is null); });
Check("T02_lock_idle", () => { var g = Open(); Require(g.RequestClose(G.CloseReason.Manual) == G.Phase.Closing); Retire(g); });
Check("T03_active_drain", () => { var g = Open(); var l = g.TryEnter(11)!; g.RequestClose(G.CloseReason.Manual); Require(g.CloseRequested(l) && g.TryBeginRetirement() is null && g.TryEnter(12) is null); Require(g.Release(l)); Retire(g); });
Check("T04_no_new_publish", () => { var g = Open(); var l = g.TryEnter(11)!; g.RequestClose(G.CloseReason.Manual); Require(!g.TryBeginPublication(l)); Require(g.Release(l)); Retire(g); });
Check("T05_admitted_publish", () => { var g = Open(); var l = g.TryEnter(11)!; Require(g.TryBeginPublication(l)); g.RequestClose(G.CloseReason.Manual); Require(!g.Release(l) && g.TryBeginRetirement() is null); Require(g.FinishPublication(l) && g.Release(l)); Retire(g); });
Check("T06_duplicate_publication", () => { var g = Open(); var l = g.TryEnter(11)!; Require(g.TryBeginPublication(l) && !g.TryBeginPublication(l)); Require(g.FinishPublication(l) && !g.FinishPublication(l) && g.Release(l)); });
Check("T07_dispose_active", () => { var g = Open(); var l = g.TryEnter(11)!; g.RequestClose(G.CloseReason.Dispose); Require(g.Release(l)); Retire(g, G.Phase.Disposed); Require(g.TryBeginOpen() is null); });
Check("T08_dispose_locked", () => { var g = new G(); Require(g.RequestClose(G.CloseReason.Dispose) == G.Phase.Disposed); });
Check("T09_close_during_open", () => { var g = new G(); var l = g.TryBeginOpen()!; g.RequestClose(G.CloseReason.Manual); Require(g.CompleteOpen(l, true, true, 10) && g.State == G.Phase.Closing); Retire(g); });
Check("T10_failed_open_clean", () => { var g = new G(); var l = g.TryBeginOpen()!; Require(g.CompleteOpen(l, false, false, 10) && g.State == G.Phase.Locked); });
Check("T11_failed_open_residual", () => { var g = new G(); var l = g.TryBeginOpen()!; Require(g.CompleteOpen(l, false, true, 10) && g.State == G.Phase.Closing); Retire(g); });
Check("T12_wrong_owner", () => { var g = Open(); var h = Open(); var l = g.TryEnter(11)!; var x = h.TryEnter(11)!; Require(!g.Release(x) && !g.TryBeginPublication(x) && g.Release(l)); });
Check("T13_duplicate_release", () => { var g = Open(); var l = g.TryEnter(11)!; Require(g.Release(l) && !g.Release(l)); });
Check("T14_concurrent_entry", () => { var g = Open(); var l = g.TryEnter(11)!; Require(g.TryEnter(11) is null && g.Release(l)); });
Check("T15_stale_activity", () => { var g = Open(); var s = g.CaptureIdleStamp()!; Require(g.TryTouch(20) && !g.TryRequestIdleClose(s, 100, 5) && g.State == G.Phase.Unlocked); });
Check("T16_stale_session", () => { var g = Open(); var s = g.CaptureIdleStamp()!; g.RequestClose(G.CloseReason.Manual); Retire(g); var l = g.TryBeginOpen()!; Require(g.CompleteOpen(l, true, true, 30) && !g.TryRequestIdleClose(s, 100, 5)); });
Check("T17_idle_expiry", () => { var g = Open(); var s = g.CaptureIdleStamp()!; Require(!g.TryRequestIdleClose(s, 14, 5) && g.TryRequestIdleClose(s, 15, 5)); Retire(g); });
Check("T18_bad_clock", () => { var g = Open(); var s = g.CaptureIdleStamp()!; Require(!g.TryTouch(9) && !g.TryRequestIdleClose(s, 9, 5) && !g.TryRequestIdleClose(s, 20, 0) && g.TryEnter(9) is null); });
Check("T19_retirement_failure", () => { var g = Open(); g.RequestClose(G.CloseReason.Manual); var t = g.TryBeginRetirement()!; Require(g.CompleteRetirement(t, false) && g.State == G.Phase.RetirementFailed); Require(g.TryBeginOpen() is null && g.TryBeginRetirement() is null && g.TryEnter(20) is null); });
Check("T20_foreign_retirement", () => { var g = Open(); var h = Open(); g.RequestClose(G.CloseReason.Manual); h.RequestClose(G.CloseReason.Manual); var t = g.TryBeginRetirement()!; var x = h.TryBeginRetirement()!; Require(!g.CompleteRetirement(x, true) && g.CompleteRetirement(t, true)); });
Check("T21_dispose_retiring", () => { var g = Open(); g.RequestClose(G.CloseReason.Manual); var t = g.TryBeginRetirement()!; g.RequestClose(G.CloseReason.Dispose); Require(g.CompleteRetirement(t, true) && g.State == G.Phase.Disposed); });
Check("T22_invalid_open_result", () => { var g = new G(); var l = g.TryBeginOpen()!; Require(!g.CompleteOpen(l, true, false, 10) && g.State == G.Phase.Opening); Require(g.CompleteOpen(l, false, false, 10)); });
Check("T23_idle_requires_stamp", () => { var g = Open(); Require(g.RequestClose(G.CloseReason.Idle) == G.Phase.Unlocked); });
Check("T24_dispose_open_failure", () => { var g = new G(); var l = g.TryBeginOpen()!; g.RequestClose(G.CloseReason.Dispose); Require(g.CompleteOpen(l, false, false, 10) && g.State == G.Phase.Disposed); });
Check("T25_cross_thread_release", () => { var g = Open(); var l = g.TryEnter(11)!; Require(Task.Run(() => g.Release(l)).GetAwaiter().GetResult()); });
Check("T26_barrier_close", () => {
    var g = Open();
    using var entered = new ManualResetEventSlim(false);
    using var resume = new ManualResetEventSlim(false);
    var worker = Task.Run(() => { var l = g.TryEnter(11)!; entered.Set(); if (!resume.Wait(TimeSpan.FromSeconds(5))) throw new TimeoutException(); Require(g.CloseRequested(l) && !g.TryBeginPublication(l) && g.Release(l)); });
    try { Require(entered.Wait(TimeSpan.FromSeconds(5))); g.RequestClose(G.CloseReason.Manual); Require(g.TryBeginRetirement() is null); }
    finally { resume.Set(); }
    worker.GetAwaiter().GetResult(); Retire(g);
});
Console.WriteLine("PASS=" + passed);
