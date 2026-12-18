import test from 'node:test';
import assert from 'node:assert/strict';
import {workedRelationshipExample} from './worked-calendar-examples.mjs';
import {compareRelationshipTimingObservations as compare} from './relationship-analysis.mjs';
test('the short relationship question practice loads two dates without dynamic personal inputs',()=>{
 const id='relationship-short-question';
 const x=workedRelationshipExample('?example='+id+'&first=2029-01-01&time=17:00');
 assert.equal(x.lesson,'short-relationship-question');
 assert.equal(workedRelationshipExample('?example='+id+'&example='+id),null);
 const o=x.observation;
 assert.deepEqual([o.first,o.second,o.time],['2027-11-03','2027-11-04','12:00']);
 const birth=birthDate=>({birthDate,birthTime:x.time,zone:x.zone,dayRule:x.dayRule});
 const at=date=>({date,time:o.time,zone:x.zone});
 const view=compare(birth(x.aDate),birth(x.bDate),{...o.cue,daeunDirections:o.directions,
  first:at(o.first),second:at(o.second),contextLens:x.lens});
 const shared=view.questionShortElapsed.blocks.find(b=>b.id==='shared-commitments').rows
  .find(r=>r.rule.id==='half-combination'&&r.aPosition==='day'&&r.bPosition==='day');
 assert.equal(shared.union.aOnly,86400000);
 assert.deepEqual(shared.sourceSpans.map(s=>[s.elapsedMs,s.origins.a]),[
  [43200000,['wolun','ilun']],[43200000,['wolun']],
 ]);
});
