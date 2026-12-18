import test from 'node:test';
import assert from 'node:assert/strict';
import {compareRelationshipTimingObservations} from './relationship-analysis.mjs';

const zone='Asia/Seoul',born=birthDate=>({birthDate,birthTime:'10:10',zone});
const at=date=>({date,time:'12:00',zone});
const a=born('1994-03-07'),b=born('1994-03-27');
const inputs={first:at('1997-03-08'),second:at('1998-02-16'),axis:'branch',
 aPosition:'day',bPosition:'day',ruleId:'half-combination',daeunDirections:{a:'reverse',b:'forward'}};
const compare=(opt={})=>compareRelationshipTimingObservations(a,b,{...inputs,...opt});

test('split a long solar comparison at the true start of the second modeled decade',()=>{
 const result=compare(),view=result.staggeredDecadeSolarEvidence;
 assert.equal(result.jointPeriodEvidence.uncheckedMs,1332874101);
 assert.equal(result.jointPeriodEvidence.buckets.both,2546001664);
 assert.equal(result.singleDecadeSolarEvidence,null);
 assert.equal(view.scope,'staggered-decades-with-solar-periods');
 assert.deepEqual(view.totals,{confirmed:2546001664,ruledOut:27261998336,unresolved:0});
 assert.equal(Object.values(view.totals).reduce((a,b)=>a+b),345*86400000);
 const entry='1997-03-23T13:14:34.101Z';
 assert.ok(view.spans.some(x=>x.endExclusiveUtc===entry&&x.byPerson.b.decade==='unverified'));
 assert.ok(view.spans.some(x=>x.startUtc===entry&&x.byPerson.b.decade==='checked'));
 assert.ok(view.spans.every(x=>x.byPerson.a.decade==='checked'));
 const duration=view.spans.filter(x=>x.status==='confirmed');
 assert.deepEqual(duration.map(x=>[x.startUtc,x.endExclusiveUtc,x.byPerson.a.sources,x.byPerson.b.sources]),
  [['1997-12-07T02:05:01.747Z','1998-01-05T13:18:23.411Z',['wolun'],['daeun']]]);
 const reverse=compareRelationshipTimingObservations(b,a,{...inputs,daeunDirections:{a:'forward',b:'reverse'}}).staggeredDecadeSolarEvidence;
 assert.deepEqual(reverse.totals,view.totals);
 assert.deepEqual(reverse.spans.map(x=>[x.byPerson.b,x.byPerson.a]),view.spans.map(x=>[x.byPerson.a,x.byPerson.b]));
});
test('do not override a complete, unknown, or deliberately narrower overlap',()=>{
 assert.equal(compare({first:at('1997-03-24')}).staggeredDecadeSolarEvidence,null);
 assert.equal(compare({daeunDirections:{a:'reverse'}}).staggeredDecadeSolarEvidence,null);
 assert.equal(compare({second:{...inputs.second,time:''}}).staggeredDecadeSolarEvidence,null);
 assert.equal(compare({first:at('1997-03-22'),second:at('1997-03-24')}).staggeredDecadeSolarEvidence,null);
});

test('a still-missing decade leaves unresolved time where the checked person does match',()=>{
 const clocks={first:at('1997-10-05'),second:at('1997-12-10')};
 const result=compareRelationshipTimingObservations(born('1994-03-09'),born('1994-03-25'),{...inputs,...clocks});
 const view=result.staggeredDecadeSolarEvidence;
 assert.deepEqual(view.totals,{confirmed:0,ruledOut:3099023077,unresolved:2603376923});
 const unresolved=view.spans.filter(x=>x.status==='unresolved');
 assert.equal(unresolved.length,1);
 assert.deepEqual(unresolved[0].byPerson.a.sources,['wolun']);
 assert.equal(unresolved[0].byPerson.b.decade,'unverified');
 assert.ok(view.spans.some(x=>x.startUtc==='1997-11-20T01:07:22.101Z'&&x.byPerson.b.decade==='checked'));
});
