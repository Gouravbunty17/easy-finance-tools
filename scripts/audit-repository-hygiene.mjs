import fs from "node:fs";
import path from "node:path";
import {execFileSync} from "node:child_process";
const root=path.resolve(process.argv[2]||".");
const tracked=execFileSync("git",["-C",root,"ls-files","-z"],{encoding:"utf8",maxBuffer:16*1024*1024}).split("\0").filter(Boolean);
const rules=[
 ["absolute Windows user path",/(?:[A-Za-z]:[\\/]+Users[\\/]+|[A-Za-z]:[\\/]+Documents and Settings[\\/]+)/i],
 ["absolute Unix user path",/\/(?:Users|home)\/[A-Za-z0-9._-]+\//],
 ["GitHub credential",/\b(?:gh[pousr]_[A-Za-z0-9_]{20,}|github_pat_[A-Za-z0-9_]{20,})\b/],
 ["API credential prefix",/\b(?:sk-(?:proj-|ant-)?[A-Za-z0-9_-]{20,}|(?:sk|rk)_live_[A-Za-z0-9]{16,}|re_[A-Za-z0-9_]{20,}|AKIA[A-Z0-9]{16}|AIza[A-Za-z0-9_-]{30,})\b/],
 ["private key header",/-----BEGIN (?:[A-Z]+ )?PRIVATE KEY-----/],
 ["credential-like assignment",/\b(?:api[_-]?key|access[_-]?token|secret[_-]?key|client[_-]?secret|password)\s*[:=]\s*["'][^"'\s]{12,}["']/i]
];
const findings=[],skipped=[];
for(const file of tracked){
 if(file==="scripts/audit-repository-hygiene.mjs")continue;
 try{
  const full=path.join(root,file),stat=fs.lstatSync(full);
  if(!stat.isFile()||stat.size>10*1024*1024){skipped.push({file,reason:"nonregular or >10 MiB"});continue;}
  const bytes=fs.readFileSync(full);
  if(bytes.includes(0)){skipped.push({file,reason:"binary"});continue;}
  bytes.toString("utf8").split(/\r?\n/).forEach((line,i)=>{
   for(const [type,re] of rules)if(re.test(line))findings.push({file,line:i+1,type});
  });
 }catch{skipped.push({file,reason:"unreadable"});}
}
console.log(JSON.stringify({trackedCount:tracked.length,claudeLocalTracked:tracked.includes(".claude/settings.local.json"),codexTracked:tracked.filter(f=>f.startsWith(".codex/")),findings,skipped},null,2));
