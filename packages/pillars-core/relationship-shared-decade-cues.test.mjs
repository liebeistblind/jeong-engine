import test from 'node:test';
import assert from 'node:assert/strict';
import {compareRelationshipTimingObservations as compare,relationshipTimingContext as evidenceAt} from './relationship-analysis.mjs';
const zone='Asia/Seoul',a={birthDate:'1994-03-09',birthTime:'10:10',zone},b={birthDate:'1994-03-25',birthTime:'10:10',zone};
const at=date=>({date,time:'12:00',zone});
const cue={aPosition:'day',bPosition:'day',axis:'branch',ruleId:'half-combination',daeunDirections:{a:'reverse',b:'forward'}};
test('each occupied pair rechecks the selected cue separately on each birth anchor',()=>{
 const r=compare(a,b,{...cue,first:at('2004-03-18'),second:at('2028-03-01')});
 const spans=r.daeunBoundaries.concurrent;
 assert.deepEqual(spans.map(s=>[s.cueEvidence.a.status,s.cueEvidence.b.status]),[
  ['same-rule-different-sign','different-rule'],['different-rule','different-rule'],
  ['different-rule','no-supported-match'],['different-rule','no-supported-match'],
  ['different-rule','same-sign-and-rule'],['no-supported-match','same-sign-and-rule'],['no-supported-match','different-rule'],
 ]);
 assert.equal(spans[0].cueEvidence.a.natal,'O');
 assert.equal(spans[0].cueEvidence.a.observed,'In');
 assert.equal(spans[4].cueEvidence.b.natal,'Sul');
 assert.equal(spans[4].cueEvidence.b.observed,'O');
 assert.deepEqual(spans[0].cueEvidence.a,evidenceAt(a,b,{...cue,observation:at('2004-03-18')}).layers.daeun.a);
 assert.deepEqual(spans.at(-1).cueEvidence.b,evidenceAt(a,b,{...cue,observation:at('2028-03-01')}).layers.daeun.b);
});
test('partial modeled coverage does not invent cue matches for absent decades',()=>{
 const r=compare(a,b,{...cue,first:at('1994-04-01'),second:at('1998-03-01')});
 assert.equal(r.daeunBoundaries.concurrentCoverage.status,'partial-modeled-coverage');
 assert.equal(r.daeunBoundaries.concurrent.length,1);
 assert.equal(r.daeunBoundaries.concurrent[0].startUtc,'1997-11-20T01:07:22.101Z');
 assert.equal(r.daeunBoundaries.concurrent[0].cueEvidence.a.status,'same-rule-different-sign');
 const unavailable=compare(a,b,{...cue,daeunDirections:{a:'reverse'},first:at('2004-03-18'),second:at('2028-03-01')});
 assert.equal(unavailable.daeunBoundaries.concurrent,undefined);
});
