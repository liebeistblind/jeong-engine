import {createHash} from 'node:crypto';
import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,writeFile,unlink,rmdir} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,sep} from 'node:path';
import {pathToFileURL} from 'node:url';
import {localePublicationTags,pinSiteLocaleTags} from './site-locale-publication.mjs';

test('publish the shared picker only with exact route/locale coverage and all assets',async()=>{
 const dir=await mkdtemp(join(tmpdir(),'jeong-site-locale-')),docs=pathToFileURL(dir+sep);
 const assets=new Set(),write=async(name,value)=>{assets.add(name);await writeFile(new URL(name,docs),value);};
 try{
  const routes=['calculator.html','index.html'];
  assert.equal(await localePublicationTags(docs,routes),'');
  await write('site-locale-data.json',JSON.stringify({publication:{status:'draft'}}));
  assert.equal(await localePublicationTags(docs,routes),'');
  const publication={status:'verified',routes:['index.html'],languages:['en','ko','ja'],staticMissing:0,browserMatrix:'verified'};
  await write('site-locale-data.json',JSON.stringify({publication}));
  await assert.rejects(()=>localePublicationTags(docs,routes),/coverage/);
  publication.routes=['index.html','calculator.html'];
  await write('site-locale-data.json',JSON.stringify({publication}));
  await assert.rejects(()=>localePublicationTags(docs,routes),{code:'ENOENT'});
  for(const name of ['site-locale.mjs','site-locale-core.mjs','site-locale.css'])await write(name,name);
  const tags=await localePublicationTags(docs,routes);
  assert.match(tags,/site-locale\.mjs\?v=[a-f0-9]{12}/);
  const original='<html lang="en"><head><title>Example</title></head><body>test</body></html>';
  const pinned=pinSiteLocaleTags(original,tags);
  assert.equal(pinSiteLocaleTags(pinned,tags),pinned);
  assert.equal(pinSiteLocaleTags(pinned,''),original);
  await write('site-locale.css','changed content');
  assert.notEqual(await localePublicationTags(docs,routes),tags);
  const payload=JSON.stringify({both:{Hello:['안녕하세요','こんにちは']}});
  const pin=createHash('sha256').update(payload).digest('hex').slice(0,12);
  const group={home:'site-locale-home.json?v='+pin};
  const pages={'index.html':'home','calculator.html':'home'};
  await write('site-locale-data.json',JSON.stringify({publication,groups:group,pages}));
  await assert.rejects(()=>localePublicationTags(docs,routes),{code:'ENOENT'});
  await write('site-locale-home.json',payload);
  assert.match(await localePublicationTags(docs,routes),/data-site-locale-runtime/);
  await write('site-locale-home.json',payload+' ');
  await assert.rejects(()=>localePublicationTags(docs,routes),/does not match its version/);
 }finally{for(const name of assets)await unlink(new URL(name,docs));await rmdir(dir);}
});