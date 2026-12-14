import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';

const docs=new URL('../../docs/',import.meta.url);

for(const page of ['calculator','clash-context']){
 test(page+' markup asks for the exact tracked stylesheet instead of a prior cached copy',async()=>{
  const [html,css]=await Promise.all(['html','css'].map(ext=>readFile(new URL(page+'.'+ext,docs),'utf8')));
  const digest=createHash('sha256').update(css.replace(/\r\n/g,'\n')).digest('hex').slice(0,12);
  const re=new RegExp('href="'+page+'\\.css\\?v=([a-z0-9]+)"','g');
  assert.deepEqual(Array.from(html.matchAll(re),m=>m[1]),[digest]);
 });
}
