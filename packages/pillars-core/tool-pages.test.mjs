import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {test} from 'node:test';
import {buildToolPages} from './build-tool-pages.mjs';

test('Dedicated tool route is generated from the same pinned calculator shell without example birth data',async()=>{
 const docs=new URL('../../docs/',import.meta.url);
 const actual=await buildToolPages(docs,{write:false});
 for(const [name,html] of Object.entries(actual)){
  const tracked=(await readFile(new URL(name+'.html',docs),'utf8')).replace(/\r\n/g,'\n');
  assert.equal(html.replace(/\r\n/g,'\n'),tracked);
  assert.ok(html.includes('data-tool-view="'+name+'"'));
  assert.doesNotMatch(html,/id="birth-date"[^>]*value="\d/);
  if(name!=='timing')assert.match(html,new RegExp('href="'+name+'\\.html" aria-current="page"'));
 }
});
