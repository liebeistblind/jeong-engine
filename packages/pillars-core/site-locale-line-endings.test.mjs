import assert from 'node:assert/strict';
import {test} from 'node:test';
import {mkdtemp,readFile,writeFile,rm} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,sep} from 'node:path';
import {pathToFileURL} from 'node:url';
import {localePublicationTags,localeShardFingerprint} from './site-locale-publication.mjs';

test('Published locale shards retain the same pins on Windows and Linux checkouts',async()=>{
 const source=new URL('../../docs/',import.meta.url);
 const data=await readFile(new URL('site-locale-data.json',source),'utf8');
 const catalog=JSON.parse(data);
 const shards=[...new Set([...Object.values(catalog.groups),catalog.dynamic].map(v=>v.split('?')[0]))];
 const folder=await mkdtemp(join(tmpdir(),'jeong-locale-eol-'));
 const docs=pathToFileURL(folder+sep);
 try{
  const files=['site-locale.mjs','site-locale-core.mjs','solar-term-display.mjs','site-locale.css','site-locale-data.json',...shards];
  const contents=await Promise.all(files.map(file=>readFile(new URL(file,source),'utf8')));
  const write=async(newline)=>Promise.all(files.map((file,i)=>writeFile(new URL(file,docs),contents[i].replace(/\r?\n/g,newline))));
  await write('\n');
  const linux=await localePublicationTags(docs,catalog.publication.routes);
  assert.match(linux,/site-locale\.mjs\?v=[a-f0-9]{12}/u);
  await write('\r\n');
  assert.equal(await localePublicationTags(docs,catalog.publication.routes),linux);
  const shard=new URL(shards[0],docs);
  const original=await readFile(shard,'utf8');
  assert.equal(localeShardFingerprint(original),localeShardFingerprint(original.replace(/\r\n/g,'\n')));
  await writeFile(shard,original+' ');
  await assert.rejects(localePublicationTags(docs,catalog.publication.routes),/Locale shard does not match its version/u);
 }finally{
  await rm(folder,{recursive:true,force:true});
 }
});
