import { readFileSync } from "node:fs";
import assert from "node:assert/strict";
import { reviewDnsCandidate } from "./reference-policy.mjs";

const fixture = JSON.parse(readFileSync(new URL("./dns-cases.json", import.meta.url), "utf8"));
for (const c of fixture.cases) {
  assert.deepEqual(reviewDnsCandidate(c.input), c.expected, c.id);
}
assert.deepEqual(reviewDnsCandidate(null), {status:"BLOCKED",reason:"INVALID_INPUT",executionAuthorized:false}, "D33");
const bad = structuredClone(fixture.cases[0].input);
bad.evidence[0].confidence = NaN;
assert.deepEqual(reviewDnsCandidate(bad), {status:"BLOCKED",reason:"INVALID_EVIDENCE",executionAuthorized:false}, "D34");
console.log(JSON.stringify({passed:fixture.cases.length+2,failed:0,scope:"synthetic review-only oracle; no product execution"}));
