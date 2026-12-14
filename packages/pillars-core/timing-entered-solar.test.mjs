import {test} from 'node:test';
import assert from 'node:assert/strict';
import {analyzeTimingLayers} from './timing-analysis.mjs';
const birth={birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul'};

test('The boundary entered at Ipchun is exactly the boundary shown ahead before it',()=>{
 const before=analyzeTimingLayers(birth,{date:'2024-02-04',time:'17:26'});
 const after=analyzeTimingLayers(birth,{date:'2024-02-04',time:'17:28'});
 assert.deepEqual(after.enteredSolarTransitions,before.nextSolarTransitions);
 assert.equal(after.enteredSolarTransitions.wolun.annualContext.status,'changes-together');
 assert.equal(after.enteredSolarTransitions.seun.atUtc,'2024-02-04T08:26:49.630Z');
});
test('A past monthly boundary keeps its annual context and never guesses the earliest annual predecessor',()=>{
 const current=analyzeTimingLayers(birth,{date:'2024-07-18',time:'12:00'});
 assert.equal(current.enteredSolarTransitions.wolun.atUtc,'2024-07-06T14:20:07.101Z');
 assert.equal(current.enteredSolarTransitions.wolun.annualContext.status,'unchanged');
 assert.equal(current.enteredSolarTransitions.seun.atUtc,'2024-02-04T08:26:49.630Z');
 const first=analyzeTimingLayers(birth,{date:'1901-02-05',time:'12:00'});
 for(const early of Object.values(first.enteredSolarTransitions)){
  assert.equal(early.status,'outside-supported-range');
  assert.equal(early.before,null);
  assert.equal(early.positions,null);
  assert.ok(early.after);
 }
});
