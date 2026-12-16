import test from 'node:test';
import assert from 'node:assert/strict';
import {comparePersonalTimingObservations as compare} from './timing-analysis.mjs';
import {solarTimingAtInstant} from './index.mjs';
const zone='Asia/Seoul',birth={birthDate:'1994-03-09',birthTime:'10:10',zone};
const at=date=>({date,time:'12:00',zone});
test('intervening solar months are verified individually; Ipchun changes both levels at one instant',()=>{
 const from=at('2024-01-20'),to=at('2024-04-20');
 const result=compare(birth,from,to);
 const p=result.solarPathBetween;
 assert.equal(p.status,'checked');
 assert.equal(p.spans.length,4);
 assert.deepEqual(p.events.map(e=>e.changed),[['seun','wolun'],['wolun'],['wolun']]);
 assert.notEqual(p.events[0].before.seun,p.events[0].after.seun);
 assert.equal(p.events[1].before.seun,p.events[1].after.seun);
 assert.equal(p.spans.reduce((n,s)=>n+s.elapsedMs,0),Date.parse(p.endUtc)-Date.parse(p.startUtc));
 for(const row of p.spans){
  const ref=solarTimingAtInstant(Date.parse(row.startUtc));
  assert.deepEqual(row.pillars,{seun:ref.seun.pillar.pillar,wolun:ref.wolun.pillar.pillar});
  assert.ok(row.roles.wolun.visible.id);
 }
 assert.equal(p.spans[0].endExclusiveUtc,p.events[0].utc);
 assert.ok(p.events[1].transitions.wolun.outlook);
});
test('a quiet window stays occupied, not an inferred clock or a long unsupported scan',()=>{
 const from=at('2024-03-15'),to=at('2024-03-17');
 const p=compare(birth,from,to).solarPathBetween;
 assert.deepEqual(p.events,[]);
 assert.equal(p.spans.length,1);
 assert.equal(p.spans[0].elapsedMs,172800000);
 assert.equal(compare(birth,from,from).solarPathBetween.reason,'no-elapsed-time');
 assert.equal(compare(birth,from,{...to,time:''}).solarPathBetween.reason,'observation-time-not-entered');
 assert.equal(compare(birth,from,at('2025-05-01')).solarPathBetween.reason,'span-too-long');
});
test('verified solar spans survive an ambiguous birth anchor without supplying Ten Gods',()=>{
 const p=compare({birthDate:'1994-03-18',zone,dayRule:'late-rat'},at('2024-01-20'),at('2024-04-20')).solarPathBetween;
 assert.equal(p.status,'checked');
 assert.equal(p.spans.length,4);
 assert.ok(p.spans.every(row=>['seun','wolun'].every(level=>
  row.roles[level].dayStem===null&&row.roles[level].visible===null&&row.roles[level].principal===null)));
 assert.equal(p.events[0].transitions.wolun.outlook.status,'ambiguous-day-stem');
});
