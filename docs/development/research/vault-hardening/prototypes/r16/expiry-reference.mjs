// Synthetic source-derived policy model, not G02 execution.
function oldConfirm(p, now, saved) {
    if (!p || now >= p.expires || !saved) return "Blocked";
    p.confirmed = true; return "Confirmed";
}
function observe(s, now) {
    const p = s.pending;
    if (!p) return;
    if (now >= p.expires || now < p.last) s.pending = null;
    else p.last = now;
}
function newConfirm(s, now, saved) {
    observe(s, now);
    if (!s.pending || !saved) return "Blocked";
    s.pending.confirmed = true; return "Confirmed";
}
function run() {
    const p = { expires:120, last:0, confirmed:false };
    const old = [oldConfirm(p,121,true),oldConfirm(p,10,true)];
    const s = { pending:{ expires:120,last:0,confirmed:false }};
    const fixed = [newConfirm(s,121,true),newConfirm(s,10,true)];
    const t = { pending:{ expires:120,last:0,confirmed:false }};
    const backward = [newConfirm(t,-1,true),newConfirm(t,1,true)];
    const q = { pending:{ expires:120,last:0,confirmed:false }};
    const boundary = [newConfirm(q,119,true),newConfirm(q,120,true)];
    const same = (a,b)=>JSON.stringify(a)===JSON.stringify(b);
    return [
        {name:"old_expiry_revives",pass:same(old,["Blocked","Confirmed"]),actual:old},
        {name:"corrected_expiry_terminal",pass:same(fixed,["Blocked","Blocked"]),actual:fixed},
        {name:"corrected_reversal_terminal",pass:same(backward,["Blocked","Blocked"]),actual:backward},
        {name:"corrected_expiry_boundary",pass:same(boundary,["Confirmed","Blocked"]),actual:boundary}
    ];
}
const results = run();
console.log(JSON.stringify(results,null,2));
if (results.some(r=>!r.pass)) process.exitCode=1;
