import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile,access} from 'node:fs/promises';
test('every public export has an explicitly packaged real module',async()=>{
 const manifest=JSON.parse(await readFile(new URL('./package.json',import.meta.url),'utf8'));
 assert.ok(manifest.exports&&Array.isArray(manifest.files));
 for(const [name,target] of Object.entries(manifest.exports)){
  assert.equal(typeof target,'string',name);assert.ok(target.startsWith('./'),name);
  assert.ok(manifest.files.includes(target.slice(2)),name+' missing from package files');
  await access(new URL(target,import.meta.url));
 }
});
