import test from 'node:test';import assert from 'node:assert/strict';
import {reviewCandidateDates} from './date-review.mjs';
import {restoreOccupiedGroupWindow} from './date-occupied-group-collector.mjs';
import {occupiedGroupNecessity as apply,occupiedGroupNecessityFor} from './date-occupied-group-necessity.mjs';
const birth=(birthDate,birthTime='10:10',dayRule='midnight')=>({birthDate,birthTime,dayRule,zone:'Asia/Seoul',daeunDirection:'forward'});
const run=(b,date,opts={})=>{const r=reviewCandidateDates(b,{start:date,end:date,zone:'Asia/Seoul',time:'22:00',windowEnd:'02:00',endDayOffset:1,...opts});return restoreOccupiedGroupWindow(r.rows[0].occupiedGroupWindow,r.occupiedGroupEvidence);};
const find=(v,id,phase)=>v.groups.find(g=>g.id===id&&g.phase===phase);
test('same Fire meeting occupies all four hours despite complete route-source handoff',()=>{
 const v=apply(run(birth('1994-03-18'),'2024-07-06')),g=find(v,'seasonal-meeting','Fire');assert.ok(g.timingCompletionThroughout);assert.deepEqual(g.commonCheckedRoutesThroughout,[]);assert.equal(g.unchangedCheckedRouteThroughout,false);
 assert.deepEqual(g.checkedRequirementChanges.map(x=>[x.before,x.after]),[[['ilun'],['daeun']],[['daeun'],['daeun','wolun']]]);
 assert.equal(g.levelDurations.ilun.globallyRequiredMs,4807101);
 assert.equal(g.levelDurations.daeun.globallyRequiredMs,9592899);
 assert.equal(g.levelDurations.wolun.globallyRequiredMs,7200000);
 for(const x of Object.values(g.levelDurations))assert.equal(Object.values(x).reduce((a,b)=>a+b,0),14400000);
});
test('the Water group remains complete, and incoming Ilun makes Wolun optional without erasing its continuous route',()=>{
 const v=apply(run(birth('1994-01-07','00:10'),'2024-08-11')),g=find(v,'three-harmony','Water');
 assert.equal(g.unchangedCheckedRouteThroughout,true);assert.deepEqual(g.commonCheckedRoutesThroughout,['daeun/Jin|wolun/Sin','seun/Jin|wolun/Sin']);
 assert.deepEqual(g.checkedRequirementChanges.map(x=>[x.before,x.after]),[[['wolun'],[]]]);
 assert.equal(g.levelDurations.wolun.globallyRequiredMs,7200000);assert.equal(g.levelDurations.wolun.alternativeMs,7200000);
});
test('unknown natal Hour withholds necessity even when the physical group is observed across the booking',()=>{
 const v=apply(run(birth('1994-03-18','','late-rat'),'2024-07-01',{time:'10:00',windowEnd:'14:00',endDayOffset:0})),g=find(v,'three-harmony','Fire');
 assert.equal(g.timingCompletionThroughout,false);assert.equal(g.unchangedCheckedRouteThroughout,null);
 for(const x of Object.values(g.levelDurations)){assert.equal(x.unresolvedMs,14400000);assert.equal(x.globallyRequiredMs,0);}
});
test('repeat alternatives retain separate actual duration and no chosen clock or merge',()=>{
 const v=apply(run(birth('1994-03-18'),'2010-11-07',{zone:'America/St_Johns',time:'00:00',windowEnd:'00:05',endDayOffset:0,minimumMinutes:10}));assert.equal(v.status,'conditional-clocks');assert.equal(v.selected,null);
 assert.deepEqual(v.alternatives.map(a=>[a.id,a.window.elapsedMs]),[['earlier-fixed',3900000],['later-fixed',300000]]);
 for(const {window:w} of v.alternatives)for(const g of w.groups)for(const x of Object.values(g.levelDurations))assert.equal(Object.values(x).reduce((a,b)=>a+b,0),w.elapsedMs);
});
test('tampered interval, group duration or conflicting assignment withholds complete necessity output',()=>{
 const w=run(birth('1994-03-18'),'2024-07-06');let a=structuredClone(w);a.slices[1].startUtc=a.slices[0].startUtc;assert.equal(apply(a).reason,'inconsistent-slice');
 a=structuredClone(w);a.groups[0].durations['timing-completion']++;assert.equal(apply(a).reason,'inconsistent-duration');
 a=structuredClone(w);const g=a.slices.flatMap(s=>s.groups).find(g=>g.routes.length);g.routes[0][0].sign='Ja';assert.equal(apply(a).reason,'inconsistent-group-certificate');
});

test('public lazy derivation on compact actual records matches expanded analysis; schedule stays immutable',()=>{
 const r=reviewCandidateDates(birth('1994-03-18'),{start:'2024-07-06',end:'2024-07-06',zone:'Asia/Seoul',time:'22:00',windowEnd:'02:00',endDayOffset:1});
 const before=JSON.stringify(r);const w=r.rows[0].occupiedGroupWindow,e=r.occupiedGroupEvidence;
 assert.deepEqual(occupiedGroupNecessityFor(w,e),apply(restoreOccupiedGroupWindow(w,e)));
 assert.equal(JSON.stringify(r),before);assert.equal(occupiedGroupNecessityFor(w,null).status,'withheld');
 const bad=structuredClone(e);delete bad.records[w.slices[0].recordRef];assert.equal(occupiedGroupNecessityFor(w,bad).status,'withheld');
});
