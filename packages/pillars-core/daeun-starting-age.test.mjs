import test from 'node:test';
import assert from 'node:assert/strict';
import {chart,daeunCountedYearView,daeunStartingAgeView} from './index.mjs';

test('Daeun counted starting number shares the legacy display rule but not its units',()=>{
 const birth={birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul'};
 for(const daeunDirection of ['forward','reverse']){
  const {daeun}=chart({...birth,daeunDirection});
  const given=daeunStartingAgeView(daeun);
  assert.equal(given.kind,'exact');
  assert.equal(given.years,daeun.boundary.distanceDays/3);
  assert.equal(given.countedAge,daeunCountedYearView(birth.birthDate,daeun).firstCountedAge);
 }
 assert.deepEqual(daeunStartingAgeView({firstAgeYears:0}),{kind:'exact',years:0,countedAge:1});
 assert.equal(daeunStartingAgeView({firstAgeYears:5.8}).countedAge,5);
});
test('Daeun without an entered time keeps the floor of each possible age bound',()=>{
 assert.deepEqual(daeunStartingAgeView({firstAgeYears:null,firstAgeRange:{minYears:1.99,maxYears:2}}),
  {kind:'range',minYears:1.99,maxYears:2,minCountedAge:1,maxCountedAge:2});
 assert.deepEqual(daeunStartingAgeView({firstAgeRange:{minYears:0,maxYears:0.3}}),
  {kind:'range',minYears:0,maxYears:0.3,minCountedAge:1,maxCountedAge:1});
 assert.equal(daeunStartingAgeView(null),null);
 assert.equal(daeunStartingAgeView({firstAgeRange:{minYears:5,maxYears:2}}),null);
 const {daeun}=chart({birthDate:'2027-02-04',zone:'Asia/Seoul',daeunSex:'male'});
 assert.equal(daeunStartingAgeView(daeun),null);
 assert.ok(daeun.conditionalSequences.every(row=>daeunStartingAgeView(row).kind==='range'));
});
