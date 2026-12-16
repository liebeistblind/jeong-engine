import test from 'node:test';
import assert from 'node:assert/strict';
import {comparePersonalTimingObservations as compare} from './timing-analysis.mjs';
const zone='Asia/Seoul',birth={birthDate:'1994-03-09',birthTime:'10:10',zone};
const at=date=>({date,time:'12:00',zone});
const from=at('2004-03-18');
test('one checked decade can occupy a shorter window without any modeled transition',()=>{
 const to=at('2004-04-18');
 const p=compare(birth,from,to,{direction:'reverse',order:9}).daeunPathBetween;
 assert.deepEqual(p.boundaries,[]);
 assert.deepEqual(p.spans.map(s=>[s.order,s.pillar,s.elapsedMs]),[[1,'Byeong In',31*864e5]]);
 assert.equal(p.spans[0].roles.visible.stem,'Byeong');
 assert.equal(p.spans[0].roles.principal.stem,'Gap');
 assert.deepEqual(p,compare(birth,from,to,{direction:'reverse',order:2}).daeunPathBetween);
 assert.equal(compare(birth,from,from,{direction:'reverse'}).daeunPathBetween,null);
});
test('one intervening boundary preserves both elapsed spans and their different role support',()=>{
 const to=at('2005-05-01');
 const p=compare(birth,from,to,{direction:'reverse',order:9}).daeunPathBetween;
 assert.deepEqual(p.spans.map(s=>[s.order,s.pillar]),[[1,'Byeong In'],[2,'Eul Chuk']]);
 const [edge]=p.boundaries;
 assert.equal(p.boundaries.length,1);
 assert.equal(edge.utc,'2005-04-05T19:42:41.317Z');
 assert.equal(p.spans[0].endExclusiveUtc,edge.utc);
 assert.equal(p.spans[1].startUtc,edge.utc);
 assert.equal(p.spans.reduce((ms,s)=>ms+s.elapsedMs,0),Date.parse(p.endUtc)-Date.parse(p.startUtc));
 assert.ok(edge.outlookTransition);
});
