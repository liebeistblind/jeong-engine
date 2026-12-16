import test from 'node:test';
import assert from 'node:assert/strict';
import {compareRelationshipTimingObservations as compare} from './relationship-analysis.mjs';
const zone='Asia/Seoul',a={birthDate:'1994-03-09',birthTime:'10:10',zone},b={birthDate:'1994-03-25',birthTime:'10:10',zone};
const at=date=>({date,time:'12:00',zone});
const cue={aPosition:'day',bPosition:'day',axis:'branch',ruleId:'half-combination',daeunDirections:{a:'reverse',b:'forward'}};
test('two unchanged active decades occupy a nonzero interval and retain separate cue checks',()=>{
 const r=compare(a,b,{...cue,first:at('2004-03-18'),second:at('2004-04-18')}).daeunBoundaries;
 assert.deepEqual(r.events,[]);
 assert.deepEqual([r.sides.a.status,r.sides.b.status],['same-modeled-period','same-modeled-period']);
 assert.equal(r.concurrent.length,1);
 const [span]=r.concurrent;
 assert.equal(span.elapsedMs,31*864e5);
 assert.equal(span.startUtc,'2004-03-18T03:00:00.000Z');
 assert.equal(span.endExclusiveUtc,'2004-04-18T03:00:00.000Z');
 assert.deepEqual(span.periods,{a:{order:1,pillar:'Byeong In'},b:{order:1,pillar:'Mu Jin'}});
 assert.equal(span.cueEvidence.a.status,'same-rule-different-sign');
 assert.equal(span.cueEvidence.b.status,'different-rule');
 assert.equal(r.concurrentCoverage,undefined);
});
test('the same observation or a withheld active decade cannot supply elapsed overlap',()=>{
 const first=at('2004-03-18');
 assert.equal(compare(a,b,{...cue,first,second:first}).daeunBoundaries.concurrent,undefined);
 assert.equal(compare(a,b,{...cue,first,second:at('2004-04-18'),daeunDirections:{a:'reverse'}}).daeunBoundaries.concurrent,undefined);
});
