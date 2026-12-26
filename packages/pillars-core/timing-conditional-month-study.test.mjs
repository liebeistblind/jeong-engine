import test from 'node:test';import assert from 'node:assert/strict';
import {prepareTimingConditionalMonthStudy} from './index.mjs';
import {comparePersonalTimingObservations} from './timing-analysis.mjs';
import {extendedIlunCalendarWindow} from './extended-ilun-calendar-window.mjs';
import {prepareConditionalOccupiedRolePaths,prepareConditionalRoleDurationIndex,prepareConditionalRoleIndexDirect} from './timing-conditional-occupied-roles.mjs';
import {queryConditionalDurationConjunction} from './timing-conditional-duration-conjunction.mjs';
const zone='Asia/Seoul',birth={birthDate:'1994-03-18',birthTime:'',zone,dayRule:'late-rat'},a={date:'2024-02-01',time:'12:00',zone},b={date:'2024-03-01',time:'12:00',zone};
test('checked monthly candidate study does not change the legacy short-day scope or guess Daeun',()=>{
 const old=comparePersonalTimingObservations(birth,a,b),v=prepareTimingConditionalMonthStudy(birth,a,b);
 assert.equal(old.ilunBetween.reason,'span-too-long');assert.equal(v.status,'prepared-conditional-month-study');assert.equal(v.candidateCount,13);assert.equal(v.periodCoverage.ilun,v.elapsedMs);assert.equal(v.periodCoverage.daeun,0);assert.equal(v.selectedBirthClock,null);assert.equal(v.countsAreProbabilities,false);assert.ok(Object.isFrozen(v));assert.equal(Object.hasOwn(v,'cases'),false);assert.equal(Object.hasOwn(v,'slices'),false);
 assert.deepEqual(comparePersonalTimingObservations(birth,a,b),old);
});
test('compact monthly query reuses one candidate, actual duration and validates every exact requested path',()=>{
 const v=prepareTimingConditionalMonthStudy(birth,a,b),raw=prepareConditionalOccupiedRolePaths(birth,a,b),idx=prepareConditionalRoleDurationIndex(raw);
 const keys=Object.values(v.mechanisms).flat().map(x=>x.key),sample=[keys[0],keys[1]];
 const conditions=sample.map(path=>({path,minimumMs:60000}));assert.deepEqual(v.query(conditions,60000),queryConditionalDurationConjunction(idx,conditions,60000));assert.equal(v.query([conditions[0],conditions[0]],60000).status,'withheld');assert.equal(v.query([conditions[0],{path:'nonexistent',minimumMs:1}],60000).status,'withheld');
 for(const q of [
  v.query(conditions,0),v.query(conditions,v.elapsedMs+1),v.query([conditions[0],,conditions[1]],1)
 ])assert.equal(q.status,'withheld');
});
test('daily coverage across DST rollback has separate one-minute and return segments on actual UTC time',()=>{
 const start=Date.parse('2010-10-23T12:17:00Z'),end=start+31*86400000+3*3600000,clock={zone:'America/St_Johns',dayRule:'midnight'};
 const v=extendedIlunCalendarWindow(clock,start,end),w=extendedIlunCalendarWindow(clock,start,end,35);
 assert.deepEqual(v,w);assert.equal(v.status,'checked');assert.ok(v.segments.some(s=>s.startUtc==='2010-11-07T02:30:00.000Z'&&s.elapsedMs===60000));assert.ok(v.segments.some(s=>s.startUtc==='2010-11-07T02:31:00.000Z'&&s.elapsedMs===3540000));assert.equal(v.segments.reduce((n,s)=>n+s.elapsedMs,0),end-start);
});
test('inapplicable or unentered observations and unbounded ranges are withheld',()=>{
 assert.equal(prepareTimingConditionalMonthStudy({...birth,birthTime:'10:10'},a,b).status,'withheld');
 assert.equal(prepareTimingConditionalMonthStudy(birth,{...a,time:''},b).status,'withheld');
 assert.equal(prepareTimingConditionalMonthStudy(birth,a,{date:'2024-05-01',time:'12:00',zone}).reason,'conditional-month-window-too-long');
 assert.equal(prepareTimingConditionalMonthStudy(birth,b,a).status,'withheld');
 assert.equal(prepareTimingConditionalMonthStudy({...birth,birthLongitude:127.5},a,b).status,'withheld');
});

import {compactCandidatePathIndex} from './timing-compact-candidate-path-index.mjs';
import {TIMED_NAMED_ROLE_DEFINITIONS} from './timed-named-role-routes.mjs';
test('direct beta accumulator matches complete validated masks without retaining raw slices',()=>{
 const old=prepareConditionalRoleDurationIndex(prepareConditionalOccupiedRolePaths(birth,a,b)),direct=prepareConditionalRoleIndexDirect(birth,a,b);
 assert.deepEqual(compactCandidatePathIndex(direct),compactCandidatePathIndex(old));assert.equal(Object.hasOwn(direct,'slices'),false);assert.equal(direct.periodCoverage.daeun,0);assert.ok(Object.isFrozen(TIMED_NAMED_ROLE_DEFINITIONS)&&TIMED_NAMED_ROLE_DEFINITIONS.every(row=>Object.isFrozen(row)&&row.slice(1).every(Object.isFrozen)));
});
test('monthly unknown-hour shared recurrence cannot satisfy a longer uninterrupted condition',()=>{
 const study=prepareTimingConditionalMonthStudy(birth,a,b),paths=[
 ["Gye","eating-god-controls-seven-killings","month/hidden/principal>ilun/branch/principal","Eul","Gi","Myo","Mi"],
 ["Gye","eating-god-controls-seven-killings","day/hidden/principal>ilun/branch/principal","Eul","Gi","Myo","Mi"]
 ].map(path=>({path:JSON.stringify(path),minimumMs:86400000}));
 const cumulative=study.query(paths,172800000,0),positive=study.query(paths,172800000,86400000),negative=study.query(paths,172800000,86400001);
 assert.equal(cumulative.rows.filter(r=>r.joint).length,12);assert.equal(positive.rows.filter(r=>r.joint).length,12);assert.equal(negative.rows.filter(r=>r.joint).length,0);
 assert.equal(negative.sameCandidatePossible,true);assert.equal(negative.jointPossible,false);assert.equal(negative.rows.filter(r=>r.cumulativeJoint).length,12);
 assert.deepEqual(negative.rows.filter(r=>r.overlapMs>0).map(r=>[r.overlapMs,r.overlapContinuousMs]),Array(12).fill([212400000,86400000]));
 assert.deepEqual(negative.rows.find(r=>r.overlapMs===0).individualContinuousMs,[0,0]);
 assert.equal(study.query(paths,172800000,-1).status,'withheld');assert.equal(study.query(paths,172800000,study.elapsedMs+1).status,'withheld');assert.equal(study.query(paths,172800000,null).status,'withheld');
});
