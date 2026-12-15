import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';

const site=new URL('../../docs/',import.meta.url);
const read=path=>readFile(new URL(path,site),'utf8');

test('Result teaching links point to the exact worked chapter sections',async()=>{
 const script=await read('calculator.bundle.js');
 for(const [path,anchor] of [['ilun.html','activation-score'],['hidden-stems.html','month-principal-context'],['ilun.html','changed-rule-evidence'],['relationship-temperature.html','worked'],['relationship-temperature.html','chart-order'],['relationship-temperature.html','mixed-locations'],['relationship-temperature.html','day-role-sources'],['relationship-temperature.html','cross-chart-groups'],['daeun.html','observation-reference'],['wolun.html','next-boundary'],['wolun.html','trio-at-boundary'],['seun.html','role-patterns'],['natal-interactions.html','timing-trios']]){
  assert.ok(script.includes(path+'#'+anchor),'Missing link from bundled UI to '+path);
  const chapter=await read(path);
  assert.equal(chapter.split('id="'+anchor+'"').length-1,1,'Missing or repeated chapter fragment');
 }
});

test('The worked chapters go directly to the tool that owns their results',async()=>{
 for(const [page,tool,anchors] of [
  ['ilun.html','calculator.html',['ilun-layer','daily-calendar-layer']],
  ['ilun.html','timing.html',['layered-timing-panel']],
  ['relationship-temperature.html','relationship.html',['relationship-panel']],
  ['daeun.html','timing.html',['layered-timing-panel']],
  ['wolun.html','timing.html',['layered-timing-panel']],
  ['date-review-guide.html','date-selection.html',['date-review-panel']],
 ]){
  const [source,destination]=await Promise.all([read(page),read(tool)]);
  for(const id of anchors){
   assert.ok(source.includes('href="'+tool+'#'+id+'"'),page+' does not link to '+tool+'#'+id);
   assert.equal(destination.split('id="'+id+'"').length-1,1,'Missing or repeated destination: '+id);
  }
 }
});

test('The Ilun chapter documents the explicitly local-noon today shortcut',async()=>{
 const calc=await read('calculator.html'),source=await read('ilun.html');
 assert.ok(calc.includes('id="use-today-ilun"'));
 assert.ok(calc.includes('Calculate today at local noon'));
 assert.ok(source.includes('<b>Calculate today at local noon</b>'));
 assert.ok(source.includes('February 29 in New York'));
});

test('The month-boundary lesson separates role examples and points to their exact explanations',async()=>{
 const [month,roles]=await Promise.all([read('wolun.html'),read('ten-gods.html')]);
 const worked=month.split('id="next-boundary"')[1]?.split('</section>')[0]??'';
 assert.match(worked,/Water still restrains Fire/);
 assert.match(worked,/Water generating Wood/);
 for(const id of ['direct-wealth','indirect-wealth','hurting-officer','eating-god']){
  assert.ok(worked.includes('href="ten-gods.html#'+id+'"'));
  assert.equal(roles.split('id="'+id+'"').length-1,1);
 }
});

test('The Daeun worked example keeps the age-matched decade distinct from the chosen reference',async()=>{
 const source=await read('daeun.html');
 const worked=source.split('id="observation-reference"')[1]?.split('</section>')[0]??'';
 assert.match(worked,/period 3 as the decade containing the observation/);
 assert.match(worked,/comparison still uses period 2/);
 assert.match(worked,/without a complete birth clock/i);
});

test('The longer-flow lesson links both Ten Gods examples and the timing comparison',async()=>{
 const [lesson,gods,timing]=await Promise.all([read('seun.html'),read('ten-gods.html'),read('timing.html')]);
 const worked=lesson.split('id="role-patterns"')[1]?.split('</section>')[0]??'';
 assert.match(worked,/both give/);
 assert.match(worked,/Earth restrains Water/);
 assert.match(worked,/not a same-placement repeat/);
 assert.ok(worked.includes('href="timing.html#layered-timing-panel"'));
 assert.ok(timing.includes('id="layered-timing-panel"'));
 for(const id of ['direct-officer','seven-killings']){
  assert.ok(worked.includes('href="ten-gods.html#'+id+'"'));
  assert.equal(gods.split('id="'+id+'"').length-1,1);
 }
});
