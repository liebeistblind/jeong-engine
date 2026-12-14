import assert from 'node:assert/strict';
import test from 'node:test';
import {readdir,readFile,stat} from 'node:fs/promises';
import {chart,CORE_VERSION} from './index.mjs';

const homepage=new URL('../../docs/',import.meta.url);
const sample={birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul'};
const json=async name=>JSON.parse(await readFile(new URL(name,import.meta.url),'utf8'));

test('Calculator, Lab, package, lockfile and chart report one engine version',async()=>{
 const [pkg,lock,html,lab]=await Promise.all([
  json('package.json'),json('package-lock.json'),readFile(new URL('calculator.html',homepage),'utf8'),
  readFile(new URL('clash-context.html',homepage),'utf8'),
 ]);
 assert.equal(lock.version,pkg.version);
 assert.equal(lock.packages[''].version,pkg.version);
 assert.equal(chart(sample).version,pkg.version);
 assert.equal(CORE_VERSION,pkg.version);
 for(const page of [html,lab]){
  const labels=Array.from(page.matchAll(/<span id="core-version">([^<]+)<\/span>/g),m=>m[1]);
  assert.deepEqual(labels,['CORE '+CORE_VERSION]);
 }
});

test('Tracked local chapter links, anchors and assets resolve under the Pages subpath',async()=>{
 const names=(await readdir(homepage)).filter(name=>name.endsWith('.html'));
 const pages=new Map(await Promise.all(names.map(async name=>{
  const html=await readFile(new URL(name,homepage),'utf8');
  const ids=new Set(Array.from(html.matchAll(/\sid=["']([^"']+)["']/g),m=>m[1]));
  const refs=Array.from(html.matchAll(/\s(?:href|src)=["']([^"']+)["']/g),m=>m[1]);
  return [name,{ids,refs}];
 })));
 const site='https://example.test/jeong-engine/';
 for(const [name,{refs}] of pages)for(const href of refs){
  if(/^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(href))continue;
  const resolved=new URL(href,new URL(name,site));
  assert.ok(resolved.pathname.startsWith('/jeong-engine/'),name+' uses a project-root-breaking link: '+href);
  const target=decodeURIComponent(resolved.pathname.slice('/jeong-engine/'.length))||'index.html';
  assert.ok((await stat(new URL(target,homepage))).isFile(),name+' points to missing '+target);
  if(resolved.hash&&pages.has(target)){
   assert.ok(pages.get(target).ids.has(decodeURIComponent(resolved.hash.slice(1))),name+' points to missing anchor '+href);
  }
 }
});
