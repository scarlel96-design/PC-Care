import {readFileSync} from 'node:fs';
import {reviewRecord} from './review-record.mjs';
const cases=JSON.parse(readFileSync(new URL('./cases.json',import.meta.url),'utf8'));
const results=cases.map(c=>({id:c.id,pass:JSON.stringify(reviewRecord(c.input))===JSON.stringify(c.expected)}));
console.log(JSON.stringify(results,null,2));
if(results.some(x=>!x.pass))process.exitCode=1;
