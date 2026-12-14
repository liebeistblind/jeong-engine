import assert from 'node:assert/strict';
import test from 'node:test';
import {chart,compareDaeunDirections} from './index.mjs';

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
