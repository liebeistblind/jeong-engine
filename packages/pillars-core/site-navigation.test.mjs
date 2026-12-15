import {readFile} from 'node:fs/promises';
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {buildSiteNavigation,primaryNavigation} from './site-navigation.mjs';

test('Every public page carries the same menu, with only its current location marked',async()=>{
 const docs=new URL('../../docs/',import.meta.url);
 const pages=await buildSiteNavigation(docs,{write:false});
 assert.ok(pages.length>=69);
 for(const name of pages){
  const source=await readFile(new URL(name,docs),'utf8');
  assert.ok(source.includes(primaryNavigation(name)),'Stale navigation: '+name);
 }
});
