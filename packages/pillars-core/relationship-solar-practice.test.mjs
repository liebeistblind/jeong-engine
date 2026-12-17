import {test} from 'node:test';
import assert from 'node:assert/strict';
import {workedRelationshipExample} from './worked-calendar-examples.mjs';
import {compareRelationshipTimingObservations} from './relationship-analysis.mjs';
test('the occupied solar lesson loads a fixed fictional cue and the expected solar intervals',()=>{
 const z=workedRelationshipExample('?example=relationship-solar-intervals&time=00%3A00&bDate=2000-01-01');
 const {aDate,bDate,time,zone,dayRule,observation}=z;
 const chart=(birthDate)=>({birthDate,birthTime:time,zone,dayRule});
 const at=date=>({date,time:observation.time,zone});
 const result=compareRelationshipTimingObservations(chart(aDate),chart(bDate),{
  ...observation.cue,first:at(observation.first),second:at(observation.second),
 });
 assert.equal(z.lesson,'occupied-solar-cues');
 assert.equal(time,'10:10');
 assert.equal(bDate,'1994-03-24');
 assert.deepEqual(observation.directions,{a:'',b:''});
 assert.ok(Object.isFrozen(observation.cue));
 assert.equal(result.solarIntervals.spans.length,4);
 assert.equal(result.solarIntervals.totals.wolun.bOnly,2608785848);
 assert.equal(workedRelationshipExample('?example=relationship-solar-intervals&example=relationship-decade-sequence'),null);
});

test('the layer-overlap example retains its own dates, partners lens and exact annual/monthly evidence',()=>{
 const sample=workedRelationshipExample('?example=relationship-solar-layer-overlap&date=2024-01-20');
 assert.equal(sample.lens,'partners');
 const {aDate,bDate,time,zone,dayRule,observation}=sample;
 assert.deepEqual([observation.first,observation.second,observation.time],['2005-03-01','2005-09-01','12:00']);
 const chart=birthDate=>({birthDate,birthTime:time,zone,dayRule});
 const at=date=>({date,time:observation.time,zone});
 const view=compareRelationshipTimingObservations(chart(aDate),chart(bDate),{...observation.cue,contextLens:sample.lens,first:at(observation.first),second:at(observation.second)});
 const row=view.solarIntervals.context.blocks.flatMap(x=>x.rows).find(x=>x.rule.id==='six-clash'&&x.aPosition==='day'&&x.bPosition==='day');
 assert.deepEqual(row.simultaneousScales,{sharedMs:0,disjointMs:2609349478});
 assert.deepEqual(row.sourceSpans.find(x=>x.status==='both').origins,{a:['seun'],b:['wolun']});
 assert.equal(workedRelationshipExample('?example=relationship-solar-intervals').observation.first,'2024-01-20');
});
