import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {test} from 'node:test';
import {blankToolBirthInputs,buildToolPages} from './build-tool-pages.mjs';

test('Dedicated tool route is generated from the same pinned calculator shell without example birth data',async()=>{
 const docs=new URL('../../docs/',import.meta.url);
 const actual=await buildToolPages(docs,{write:false});
 for(const [name,html] of Object.entries(actual)){
  const tracked=(await readFile(new URL(name+'.html',docs),'utf8')).replace(/\r\n/g,'\n');
  assert.equal(html.replace(/\r\n/g,'\n'),tracked);
  assert.ok(html.includes('data-tool-view="'+name+'"'));
  for(const id of ['birth-date','birth-time'])assert.match(html,new RegExp('id="'+id+'"[^>]*value=""'));
  if(name!=='timing')assert.match(html,new RegExp('href="'+name+'\\.html" aria-current="page"'));
 }
});

test('Date selection distinguishes personal chart evidence from scheduling and links its worked comparison',async()=>{
 const docs=new URL('../../docs/',import.meta.url);
 const {['date-selection']:dates,timing,relationship}=await buildToolPages(docs,{write:false});
 const guide=await readFile(new URL('date-review-guide.html',docs),'utf8');
 assert.match(dates,/<button type="button" id="clear-date-birth" disabled hidden>Clear birth chart<\/button>/);
 for(const view of [timing,relationship])assert.doesNotMatch(view,/id="clear-date-birth"/);
 assert.ok(dates.indexOf('id="date-birth-options"')<dates.indexOf('id="date-review-form"'));
 assert.match(dates,/Calculate your birth chart to compare personal dates[.]/);
 assert.match(dates,/<button type="submit" disabled>Compare dates with your birth chart<\/button>/);
 assert.match(dates,/<button type="button" id="date-schedule-only">Check schedule only<\/button>/);
 assert.match(dates,/<p id="calc-status" role="status" aria-live="polite"><\/p>/);
 for(const id of ['daeun-options','seun-options','wolun-options','ilun-options']){
  assert.match(timing,new RegExp('<details id="'+id+'">'));
  assert.match(relationship,new RegExp('<details id="'+id+'" hidden>'));
  assert.match(dates,new RegExp('<details id="'+id+'"'+(id==='daeun-options'?'':' hidden')+'>'));
 }
 assert.match(dates,/href="date-review-guide[.]html#natal-comparison"/);
 assert.match(dates,/<a href="date-selection[.]html\?example=date-selection-natal-cues#date-review-panel" target="_blank" rel="noopener">Try a sample date review<\/a>/);
 for(const view of [timing,relationship])assert.doesNotMatch(view,/example=date-selection-natal-cues/);
 assert.equal(guide.split('id="natal-comparison"').length-1,1);
 assert.match(guide,/href="date-selection[.]html#date-review-panel"/);
 for(const view of [timing,relationship])assert.doesNotMatch(view,/href="date-review-guide[.]html#natal-comparison"/);
});

test('Changing calendar sample dates and field order cannot seed the independent tools',()=>{
 const html='<input value="1984-09-03" id="birth-date"><input id="birth-time" value="23:59"><input id="other" value="12:34">';
 assert.equal(blankToolBirthInputs(html),'<input value="" id="birth-date"><input id="birth-time" value=""><input id="other" value="12:34">');
 assert.throws(()=>blankToolBirthInputs(html.replace('id="birth-time"','id="different"')),/birth-time/);
 assert.throws(()=>blankToolBirthInputs(html.replace('value="23:59"','')),/birth-time/);
});

test('Relationship offers an opt-in fictional comparison in a separate tab',async()=>{
 const docs=new URL('../../docs/',import.meta.url);
 const {relationship,timing,'date-selection':dates}=await buildToolPages(docs,{write:false});
 assert.match(relationship,/<a class="theory-link" href="relationship[.]html\?example=relationship-two-cues#relationship-panel" target="_blank" rel="noopener">Try a sample comparison<\/a>/);
 assert.match(relationship,/opens in a new tab[)]\. No birth details needed/);
 assert.match(relationship,/<button type="button" id="relationship-swap" disabled>Swap charts A and B<\/button>/);
 for(const other of [timing,dates])assert.doesNotMatch(other,/id="relationship-swap"/);
 for(const other of [timing,dates])assert.doesNotMatch(other,/example=relationship-two-cues/);
});
test('Timing offers a distinct optional practice reading without filling or replacing the visit',async()=>{
 const docs=new URL('../../docs/',import.meta.url);
 const {relationship,timing,'date-selection':dates}=await buildToolPages(docs,{write:false});
 assert.match(timing,/<a class="theory-link" href="timing[.]html\?example=timing-annual-roles#layered-timing-panel" target="_blank" rel="noopener">Open a practice reading<\/a>/);
 assert.match(timing,/<a class="theory-link" href="timing[.]html[?]example=timing-personal-march-18#layered-timing-panel" target="_blank" rel="noopener">compare two dates with a sample chart<[/]a>/);
 for(const other of [relationship,dates])assert.doesNotMatch(other,/id="timing-practice-entry"/);
});
test('Only the dedicated Timing route offers a manual local-today date control',async()=>{
 const docs=new URL('../../docs/',import.meta.url);
 const {relationship,timing,'date-selection':dates}=await buildToolPages(docs,{write:false});
 assert.match(timing,/<div class="timing-form-actions"><button type="button" id="timing-use-today">Use today's date<\/button><button type="submit">Compare timing layers<\/button><\/div>/);
 for(const other of [relationship,dates])assert.doesNotMatch(other,/id="timing-use-today"/);
});test('Timing can use the birth-chart Daeun direction or explicitly skip it',async()=>{
 const docs=new URL('../../docs/',import.meta.url);
 const {relationship,timing,'date-selection':dates}=await buildToolPages(docs,{write:false});
 assert.match(timing,/id="daeun-sex"/);
 assert.match(timing,/<select name="direction"><option value="">Use birth-chart direction, if set<\/option><option value="skip">Skip Daeun<\/option>/);
 assert.doesNotMatch(relationship,/id="daeun-sex"/);
 assert.match(dates,/id="daeun-sex"/);
 const dateDirection=dates.match(/<details id="daeun-options">[\s\S]*?<\/details>/)?.[0];
 assert.ok(dateDirection);assert.match(dateDirection,/<option value="reverse">Reverse<\/option>/);
 assert.doesNotMatch(dateDirection,/<option value="compare">/);
});

test('Only Timing generates the three supported display languages with English first',async()=>{
 const {relationship,timing,'date-selection':dates}=await buildToolPages(new URL('../../docs/',import.meta.url),{write:false});
 assert.match(timing,/<script type="module" src="timing-locale[.]mjs"><\/script>/u);
 const options=timing.match(/<select id="timing-locale">([\s\S]*?)<\/select>/u)?.[1]??'';
 assert.deepEqual([...options.matchAll(/<option value="([^"]+)"/gu)].map(x=>x[1]),['en','ko','ja']);
 for(const other of [relationship,dates])assert.doesNotMatch(other,/timing-locale/);
});
