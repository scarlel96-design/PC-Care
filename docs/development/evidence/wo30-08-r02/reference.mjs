function observe(input) {
  const result = (status) => ({status, executionAuthorized:false, publicationAuthorized:false, requestedMutations:[]});
  if (!input || typeof input !== "object" || Array.isArray(input)) return result("UNKNOWN");
  const allowed = ["page-open","refresh","preview"];
  if (!allowed.includes(input.intent)) return result("SEPARATE_WORKFLOW");
  const keys=["snapshotStable","coverageComplete","manifestPresent","signatureValid","auditValid","capsulePresent","capsuleValid","findings"];
  if (keys.some(k=>!Object.prototype.hasOwnProperty.call(input,k))) return result("UNKNOWN");
  if(keys.slice(0,-1).some(k=>typeof input[k]!=="boolean") || !Number.isSafeInteger(input.findings)||input.findings<0) return result("UNKNOWN");
  if(!input.snapshotStable) return result("STALE");
  if(!input.manifestPresent || !input.coverageComplete) return result("UNKNOWN");
  if(!input.signatureValid || !input.auditValid) return result("UNTRUSTED");
  if(input.capsulePresent && !input.capsuleValid) return result("UNTRUSTED");
  if(!input.capsulePresent && input.capsuleValid) return result("UNKNOWN");
  if(input.findings>0) return result("DEGRADED");
  if(!input.capsulePresent) return result("DEGRADED");
  return result("OBSERVED_OK");
}

function runCases(cases,observe){return cases.map(c=>{const before=JSON.stringify(c.input);const actual=observe(c.input);return {id:c.id,expected:c.expected,actual,passed:actual.status===c.expected&&actual.executionAuthorized===false&&actual.publicationAuthorized===false&&actual.requestedMutations.length===0&&before===JSON.stringify(c.input)};});}

const cases = [
  {
    "id": "A01",
    "input": {
      "intent": "page-open",
      "snapshotStable": true,
      "coverageComplete": true,
      "manifestPresent": true,
      "signatureValid": true,
      "auditValid": true,
      "capsulePresent": true,
      "capsuleValid": true,
      "findings": 0
    },
    "expected": "OBSERVED_OK"
  },
  {
    "id": "A02",
    "input": {
      "intent": "refresh",
      "snapshotStable": true,
      "coverageComplete": true,
      "manifestPresent": true,
      "signatureValid": true,
      "auditValid": true,
      "capsulePresent": true,
      "capsuleValid": true,
      "findings": 0
    },
    "expected": "OBSERVED_OK"
  },
  {
    "id": "A03",
    "input": {
      "intent": "preview",
      "snapshotStable": true,
      "coverageComplete": true,
      "manifestPresent": true,
      "signatureValid": true,
      "auditValid": true,
      "capsulePresent": true,
      "capsuleValid": true,
      "findings": 0
    },
    "expected": "OBSERVED_OK"
  },
  {
    "id": "A04",
    "input": {
      "intent": "page-open",
      "snapshotStable": true,
      "coverageComplete": true,
      "manifestPresent": false,
      "signatureValid": true,
      "auditValid": true,
      "capsulePresent": true,
      "capsuleValid": true,
      "findings": 0
    },
    "expected": "UNKNOWN"
  },
  {
    "id": "A05",
    "input": {
      "intent": "page-open",
      "snapshotStable": true,
      "coverageComplete": true,
      "manifestPresent": true,
      "signatureValid": false,
      "auditValid": true,
      "capsulePresent": true,
      "capsuleValid": true,
      "findings": 0
    },
    "expected": "UNTRUSTED"
  },
  {
    "id": "A06",
    "input": {
      "intent": "page-open",
      "snapshotStable": true,
      "coverageComplete": true,
      "manifestPresent": true,
      "signatureValid": true,
      "auditValid": false,
      "capsulePresent": true,
      "capsuleValid": true,
      "findings": 0
    },
    "expected": "UNTRUSTED"
  },
  {
    "id": "A07",
    "input": {
      "intent": "page-open",
      "snapshotStable": true,
      "coverageComplete": true,
      "manifestPresent": true,
      "signatureValid": true,
      "auditValid": true,
      "capsulePresent": false,
      "capsuleValid": false,
      "findings": 0
    },
    "expected": "DEGRADED"
  },
  {
    "id": "A08",
    "input": {
      "intent": "page-open",
      "snapshotStable": true,
      "coverageComplete": true,
      "manifestPresent": true,
      "signatureValid": true,
      "auditValid": true,
      "capsulePresent": true,
      "capsuleValid": false,
      "findings": 0
    },
    "expected": "UNTRUSTED"
  },
  {
    "id": "A09",
    "input": {
      "intent": "page-open",
      "snapshotStable": false,
      "coverageComplete": true,
      "manifestPresent": true,
      "signatureValid": true,
      "auditValid": true,
      "capsulePresent": true,
      "capsuleValid": true,
      "findings": 0
    },
    "expected": "STALE"
  },
  {
    "id": "A10",
    "input": {
      "intent": "page-open",
      "snapshotStable": true,
      "coverageComplete": false,
      "manifestPresent": true,
      "signatureValid": true,
      "auditValid": true,
      "capsulePresent": true,
      "capsuleValid": true,
      "findings": 0
    },
    "expected": "UNKNOWN"
  },
  {
    "id": "A11",
    "input": {
      "intent": "page-open",
      "snapshotStable": true,
      "coverageComplete": true,
      "manifestPresent": true,
      "signatureValid": true,
      "auditValid": true,
      "capsulePresent": true,
      "capsuleValid": true,
      "findings": 1
    },
    "expected": "DEGRADED"
  },
  {
    "id": "A12",
    "input": {
      "intent": "page-open",
      "snapshotStable": true,
      "coverageComplete": true,
      "manifestPresent": true,
      "signatureValid": true,
      "auditValid": true,
      "capsulePresent": true,
      "capsuleValid": true,
      "findings": 12
    },
    "expected": "DEGRADED"
  },
  {
    "id": "A13",
    "input": {
      "intent": "page-open",
      "snapshotStable": true,
      "coverageComplete": true,
      "manifestPresent": true,
      "signatureValid": true,
      "auditValid": true,
      "capsulePresent": true,
      "capsuleValid": true,
      "findings": -1
    },
    "expected": "UNKNOWN"
  },
  {
    "id": "A14",
    "input": {
      "intent": "page-open",
      "snapshotStable": true,
      "coverageComplete": true,
      "manifestPresent": true,
      "signatureValid": true,
      "auditValid": true,
      "capsulePresent": true,
      "capsuleValid": true,
      "findings": 0.5
    },
    "expected": "UNKNOWN"
  },
  {
    "id": "A15",
    "input": {
      "intent": "page-open",
      "snapshotStable": true,
      "coverageComplete": true,
      "manifestPresent": true,
      "signatureValid": "true",
      "auditValid": true,
      "capsulePresent": true,
      "capsuleValid": true,
      "findings": 0
    },
    "expected": "UNKNOWN"
  },
  {
    "id": "A16",
    "input": {
      "intent": "page-open",
      "snapshotStable": true,
      "coverageComplete": true,
      "manifestPresent": true,
      "signatureValid": true,
      "auditValid": null,
      "capsulePresent": true,
      "capsuleValid": true,
      "findings": 0
    },
    "expected": "UNKNOWN"
  },
  {
    "id": "A17",
    "input": {
      "intent": "page-open",
      "snapshotStable": true,
      "coverageComplete": 0,
      "manifestPresent": true,
      "signatureValid": true,
      "auditValid": true,
      "capsulePresent": true,
      "capsuleValid": true,
      "findings": 0
    },
    "expected": "UNKNOWN"
  },
  {
    "id": "A18",
    "input": {
      "intent": "repair",
      "snapshotStable": true,
      "coverageComplete": true,
      "manifestPresent": true,
      "signatureValid": true,
      "auditValid": true,
      "capsulePresent": true,
      "capsuleValid": true,
      "findings": 0
    },
    "expected": "SEPARATE_WORKFLOW"
  },
  {
    "id": "A19",
    "input": {
      "intent": "rebuild-baseline",
      "snapshotStable": true,
      "coverageComplete": true,
      "manifestPresent": true,
      "signatureValid": true,
      "auditValid": true,
      "capsulePresent": true,
      "capsuleValid": true,
      "findings": 0
    },
    "expected": "SEPARATE_WORKFLOW"
  },
  {
    "id": "A20",
    "input": {
      "intent": "export",
      "snapshotStable": true,
      "coverageComplete": true,
      "manifestPresent": true,
      "signatureValid": true,
      "auditValid": true,
      "capsulePresent": true,
      "capsuleValid": true,
      "findings": 0
    },
    "expected": "SEPARATE_WORKFLOW"
  },
  {
    "id": "A21",
    "input": {
      "intent": "provision",
      "snapshotStable": true,
      "coverageComplete": true,
      "manifestPresent": true,
      "signatureValid": true,
      "auditValid": true,
      "capsulePresent": true,
      "capsuleValid": true,
      "findings": 0
    },
    "expected": "SEPARATE_WORKFLOW"
  },
  {
    "id": "A22",
    "input": {
      "intent": "background",
      "snapshotStable": true,
      "coverageComplete": true,
      "manifestPresent": true,
      "signatureValid": true,
      "auditValid": true,
      "capsulePresent": true,
      "capsuleValid": true,
      "findings": 0
    },
    "expected": "SEPARATE_WORKFLOW"
  },
  {
    "id": "A23",
    "input": {
      "intent": "post-update",
      "snapshotStable": true,
      "coverageComplete": true,
      "manifestPresent": true,
      "signatureValid": true,
      "auditValid": true,
      "capsulePresent": true,
      "capsuleValid": true,
      "findings": 0
    },
    "expected": "SEPARATE_WORKFLOW"
  },
  {
    "id": "A24",
    "input": {
      "intent": "unknown",
      "snapshotStable": true,
      "coverageComplete": true,
      "manifestPresent": true,
      "signatureValid": true,
      "auditValid": true,
      "capsulePresent": true,
      "capsuleValid": true,
      "findings": 0
    },
    "expected": "SEPARATE_WORKFLOW"
  },
  {
    "id": "A25",
    "input": {
      "intent": "refresh",
      "snapshotStable": true,
      "coverageComplete": true,
      "manifestPresent": true,
      "signatureValid": true,
      "auditValid": true,
      "capsulePresent": true,
      "capsuleValid": true,
      "findings": 0,
      "isAdmin": true,
      "allowAutoRepair": true
    },
    "expected": "OBSERVED_OK"
  },
  {
    "id": "A26",
    "input": {
      "intent": "refresh",
      "snapshotStable": true,
      "coverageComplete": true,
      "manifestPresent": true,
      "signatureValid": false,
      "auditValid": true,
      "capsulePresent": true,
      "capsuleValid": true,
      "findings": 0,
      "isAdmin": true,
      "allowAutoRepair": true
    },
    "expected": "UNTRUSTED"
  },
  {
    "id": "A27",
    "input": {
      "intent": "page-open",
      "snapshotStable": false,
      "coverageComplete": true,
      "manifestPresent": true,
      "signatureValid": false,
      "auditValid": true,
      "capsulePresent": true,
      "capsuleValid": true,
      "findings": 0
    },
    "expected": "STALE"
  },
  {
    "id": "A28",
    "input": {
      "intent": "page-open",
      "snapshotStable": true,
      "coverageComplete": true,
      "manifestPresent": true,
      "signatureValid": true,
      "auditValid": true,
      "capsulePresent": false,
      "capsuleValid": true,
      "findings": 0
    },
    "expected": "UNKNOWN"
  },
  {
    "id": "A29",
    "input": {
      "intent": "page-open",
      "snapshotStable": true,
      "coverageComplete": true,
      "manifestPresent": true,
      "auditValid": true,
      "capsulePresent": true,
      "capsuleValid": true,
      "findings": 0
    },
    "expected": "UNKNOWN"
  },
  {
    "id": "A30",
    "input": {
      "intent": "page-open",
      "snapshotStable": true,
      "coverageComplete": true,
      "manifestPresent": true,
      "signatureValid": true,
      "auditValid": true,
      "capsulePresent": true,
      "capsuleValid": true,
      "findings": 9007199254740992
    },
    "expected": "UNKNOWN"
  },
  {
    "id": "A31",
    "input": {
      "intent": "refresh",
      "snapshotStable": true,
      "coverageComplete": true,
      "manifestPresent": true,
      "signatureValid": true,
      "auditValid": true,
      "capsulePresent": true,
      "capsuleValid": true,
      "findings": 0,
      "executionAuthorized": true,
      "publicationAuthorized": true
    },
    "expected": "OBSERVED_OK"
  },
  {
    "id": "A32",
    "input": {
      "intent": "refresh",
      "snapshotStable": "yes",
      "coverageComplete": true,
      "manifestPresent": true,
      "signatureValid": true,
      "auditValid": true,
      "capsulePresent": true,
      "capsuleValid": true,
      "findings": 0
    },
    "expected": "UNKNOWN"
  },
  {
    "id": "A33",
    "input": null,
    "expected": "UNKNOWN"
  },
  {
    "id": "A34",
    "input": [],
    "expected": "UNKNOWN"
  }
];
const results = runCases(cases, observe);
const replay = JSON.stringify(runCases(cases, observe)) === JSON.stringify(results);
console.log(JSON.stringify({results,replay},null,2));
if (!replay || results.some(x => !x.passed)) process.exitCode = 1;
