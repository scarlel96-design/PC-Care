function reviewArtifactRecord(record, policy) {
  // Synthetic record review only. Never read files or issue authorization.
  const out=(reasons)=>({status:reasons.length?"BLOCKED":"REVIEW_ELIGIBLE",reasons:[...new Set(reasons)].sort(),executionAuthorized:false,publicationAuthorized:false,merge:"HOLD",release:"NO-GO"});
  const obj=x=>x!==null&&typeof x==="object"&&!Array.isArray(x);
  const own=(x,k)=>Object.prototype.hasOwnProperty.call(x,k);
  const fields=(x,keys)=>obj(x)&&keys.every(k=>own(x,k));
  const sha=x=>typeof x==="string"&&/^[a-f0-9]{64}$/.test(x);
  const source=x=>typeof x==="string"&&/^[a-f0-9]{40}$/.test(x);
  const id=x=>typeof x==="string"&&/^[A-Za-z0-9_-]{1,80}$/.test(x);
  const path=x=>typeof x==="string"&&x.length>0&&x.length<=240&&x.split("/").every(s=>/^[A-Za-z0-9_.-]+$/.test(s)&&s!=="."&&s!==".."&&!s.endsWith(".")&&!/^(CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])(?:\.|$)/i.test(s));
  const routes=["signed-installer","unsigned-manual","authenticated-update"];
  const uint=(x,max)=>Number.isSafeInteger(x)&&x>=0&&x<=max;
  const pk=["sourceSha","runId","artifactPath","artifactSha256","route","entries"];
  const rk=[...pk,"schema","profile","completeInventory","nestedInspection","provenanceVerified","independentReview","trustIsolationVerified","contentVerified","publisherStatus","packageFormat","finalSignature","manualRouteApproved","privilegedRoute","av3Disabled"];
  if(!fields(policy,pk)||!source(policy.sourceSha)||!id(policy.runId)||!path(policy.artifactPath)||!sha(policy.artifactSha256)||!routes.includes(policy.route)||!Array.isArray(policy.entries)||policy.entries.length===0||policy.entries.length>1024)return out(["POLICY_INVALID"]);
  const expected=new Map();
  for(const e of policy.entries){
    if(!fields(e,["path","sha256"])||!path(e.path)||!sha(e.sha256)||expected.has(e.path.toLowerCase()))return out(["POLICY_INVALID"]);
    expected.set(e.path.toLowerCase(),e);
  }
  if(!fields(record,rk))return out(["RECORD_INVALID"]);
  const reasons=[];
  if(record.schema!==1)reasons.push("SCHEMA");
  if(record.sourceSha!==policy.sourceSha||record.runId!==policy.runId||record.artifactPath!==policy.artifactPath)reasons.push("IDENTITY");
  if(!sha(record.artifactSha256)||record.artifactSha256!==policy.artifactSha256)reasons.push("DIGEST");
  if(record.profile!=="production"||record.av3Disabled!==true)reasons.push("PROFILE");
  if(record.completeInventory!==true||record.nestedInspection!==true)reasons.push("INVENTORY");
  if(record.provenanceVerified!==true||record.independentReview!==true)reasons.push("PROVENANCE");
  if(record.trustIsolationVerified!==true)reasons.push("TRUST");
  if(record.contentVerified!==true)reasons.push("CONTENT");
  if(record.route!==policy.route||!routes.includes(record.route)||record.privilegedRoute!==false)reasons.push("ROUTE");
  if(record.route==="signed-installer"&&(record.finalSignature!=="verified-final-bytes"||record.packageFormat!=="installer"||record.publisherStatus!=="verified"||record.manualRouteApproved!==false))reasons.push("SIGNATURE");
  if(record.route==="unsigned-manual"&&(record.manualRouteApproved!==true||record.finalSignature!=="unsigned"||record.packageFormat!=="installer"||record.publisherStatus!=="unverified"))reasons.push("MANUAL");
  if(record.route==="authenticated-update"&&(record.packageFormat!=="spd-update-v2"||record.publisherStatus!=="verified"||record.finalSignature!=="not-applicable"||record.manualRouteApproved!==false))reasons.push("UPDATE_AUTH");
  if(!Array.isArray(record.entries)||record.entries.length===0||record.entries.length>1024){reasons.push("INVENTORY");return out(reasons);}
  const seen=new Set();let total=0;
  for(const e of record.entries){
    if(!fields(e,["path","sha256","size","depth","kind","readable","credentialMarker","testProfile","testTool","link"])){reasons.push("ENTRY_INVALID");continue;}
    if(!path(e.path)){reasons.push("PATH");continue;}
    const key=e.path.toLowerCase();
    if(seen.has(key))reasons.push("DUPLICATE");
    seen.add(key);
    const exp=expected.get(key);
    if(!exp||exp.path!==e.path||!sha(e.sha256)||exp.sha256!==e.sha256)reasons.push("MEMBERSHIP");
    if(e.readable!==true||!["file","inspected-container"].includes(e.kind))reasons.push("UNINSPECTED");
    if(e.credentialMarker!==false||e.testProfile!==false||e.testTool!==false)reasons.push("CONTAMINATION");
    if(e.link!==false)reasons.push("LINK");
    if(!uint(e.size,64*1024*1024)||!uint(e.depth,4))reasons.push("BUDGET");
    else total+=e.size;
  }
  if(total>256*1024*1024)reasons.push("BUDGET");
  if(seen.size!==expected.size||[...expected.keys()].some(k=>!seen.has(k)))reasons.push("MEMBERSHIP");
  return out(reasons);
}
export { reviewArtifactRecord };
