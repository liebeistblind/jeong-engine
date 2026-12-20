import assert from 'node:assert/strict';
import test from 'node:test';
import {comparePersonalTimingObservations} from './timing-analysis.mjs';

const zone='Asia/Seoul',h=3600000;
const birth={birthDate:'1994-03-09',zone,dayRule:'late-rat'};
const at=(date,time='00:00')=>({date,time,zone});
const resolved=(b,a,z)=>comparePersonalTimingObservations(b,a,z).questionReadings['career-transition'].conditionalRootGroups;
const find=report=>report.patterns.find(p=>p.factor==='resources-for-transition'&&p.roleId==='indirect-wealth'&&
 p.grouping.id==='three-harmony'&&p.grouping.signs.includes('In')&&p.tension.signs.includes('In'));

test('the same full possible chart is held fixed, even when two birth alternatives yield the same elapsed time',()=>{
 const result=resolved(birth,at('2025-02-07','12:00'),at('2025-02-09','12:00'));
 assert.equal(result.scope,'without-daeun');assert.equal(result.cases,13);assert.equal(result.elapsedMs,48*h);
 const pattern=find(result); assert.equal(pattern.matchedCases,2);
 assert.deepEqual(pattern.cohorts.map(c=>[c.cases,c.elapsedMs]),[[1,24*h],[1,24*h],[11,0]]);
 assert.deepEqual(pattern.cohorts.slice(0,2).map(c=>c.intervals[0].pair.tensionRoots[0].branch),['Sa','Sin']);
 const shifted=find(resolved(birth,at('2025-02-18'),at('2025-02-19')));
 assert.deepEqual(shifted.cohorts.map(c=>[c.cases,c.elapsedMs]),[[1,23*h],[12,0]]);
 assert.equal(shifted.cohorts[0].intervals[0].pair.tensionRoots[0].branch,'Sin');
});

test('ordinary midnight alternatives are not discarded when the Day Stem is already confirmed',()=>{
 const result=resolved({...birth,dayRule:'midnight'},at('2025-02-08'),at('2025-02-09'));
 assert.equal(result.cases,12);assert.equal(result.elapsedMs,24*h);
 assert.equal(find(result).matchedCases,2);
});

test('short calendar cases do not invent birth charts for recorded, longitude-corrected or unoccupied spans',()=>{
 const first=at('2025-02-08'),second=at('2025-02-09');
 assert.equal(resolved({...birth,birthTime:'10:10'},first,second),null);
 assert.equal(resolved({...birth,birthLongitude:127},first,second),null);
 assert.equal(resolved(birth,first,first),null);
 assert.equal(resolved(birth,first,at('2025-02-18')),null);
});
