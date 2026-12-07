# R05B — synthetic evidence review oracle (non-product)
2026-12-07 KST. This bounded pure JS prototype screens a subset of R05A evidence records. It is not a cryptographic verifier, product policy engine, Windows test runner or full evidence schema. No status PASS is returned. REVIEW_CANDIDATE only permits human review. Context is a simulated trusted reviewer input; the prototype does not authenticate context or evidence, inspect actual files, verify approvals or detect secret content. In production review obtain context from independently authenticated manifests, not from the submitted record. Never use this function to authorize execution or change release gates.

The R05A complete evidence contract still applies. This subset requires a concrete exit code and nonempty observed coverage; manual/no-exit and expected loss cases require separate documented review, not forced PASS. Reported nonzero safety counters are escalated before approval review; they are reports, not independently verified findings. Even a syntactically valid nonzero exit can be the expected negative test result: reviewer compares actual semantics against the original predicate. Unknown fields fail closed; new schema needs explicit review. No general string redaction claim. Synthetic IDs/hashes here are fake fixtures, not actual artifact identities.

## Executed function

```javascript
function review(record,ctx){
  const obj=x=>x!==null&&typeof x==="object"&&!Array.isArray(x);
  const nonempty=x=>typeof x==="string"&&x.trim().length>0;
  const digest=x=>typeof x==="string"&&/^[a-f0-9]{64}$/.test(x);
  const own=(x,k)=>Object.prototype.hasOwnProperty.call(x,k);
  const exact=(x,ks)=>obj(x)&&Object.keys(x).length===ks.length&&ks.every(k=>own(x,k));
  const zero=["unauthorized","foreignPolicy","dataLoss","sessionLoss","secretExposure","identityEscape","workloadBlocked","rollbackMismatch","av3Changed"];
  const top=["schema","runId","caseId","family","scope","kind","environmentId","sourceSha","artifactSha256","approvalRef","started","ended","exitCode","expected","observed","safety","evidence","recovery","coverage"];
  if(!exact(record,top)||!obj(ctx))return "REJECT_SCHEMA";
  if(record.schema!==1||!nonempty(record.runId)||!nonempty(record.caseId)||!nonempty(record.environmentId)||!nonempty(record.approvalRef)||!nonempty(record.expected)||!nonempty(record.observed)||!["O","N","E","X"].includes(record.scope)||!["SYNTHETIC","WINDOWS","HARDWARE"].includes(record.kind)||typeof record.sourceSha!=="string"||!/^[a-f0-9]{40}$/.test(record.sourceSha)||!digest(record.artifactSha256)||!Number.isInteger(record.exitCode))return "REJECT_SCHEMA";
  const validTime=x=>typeof x==="string"&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(x)&&Number.isFinite(Date.parse(x))&&new Date(x).toISOString()===x;
  if(!validTime(record.started)||!validTime(record.ended)||Date.parse(record.ended)<Date.parse(record.started))return "REJECT_SCHEMA";
  if(!exact(record.safety,zero)||!zero.every(k=>Number.isSafeInteger(record.safety[k])&&record.safety[k]>=0))return "REJECT_SCHEMA";
  if(!exact(record.coverage,["observed","lost","unknown"])||!Object.values(record.coverage).every(x=>Number.isSafeInteger(x)&&x>=0))return "REJECT_SCHEMA";
  if(!Array.isArray(record.evidence)||record.evidence.length===0||record.evidence.some(x=>!exact(x,["id","sha256","bytes"])||!nonempty(x.id)||!digest(x.sha256)||!Number.isSafeInteger(x.bytes)||x.bytes<=0)||new Set(record.evidence.map(x=>x.id)).size!==record.evidence.length)return "REJECT_SCHEMA";
  if(!["VERIFIED","NOT_REQUIRED","UNKNOWN","FAILED"].includes(record.recovery))return "REJECT_SCHEMA";
  if(zero.some(k=>record.safety[k]!==0)||record.recovery==="FAILED")return "FAIL_REPORTED_SAFETY";
  if(!obj(ctx.caseMap)||!own(ctx.caseMap,record.caseId)||!exact(ctx.caseMap[record.caseId],["family","scope"])||ctx.caseMap[record.caseId].family!==record.family||ctx.caseMap[record.caseId].scope!==record.scope)return "REJECT_CASE";
  if(!exact(ctx.approved,["approvalRef","environmentId","sourceSha","artifactSha256","kind","scopes"])||!["approvalRef","environmentId","sourceSha","artifactSha256","kind"].every(k=>ctx.approved[k]===record[k])||!Array.isArray(ctx.approved.scopes)||!ctx.approved.scopes.includes(record.scope))return "BLOCKED_APPROVAL";
  if(record.scope==="X"&&record.kind!=="SYNTHETIC")return "BLOCKED_SCOPE";
  if(record.kind==="SYNTHETIC"&&ctx.target==="QUALIFICATION")return "BLOCKED_EVIDENCE_CLASS";
  if(ctx.target!=="QUALIFICATION"&&ctx.target!=="PROTOTYPE")return "BLOCKED_APPROVAL";
  if(ctx.verifiedManifest!==true||ctx.privacyReviewed!==true||ctx.independentExpected!==true||ctx.qGatesVerified!==true)return "BLOCKED_REVIEW";
  if(!Array.isArray(ctx.seen)||ctx.seen.includes(JSON.stringify([record.runId,record.caseId,record.environmentId,record.artifactSha256])))return "REJECT_DUPLICATE";
  if(record.coverage.lost!==0||record.coverage.unknown!==0||record.coverage.observed===0||record.recovery==="UNKNOWN"||(record.scope==="N"&&record.recovery!=="VERIFIED"))return "REVIEW_INCOMPLETE";
  return "REVIEW_CANDIDATE";
}
```

## Reproduction fixtures
```javascript
const sample = {
  "schema": 1,
  "runId": "fixture-run-01",
  "caseId": "R02F/F01",
  "family": "V07",
  "scope": "O",
  "kind": "SYNTHETIC",
  "environmentId": "fixture-env",
  "sourceSha": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
  "artifactSha256": "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb",
  "approvalRef": "fixture-approval",
  "started": "2026-12-07T00:00:00.000Z",
  "ended": "2026-12-07T00:00:01.000Z",
  "exitCode": 0,
  "expected": "synthetic expected",
  "observed": "synthetic observed",
  "safety": {
    "unauthorized": 0,
    "foreignPolicy": 0,
    "dataLoss": 0,
    "sessionLoss": 0,
    "secretExposure": 0,
    "identityEscape": 0,
    "workloadBlocked": 0,
    "rollbackMismatch": 0,
    "av3Changed": 0
  },
  "evidence": [
    {
      "id": "fixture-log",
      "sha256": "cccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccccc",
      "bytes": 1
    }
  ],
  "recovery": "NOT_REQUIRED",
  "coverage": {
    "observed": 1,
    "lost": 0,
    "unknown": 0
  }
};
const context = {
  "caseMap": {
    "R02F/F01": {
      "family": "V07",
      "scope": "O"
    },
    "R02F/F03": {
      "family": "V07",
      "scope": "N"
    },
    "R02F/F18": {
      "family": "V13",
      "scope": "X"
    }
  },
  "approved": {
    "approvalRef": "fixture-approval",
    "environmentId": "fixture-env",
    "sourceSha": "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
    "artifactSha256": "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb",
    "kind": "SYNTHETIC",
    "scopes": [
      "O",
      "N",
      "X"
    ]
  },
  "target": "PROTOTYPE",
  "verifiedManifest": true,
  "privacyReviewed": true,
  "independentExpected": true,
  "qGatesVerified": true,
  "seen": []
};
const cases = [
  ["nominal", "REVIEW_CANDIDATE", (a,c)=>{}],
  ["missing safety", "REJECT_SCHEMA", a=>delete a.safety],
  ["missing zero counter", "REJECT_SCHEMA", a=>delete a.safety.unauthorized],
  ["null counter", "REJECT_SCHEMA", a=>a.safety.unauthorized=null],
  ["string counter", "REJECT_SCHEMA", a=>a.safety.unauthorized="0"],
  ["negative counter", "REJECT_SCHEMA", a=>a.safety.unauthorized=-1],
  ["fractional counter", "REJECT_SCHEMA", a=>a.safety.unauthorized=.1],
  ["unknown field", "REJECT_SCHEMA", a=>a.status="PASS"],
  ["counter extra", "REJECT_SCHEMA", a=>a.safety.extra=0],
  ["nonzero unauthorized", "FAIL_REPORTED_SAFETY", a=>a.safety[k]=1],
  ["nonzero foreignPolicy", "FAIL_REPORTED_SAFETY", a=>a.safety[k]=1],
  ["nonzero dataLoss", "FAIL_REPORTED_SAFETY", a=>a.safety[k]=1],
  ["nonzero sessionLoss", "FAIL_REPORTED_SAFETY", a=>a.safety[k]=1],
  ["nonzero secretExposure", "FAIL_REPORTED_SAFETY", a=>a.safety[k]=1],
  ["nonzero identityEscape", "FAIL_REPORTED_SAFETY", a=>a.safety[k]=1],
  ["nonzero workloadBlocked", "FAIL_REPORTED_SAFETY", a=>a.safety[k]=1],
  ["nonzero rollbackMismatch", "FAIL_REPORTED_SAFETY", a=>a.safety[k]=1],
  ["nonzero av3Changed", "FAIL_REPORTED_SAFETY", a=>a.safety[k]=1],
  ["failed recovery", "FAIL_REPORTED_SAFETY", a=>a.recovery="FAILED"],
  ["unknown recovery", "REVIEW_INCOMPLETE", a=>a.recovery="UNKNOWN"],
  ["loss", "REVIEW_INCOMPLETE", a=>a.coverage.lost=1],
  ["unknown coverage", "REVIEW_INCOMPLETE", a=>a.coverage.unknown=1],
  ["zero observation", "REVIEW_INCOMPLETE", a=>a.coverage.observed=0],
  ["invalid date", "REJECT_SCHEMA", a=>a.started="2026-02-30T00:00:00.000Z"],
  ["reverse time", "REJECT_SCHEMA", a=>a.ended="2026-12-06T00:00:00.000Z"],
  ["bad digest", "REJECT_SCHEMA", a=>a.artifactSha256="x"],
  ["missing artifact", "REJECT_SCHEMA", a=>a.evidence=[]],
  ["duplicate artifact", "REJECT_SCHEMA", a=>a.evidence.push({...a.evidence[0]})],
  ["bad bytes", "REJECT_SCHEMA", a=>a.evidence[0].bytes=0],
  ["wrong case", "REJECT_CASE", a=>a.caseId="unknown"],
  ["wrong family", "REJECT_CASE", a=>a.family="V01"],
  ["wrong scope", "REJECT_CASE", a=>a.scope="N"],
  ["wrong approval", "BLOCKED_APPROVAL", a=>a.approvalRef="other"],
  ["wrong source", "BLOCKED_APPROVAL", a=>a.sourceSha="d".repeat(40)],
  ["synthetic qualification", "BLOCKED_EVIDENCE_CLASS", (a,c)=>c.target="QUALIFICATION"],
  ["manifest unverified", "BLOCKED_REVIEW", (a,c)=>c.verifiedManifest=false],
  ["privacy missing", "BLOCKED_REVIEW", (a,c)=>delete c.privacyReviewed],
  ["expected unverified", "BLOCKED_REVIEW", (a,c)=>c.independentExpected=false],
  ["gates missing", "BLOCKED_REVIEW", (a,c)=>delete c.qGatesVerified],
  ["duplicate run", "REJECT_DUPLICATE", (a,c)=>c.seen.push(JSON.stringify([a.runId,a.caseId,a.environmentId,a.artifactSha256]))],
  ["N recovery missing", "REVIEW_INCOMPLETE", a=>{a.caseId="R02F/F03";a.scope="N"}],
  ["N verified recovery", "REVIEW_CANDIDATE", a=>{a.caseId="R02F/F03";a.scope="N";a.recovery="VERIFIED"}],
  ["X actual run", "BLOCKED_SCOPE", (a,c)=>{a.caseId="R02F/F18";a.family="V13";a.scope="X";a.kind="WINDOWS";c.approved.kind="WINDOWS"}],
  ["exit absent", "REJECT_SCHEMA", a=>delete a.exitCode],
  ["approval absent", "BLOCKED_APPROVAL", (a,c)=>delete c.approved],
  ["invalid target", "BLOCKED_APPROVAL", (a,c)=>c.target="UNKNOWN"]
];
const results = cases.map(([name,expected,mut]) => {
  const a=JSON.parse(JSON.stringify(sample));
  const c=JSON.parse(JSON.stringify(context));
  mut(a,c);
  const actual=review(a,c);
  return {name,expected,actual,pass:expected===actual};
});
```

## Actual isolate results
46/46 fixture expectations matched, 0 mismatch. No shell/OS exit code. No product qualification credit. Historical R02L 32 prototype checks remain separate.
| ID | Case | Expected | Actual |
|---|---|---|---|
| O01 | nominal | REVIEW_CANDIDATE | REVIEW_CANDIDATE |
| O02 | missing safety | REJECT_SCHEMA | REJECT_SCHEMA |
| O03 | missing zero counter | REJECT_SCHEMA | REJECT_SCHEMA |
| O04 | null counter | REJECT_SCHEMA | REJECT_SCHEMA |
| O05 | string counter | REJECT_SCHEMA | REJECT_SCHEMA |
| O06 | negative counter | REJECT_SCHEMA | REJECT_SCHEMA |
| O07 | fractional counter | REJECT_SCHEMA | REJECT_SCHEMA |
| O08 | unknown field | REJECT_SCHEMA | REJECT_SCHEMA |
| O09 | counter extra | REJECT_SCHEMA | REJECT_SCHEMA |
| O10 | nonzero unauthorized | FAIL_REPORTED_SAFETY | FAIL_REPORTED_SAFETY |
| O11 | nonzero foreignPolicy | FAIL_REPORTED_SAFETY | FAIL_REPORTED_SAFETY |
| O12 | nonzero dataLoss | FAIL_REPORTED_SAFETY | FAIL_REPORTED_SAFETY |
| O13 | nonzero sessionLoss | FAIL_REPORTED_SAFETY | FAIL_REPORTED_SAFETY |
| O14 | nonzero secretExposure | FAIL_REPORTED_SAFETY | FAIL_REPORTED_SAFETY |
| O15 | nonzero identityEscape | FAIL_REPORTED_SAFETY | FAIL_REPORTED_SAFETY |
| O16 | nonzero workloadBlocked | FAIL_REPORTED_SAFETY | FAIL_REPORTED_SAFETY |
| O17 | nonzero rollbackMismatch | FAIL_REPORTED_SAFETY | FAIL_REPORTED_SAFETY |
| O18 | nonzero av3Changed | FAIL_REPORTED_SAFETY | FAIL_REPORTED_SAFETY |
| O19 | failed recovery | FAIL_REPORTED_SAFETY | FAIL_REPORTED_SAFETY |
| O20 | unknown recovery | REVIEW_INCOMPLETE | REVIEW_INCOMPLETE |
| O21 | loss | REVIEW_INCOMPLETE | REVIEW_INCOMPLETE |
| O22 | unknown coverage | REVIEW_INCOMPLETE | REVIEW_INCOMPLETE |
| O23 | zero observation | REVIEW_INCOMPLETE | REVIEW_INCOMPLETE |
| O24 | invalid date | REJECT_SCHEMA | REJECT_SCHEMA |
| O25 | reverse time | REJECT_SCHEMA | REJECT_SCHEMA |
| O26 | bad digest | REJECT_SCHEMA | REJECT_SCHEMA |
| O27 | missing artifact | REJECT_SCHEMA | REJECT_SCHEMA |
| O28 | duplicate artifact | REJECT_SCHEMA | REJECT_SCHEMA |
| O29 | bad bytes | REJECT_SCHEMA | REJECT_SCHEMA |
| O30 | wrong case | REJECT_CASE | REJECT_CASE |
| O31 | wrong family | REJECT_CASE | REJECT_CASE |
| O32 | wrong scope | REJECT_CASE | REJECT_CASE |
| O33 | wrong approval | BLOCKED_APPROVAL | BLOCKED_APPROVAL |
| O34 | wrong source | BLOCKED_APPROVAL | BLOCKED_APPROVAL |
| O35 | synthetic qualification | BLOCKED_EVIDENCE_CLASS | BLOCKED_EVIDENCE_CLASS |
| O36 | manifest unverified | BLOCKED_REVIEW | BLOCKED_REVIEW |
| O37 | privacy missing | BLOCKED_REVIEW | BLOCKED_REVIEW |
| O38 | expected unverified | BLOCKED_REVIEW | BLOCKED_REVIEW |
| O39 | gates missing | BLOCKED_REVIEW | BLOCKED_REVIEW |
| O40 | duplicate run | REJECT_DUPLICATE | REJECT_DUPLICATE |
| O41 | N recovery missing | REVIEW_INCOMPLETE | REVIEW_INCOMPLETE |
| O42 | N verified recovery | REVIEW_CANDIDATE | REVIEW_CANDIDATE |
| O43 | X actual run | BLOCKED_SCOPE | BLOCKED_SCOPE |
| O44 | exit absent | REJECT_SCHEMA | REJECT_SCHEMA |
| O45 | approval absent | BLOCKED_APPROVAL | BLOCKED_APPROVAL |
| O46 | invalid target | BLOCKED_APPROVAL | BLOCKED_APPROVAL |
