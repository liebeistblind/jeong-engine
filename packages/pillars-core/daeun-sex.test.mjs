import test from 'node:test';
import assert from 'node:assert/strict';
import {chart} from './index.mjs';

const birth={birthDate:'2000-07-01',birthTime:'10:10',zone:'Asia/Seoul'};
test('traditional Daeun uses all four sex and birth-year polarity combinations only for timing',()=>{
 for(const [birthDate,male,female] of [
  ['2000-07-01','forward','reverse'],
  ['2001-07-01','reverse','forward'],
 ]){
  const input={...birth,birthDate};
  const baseline=chart(input);
  assert.equal(baseline.daeun,null);
  for(const [daeunSex,daeunDirection] of [['male',male],['female',female]]){
   const result=chart({...input,daeunSex});
   assert.deepEqual(result.daeun,chart({...input,daeunDirection}).daeun);
   for(const key of ['pillars','hiddenStems','tenGods','natalInteractions'])assert.deepEqual(result[key],baseline[key]);
  }
 }
 assert.deepEqual(chart({...birth,daeunSex:'male',daeunDirection:'reverse'}).daeun,chart({...birth,daeunDirection:'reverse'}).daeun);
 assert.throws(()=>chart({...birth,daeunSex:'unspecified'}),/Choose Male/);
});

test('Ipchun with an unknown birth clock retains direction per possible birth-year stem',()=>{
 const input={birthDate:'2027-02-04',birthTime:'',zone:'Asia/Seoul'};
 for(const [daeunSex,before,after] of [['male','forward','reverse'],['female','reverse','forward']]){
  const {daeun,pillars}=chart({...input,daeunSex});
  assert.equal(pillars,null);
  assert.equal(daeun.direction,null);
  assert.deepEqual(daeun.conditionalSequences.map(row=>[row.condition,row.yearStemPolarity,row.direction]),[
   ['before','Yang',before],['on-or-after','Yin',after],
  ]);
  for(const row of daeun.conditionalSequences){
   const manual=chart({...input,daeunDirection:row.direction}).daeun.conditionalSequences.find(x=>x.condition===row.condition);
   assert.deepEqual(row.periods,manual.periods);
  }
 }
});

test('a cutover outside Ipchun retains its known direction without choosing a month',()=>{
 const input={birthDate:'2024-03-05',zone:'Asia/Seoul',birthTime:''};
 for(const [daeunSex,direction] of [['male','forward'],['female','reverse']]){
  const {daeun}=chart({...input,daeunSex});
  assert.equal(daeun.direction,direction);
  assert.equal(daeun.status,'chart-unresolved');
  assert.equal(daeun.periods.length,0);
  assert.equal(daeun.conditionalSequences.length,2);
  assert.ok(daeun.conditionalSequences.every(row=>row.direction===direction));
  assert.notEqual(daeun.conditionalSequences[0].monthPillar,daeun.conditionalSequences[1].monthPillar);
 }
});

test('an unresolved day stem away from Ipchun does not block the known Daeun direction',()=>{
 const result=chart({...birth,birthTime:'',dayRule:'late-rat',daeunSex:'male'});
 assert.equal(result.pillars,null);
 assert.equal(result.daeun.direction,'forward');
 assert.equal(result.daeun.dayStemUnavailable,true);
 assert.equal(result.daeun.periods.length,10);
});
