import assert from 'node:assert/strict';
import {test} from 'node:test';
import {compareDaeunObservationPossibilities as compare, timingAt} from './index.mjs';

const born={birthDate:'1998-03-18',zone:'Asia/Seoul'};
const at=(date,zone=born.zone)=>timingAt({date,time:'12:00',zone}).observationUtc;

test('Two dates with overlapping individual possibilities exclude reversed decade sequences',()=>{
 const result=compare(born,at('2024-03-08'),at('2024-03-12'),'forward');
 assert.equal(result.occurrences,1440);
 assert.equal(result.status,'multiple-modeled-outcomes');
 assert.deepEqual(new Set(result.options.map(row=>[row.first.order,row.later.order].join(':'))),new Set(['3:3','2:3','2:2']));
 assert.equal(result.options.reduce((sum,row)=>sum+row.occurrences,0),1440);
 assert.ok(result.options.every(row=>Object.hasOwn(row,'month')&&!Object.hasOwn(row,'birthTime')));
 assert.ok(result.options.every(row=>row.first.order<=row.later.order));
});
test('A repeated and a skipped local birth hour count separate actual instants',()=>{
 const zone='America/New_York';
 for(const [birthDate,expected] of [['2024-11-03',1500],['2024-03-10',1380]]){
  const clock=at('2038-04-01',zone);
  const options=compare({birthDate,zone},clock,clock,'reverse');
  assert.equal(options.occurrences,expected);
  for(const row of options.options)assert.deepEqual(row.first,row.later);
 }
 assert.equal(compare({...born,birthTime:'10:10'},at('2024-03-08'),at('2024-03-12'),'forward'),null);
 assert.throws(()=>compare(born,at('2024-03-12'),at('2024-03-08'),'forward'),/earlier observation/);
 assert.throws(()=>compare(born,at('2024-03-08'),at('2024-03-12'),''),/one Daeun direction/);
});

test('An unknown Ipchun birth uses the birth-year rule independently for each possible clock',()=>{
 const first=at('2040-04-01'),later=at('2041-04-01');
 const input={birthDate:'2024-02-04',zone:'Asia/Seoul',daeunSex:'male'};
 const male=compare(input,first,later,'birth-rule');
 assert.equal(male.occurrences,1440);
 assert.deepEqual(new Set(male.options.map(row=>row.yearStem+':'+row.direction)),new Set(['Gye:reverse','Gap:forward']));
 const female=compare({...input,daeunSex:'female'},first,later,'birth-rule');
 assert.deepEqual(new Set(female.options.map(row=>row.yearStem+':'+row.direction)),new Set(['Gye:forward','Gap:reverse']));
 assert.ok(male.options.every(row=>!Object.hasOwn(row,'birthTime')));
 assert.throws(()=>compare({...input,daeunSex:''},first,later,'birth-rule'),/traditional Daeun rule input/);
});
