import test from 'node:test';
import assert from 'node:assert/strict';
import {chart,cheoneulFor,CHEONEUL_PROFILE} from './index.mjs';
import {dayStemMarkersForChart} from './day-stem-markers.mjs';

const branches='Ja Chuk In Myo Jin Sa O Mi Sin Yu Sul Hae'.split(' ');
// Separate reference in branch order: targets listed by the known target, not by stem.
const reverseReference=[
 ['Eul','Gi'],['Gap','Mu','Gyeong'],['Sin'],['Im','Gye'],[],['Im','Gye'],
 ['Sin'],['Gap','Mu','Gyeong'],['Eul','Gi'],['Byeong','Jeong'],[],['Byeong','Jeong'],
];
test('Cheoneul covers every day stem × target branch under the declared convention',()=>{
 for(const stem of 'Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' ')){
  const rule=cheoneulFor(stem);
  assert.equal(rule.profile,CHEONEUL_PROFILE);
  assert.equal(new Set(rule.branches).size,2);
  branches.forEach((branch,i)=>{
   const [entry]=dayStemMarkersForChart({day:{stem,branch:'Jin'},hour:{branch}});
   assert.equal(entry.byPillar.hour.match,reverseReference[i].includes(stem));
  });
 }
 assert.throws(()=>cheoneulFor('constructor'),/Unknown day stem/);
});
test('Cheoneul keeps actual target positions, including duplicate known branches, and withholds an unknown hour',()=>{
 const input={birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul'};
 const [r]=chart(input).dayStemMarkers;
 assert.deepEqual(r.anchor,{position:'day',stem:'Gye'});
 assert.deepEqual(r.branches,['Myo','Sa']);
 assert.deepEqual(Object.keys(r.byPillar).filter(k=>r.byPillar[k].match),['month','day','hour']);
 const [partial]=chart({...input,birthTime:''}).dayStemMarkers;
 assert.equal(partial.byPillar.hour,null);
 assert.equal(chart({...input,birthDate:'2024-02-04',birthTime:''}).dayStemMarkers,null);
});
