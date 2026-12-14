import test from 'node:test';
import assert from 'node:assert/strict';
import {chart,twelveStageFor,TWELVE_STAGES_PROFILES as profiles} from './index.mjs';
const branches='Ja Chuk In Myo Jin Sa O Mi Sin Yu Sul Hae'.split(' ');
// Literal stage grid (Ja to Hae), checked against the signed-direction convention table.
const table={
 Gap:'1 2 3 4 5 6 7 8 9 10 11 0', Eul:'6 5 4 3 2 1 0 11 10 9 8 7',
 Byeong:'10 11 0 1 2 3 4 5 6 7 8 9', Jeong:'9 8 7 6 5 4 3 2 1 0 11 10',
 Mu:'10 11 0 1 2 3 4 5 6 7 8 9', Gi:'9 8 7 6 5 4 3 2 1 0 11 10',
 Gyeong:'7 8 9 10 11 0 1 2 3 4 5 6', Sin:'0 11 10 9 8 7 6 5 4 3 2 1',
 Im:'4 5 6 7 8 9 10 11 0 1 2 3', Gye:'3 2 1 0 11 10 9 8 7 6 5 4'
};
const ids='growth exposure assuming-a-role establishment peak easing strain closure storage discontinuity formation nurture'.split(' ');
test('both profiles match independent reference rows for all 120 pairs each',()=>{
 for(const [stem,row] of Object.entries(table)){
  const got=branches.map(b=>twelveStageFor(stem,b).id);
  assert.deepEqual(got,row.split(' ').map(n=>ids[Number(n)]));
  assert.equal(new Set(got).size,12);
  const alt=table[stem==='Mu'?'Im':stem==='Gi'?'Gye':stem];
  const water=branches.map(b=>twelveStageFor(stem,b,profiles.waterEarth).id);
  assert.deepEqual(water,alt.split(' ').map(n=>ids[Number(n)]));
  assert.equal(water.every((x,i)=>x===got[i]),!['Mu','Gi'].includes(stem));
 }
 assert.throws(()=>twelveStageFor('constructor','In'),/Unknown stem/);
 assert.throws(()=>twelveStageFor('Gi','constructor'),/Unknown branch/);
 assert.throws(()=>twelveStageFor('Gi','In','invalid'),/Unknown Twelve Stages profile/);
});
test('day-stem anchor, known targets, and unresolved chart positions are explicit',()=>{
 const input={birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul'};
 const got=chart(input).twelveStages;
 assert.equal(got.anchor,'Gye');
 assert.equal(got.views.fireEarth.byPillar.day.id,'growth');
 assert.equal(got.views.fireEarth.byPillar.hour.id,'formation');
 assert.equal(got.views.waterEarth.byPillar.hour.id,'formation');
 assert.equal(chart({...input,birthTime:''}).twelveStages.views.fireEarth.byPillar.hour,null);
 assert.equal(chart({...input,birthDate:'2024-02-04',birthTime:''}).twelveStages,null);
});

test('The convention workshop reproduces all four changed rows and one unchanged day-stem example',()=>{
 const opts={birthTime:'10:10',zone:'Asia/Seoul'};
 const mu=chart({...opts,birthDate:'1994-03-23'}).twelveStages;
 assert.equal(mu.anchor,'Mu');
 const names=Object.entries(mu.views.fireEarth.byPillar).map(([p,v])=>[p,v.branch,v.label,mu.views.waterEarth.byPillar[p].label]);
 assert.deepEqual(names,[
  ['year','Sul','Storage','Assuming a Role'],
  ['month','Myo','Exposure','Closure'],
  ['day','Sin','Strain','Growth'],
  ['hour','Sa','Establishment','Discontinuity'],
 ]);
 const jeong=chart({...opts,birthDate:'1994-03-22'}).twelveStages;
 assert.equal(jeong.anchor,'Jeong');
 for(const [p,stage] of Object.entries(jeong.views.fireEarth.byPillar)){
  assert.equal(jeong.views.waterEarth.byPillar[p].id,stage.id);
 }
});

test('Confirmed day stem keeps only supported stage comparisons when other natal signs vary',()=>{
 for(const birthDate of ['2024-02-04','2024-03-05']){
  const r=chart({birthDate,zone:'Asia/Seoul'});
  assert.equal(r.twelveStages,null);
  const partial=r.confirmedTwelveStages;
  assert.equal(partial.anchor,'Mu');
  for(const key of ['fireEarth','waterEarth']){
   const actual=partial.views[key].byPillar;
   for(const time of ['09:00','18:00']){
    const known=chart({birthDate,birthTime:time,zone:'Asia/Seoul'}).twelveStages.views[key].byPillar;
    for(const p of Object.keys(actual))assert.deepEqual(actual[p],partial.positionStatus[p]==='confirmed'?known[p]:null);
   }
  }
 }
 assert.equal(chart({birthDate:'1994-03-18',dayRule:'late-rat'}).confirmedTwelveStages,null);
});
