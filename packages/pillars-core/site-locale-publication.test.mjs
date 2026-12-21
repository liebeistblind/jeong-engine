import {createHash} from 'node:crypto';
import test from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp,writeFile,unlink,rmdir} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join,sep} from 'node:path';
import {runInNewContext} from 'node:vm';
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
  for(const name of ['site-locale.mjs','site-locale-core.mjs','solar-term-display.mjs','site-locale.css'])await write(name,name);
  const tags=await localePublicationTags(docs,routes);
  assert.match(tags,/site-locale\.mjs\?v=[a-f0-9]{12}/);
  const original='<html lang="en"><head><title>Example</title></head><body>test</body></html>';
  const pinned=pinSiteLocaleTags(original,tags);
  assert.equal(pinSiteLocaleTags(pinned,tags),pinned);
  assert.equal(pinSiteLocaleTags(pinned,''),original);
  const boot=tags.match(/<script data-site-locale-boot="([a-f0-9]{12})">([^<]+)</);
  assert.ok(boot);
  assert.ok(pinned.indexOf('data-site-locale-boot')<pinned.indexOf('<body>'));
  const simulate=(value,legacy=null,href=null)=>{
   const attrs=new Map(),events=new Map(),head=[],clock=new Map();
   const root={hasAttribute:key=>attrs.has(key),setAttribute:(key,v)=>attrs.set(key,v),removeAttribute:key=>attrs.delete(key)};
   runInNewContext(boot[2],{
    ...(href?{location:{href},URL}:{}),
    localStorage:{getItem:key=>key==='jeong.site.locale'?value:legacy},
    document:{documentElement:root,currentScript:{dataset:{siteLocaleBoot:boot[1]}},addEventListener:(name,fn)=>events.set(name,fn),querySelector:()=>null,head:{append:x=>head.push(x)},createElement:()=>({})},
    setTimeout:(fn,ms)=>(assert.equal(ms,8000),clock.set(1,fn),1),clearTimeout:id=>clock.delete(id),
   });
   return {attrs,events,head,clock};
  };
  const ko=simulate('ko');
  assert.match(ko.attrs.get('data-site-locale-pending'),/한국어/);
  assert.equal(ko.head[0].href,'site-locale-data.json?v='+boot[1]);
  ko.events.get('jeong:site-locale-settled')();
  assert.equal(ko.attrs.has('data-site-locale-pending'),false);
  assert.equal(ko.clock.size,0);
  const share='https://example.test/jeong-engine/timing.html?example=timing-question-two-dates';
  assert.match(simulate('ja','ja',share+'&lang=ko#layered-timing-panel').attrs.get('data-site-locale-pending'),/한국어/);
  assert.match(simulate(null,null,share+'&lang=ja').attrs.get('data-site-locale-pending'),/日本語/);
  assert.equal(simulate('ko','ko',share+'&lang=en').attrs.size,0);
  for(const suffix of ['&lang=ko&lang=ja','&lang=zh','&lang=KO','&lang=ko&example=timing-question-two-dates','&lang=ko&birthDate=2000-01-01']){
   assert.match(simulate(null,'ja',share+suffix).attrs.get('data-site-locale-pending'),/日本語/);
  }
  assert.equal(simulate(null,null,share.replace('/timing.html','/calculator.html')+'&lang=ko').attrs.size,0);
  const ja=simulate(null,'ja');
  assert.match(ja.attrs.get('data-site-locale-pending'),/日本語/);
  ja.clock.get(1)();
  assert.match(ja.attrs.get('data-site-locale-pending'),/読み込めません/);
  ja.events.get('jeong:site-locale-settled')();
  assert.equal(ja.attrs.has('data-site-locale-pending'),false);
  for(const invalid of [null,'en','zh','toString']){
   assert.equal(simulate(invalid).attrs.size,0);
   assert.equal(simulate(invalid).head.length,0);
  }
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