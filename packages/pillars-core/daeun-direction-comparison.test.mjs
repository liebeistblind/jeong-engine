import assert from 'node:assert/strict';
import test from 'node:test';
import {chart,compareDaeunDirections,daeunPeriodsAtAge} from './index.mjs';

const birth={birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul'};
test('Two directions use the same month and report their own starts and solar terms',()=>{
 const result=compareDaeunDirections({...birth,daeunDirection:'reverse'});
 assert.equal(result.status,'shared-anchor');
 assert.equal(result.birthMonth,chart(birth).pillars.month.pillar);
 assert.equal(result.forward.boundary.name,'Clear and Bright');
 assert.equal(result.reverse.boundary.name,'Awakening of Insects');
 assert.equal(result.rows.length,10);
 assert.equal(result.rows[0].forward.pillar.pillar,'Mu Jin');
 assert.equal(result.rows[0].reverse.pillar.pillar,'Byeong In');
 for(const side of ['forward','reverse']){
  assert.ok(result.rows[0][side].startsAtAgeYears>0);
  assert.ok(Math.abs(result.rows[1][side].startsAtAgeYears-result.rows[0][side].startsAtAgeYears-10)<1e-10);
 }
});

test('Unknown time keeps separate direction estimates and never combines different birth months',()=>{
 const unknown=compareDaeunDirections({...birth,birthTime:''});
 assert.equal(unknown.status,'shared-anchor');
 assert.equal(unknown.rows[0].forward.startsAtAgeYears,null);
 assert.ok(unknown.rows[0].forward.range.minYears<unknown.rows[0].forward.range.maxYears);
 assert.notEqual(unknown.rows[0].forward.range.boundary.utc,unknown.rows[0].reverse.range.boundary.utc);
 const split=compareDaeunDirections({birthDate:'2024-03-05',zone:'Asia/Seoul'});
 assert.equal(split.status,'conditional');
 assert.equal(split.birthMonth,null);
 assert.deepEqual(split.rows,[]);
 assert.deepEqual(split.conditions.map(c=>[c.condition,c.birthMonth]),[
  ['before','Byeong In'],['on-or-after','Jeong Myo'],
 ]);
 for(const row of split.conditions){
  assert.equal(row.forward.firstClockUtc,row.reverse.firstClockUtc);
  assert.equal(row.rows.length,10);
  assert.equal(row.rows[0].reverse.startsAtAgeYears,null);
 }
});

test('The repeated Adelaide clock lies in different candidate conditions by exact UTC',()=>{
 const date={birthDate:'2009-04-05',zone:'Australia/Adelaide'};
 const missing=compareDaeunDirections(date);
 const early=compareDaeunDirections({...date,birthTime:'02:04',fold:'earlier'});
 const late=compareDaeunDirections({...date,birthTime:'02:04',fold:'later'});
 assert.equal(missing.status,'conditional');
 assert.equal(missing.conditions[0].birthMonth,early.birthMonth);
 assert.equal(missing.conditions[1].birthMonth,late.birthMonth);
 assert.notEqual(early.birthMonth,late.birthMonth);
 assert.ok(Date.parse(missing.conditions[0].lastClockUtc)<Date.parse(missing.conditions[1].firstClockUtc));
 assert.equal(missing.conditions[0].forward.firstClockUtc,missing.conditions[0].reverse.firstClockUtc);
 assert.equal(missing.conditions[1].forward.lastClockUtc,missing.conditions[1].reverse.lastClockUtc);
});

test('Each aligned row returns its own age window, within the same month condition',()=>{
 const known=compareDaeunDirections(birth);
 assert.equal(known.rows[9].reverse.startAgeRange,null);
 const unknown=compareDaeunDirections({...birth,birthTime:''});
 const split=compareDaeunDirections({birthDate:'2024-03-05',zone:'Asia/Seoul'});
 for(const group of [unknown,...split.conditions]){
  for(const direction of ['forward','reverse']){
   const window=group[direction].firstAgeRange;
   for(const index of [0,1,9]){
    const side=group.rows[index][direction];
    assert.equal(side.startsAtAgeYears,null);
    assert.deepEqual(side.startAgeRange,{minYears:window.minYears+index*10,maxYears:window.maxYears+index*10});
    assert.deepEqual(side.range,window);
   }
  }
 }
 assert.notDeepEqual(split.conditions[0].rows[1].forward.startAgeRange,split.conditions[1].rows[1].forward.startAgeRange);
});

test('The same modeled age can be active at different sequence orders',()=>{
 const comparison=compareDaeunDirections(birth);
 const result=daeunPeriodsAtAge(comparison,15);
 assert.equal(result.status,'compared');
 assert.deepEqual([result.forward.order,result.forward.pillar.pillar,result.reverse.order,result.reverse.pillar.pillar],
  [1,'Mu Jin',2,'Eul Chuk']);
 const boundary=result.forward.endAgeYearsExclusive;
 assert.equal(daeunPeriodsAtAge(comparison,boundary-0.00001).forward.order,1);
 assert.equal(daeunPeriodsAtAge(comparison,boundary).forward.order,2);
 const early=daeunPeriodsAtAge(comparison,5);
 assert.equal(early.forward.status,'before-first');
 assert.equal(early.reverse.status,'active');
 assert.equal(early.forward.pillar,null);
 const reverseEnd=comparison.reverse.firstAgeYears+100;
 assert.equal(daeunPeriodsAtAge(comparison,reverseEnd-0.00001).reverse.order,10);
 const end=daeunPeriodsAtAge(comparison,reverseEnd);
 assert.equal(end.reverse.status,'after-coverage');
 assert.equal(end.forward.order,10);
 assert.equal(end.reverse.pillar,null);
});

test('An age comparison never guesses a birth time or accepts invalid ages',()=>{
 for(const unknown of [{...birth,birthTime:''},{birthDate:'2024-03-05',zone:'Asia/Seoul'}]){
  assert.deepEqual(daeunPeriodsAtAge(compareDaeunDirections(unknown),15),
   {ageYears:15,status:'birth-time-required',forward:null,reverse:null});
 }
 const comparison=compareDaeunDirections(birth);
 for(const invalid of [-1,Infinity,NaN,null,'15'])assert.throws(()=>daeunPeriodsAtAge(comparison,invalid),RangeError);
});

test('Unknown clock windows pair opposite endpoints within each solar-term bracket',()=>{
 const missing=compareDaeunDirections({...birth,birthTime:''});
 const cutover={birthDate:'2024-03-05',zone:'Asia/Seoul'};
 const split=compareDaeunDirections(cutover);
 const within=(actual,expected)=>assert.ok(Math.abs(actual-expected)<1e-9,actual+' != '+expected);
 for(const group of [missing,...split.conditions]){
  const f=group.forward.firstAgeRange,r=group.reverse.firstAgeRange;
  const total=(Date.parse(f.boundary.utc)-Date.parse(r.boundary.utc))/(86_400_000*3);
  within(f.minYears+r.maxYears,total);
  within(f.maxYears+r.minYears,total);
  within(f.maxYears-f.minYears,r.maxYears-r.minYears);
  assert.ok(f.maxYears+r.maxYears>total);
 }
 for(const [i,birthTime] of ['09:00','13:00'].entries()){
  const known=compareDaeunDirections({...cutover,birthTime});
  const group=split.conditions[i];
  assert.equal(known.birthMonth,group.birthMonth);
  const f=group.forward.firstAgeRange,r=group.reverse.firstAgeRange;
  within(known.forward.firstAgeYears+known.reverse.firstAgeYears,f.minYears+r.maxYears);
 }
});
