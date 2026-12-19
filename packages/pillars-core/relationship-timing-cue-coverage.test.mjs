import assert from 'node:assert/strict';
import {test} from 'node:test';
import {relationshipTimingContext as at,compareRelationshipTimingObservations as compare} from './relationship-analysis.mjs';

const birth=birthDate=>({birthDate,birthTime:'10:10',zone:'Asia/Seoul'});
const a=birth('1994-03-09'),b=birth('1994-03-25');
const when=date=>({date,zone:'Asia/Seoul'});
const identity={aPosition:'day',bPosition:'day',axis:'branch',ruleId:'half-combination'};
const cue={...identity,daeunDirections:{a:'reverse',b:'forward'}};
const read=(date,override={})=>at(a,b,{...cue,...override,observation:when(date)}).cueCoverage;

test('A repeated sign is one kind of evidence across the active decade, month and day',()=>{
 const july5=read('2024-07-05'),july9=read('2024-07-09');
 assert.deepEqual(july5.b.exact,[{observed:'O',match:'same-sign-and-rule',levels:['daeun','wolun','ilun']}]);
 assert.deepEqual(july9.b.exact,[{observed:'O',match:'same-sign-and-rule',levels:['daeun']}]);
 assert.deepEqual(july9.a.exact,[{observed:'Sul',match:'same-sign-and-rule',levels:['ilun']}]);
 const timeline=compare(a,b,{...cue,first:when('2024-07-05'),second:when('2024-07-09')});
 assert.deepEqual(timeline.cueCoverage,{before:july5,after:july9});
 assert.equal(timeline.layers.ilun.exactBothSides.scope,'switches-confirmed-side');
});

test('Alternate signs and unobserved decades do not turn into exact matches or checked negatives',()=>{
 const early=read('2024-07-01',{daeunDirections:{b:'forward'}});
 assert.deepEqual(early.a.alternateSign,[{observed:'In',match:'same-rule-different-sign',levels:['ilun']}]);
 assert.equal(early.a.exactCoverage,'not-seen-in-checked-levels');
 assert.deepEqual(early.a.withheld,[]);
 assert.deepEqual(early.a.notRequested,['daeun']);
 const uncertain=at({...a,birthTime:''},b,{...cue,observation:when('2024-07-01')}).cueCoverage;
 assert.deepEqual(uncertain.a.withheld,['daeun']);
 assert.deepEqual(uncertain.a.notRequested,[]);
 assert.deepEqual(uncertain.a.alternateSign,early.a.alternateSign);
 assert.equal(uncertain.a.exactCoverage,'not-seen-in-partial-coverage');
 const noRequest=read('2024-07-01',{daeunDirections:undefined});
 assert.deepEqual(noRequest.a.withheld,[]);
 assert.deepEqual(noRequest.a.notRequested,['daeun']);
 assert.equal(noRequest.a.exactCoverage,'not-seen-in-checked-levels');
});
