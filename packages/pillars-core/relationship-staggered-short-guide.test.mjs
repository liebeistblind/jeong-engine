import test from 'node:test';
import assert from 'node:assert/strict';
import {workedRelationshipExample} from './worked-calendar-examples.mjs';
import {compareRelationshipTimingObservations} from './relationship-analysis.mjs';
test('the short lesson keeps separate observation times and both fictional chart inputs',()=>{
 const key='relationship-staggered-decade-short';
 const x=workedRelationshipExample('?example='+key+'&time=08:00&first=2000-01-01');
 const o=x.observation;
 assert.equal(x.lesson,'different-decade-starts-short');
 assert.deepEqual([o.first,o.time,o.second,o.secondTime],['1997-03-23','12:00','1997-03-24','09:00']);
 assert.equal(workedRelationshipExample('?example='+key+'&example='+key),null);
 const birth=birthDate=>({birthDate,birthTime:x.time,zone:x.zone,dayRule:x.dayRule});
 const view=compareRelationshipTimingObservations(birth(x.aDate),birth(x.bDate),{...o.cue,daeunDirections:o.directions,
  first:{date:o.first,time:o.time,zone:x.zone},second:{date:o.second,time:o.secondTime,zone:x.zone}});
 assert.deepEqual(view.staggeredDecadeDailyEvidence.totals,{confirmed:6325899,ruledOut:32400000,unresolved:36874101});
});
