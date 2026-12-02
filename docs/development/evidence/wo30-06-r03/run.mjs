import { readFileSync } from 'node:fs';
import { reviewArtifactRecord } from './reference-model.mjs';
const cases = JSON.parse(readFileSync(new URL('./cases.json', import.meta.url), 'utf8'));
const results = cases.map(c => { const actual = reviewArtifactRecord(c.record, c.policy); return {id:c.id,pass:JSON.stringify(actual)===JSON.stringify(c.expected),actual,expected:c.expected}; });
console.log(JSON.stringify({total:results.length,pass:results.filter(r=>r.pass).length,fail:results.filter(r=>!r.pass).length,results},null,2));
if(results.some(r=>!r.pass))process.exitCode=1;
