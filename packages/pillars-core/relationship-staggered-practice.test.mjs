import test from 'node:test';
import assert from 'node:assert/strict';
import {workedRelationshipExample} from './worked-calendar-examples.mjs';
import {compareRelationshipTimingObservations as compare} from './relationship-analysis.mjs';

test('the two fictional staggered Daeun links preserve their different checked and unresolved outcomes',()=>{
 const entry=[
  ['repeat',{confirmed:2546001664,ruledOut:27261998336,unresolved:0}],
  ['unknown',{confirmed:0,ruledOut:3099023077,unresolved:2603376923}],
 ];
 for(const [kind,totals] of entry){
  const id='relationship-staggered-decade-'+kind;
  const example=workedRelationshipExample('?example='+id+'&date=2010-01-01');
  assert.equal(example.staggeredLong,true);
  assert.equal(workedRelationshipExample('?example='+id+'&example='+id),null);
  const {aDate,bDate,time,zone,dayRule,observation}=example;
  const chart=birthDate=>({birthDate,birthTime:time,zone,dayRule});
  const at=date=>({date,time:observation.time,zone});
  const check=compare(chart(aDate),chart(bDate),{...observation.cue,daeunDirections:observation.directions,
   first:at(observation.first),second:at(observation.second)});
  assert.deepEqual(check.staggeredDecadeSolarEvidence.totals,totals);
 }
});
