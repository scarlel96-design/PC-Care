function space(ch) { return ch === '\n' || ch === '\r' ? ch : ' '; }

function maskCSharpText(source) {
  if (typeof source !== 'string') throw new TypeError('Expected C# source text');
  const buf = source.split('');
  const write = (start, end) => { for (let k = start; k < end; k++) buf[k] = space(source[k]); };
  let i = 0;
  while (i < source.length) {
    if (source.startsWith('//', i)) {
      const start = i; i += 2;
      while (i < source.length && source[i] !== '\n') i++;
      write(start, i); continue;
    }
    if (source.startsWith('/*', i)) {
      const start = i; const end = source.indexOf('*/', i + 2);
      i = end === -1 ? source.length : end + 2;
      write(start, i); continue;
    }
    if (source[i] === '\'' || source[i] === '"' || source[i] === '@' || source[i] === '$') {
      const start = i;
      let quote = '', verbatim = false, rawCount = 0;
      if (source[i] === '\'') quote = '\'';
      else {
        let j = i;
        if (source[j] === '@' || source[j] === '$') {
          const a = source[j++];
          if ((source[j] === '@' || source[j] === '$') && source[j] !== a) j++;
        }
        if (source[j] === '"') {
          quote = '"'; verbatim = source.slice(i, j).includes('@');
          while (source[j + rawCount] === '"') rawCount++;
          i = j;
        }
      }
      if (!quote) { i++; continue; }
      if (rawCount >= 3) {
        i += rawCount;
        const ending = '"'.repeat(rawCount); const end = source.indexOf(ending, i);
        i = end === -1 ? source.length : end + rawCount;
      } else {
        i++;
        while (i < source.length) {
          if (!verbatim && source[i] === '\\') { i += 2; continue; }
          if (source[i] === quote) {
            if (verbatim && quote === '"' && source[i+1] === '"') { i += 2; continue; }
            i++; break;
          }
          i++;
        }
      }
      write(start, Math.min(i, source.length)); continue;
    }
    i++;
  }
  return buf.join('');
}

function afterSpace(src, i) { while (i < src.length && /\s/.test(src[i])) i++; return i; }

function closePair(src, start, left, right) {
  if (src[start] !== left) return -1;
  let depth = 0;
  for (let i = start; i < src.length; i++) {
    if (src[i] === left) depth++;
    else if (src[i] === right && --depth === 0) return i;
  }
  return -1;
}

function lineColumn(src, pos) {
  const before = src.slice(0, pos); const last = before.lastIndexOf('\n');
  return { line: before.split('\n').length, column: pos - last };
}

function createDiagnostic(src, start, path, rule, confidence) {
  return { path, ...lineColumn(src, start), rule, confidence };
}

function splitPlain(mask,start,end){
  const parts=[];let s=start;const stack=[];
  for(let i=start;i<end;i++){const c=mask[i];if("([{".includes(c))stack.push(c);else if(")]}".includes(c)){if(stack.pop()!=={"(":null,")":"(","]":"[","}":"{"}[c])return [];}else if(c===","&&!stack.length){parts.push({start:s,text:mask.slice(s,i)});s=i+1;}}
  if(stack.length)return [];parts.push({start:s,text:mask.slice(s,end)});return parts;
}

function companion(source,path){
  const mask=maskCSharpText(source), inferred=new Map(), added=new Map();
  function record(pos,type,rule){if(mask[pos]==="[")added.set(pos,{...createDiagnostic(source,pos,path,rule,"REVIEW"),typeHint:type});}
  // Restrict target-typed collection elements to explicit catalog element types.
  const zones=/\b(?:IEnumerable|IReadOnlyList)<(EngineDescriptor|IntelligentRepairPlan)>\s+\w+\s*(?:=>\s*\[|\(\s*\)\s*\{\s*return\s*\[)/g;
  for(const m of mask.matchAll(zones)){const open=m.index+m[0].lastIndexOf("["),end=closePair(mask,open,"[","]");if(end<0)continue;for(const a of splitPlain(mask,open+1,end)){const at=afterSpace(mask,a.start);if(/^new\s*\(/.test(mask.slice(at)))inferred.set(at,m[1]);}}
  // Recognize a restricted target-typed return within a known return-type method.
  for(const m of mask.matchAll(/\b(CleanupPreview)\s+\w+\s*\(/g)){const open=m.index+m[0].lastIndexOf("("),end=closePair(mask,open,"(",")");if(end<0)continue;const body=afterSpace(mask,end+1);const stop=closePair(mask,body,"{","}");if(stop<0)continue;for(const r of mask.slice(body+1,stop).matchAll(/\breturn\s+(new)\s*\(/g))inferred.set(body+1+r.index+r[0].indexOf("new"),m[1]);}
  for(const m of mask.matchAll(/\b(IntelligenceSummary)\s+\w+\s*\(/g)){const open=m.index+m[0].lastIndexOf("("),end=closePair(mask,open,"(",")");if(end<0)continue;const arrow=afterSpace(mask,end+1);if(!mask.startsWith("=>",arrow))continue;const at=afterSpace(mask,arrow+2);if(/^new\s*\(\s*\)\s*\{/.test(mask.slice(at)))inferred.set(at,m[1]);}
  for(const m of mask.matchAll(/\bnew\b(?:\s+([A-Za-z_]\w*))?/g)){
    const type=m[1]||inferred.get(m.index);
    if(!Object.hasOwn(CTOR,type)&&!Object.hasOwn(PROPS,type))continue;
    let at=afterSpace(mask,m.index+m[0].length);
    if(mask[at]==="("){const end=closePair(mask,at,"(",")");if(end<0)continue;const args=splitPlain(mask,at+1,end);
      for(const idx of CTOR[type]||[]){if(idx>=args.length)continue;const prefix=args.slice(0,idx).map(x=>x.text);if(prefix.some(x=>/[<>]|^\s*\w+\s*:/.test(x)))continue;const first=afterSpace(mask,args[idx].start);if(first<end&&mask[first]==="[")record(first,type,"CATALOG_CONSTRUCTOR_REVIEW");}
      at=afterSpace(mask,end+1);
    }
    if(mask[at]==="{"){const end=closePair(mask,at,"{","}");if(end<0)continue;for(const part of splitPlain(mask,at+1,end)){const p=part.text.match(/^\s*([A-Za-z_]\w*)\s*=\s*\[/);if(p&&(PROPS[type]||[]).includes(p[1]))record(part.start+p[0].lastIndexOf("["),type,"CATALOG_PROPERTY_REVIEW");}}
  }
  return [...added.values()].sort((a,b)=>a.line-b.line||a.column-b.column);
}

const CTOR = Object.freeze({"EngineDescriptor":[4],"IntelligentRepairPlan":[9,10],"RepairIntelligenceProfile":[5],"CleanupPreview":[8],"PickerRequest":[4]});
const PROPS = Object.freeze({"AegisMirrorStatus":["Findings"],"PrecisionScanResult":["Signals"],"StoragePurgeReadinessReport":["RequiredFutureChecks","Methods"],"IntelligenceSummary":["RootCauses","Actions"]});
export { companion };
