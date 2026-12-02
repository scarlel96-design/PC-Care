import { readFileSync } from 'node:fs';
import { classify } from './oracle.mjs';
function runCases(cases,classify){
 const counts={NORMAL:0,PROBLEM:0,UNKNOWN:0};const seen=new Set();const coverage={};const results=[];
 for(const c of cases){
   if(seen.has(c.id))throw Error("Duplicate case "+c.id);seen.add(c.id);
   const actual=classify(c.category,c.input);
   const pass=actual.diagnosis===c.expected.diagnosis&&actual.review===c.expected.review&&actual.canExecute===false&&c.expected.canExecute===false;
   counts[actual.diagnosis]++;
   if(c.id.startsWith("G")){(coverage[c.category]??=new Set()).add(c.expected.diagnosis);}
   results.push({id:c.id,pass,actual,expected:c.expected});
 }
 if(Object.keys(coverage).length!==10||Object.values(coverage).some(s=>s.size!==3)||cases.filter(c=>c.id.startsWith("G")).length<30)throw Error("Missing category coverage");
 return {total:results.length,pass:results.filter(r=>r.pass).length,fail:results.filter(r=>!r.pass).length,skip:0,counts,coverage:Object.fromEntries(Object.entries(coverage).map(([k,v])=>[k,[...v]])),results};
}
const cases=JSON.parse(readFileSync(new URL('./cases.json',import.meta.url),'utf8')).cases;
const result=runCases(cases,classify);
console.log(JSON.stringify(result,null,2));
if(result.fail)process.exitCode=1;
