import test from 'node:test';
import assert from 'node:assert/strict';
import {comparePersonalTimingObservations as compare} from './timing-analysis.mjs';
const zone='Asia/Seoul';
const birth={birthDate:'1994-03-18',birthTime:'',zone,dayRule:'late-rat'};
const first={date:'2024-07-08',time:'22:00',zone};
const second={date:'2024-07-09',time:'00:01',zone};
test('each feasible Day Stem explains both occupied periods without confirming either stem or altering elapsed time',()=>{
 const {occupied}=compare(birth,first,second).ilunBetween;
 assert.equal(occupied.dayStem,null);
 assert.deepEqual(occupied.segments.map(r=>[r.pillar,r.elapsedMs]),[['Gye Yu',3600000],['Gap Sul',3660000]]);
 assert.ok(occupied.segments.every(r=>r.visible===null&&r.principal===null));
 assert.deepEqual(occupied.conditionalRoles.map(({dayStem,periods})=>[dayStem,periods.map(r=>[r.visible.id,r.principal.id])]),[
  ['Gye',[['peer','indirect-resource'],['hurting-officer','direct-officer']]],
  ['Gap',[['direct-resource','direct-officer'],['peer','indirect-wealth']]],
 ]);
 assert.ok(occupied.conditionalRoles.every(path=>path.periods.every((row,i)=>row.startUtc===occupied.segments[i].startUtc)));
});
test('uncertain corrections or an already confirmed birth stem do not create conditional paths',()=>{
 for(const person of [{...birth,birthLongitude:127},{...birth,birthTime:'10:10'},{...birth,dayRule:'midnight'}]){
  assert.equal(compare(person,first,second).ilunBetween.occupied?.conditionalRoles,undefined);
 }
});
test('one occupied pillar supports both natal options, without assigning time to a terminal switch',()=>{
 const noChange=compare(birth,first,{...first,time:'22:42'}).ilunBetween;
 const terminal=compare(birth,first,{...first,time:'23:00'}).ilunBetween;
 assert.equal(noChange.events.length,0);
 assert.equal(terminal.events.length,1);
 assert.notEqual(terminal.startPillar,terminal.endPillar);
 for(const [view,elapsed] of [[noChange,2520000],[terminal,3600000]]){
  assert.deepEqual(view.occupied.segments.map(r=>[r.pillar,r.elapsedMs]),[['Gye Yu',elapsed]]);
  assert.deepEqual(view.occupied.conditionalRoles.map(path=>[path.dayStem,path.periods.length,path.periods[0].visible.id]),[
   ['Gye',1,'peer'],['Gap',1,'direct-resource'],
  ]);
 }
 const zero=compare(birth,first,first).ilunBetween;
 assert.deepEqual(zero.occupied.segments,[]);
 assert.equal(zero.occupied.conditionalRoles,undefined);
});
test('historical Kolkata skips nonexistent midnight but leaves exact elapsed pieces',()=>{
 const person={...birth,birthTime:'10:10',dayRule:'midnight'},zone='Asia/Kolkata';
 const a={date:'1905-12-31',time:'23:59',zone},b={date:'1906-01-01',time:'00:10',zone};
 const v=compare(person,a,b).ilunBetween;
 assert.deepEqual(v.events.map(r=>r.utc),['1905-12-31T18:38:50.000Z']);
 assert.deepEqual(v.occupied.segments.map(r=>r.elapsedMs),[60000,70000]);
});
