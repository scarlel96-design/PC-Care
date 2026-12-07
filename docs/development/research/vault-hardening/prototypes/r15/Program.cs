using System.Reflection;
using System.Security.Cryptography;
using PcCare.VaultHardening.R15;
using G = PcCare.VaultHardening.R14.SessionLifetimeGate;

int passed = 0;
void Require(bool value) { if (!value) throw new InvalidOperationException("assertion"); }
void Check(string name, Action body)
{
    body();
    passed++;
    Console.WriteLine("PASS " + name);
}
byte[] Field(byte value) => Enumerable.Repeat(value, 32).ToArray();
SessionKeyOwner Open()
{
    var owner = new SessionKeyOwner();
    Require(owner.TryOpen(Field(1), Field(2), Field(3), Field(4), 10));
    return owner;
}
// Test-only observation of the exact synthetic array. No product inspection API.
byte[] Owned(SessionKeyOwner owner) => (byte[])(typeof(SessionKeyOwner)
    .GetField("_keys", BindingFlags.Instance | BindingFlags.NonPublic)!
    .GetValue(owner) ?? throw new InvalidOperationException("missing synthetic buffer"));
bool Zeroed(byte[] buffer) => buffer.All(b => b == 0);
void Noop(ReadOnlySpan<byte> v, ReadOnlySpan<byte> m, ReadOnlySpan<byte> a, ReadOnlySpan<byte> s) { }
void Finish(SessionKeyOwner o, byte[] b, G.Phase phase = G.Phase.Locked)
{
    Require(o.State == phase && Zeroed(b));
    Require(o.TryUse(100, Noop) == KeyUseOutcome.Rejected);
}
Check("K01_fields_and_copy", () => {
    var o = new SessionKeyOwner(); var v = Field(1); var m = Field(2); var a = Field(3); var s = Field(4);
    Require(o.TryOpen(v, m, a, s, 10)); var owned = Owned(o);
    Array.Fill(v, (byte)9); Array.Fill(m, (byte)9); Array.Fill(a, (byte)9); Array.Fill(s, (byte)9);
    Require(o.TryUse(11, (x,y,z,w) => { Require(x.SequenceEqual(Field(1)) && y.SequenceEqual(Field(2)) && z.SequenceEqual(Field(3)) && w.SequenceEqual(Field(4))); }) == KeyUseOutcome.Completed);
    Require(o.RequestClose() == G.Phase.Locked && v.All(b => b == 9)); Finish(o, owned);
});
Check("K02_length_and_clock_reject", () => {
    var o = new SessionKeyOwner(); var a = Field(1);
    foreach (int size in new[] {0,31,33,128}) {
        var b = new byte[size];
        Require(!o.TryOpen(b,a,a,a,10) && !o.TryOpen(a,b,a,a,10) && !o.TryOpen(a,a,b,a,10) && !o.TryOpen(a,a,a,b,10));
    }
    Require(!o.TryOpen(a,a,a,a,-1) && o.State == G.Phase.Locked);
});
Check("K03_alias_input", () => { var o = new SessionKeyOwner(); var a = Field(7); Require(o.TryOpen(a,a,a,a,10)); var b = Owned(o); Require(o.RequestClose() == G.Phase.Locked && a.All(x => x == 7)); Finish(o,b); });
Check("K04_locked_reject", () => { var o = new SessionKeyOwner(); Require(o.TryUse(10,Noop) == KeyUseOutcome.Rejected); });
Check("K05_second_open_reject", () => { var o = Open(); var b = Owned(o); Require(!o.TryOpen(Field(2),Field(2),Field(2),Field(2),11) && ReferenceEquals(b,Owned(o))); o.RequestClose(); Finish(o,b); });
Check("K06_sync_close_wipe", () => { var o = Open(); var b = Owned(o); Require(o.RequestClose() == G.Phase.Locked); Finish(o,b); Require(o.RequestClose() == G.Phase.Locked); });
Check("K07_dispose_wipe", () => { var o = Open(); var b = Owned(o); Require(o.RequestClose(true) == G.Phase.Disposed); Finish(o,b,G.Phase.Disposed); Require(!o.TryOpen(Field(1),Field(2),Field(3),Field(4),11)); });
Check("K08_reopen_new_buffer", () => { var o = Open(); var b = Owned(o); o.RequestClose(); Require(o.TryOpen(Field(5),Field(6),Field(7),Field(8),20)); var c = Owned(o); Require(!ReferenceEquals(b,c) && Zeroed(b)); o.RequestClose(); Finish(o,c); });
Check("K09_busy_and_reentry", () => { var o = Open(); var b = Owned(o); Require(o.TryUse(11,(v,m,a,s) => Require(o.TryUse(12,Noop) == KeyUseOutcome.Rejected)) == KeyUseOutcome.Completed); o.RequestClose(); Finish(o,b); });
Check("K10_reentrant_close", () => { var o = Open(); var b = Owned(o); Require(o.TryUse(11,(v,m,a,s) => { Require(o.RequestClose() == G.Phase.Closing); Require(v[0] == 1 && !Zeroed(b)); Require(o.TryUse(12,Noop) == KeyUseOutcome.Rejected); }) == KeyUseOutcome.CompletedAfterCloseRequest); Finish(o,b); });
Check("K11_reentrant_dispose", () => { var o = Open(); var b = Owned(o); Require(o.TryUse(11,(v,m,a,s) => Require(o.RequestClose(true) == G.Phase.Closing)) == KeyUseOutcome.CompletedAfterCloseRequest); Finish(o,b,G.Phase.Disposed); });
Check("K12_callback_throw_releases", () => { var o = Open(); var b = Owned(o); var expected = new InvalidOperationException("synthetic"); try { o.TryUse(11,(v,m,a,s) => throw expected); throw new Exception("missing exception"); } catch (InvalidOperationException e) when (ReferenceEquals(e,expected)) { } Require(o.TryUse(12,Noop) == KeyUseOutcome.Completed); o.RequestClose(); Finish(o,b); });
Check("K13_throw_after_close_wipes", () => { var o = Open(); var b = Owned(o); var expected = new InvalidOperationException("synthetic"); try { o.TryUse(11,(v,m,a,s) => { o.RequestClose(); throw expected; }); throw new Exception("missing exception"); } catch (InvalidOperationException e) when (ReferenceEquals(e,expected)) { } Finish(o,b); });
Check("K14_idle_stamp_stale_activity", () => { var o = Open(); var b = Owned(o); var stamp = o.CaptureIdleStamp()!; Require(o.TryTouch(11) && !o.TryRequestIdleClose(stamp,100,5)); o.RequestClose(); Finish(o,b); });
Check("K15_idle_stamp_stale_session", () => { var o = Open(); var old = o.CaptureIdleStamp()!; o.RequestClose(); Require(o.TryOpen(Field(1),Field(2),Field(3),Field(4),20)); var b = Owned(o); Require(!o.TryRequestIdleClose(old,100,5)); o.RequestClose(); Finish(o,b); });
Check("K16_idle_expiry", () => { var o = Open(); var b = Owned(o); var stamp = o.CaptureIdleStamp()!; Require(!o.TryRequestIdleClose(stamp,14,5) && o.TryRequestIdleClose(stamp,15,5)); Finish(o,b); });
Check("K17_stale_clock", () => { var o = Open(); var b = Owned(o); Require(o.TryUse(9,Noop) == KeyUseOutcome.Rejected && !o.TryTouch(9)); o.RequestClose(); Finish(o,b); });
Check("K18_hash_reference", () => { var o = Open(); var b = Owned(o); Require(o.TryUse(11,(v,m,a,s) => { var result = SHA256.HashData(v); Require(result.AsSpan().SequenceEqual(SHA256.HashData(Field(1)))); }) == KeyUseOutcome.Completed); o.RequestClose(); Finish(o,b); });
Check("K19_cross_thread_close", () => {
    var o = Open(); var b = Owned(o); using var entered = new ManualResetEventSlim(); using var resume = new ManualResetEventSlim();
    var work = Task.Run(() => o.TryUse(11,(v,m,a,s) => { entered.Set(); Require(resume.Wait(TimeSpan.FromSeconds(5))); Require(v[0] == 1 && m[0] == 2 && a[0] == 3 && s[0] == 4); }));
    try { Require(entered.Wait(TimeSpan.FromSeconds(5))); Require(o.RequestClose() == G.Phase.Closing); Require(!Zeroed(b) && o.TryUse(12,Noop) == KeyUseOutcome.Rejected); }
    finally { resume.Set(); }
    Require(work.GetAwaiter().GetResult() == KeyUseOutcome.CompletedAfterCloseRequest); Finish(o,b);
});
Check("K20_close_then_dispose", () => { var o = Open(); var b = Owned(o); Require(o.TryUse(11,(v,m,a,s) => { Require(o.RequestClose() == G.Phase.Closing); Require(o.RequestClose(true) == G.Phase.Closing); Require(!o.TryOpen(Field(1),Field(2),Field(3),Field(4),12)); }) == KeyUseOutcome.CompletedAfterCloseRequest); Finish(o,b,G.Phase.Disposed); });
Check("K21_idle_during_use", () => { var o = Open(); var b = Owned(o); Require(o.TryUse(11,(v,m,a,s) => { var stamp = o.CaptureIdleStamp()!; Require(o.TryRequestIdleClose(stamp,16,5) && o.State == G.Phase.Closing && !Zeroed(b)); }) == KeyUseOutcome.CompletedAfterCloseRequest); Finish(o,b); });
Check("K22_null_callback", () => { var o = Open(); var b = Owned(o); try { o.TryUse(11,null!); throw new Exception("missing exception"); } catch (ArgumentNullException) { } Require(o.TryUse(12,Noop) == KeyUseOutcome.Completed); o.RequestClose(); Finish(o,b); });
Check("K23_aes_gcm_known_vector", () => {
    var o = new SessionKeyOwner(); Require(o.TryOpen(Field(0),Field(2),Field(3),Field(4),10)); var b = Owned(o);
    Require(o.TryUse(11,(v,m,a,s) => {
        using var aes = new AesGcm(v,16); var nonce = new byte[12]; var plain = new byte[16]; var cipher = new byte[16]; var tag = new byte[16];
        aes.Encrypt(nonce,plain,cipher,tag);
        Require(Convert.ToHexString(cipher) == "CEA7403D4D606B6E074EC5D3BAF39D18" && Convert.ToHexString(tag) == "D0D1C8A799996BF0265B98B5D48AB919");
        var output = new byte[16]; aes.Decrypt(nonce,cipher,tag,output); Require(Zeroed(output) && v.SequenceEqual(Field(0)) && m[0] == 2);
    }) == KeyUseOutcome.Completed); o.RequestClose(); Finish(o,b);
});
Check("K24_aes_gcm_bad_tag", () => {
    var o = new SessionKeyOwner(); Require(o.TryOpen(Field(0),Field(2),Field(3),Field(4),10)); var b = Owned(o);
    try {
        o.TryUse(11,(v,m,a,s) => {
            using var aes = new AesGcm(v,16); var tag = Convert.FromHexString("D0D1C8A799996BF0265B98B5D48AB919"); tag[0] ^= 1;
            var output = new byte[16];
            try { aes.Decrypt(new byte[12],Convert.FromHexString("CEA7403D4D606B6E074EC5D3BAF39D18"),tag,output); }
            finally { CryptographicOperations.ZeroMemory(output); o.RequestClose(); }
        }); throw new Exception("missing tag rejection");
    } catch (AuthenticationTagMismatchException) { }
    Finish(o,b);
});
Console.WriteLine("PASS=" + passed);
