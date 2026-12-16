import test from 'node:test';
import assert from 'node:assert/strict';
import {comparePersonalTimingObservations as compare} from './timing-analysis.mjs';
const zone='Asia/Seoul',birth={birthDate:'1994-03-09',birthTime:'10:10',zone};
const at=date=>({date,time:'12:00',zone});
test('two dated observations can verify every intermediate decade on one exact model',()=>{
 const from=at('2004-03-18'),to=at('2028-03-01');
 const report=compare(birth,from,to,{direction:'reverse',order:9});
 const model=report.daeunPathBetween;
 assert.equal(model.status,'checked');
 assert.equal(model.direction,'reverse');
 assert.deepEqual(model.spans.map(r=>[r.order,r.pillar]),[[1,'Byeong In'],[2,'Eul Chuk'],[3,'Gap Ja'],[4,'Gye Hae']]);
 assert.deepEqual(model.boundaries.map(r=>r.utc),['2005-04-05T19:42:41.317Z','2015-04-06T05:54:41.317Z','2025-04-05T16:06:41.317Z']);
 assert.equal(model.spans.reduce((ms,r)=>ms+r.elapsedMs,0),Date.parse(model.endUtc)-Date.parse(model.startUtc));
 assert.equal(model.spans[1].roles.visible.stem,'Eul');
 assert.equal(model.spans[1].roles.principal.stem,'Gi');
 assert.deepEqual(model,compare(birth,from,to,{direction:'reverse',order:2}).daeunPathBetween);
});
test('the observed decade path does not substitute a clock, direction or a first-coverage boundary',()=>{
 const from=at('2004-03-18'),to=at('2028-03-01');
 for(const [chart,first,later,options] of [
  [{...birth,birthTime:''},from,to,{direction:'reverse'}],
  [birth,{...from,time:''},to,{direction:'reverse'}],
  [birth,from,to,{}],
  [birth,at('1994-03-15'),to,{direction:'reverse'}],
  [birth,at('2024-07-05'),to,{direction:'reverse'}],
 ])assert.equal(compare(chart,first,later,options).daeunPathBetween,null);
});
