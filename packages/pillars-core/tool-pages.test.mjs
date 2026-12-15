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

test('Date selection distinguishes personal chart evidence from scheduling and links its worked comparison',async()=>{
 const docs=new URL('../../docs/',import.meta.url);
 const {['date-selection']:dates,timing,relationship}=await buildToolPages(docs,{write:false});
 const guide=await readFile(new URL('date-review-guide.html',docs),'utf8');
 assert.match(dates,/<button type="button" id="clear-date-birth" disabled>Clear birth chart<\/button>/);
 for(const view of [timing,relationship])assert.doesNotMatch(view,/id="clear-date-birth"/);
 assert.match(dates,/Without a birth chart, only the schedule is compared/);
 assert.match(dates,/href="date-review-guide[.]html#natal-comparison"/);
 assert.equal(guide.split('id="natal-comparison"').length-1,1);
 assert.match(guide,/href="date-selection[.]html#date-review-panel"/);
 for(const view of [timing,relationship])assert.doesNotMatch(view,/href="date-review-guide[.]html#natal-comparison"/);
});
