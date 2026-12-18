import assert from 'node:assert/strict';
import {test} from 'node:test';
import {analyzeTimingLayers} from './timing-analysis.mjs';
const birth={birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul'};
const st={date:'2010-11-07',time:'00:00',zone:'America/St_Johns'};
test('An actual rollback ends an earlier Ilun occurrence before the next nominal day',()=>{
 const a=analyzeTimingLayers(birth,{...st,fold:'earlier'});
 const b=analyzeTimingLayers(birth,{...st,fold:'later'});
 assert.equal(a.ilunTransitions.entered.status,'clock-repeated');
 assert.equal(b.ilunTransitions.entered.status,'clock-repeated');
 assert.equal(a.ilunCivilObservation.current,'Sin Yu');
 assert.equal(b.ilunCivilObservation.current,'Sin Yu');
 assert.equal(a.ilunCivilObservation.entered.utc,'2010-11-07T02:30:00.000Z');
 assert.equal(a.ilunCivilObservation.next.utc,'2010-11-07T02:31:00.000Z');
 assert.equal(a.ilunCivilObservation.next.after.pillar,'Gyeong Sin');
 assert.equal(a.ilunCivilObservation.elapsedMs,60000);
 for(const slot of ['visible','principal']){
  const trace=a.ilunCivilObservation.next.roleTransition;
  assert.equal(trace.dayStem,'Gye');
  assert.equal(trace.slots[slot].status,'same-relation-new-role');
  assert.equal(trace.slots[slot].before.id,'indirect-resource');
  assert.equal(trace.slots[slot].after.id,'direct-resource');
  const entry=b.ilunCivilObservation.entered.roleTransition.slots[slot];
  assert.equal(entry.before.id,'direct-resource');
  assert.equal(entry.after.id,'indirect-resource');
 }
 assert.equal(b.ilunCivilObservation.entered.utc,'2010-11-07T03:30:00.000Z');
 assert.equal(b.ilunCivilObservation.elapsedMs,86400000);
});

test('A skipped midnight can have an actual day transition but not a nominal 00:00 interpretation',()=>{
 const obs={date:'2018-11-04',time:'01:30',zone:'America/Sao_Paulo'};
 const r=analyzeTimingLayers(birth,obs);
 assert.equal(r.ilunTransitions.entered.status,'clock-gap');
 assert.equal(r.ilunCivilObservation.entered.kind,'clock-change');
 assert.equal(r.ilunCivilObservation.entered.utc,'2018-11-04T03:00:00.000Z');
 assert.equal(r.ilunCivilObservation.elapsedMs,23*60*60*1000);
 assert.equal(r.ilunCivilObservation.entered.roleTransition.status,'compared');
 assert.notEqual(r.ilunCivilObservation.entered.roleTransition.slots.visible.before.id,
  r.ilunCivilObservation.entered.roleTransition.slots.visible.after.id);
 assert.equal(analyzeTimingLayers({...birth,dayRule:'late-rat'},obs).ilunCivilObservation,null);
 assert.equal(analyzeTimingLayers(birth,{date:'2026-03-18',time:'12:00'}).ilunCivilObservation,null);
});

test('The same verified clock change carries a different role for a different natal Day Stem',()=>{
 const clock={...st,fold:'earlier'};
 const a=analyzeTimingLayers(birth,clock).ilunCivilObservation.next;
 const b=analyzeTimingLayers({...birth,birthDate:'1994-03-19'},clock).ilunCivilObservation.next;
 assert.equal(a.utc,b.utc);
 assert.deepEqual(a.before,b.before);
 assert.deepEqual(a.after,b.after);
 assert.equal(b.roleTransition.dayStem,'Gap');
 for(const slot of ['visible','principal']){
  assert.equal(b.roleTransition.slots[slot].before.id,'direct-officer');
  assert.equal(b.roleTransition.slots[slot].after.id,'seven-killings');
  assert.notEqual(a.roleTransition.slots[slot].before.id,b.roleTransition.slots[slot].before.id);
 }
});
