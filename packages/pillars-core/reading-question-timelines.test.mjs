import test from 'node:test';
import assert from 'node:assert/strict';
import {integratedQuestionTimeline} from './integrated-reading-timeline.mjs';
import {comparePersonalTimingObservations} from './timing-analysis.mjs';
const zone='Asia/Seoul',birth={birthDate:'1994-03-09',birthTime:'10:10',zone};
const at=date=>({date,time:'12:00',zone});
test('the same 48 hours contain different overlaps for three distinct readings',()=>{
 const x=comparePersonalTimingObservations(birth,at('2025-04-19'),at('2025-04-21'),{direction:'reverse'});
 const expected={'career-transition':[48,12],'resource-commitment':[12,36],'family-boundaries':[12,12]};
 for(const [id,hours] of Object.entries(expected)){
  const t=x.questionReadings[id].timeline;
  assert.equal(t.id,id);assert.equal(t.elapsedMs,172800000);assert.equal(t.status,'checked-evidence');
  assert.deepEqual(t.directions.map(d=>d.totals.observedMs/3600000),hours);
  for(const direction of t.directions)assert.equal(Object.values(direction.totals).reduce((sum,ms)=>sum+ms,0),t.elapsedMs);
  assert.ok(Object.values(t.uncheckedDurationMs).every(ms=>ms===0));
 }
 assert.equal(x.careerReading.timeline,x.questionReadings['career-transition'].timeline);
 const resource=x.questionReadings['resource-commitment'].timeline;
 assert.ok(resource.directions[0].intervals.some(s=>s.caution.sources.some(f=>f.factor==='fixed-obligations')));
 const family=x.questionReadings['family-boundaries'].timeline;
 assert.ok(family.directions[0].intervals.some(s=>s.caution.sources.some(f=>f.factor==='expectations')));
});
test('a withheld Daeun is counted once per interval and cannot erase confirmed overlaps',()=>{
 const x=comparePersonalTimingObservations(birth,at('2025-04-19'),at('2025-04-21'));
 const t=x.questionReadings['resource-commitment'].timeline;
 assert.equal(t.uncheckedDurationMs.daeun,172800000);
 assert.equal(t.uncheckedDurationMs.ilun,0);
 assert.ok(t.directions.some(d=>d.totals.observedMs>0));
 // In this chart the known calendar either supplies the pair or rules it out.
 // A separate one-hour path proves that a genuinely needed Daeun stays unknown.
 const forced=integratedQuestionTimeline({id:'resource-commitment',spans:[{
  startUtc:'2025-04-19T03:00:00.000Z',endExclusiveUtc:'2025-04-19T04:00:00.000Z',elapsedMs:3600000,
  unknown:[{level:'daeun',slot:'visible'},{level:'daeun',slot:'principal'}],
  evidence:[{id:'fixed-obligations',lane:'check',role:{id:'direct-officer',stem:'Sin'},origins:[{level:'ilun',slot:'principal'}]}],
 }]},x.questionReadings['resource-commitment'].before);
 assert.equal(forced.uncheckedDurationMs.daeun,3600000);
 assert.equal(forced.directions[0].totals.unresolvedMs,3600000);
 assert.equal(forced.directions[1].totals.ruledOutMs,3600000);

 assert.ok(t.directions.every(d=>!d.intervals.some(s=>[...s.support.sources,...s.caution.sources].some(src=>src.origins.some(origin=>origin.level==='daeun')))));
 assert.equal(integratedQuestionTimeline({id:'resource-commitment',spans:[]},x.questionReadings['family-boundaries'].before),null);
 const noPath=integratedQuestionTimeline({id:'resource-commitment',spans:[]},x.questionReadings['resource-commitment'].before);
 assert.equal(noPath.reason,'continuous-timing-not-checked');
});
test('resource and family timeline totals use elapsed time across 47- and 49-hour civil weekends',()=>{
 const ny=date=>({date,time:'12:00',zone:'America/New_York'});
 for(const [start,end,hours] of [
  ['2024-03-09','2024-03-11',47],['2024-11-02','2024-11-04',49],
 ]){
  const c=comparePersonalTimingObservations(birth,ny(start),ny(end),{direction:'reverse'});
  assert.equal((Date.parse(c.after.utc)-Date.parse(c.before.utc))/3600000,hours);
  for(const id of ['resource-commitment','family-boundaries']){
   const t=c.questionReadings[id].timeline;
   assert.equal(t.status,'checked-evidence');
   assert.equal(t.elapsedMs/3600000,hours);
   for(const direction of t.directions){
    assert.equal(Object.values(direction.totals).reduce((a,b)=>a+b,0),t.elapsedMs);
    assert.equal(direction.intervals.reduce((a,b)=>a+b.elapsedMs,0),t.elapsedMs);
   }
  }
 }
});

test('explicit late-Rat moves the occupied daily overlap without changing total elapsed time',()=>{
 const x=comparePersonalTimingObservations({...birth,dayRule:'late-rat'},at('2025-04-19'),at('2025-04-21'),{direction:'reverse'});
 const expected={'career-transition':[48,11],'resource-commitment':[13,35],'family-boundaries':[13,11]};
 for(const [id,hours] of Object.entries(expected)){
  const t=x.questionReadings[id].timeline;
  assert.equal(t.elapsedMs,172800000);
  assert.deepEqual(t.directions.map(d=>d.totals.observedMs/3600000),hours);
  assert.ok(t.directions.every(d=>Object.values(d.totals).reduce((a,b)=>a+b,0)===t.elapsedMs));
 }
});
