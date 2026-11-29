import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { validateInventory,parseTree,referencePaths,gitBlobSha } from './audit.mjs';
const rows=JSON.parse(readFileSync(new URL('./inventory.json',import.meta.url),'utf8')).repositories;
test('complete unique 68-repository inventory and 55 roles',()=>assert.equal(validateInventory(rows).length,68));
test('missing, duplicate and unsafe repository entries fail closed',()=>{
 assert.throws(()=>validateInventory(rows.slice(1)));
 assert.throws(()=>validateInventory([...rows.slice(0,67),rows[0]]));
 assert.throws(()=>validateInventory([{...rows[0],name:'../escape'},...rows.slice(1)]));
 assert.throws(()=>validateInventory([{...rows[0],branch:'other'},...rows.slice(1)]));
});
test('tree parser keeps exact paths and refuses malformed entries',()=>{
 const sha='a'.repeat(40);
 assert.deepEqual(parseTree('100644 blob '+sha+'\tpath with space\0'),[{mode:'100644',type:'blob',sha,path:'path with space'}]);
 assert.throws(()=>parseTree('bad\0'));
});
test('reference paths allow only explicit source paths; never execute or import role code',()=>{
 assert.deepEqual(referencePaths('role',['agent/agent.manifest.json','prompts/system.md','prompts/../evil','../../README.md','src/index.ts']),['agent/agent.manifest.json','prompts/system.md']);
 assert.deepEqual(referencePaths('backend',['prompts/system.md','src/main.ts']),['src/main.ts']);
});
test('git blob digest uses byte length and git object header',()=>assert.equal(gitBlobSha(Buffer.from('test content\n')),'d670460b4b4aece5915caf5c68d12f560a9fe3e4'));
