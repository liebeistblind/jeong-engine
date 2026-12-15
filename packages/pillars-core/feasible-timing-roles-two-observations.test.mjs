import test from 'node:test';
import assert from 'node:assert/strict';
import {compareFeasibleTimingRoleObservations as compare,comparePersonalTimingObservations as primary} from './timing-analysis.mjs';

const birth={birthDate:'1994-03-18',birthTime:'',zone:'Asia/Seoul',dayRule:'late-rat'};
const first={date:'2024-07-05'},second={date:'2024-07-07'};

test('The two feasible Day Stems keep their own exact timing themes without selecting a clock',()=>{
 const out=compare(birth,first,second);
 assert.equal(out.status,'conditional');
 assert.equal(out.charts,13);
 assert.equal(out.clockBasis,'civil');
 assert.equal(out.coverage.daeun,'birth-time-required');
 const [one,two]=out.options;
 assert.deepEqual([one.dayStem,two.dayStem],['Gye','Gap']);
 assert.deepEqual(one.after.ilun.map(x=>x.id),['shared-capacity','support']);
 assert.deepEqual(two.after.ilun.map(x=>x.id),['support','constraints']);
 assert.deepEqual(one.changes.seun,[]);
 assert.deepEqual(two.changes.seun,[]);
 assert.deepEqual(primary(birth,first,second).themes,[]);
 assert.ok(!Object.hasOwn(one,'birthClock'));
});

test('A shared Day Stem uses the ordinary timing path; a missing solar period is not a stable slot',()=>{
 for(const input of [{...birth,dayRule:'midnight'},{...birth,birthTime:'10:10'}]){
  const r=compare(input,first,second);
  assert.equal(r.status,'confirmed-day-stem');
  assert.deepEqual(r.options,[]);
 }
 const partial=compare(birth,{date:'1901-01-10'},{date:'1901-01-11'});
 for(const row of partial.options){
  assert.equal(row.before.seun,null);
  assert.equal(row.after.wolun,null);
  assert.equal(row.changes.seun,null);
  assert.ok(row.after.ilun.length);
 }
});
