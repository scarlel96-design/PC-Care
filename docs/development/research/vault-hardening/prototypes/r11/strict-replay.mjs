// Strict R08 unified-diff verifier. Never writes product files.
function requireOk(v,m){if(!v)throw Error(m)}
function parsePatch(text,allowed){
 requireOk(typeof text==="string"&&text.endsWith("\n")&&!text.includes("\r"),"patch must be LF terminated");
 const lines=text.slice(0,-1).split("\n"),seen=new Set(),sections=[];
 let i=0;
 while(i<lines.length){
  let m=/^diff --git a\/([A-Za-z0-9._/-]+) b\/([A-Za-z0-9._/-]+)$/.exec(lines[i++]);requireOk(m&&m[1]===m[2],"invalid path header");
  let path=m[1];requireOk(allowed.includes(path)&&!seen.has(path)&&!path.split("/").includes(".."),"unexpected or duplicate path "+path);seen.add(path);
  let added=false;if(lines[i]==="new file mode 100644"){added=true;i++}
  requireOk(lines[i++]===(added?"--- /dev/null":"--- a/"+path),"old header "+path);
  requireOk(lines[i++]==="+++ b/"+path,"new header "+path);
  const hunks=[];
  while(i<lines.length&&!lines[i].startsWith("diff --git ")){
   m=/^@@ -(\d+),(\d+) \+(\d+),(\d+) @@(?: .*)?$/.exec(lines[i++]);requireOk(m,"invalid hunk header "+path);
   const [o,oc,n,nc]=m.slice(1).map(Number);requireOk([o,oc,n,nc].every(Number.isSafeInteger)&&oc+nc>0,"invalid count");
   let old=[],next=[];while(i<lines.length&&!lines[i].startsWith("@@ ")&&!lines[i].startsWith("diff --git ")){
    let l=lines[i++];requireOk(l.length>0&&[" ","+","-"].includes(l[0]),"invalid hunk line");
    if(l[0]!=="+")old.push(l.slice(1));if(l[0]!=="-")next.push(l.slice(1));
   }
   requireOk(old.length===oc&&next.length===nc,"hunk count mismatch "+path);
   requireOk((oc===0||o>0)&&(nc===0||n>0),"invalid position");
   hunks.push({o,oc,n,nc,old,next});
  }
  requireOk(hunks.length>0,"missing hunk");
  if(added)requireOk(hunks.length===1&&hunks[0].o===0&&hunks[0].oc===0&&hunks[0].n===1,"invalid added file");
  sections.push({path,added,hunks});
 }
 requireOk(seen.size===allowed.length&&allowed.every(p=>seen.has(p)),"missing target");
 return sections;
}
function splitFile(s){requireOk(typeof s==="string"&&!s.includes("\r"),"source not LF");return {lines:s===""?[]:(s.endsWith("\n")?s.slice(0,-1):s).split("\n"),eol:s.endsWith("\n")}}
function replay(sections,inputs,reverse=false){
 const result={};let count=0;
 for(const sec of sections){
  const exists=Object.hasOwn(inputs,sec.path);
  requireOk(exists===(reverse||!sec.added),"unexpected presence "+sec.path);
  const file=splitFile(exists?inputs[sec.path]:""),lines=[...file.lines];let delta=0,prevEnd=0;
  for(const h of sec.hunks){
   let old=reverse?h.next:h.old,next=reverse?h.old:h.next,from=reverse?h.n:h.o,to=reverse?h.o:h.n;
   const p=old.length===0?from:from-1, q=next.length===0?to:to-1;
   requireOk(p>=prevEnd&&p<=file.lines.length&&q===p+delta,"hunk position mismatch "+sec.path);
   requireOk(p+old.length<=file.lines.length&&old.every((s,j)=>file.lines[p+j]===s),"preimage mismatch "+sec.path);
   lines.splice(p+delta,old.length,...next);delta+=next.length-old.length;prevEnd=p+old.length;count++;
  }
  if(reverse&&sec.added){requireOk(lines.length===0,"added file reversal");continue}
  const eol=sec.added?true:file.eol;
  result[sec.path]=lines.join("\n")+(eol?"\n":"");
 }
 return {result,count};
}
function verify(text,inputs,allowed,newPaths){
 const sections=parsePatch(text,allowed);
 requireOk(sections.filter(s=>s.added).map(s=>s.path).sort().join("\n")===[...newPaths].sort().join("\n"),"added path mismatch");
 const f=replay(sections,inputs),b=replay(sections,f.result,true);
 requireOk(Object.keys(inputs).length===Object.keys(b.result).length&&Object.keys(inputs).every(p=>inputs[p]===b.result[p]),"reverse mismatch");
 return {sections,post:f.result,forward:f.count,reverse:b.count};
}
export { verify, replay, parsePatch };
