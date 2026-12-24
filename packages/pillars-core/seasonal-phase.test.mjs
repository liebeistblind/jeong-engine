import assert from 'node:assert/strict';
import test from 'node:test';
import {chart,seasonalPhaseFor,seasonalPhaseState,SEASONAL_PHASE_PROFILE} from './index.mjs';

const phases=['Wood','Fire','Earth','Metal','Water'];
const monthBranches=[['In','Myo'],['Sa','O'],['Chuk','Jin','Mi','Sul'],['Sin','Yu'],['Hae','Ja']];
const stemPairs=[['Gap','Eul'],['Byeong','Jeong'],['Mu','Gi'],['Gyeong','Sin'],['Im','Gye']];
const expected=[
 ['wang','sang','sa','su','hyu'],
 ['hyu','wang','sang','sa','su'],
 ['su','hyu','wang','sang','sa'],
 ['sa','su','hyu','wang','sang'],
 ['sang','sa','su','hyu','wang']
];
test('all 60 phase/month and 120 stem/month combinations follow the independent monthly roster',()=>{
 for(const [i,branches] of monthBranches.entries())for(const branch of branches){
  const states=[];
  for(const [j,stems] of stemPairs.entries()){
   assert.equal(seasonalPhaseState(phases[i],phases[j]),expected[i][j]);
   for(const stem of stems)assert.deepEqual(seasonalPhaseFor(stem,branch),{
    profile:SEASONAL_PHASE_PROFILE,status:'compared',dayStem:stem,monthBranch:branch,dayPhase:phases[j],monthPhase:phases[i],state:expected[i][j]});
   states.push(expected[i][j]);
  }
  assert.equal(new Set(states).size,5);
 }
});
test('a missing anchor is withheld, not a zero or an assumed season',()=>{
 assert.equal(seasonalPhaseState(null,'Wood'),null);
 assert.equal(seasonalPhaseFor('Gap',null).reason,'month-branch-unresolved');
 assert.equal(seasonalPhaseFor(null,'In').reason,'day-stem-unresolved');
 assert.equal(seasonalPhaseFor(null,null).reason,'both-unresolved');
 assert.equal(seasonalPhaseFor('Gap',null).state,null);
});
test('unknown hour preserves a fully agreed day and month seasonal observation, never roots or strength',()=>{
 const b={birthDate:'1994-03-18',zone:'Asia/Seoul'};
 const a=chart({...b,birthTime:'00:10'}),c=chart({...b,birthTime:'10:10'}),unknown=chart(b);
 assert.deepEqual(a.seasonalPhase,c.seasonalPhase);assert.deepEqual(unknown.seasonalPhase,a.seasonalPhase);
 assert.equal(a.seasonalPhase.state,'hyu');assert.equal(unknown.pillars.hour,null);
 assert.notDeepEqual(a.dayStemRoots.byPillar.hour,c.dayStemRoots.byPillar.hour);
 assert.ok(!('strength' in unknown.seasonalPhase));
});
test('before, recorded boundary minute, after and unknown birth clock retain different seasonal availability',()=>{
 const b={birthDate:'1994-04-05',zone:'Asia/Seoul'};
 const before=chart({...b,birthTime:'09:30'}),nominal=chart({...b,birthTime:'09:31'}),after=chart({...b,birthTime:'09:32'}),unknown=chart(b);
 assert.deepEqual([before.seasonalPhase.state,nominal.seasonalPhase.state,after.seasonalPhase.state,unknown.seasonalPhase.state],['su',null,'sang',null]);
 assert.equal(nominal.seasonalPhase.nominalState,'su');
 assert.equal(nominal.seasonalPhase.boundaryUtc,'1994-04-05T00:31:51.806Z');
 assert.equal(nominal.pillars.month.branch,'Myo');assert.equal(after.pillars.month.branch,'Jin');
 assert.equal(unknown.seasonalPhase.reason,'month-branch-unresolved');
});
test('timing overlays cannot recalibrate a natal seasonal observation',()=>{
 const b={birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul'};
 const a=chart(b),c=chart({...b,seunYear:2025,wolunYear:2025,wolunOrdinal:8,ilunDate:'2025-09-20'});
 assert.deepEqual(a.seasonalPhase,c.seasonalPhase);
 assert.deepEqual(a.pillars,c.pillars);
});
