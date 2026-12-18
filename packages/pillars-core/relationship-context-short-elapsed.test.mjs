import test from 'node:test';
import assert from 'node:assert/strict';
import {compareRelationshipTimingObservations as compare,relationshipTimingContext as point} from './relationship-analysis.mjs';

const zone='Asia/Seoul';
const born=birthDate=>({birthDate,birthTime:'10:10',zone});
const at=(date,time='12:00',z=zone,fold)=>({date,time,zone:z,fold});
const selected=ruleId=>({axis:'branch',aPosition:'day',bPosition:'day',ruleId});
const byRow=(view,rule,a,b)=>view?.blocks.flatMap(block=>block.rows)
 .find(row=>row.rule.id===rule&&row.aPosition===a&&row.bPosition===b);

test('short partners question adds daily evidence without doubling an already matched month',()=>{
 const a=born('1994-03-09'),b=born('1994-03-25'),cue=selected('half-combination');
 const first=at('2027-11-03'),second=at('2027-11-04'),opts={...cue,first,second};
 const r=compare(a,b,{...opts,contextLens:'partners'});
 const view=r.questionShortElapsed,solar=r.solarIntervals.context;
 assert.deepEqual(view.scales,['seun','wolun','ilun']);
 assert.equal(view.checkedMs,86400000);
 const row=byRow(view,'half-combination','day','day');
 assert.deepEqual(row.union,byRow(solar,'half-combination','day','day').union);
 assert.equal(row.union.aOnly,86400000);
 assert.deepEqual(row.sourceSpans.map(span=>[span.elapsedMs,span.origins.a]),[
  [43200000,['wolun','ilun']],[43200000,['wolun']],
 ]);
 assert.equal(byRow(compare(a,b,{...opts,contextLens:'collaboration'}).questionShortElapsed,'half-combination','day','day'),undefined);
 assert.deepEqual(r.solarDailyPeriodEvidence,compare(a,b,opts).solarDailyPeriodEvidence);

 const follows={...opts,contextLens:'partners',first:at('2027-11-10'),second:at('2027-11-12')};
 const short=compare(a,b,follows);
 assert.equal(byRow(short.solarIntervals.context,'half-combination','day','day').union.bOnly,0);
 assert.deepEqual(byRow(short.questionShortElapsed,'half-combination','day','day').union,{aOnly:0,bOnly:86400000,both:0,neither:86400000});
 assert.equal(compare(a,b,{...follows,second:at('2027-11-12','')}).questionShortElapsed,null);
 assert.equal(compare(a,b,{...follows,second:at('2027-11-14')}).questionShortElapsed,null);
 assert.equal(compare(a,b,{...follows,second:follows.first}).questionShortElapsed,null);
});

test('a clock rollback interrupts a second natal pair outside the manually picked pair',()=>{
 const a=born('1994-03-18'),b=born('1994-03-24');
 const obs=(time,fold)=>at('2010-11-07',time,'America/St_Johns',fold);
 const first=obs('00:00','earlier'),second=obs('00:01','later');
 const r=compare(a,b,{...selected('six-clash'),contextLens:'partners',first,second});
 const row=byRow(r.questionShortElapsed,'half-combination','hour','day');
 assert.deepEqual(row.sourceSpans.map(span=>[span.elapsedMs,span.origins.a]),[
  [60000,['ilun']],[3540000,[]],[60000,['ilun']],
 ]);
 assert.deepEqual(row.union,{aOnly:120000,bOnly:0,both:0,neither:3540000});
 for(const [observation,expected] of [[first,true],[at('2010-11-06','23:30','America/St_Johns','later'),false],[obs('00:00','later'),true]]){
  const p=point(a,b,{axis:'branch',aPosition:'hour',bPosition:'day',ruleId:'half-combination',observation});
  assert.equal(p.layers.ilun.a.status==='same-sign-and-rule',expected);
 }
 const noHour=compare({...a,birthTime:''},b,{...selected('six-clash'),contextLens:'partners',first,second});
 assert.equal(byRow(noHour.questionShortElapsed,'half-combination','hour','day'),undefined);
 assert.equal(byRow(noHour.questionShortElapsed,'six-clash','day','day').union.aOnly,120000);
});
