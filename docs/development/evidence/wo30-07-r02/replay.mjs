// Replays recorded R02 advisory observations. Not a C# compiler or release gate.
import {companion} from '../wo30-07-r01/candidate.mjs';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const load=p=>JSON.parse(readFileSync(new URL(p,import.meta.url),'utf8'));
const blob=p=>{const b=readFileSync(new URL(p,import.meta.url));return createHash('sha1').update('blob '+b.length+'\0').update(b).digest('hex');};
const expected=load('./results.json'), old=load('../wo30-07-r01/controls.json');
if(blob('../wo30-07-r01/candidate.mjs')!==expected.pin||blob('../wo30-07-r01/controls.json')!=='a4a34fecd1c44f31423b7270d012719a173964a9')throw Error('pin mismatch');
const run=()=>expected.rows.map(({id,category,source,expected})=>{const f=companion(source,id+'.cs');if(f.some(x=>x.confidence!=='REVIEW'||source.split('\n')[x.line-1]?.[x.column-1]!=='['))throw Error('invalid diagnostic '+id);const actual=f.length;return {id,category,source,expected,actual,positions:f.map(x=>[x.line,x.column]),result:expected===null?'UNRESOLVED':actual===expected?'MATCH':actual>expected?'EXCESS':'MISS'};});
const rows=run();const controls=old.map(c=>{const f=companion(c.source,c.id+'.cs');return {id:c.id,expected:c.expected,actual:f.length,pass:c.expected===f.length&&f.every(x=>x.confidence==='REVIEW')};});
const match=JSON.stringify(rows)===JSON.stringify(expected.rows)&&JSON.stringify(rows)===JSON.stringify(run())&&JSON.stringify(controls)===JSON.stringify(load('./original-results.json'));
console.log(JSON.stringify({match,controls:controls.length,rows:rows.length,counts:expected.counts},null,2));
if(!match)process.exitCode=1;
