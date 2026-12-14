import {test} from 'node:test';
import assert from 'node:assert/strict';
import {chart,hyosinPrincipalFor,HYOSIN_PROFILE} from './index.mjs';
import {pillarPairMarkersForChart,confirmedPillarPairMarkersFor} from './pillar-pair-markers.mjs';
import {commonNatalPositions} from './natal-confirmation.mjs';

const row=list=>list.find(m=>m.id==='hyosin');
test('Eight fixed Hyosin entries are reachable in the valid sixty-pair cycle',()=>{
 const stems='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' ');
 const branches='Ja Chuk In Myo Jin Sa O Mi Sin Yu Sul Hae'.split(' ');
 const hit=[],disagreement=[];
 for(let i=0;i<60;i++){
  const stem=stems[i%10],branch=branches[i%12],pair=stem+' '+branch;
  const fixed=row(pillarPairMarkersForChart({day:{stem,branch}})).byPillar.day.match;
  if(fixed)hit.push(pair);
  if(fixed!==hyosinPrincipalFor(stem,branch).match)disagreement.push(pair);
 }
 assert.equal(row(pillarPairMarkersForChart({})).profile,HYOSIN_PROFILE);
 assert.deepEqual(hit.sort(),['Byeong In','Jeong Myo','Gyeong Jin','Gyeong Sul','Sin Mi','Sin Chuk','Im Sin','Gye Yu'].sort());
 assert.deepEqual(disagreement.sort(),['Gap Ja','Eul Hae','Mu O','Gi Sa'].sort());
});
test('Pillar-local Resource comparison retains evidence independently of the fixed roster',()=>{
 const read=birthTime=>row(chart({birthDate:'1998-03-18',birthTime,zone:'Asia/Seoul'}).pillarPairMarkers);
 const a=read('10:10'),b=read('14:10');
 assert.equal(a.byPillar.hour.match,false);
 assert.deepEqual(a.principalComparison.byPillar.hour,{stem:'Byeong',role:'Direct Resource',match:true});
 assert.equal(b.byPillar.hour.match,true);
 assert.deepEqual(b.principalComparison.byPillar.hour,{stem:'Gi',role:'Indirect Resource',match:true});
 assert.equal(read('').byPillar.hour,null);
 assert.equal(read('').principalComparison.byPillar.hour,null);
});

test('The day-stem Hyosin view fires on Gap day and Eul Hae hour while the legacy lookup does not',()=>{
 const read=birthTime=>row(chart({birthDate:'1998-03-18',birthTime,zone:'Asia/Seoul'}).pillarPairMarkers);
 const a=read('22:10');
 assert.equal(a.dayStemView.anchor,'Gap');
 assert.equal(a.dayStemView.profile,'kr-hyosin-day-stem-indirect-resource@1');
 assert.deepEqual(a.dayStemView.byPillar.hour,{stem:'Im',role:'Indirect Resource',match:true});
 assert.deepEqual(a.principalComparison.byPillar.hour,{stem:'Im',role:'Direct Resource',match:true});
 assert.equal(a.byPillar.hour.match,false);
 assert.equal(read('06:10').dayStemView.byPillar.hour.match,false);
 assert.equal(read('').dayStemView.byPillar.hour,null);
});

test('Partial Hyosin day-stem evidence is independent from both whole-pair rosters',()=>{
 const pair=(stem,branch)=>({stem,branch,pillar:stem+' '+branch});
 const day=pair('Gap','Ja');
 const c=commonNatalPositions([
  {day,year:pair('Eul','Hae')},{day,year:pair('Jeong','Hae')},
 ]);
 const result=confirmedPillarPairMarkersFor(c,hyosinPrincipalFor);
 const mark=result.markers.find(x=>x.id==='hyosin');
 assert.equal(result.positionStatus.year,'ambiguous');
 assert.equal(result.branchStatus.year,'confirmed');
 assert.equal(mark.byPillar.year,null);
 assert.equal(mark.principalComparison.byPillar.year,null);
 assert.deepEqual(mark.dayStemView.byPillar.year,{stem:'Im',role:'Indirect Resource',match:true});
 assert.equal(mark.dayStemView.byPillar.hour,null);
 const a=chart({birthDate:'1994-03-18',dayRule:'late-rat'});
 assert.equal(a.pillarPairMarkers,null);
 const actual=a.confirmedPillarPairMarkers.markers;
 assert.equal(actual.find(x=>x.id==='hyosin').dayStemView,null);
 const scoped=actual.find(x=>x.id==='yangcha').byPillar;
 assert.deepEqual(scoped.year,{status:'out-of-scope'});
 assert.equal(scoped.day,null);
});
