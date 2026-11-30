import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';

const owner = 'Agents-Foundry';
const inventoryUrl = new URL('./inventory.json', import.meta.url);
const kinds = new Set(['experience','organization','documentation','infrastructure','backend','shared','frontend','role']);
export function validateInventory(rows) {
  if (!Array.isArray(rows) || rows.length !== 68) throw new Error('Expected exactly 68 legacy repositories');
  const names = new Set(), ids = new Set();
  for (const row of rows) {
    if (!/^legacy-aief-[a-z0-9-]+$/.test(row.name) || !/^\d+$/.test(row.id) ||
        row.branch !== 'main' || !kinds.has(row.kind) || names.has(row.name) || ids.has(row.id))
      throw new Error('Invalid or duplicate inventory row');
    names.add(row.name); ids.add(row.id);
  }
  if (rows.filter(r => r.kind === 'role').length !== 55) throw new Error('Expected 55 role repositories');
  return rows;
}
export function parseTree(value) {
  return value.split('\0').filter(Boolean).map(line => {
    const match = /^(\d{6}) (blob|commit) ([0-9a-f]{40})\t([\s\S]+)$/.exec(line);
    if (!match) throw new Error('Unexpected git tree entry');
    return { mode:match[1], type:match[2], sha:match[3], path:match[4] };
  });
}
export function referencePaths(kind, paths) {
  const allowed = new Set(['README.md','LICENSE']);
  if (kind === 'role') for (const p of ['agent/agent.manifest.json','prompts/system.md','prompts/plan.md','prompts/build.md','prompts/review.md','prompts/audit.md','tools/README.md','workflows/README.md','evals/README.md']) allowed.add(p);
  if (kind === 'experience') for (const p of ['src/app/core/data/mock-agents.ts','src/app/core/data/templates.ts','src/app/core/data/mock-workspace.ts','src/app/core/constants/agent-assets.ts','src/app/core/services/agent-chain.service.ts','src/app/core/services/auth.service.ts','src/app/core/services/workspace.service.ts','src/app/core/services/billing.service.ts','public/agent-portraits-ai-studio/README.md','public/agent-portraits-ai-unique/README.md']) allowed.add(p);
  if (kind === 'organization') allowed.add('profile/README.md');
  if (kind === 'documentation') for (const p of ['docs/platform/introduction.md','docs/agents/fronto.md','docs/agents/backo.md','docs/agents/designo.md','docs/agents/devopsy.md','docs/agents/testo.md']) allowed.add(p);
  if (['backend','shared','infrastructure','frontend'].includes(kind)) for (const p of ['src/main.ts','src/index.ts','package.json','architecture/ARCHITECTURE.md','docs/OVERVIEW.md','docs/API.md','docs/DEPLOYMENT.md','docs/ENVIRONMENTS.md']) allowed.add(p);
  return paths.filter(p => allowed.has(p)).sort();
}
export function gitBlobSha(bytes) {
  return createHash('sha1').update(Buffer.from('blob '+bytes.length+'\0')).update(bytes).digest('hex');
}
const git = (args, cwd) => execFileSync('git', ['-c','core.hooksPath=/dev/null','-c','protocol.file.allow=never',...args], {
  cwd, timeout:90000, maxBuffer:16*1024*1024, env:{...process.env,GIT_TERMINAL_PROMPT:'0',GIT_CONFIG_NOSYSTEM:'1',GIT_CONFIG_GLOBAL:'/dev/null'}
});
async function metadata(row) {
  const headers = {Accept:'application/vnd.github+json','User-Agent':'agents-foundry-legacy-audit'};
  if(process.env.GH_TOKEN) headers.Authorization='Bearer '+process.env.GH_TOKEN;
  const response=await fetch('https://api.github.com/repos/'+owner+'/'+row.name,{headers,signal:AbortSignal.timeout(30000),redirect:'error'});
  if(!response.ok) throw new Error('Repository metadata unavailable: '+row.name+' ('+response.status+')');
  const data=await response.json();
  if(String(data.id)!==row.id || data.full_name.toLowerCase()!==(owner+'/'+row.name).toLowerCase() || data.archived!==true || data.visibility!=='public' || data.default_branch!==row.branch) throw new Error('Repository identity/state mismatch: '+row.name);
}
export async function audit(output) {
  const rows=validateInventory(JSON.parse(readFileSync(inventoryUrl,'utf8')).repositories);
  const dest=resolve(output);
  if(existsSync(dest)) throw new Error('Output must not already exist');
  const tmp=mkdtempSync(join(tmpdir(),'af-legacy-'));
  try {
    const records=[];
    mkdirSync(dest,{recursive:true});
    for(const row of rows){
      await metadata(row);
      const checkout=join(tmp,row.name);
      git(['clone','--quiet','--depth=1','--no-checkout','--branch',row.branch,'https://github.com/'+owner+'/'+row.name+'.git',checkout],tmp);
      const commit=git(['rev-parse','HEAD'],checkout).toString().trim();
      if(!/^[0-9a-f]{40}$/.test(commit)) throw new Error('Invalid commit');
      const files=parseTree(git(['ls-tree','-r','-z','HEAD'],checkout).toString('utf8'));
      const map=new Map(files.map(f=>[f.path,f]));
      const selected=referencePaths(row.kind,files.map(f=>f.path));
      const references=[];
      let role=null;
      for(const path of selected){
        const entry=map.get(path);
        if(entry.type!=='blob' || !['100644','100755'].includes(entry.mode)) throw new Error('Unsafe reference type: '+row.name+'/'+path);
        const bytes=git(['show','HEAD:'+path],checkout);
        if(bytes.length>1024*1024||gitBlobSha(bytes)!==entry.sha) throw new Error('Reference integrity failure: '+row.name+'/'+path);
        const text=new TextDecoder('utf-8',{fatal:true}).decode(bytes);
        const target=join(dest,'references',row.name,path);
        mkdirSync(resolve(target,'..'),{recursive:true});
        writeFileSync(target,bytes,{flag:'wx'});
        references.push({path,sha:entry.sha,bytes:bytes.length});
        if(path==='agent/agent.manifest.json'){
          const m=JSON.parse(text);
          if(typeof m.id!=='string'||typeof m.roleTitle!=='string'||typeof m.status!=='string') throw new Error('Malformed legacy role: '+row.name);
          role={id:m.id,roleTitle:m.roleTitle,status:m.status,version:m.version,category:m.category,capabilityCount:Array.isArray(m.capabilities)?m.capabilities.length:null,toolCount:Array.isArray(m.tools)?m.tools.length:null,workflowCount:Array.isArray(m.workflows)?m.workflows.length:null,qualification:'UNREVIEWED_LEGACY_REFERENCE'};
        }
      }
      if(row.kind==='role'&&!role) throw new Error('Missing legacy role manifest: '+row.name);
      records.push({...row,commit,files,references,role});
      rmSync(checkout,{recursive:true,force:true});
      console.log('Audited '+row.name+' @ '+commit+' ('+files.length+' files, '+references.length+' references)');
    }
    const roleIds=records.filter(r=>r.role).map(r=>r.role.id);
    if(new Set(roleIds).size!==55) throw new Error('Duplicate legacy role identities');
    writeFileSync(join(dest,'audit.json'),JSON.stringify({schemaVersion:1,generatedAt:new Date().toISOString(),scope:'Archived public source inventory and reference extraction; no executable capability or launch acceptance implied',repositories:records},null,2)+'\n');
    console.log('Verified '+records.length+' archived repository identities and '+roleIds.length+' distinct legacy role manifests.');
  } catch(error) {
    rmSync(dest,{recursive:true,force:true});
    throw error;
  } finally { rmSync(tmp,{recursive:true,force:true}); }
}
if (process.argv[1] && import.meta.url===pathToFileURL(resolve(process.argv[1])).href) {
  if(process.argv[2]==='--check') validateInventory(JSON.parse(readFileSync(inventoryUrl,'utf8')).repositories);
  else if(process.argv[2]) await audit(process.argv[2]);
  else throw new Error('Usage: node legacy-audit/audit.mjs --check | <new-output-directory>');
}
