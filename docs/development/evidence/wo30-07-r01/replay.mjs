// Replays the bounded scanner comparison. Use trusted, pinned local checkouts.
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { companion } from './candidate.mjs';

const [failedRoot, qaRoot] = process.argv.slice(2);
if (!failedRoot || !qaRoot) throw new Error('Supply failed-source and QA checkout roots.');
const evidence = JSON.parse(readFileSync(new URL('../wo30-07/location-coverage.json', import.meta.url)));
const expected = JSON.parse(readFileSync(new URL('./results.json', import.meta.url)));
const controls = JSON.parse(readFileSync(new URL('./controls.json', import.meta.url)));
const gitBlob = b => createHash('sha1').update('blob ' + b.length + '\0').update(b).digest('hex');
function pinnedFile(root, path, pin) {
  const file = resolve(root, path);
  const bytes = readFileSync(file);
  if (gitBlob(bytes) !== pin) throw new Error('Blob mismatch: ' + path);
  return bytes.toString('utf8');
}
pinnedFile(qaRoot, 'tools/chatgpt-qa/cswinrt-static.mjs', expected.scannerBlob);
const { scanCSharp } = await import(pathToFileURL(resolve(qaRoot, 'tools/chatgpt-qa/cswinrt-static.mjs')));
const key = x => x.line + ':' + x.column;
function classify(rows, findings) {
  return rows.map(r => {
    const f = findings.filter(x => key(x) === key(r));
    return f.some(x => x.confidence === 'HIGH') ? 'HIGH' : f.length ? 'REVIEW' : 'MISSED';
  });
}
const files = evidence.files.map(f => {
  const source = pinnedFile(failedRoot, f.path, f.blob);
  const lines = source.split('\n');
  if (f.rows.some(r => lines[r.line - 1]?.[r.column - 1] !== '[')) throw new Error('Coordinate mismatch');
  const before = scanCSharp(source, f.path).findings;
  const oldKeys = new Set(before.map(key));
  const added = companion(source, f.path).filter(x => !oldKeys.has(key(x)));
  const after = [...before, ...added];
  const b = classify(f.rows, before), a = classify(f.rows, after);
  return { path: f.path, blob: f.blob,
    rows: f.rows.map((r, i) => ({line:r.line,column:r.column,before:b[i],after:a[i]})),
    baselineExtras: before.filter(x => !f.rows.some(r => key(r) === key(x))),
    candidateExtras: added.filter(x => !f.rows.some(r => key(r) === key(x))), added };
});
const controlResults = controls.map(c => {
  const f = companion(c.source, c.id + '.cs');
  return {id:c.id,expected:c.expected,actual:f.length,pass:c.expected===f.length&&f.every(x=>x.confidence==='REVIEW')};
});
const ordered = a => [...a].sort((x,y) => x.path.localeCompare(y.path));
const match = JSON.stringify(ordered(files)) === JSON.stringify(ordered(expected.files))
  && JSON.stringify(controlResults) === JSON.stringify(expected.controls);
console.log(JSON.stringify({match,files,controlResults}, null, 2));
if (!match) process.exitCode = 1;
