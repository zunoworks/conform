import {spawnSync} from 'node:child_process';
import {readFileSync,lstatSync,realpathSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {isAbsolute,relative,resolve,sep} from 'node:path';

export function confined(dir,path) {
  const rel=relative(dir,path);
  if (!rel || rel.split(sep).some(part=>part.startsWith('.')||/[:\x00-\x1f]/.test(part))) return false;
  let p=dir;
  for (const part of rel.split(sep)){
    p=resolve(p,part);
    if (lstatSync(p).isSymbolicLink()) return false;
  }
  const st=lstatSync(path);
  return st.isFile() && st.nlink===1 && !relative(dir,realpathSync(path)).startsWith('..');
}

export function checkMedia(dir,path) {
  // Decode before inspecting the XML declaration. Never load external DTDs.
  try {
    const raw=readFileSync(path);
    const xml=new TextDecoder('utf-8',{fatal:true}).decode(raw);
    if (/\0|<!ENTITY|<!DOCTYPE(?!\s+(?:fcpxml|xmeml)\s*>)|<\?xml\s+[^?]*encoding\s*=\s*['"](?!utf-8['"])/i.test(xml)) return false;
    const result=spawnSync('/usr/bin/xsltproc',['--novalid','--nonet','--nowrite','--nomkdir',
      fileURLToPath(new URL('./media.xsl',import.meta.url)),'-'],{input:raw,encoding:'utf8',timeout:15000,maxBuffer:4194304});
    if(result.status!==0) return false;
    for(const line of result.stdout.split('\n')){
      if(!line) continue;
      if(line.trim()!==line || /[\\?#\x00-\x1f\u200b\ufeff]/.test(line))return false;
      let dest=line;
      if (/^file:\/\/(?:localhost)?\//i.test(line)) dest=fileURLToPath(line);
      else if (/^[a-z][\w+.-]*:/i.test(line) || line.includes('%'))return false;
      if (dest.split('/').includes('..') || /%[A-Fa-f0-9]{2}/.test(dest))return false;
      if(!confined(dir,isAbsolute(dest)?dest:resolve(dir,dest)))return false;
    }
    return true;
  } catch {return false;}
}
