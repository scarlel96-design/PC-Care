import { readFileSync } from 'node:fs';
import { transition,reconcile } from './reference-model.mjs';
function runCases(tr,rr,transition,reconcile){
 const ids=new Set();const results=[];
 for(const c of [...tr,...rr]){
  if(ids.has(c.id))throw Error("duplicate id");ids.add(c.id);
  const actual=c.id.startsWith("T")?transition(c.state,c.event,c.e):reconcile(c.input);
  results.push({id:c.id,pass:JSON.stringify(actual)===JSON.stringify(c.expected)&&actual.executionAuthorized===false,actual,expected:c.expected});
 }
 return {total:results.length,pass:results.filter(x=>x.pass).length,fail:results.filter(x=>!x.pass).length,skip:0,results};
}
const {transitions,reconciliations}=JSON.parse(readFileSync(new URL('./cases.json',import.meta.url),'utf8'));
const result=runCases(transitions,reconciliations,transition,reconcile);
console.log(JSON.stringify(result,null,2));
if(result.fail)process.exitCode=1;
