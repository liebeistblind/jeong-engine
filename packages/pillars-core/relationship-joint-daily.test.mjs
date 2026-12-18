import test from 'node:test';
import assert from 'node:assert/strict';
import {compareRelationshipTimingObservations as compare} from './relationship-analysis.mjs';
const zone='Asia/Seoul',born=birthDate=>({birthDate,birthTime:'10:10',zone});
const opt={aPosition:'day',bPosition:'day',axis:'branch',ruleId:'half-combination',daeunDirections:{a:'reverse',b:'forward'}};
const observe=(from,to,extra={})=>compare(born('1994-03-09'),born('1994-03-25'),{...opt,
 first:{date:from,time:'12:00',zone},second:{date:to,time:'12:00',zone},...extra});
test('daily and decade evidence on the same person count the overlap only once',()=>{
 const x=observe('2027-11-10','2027-11-12'),d=x.jointDailyPeriodEvidence;
 assert.equal(d.buckets.bOnly,48*3600000);
 assert.equal(d.buckets.bOnly,x.jointPeriodEvidence.buckets.bOnly);
 assert.deepEqual(d.spans.map(s=>s.origins.b),[['daeun'],['daeun','ilun'],['daeun']]);
 assert.equal(d.spans[1].elapsedMs,86400000);
});
test('a daily repeat can coexist with monthly evidence on A and decade evidence on B',()=>{
 const d=observe('2027-11-03','2027-11-04').jointDailyPeriodEvidence;
 assert.deepEqual(d.spans.map(s=>s.origins),[{a:['wolun','ilun'],b:['daeun']},{a:['wolun'],b:['daeun']}]);
 assert.equal(d.buckets.both,86400000);
 const same=observe('2027-11-03','2027-11-04',{second:{date:'2027-11-04',time:'00:00',zone}}).jointDailyPeriodEvidence;
 assert.equal(same.spans.length,1);
 assert.equal(same.spans[0].elapsedMs,12*3600000);
});
test('a clock rollback can interrupt an exact daily cue even with the same signs at both endpoints',()=>{
 const at=(time,fold)=>({date:'2010-11-07',time,fold,zone:'America/St_Johns'});
 const x=compare(born('1994-03-18'),born('1994-03-24'),{...opt,ruleId:'six-clash',
  first:at('00:00','earlier'),second:at('00:01','later')});
 const spans=x.jointDailyPeriodEvidence.spans;
 const cue=spans.map(row=>[row.origins.a.includes('ilun'),row.elapsedMs]);
 assert.deepEqual(cue,[[true,60000],[false,3540000],[true,60000]]);
 assert.equal(x.jointDailyPeriodEvidence.checkedMs,3660000);
 assert.equal(x.dailyClockChanges.length,1);
 const [event]=x.dailyClockChanges;
 assert.deepEqual([event.utc,event.direction,event.beforePillar,event.afterPillar,event.endpoint],
  ['2010-11-07T02:31:00.000Z','back','Sin Yu','Gyeong Sin',false]);
 assert.equal(event.byPerson.a.before.status,'same-sign-and-rule');
 assert.deepEqual([event.byPerson.a.before.natal,event.byPerson.a.before.observed],['Myo','Yu']);
 assert.deepEqual(event.byPerson.a.before.rules.map(rule=>rule.id),['six-clash']);
 assert.deepEqual([event.byPerson.b.before.natal,event.byPerson.b.before.observed],['Yu','Yu']);
 assert.deepEqual(event.byPerson.b.before.rules.map(rule=>rule.id),['self-punishment']);
 for(const side of ['a','b']){
  assert.equal(event.byPerson[side].after.observed,'Sin');
  assert.equal(event.byPerson[side].after.status,'no-supported-match');
  assert.deepEqual(event.byPerson[side].after.rules,[]);
 }
 const withoutDecades=compare(born('1994-03-18'),born('1994-03-24'),{...opt,ruleId:'six-clash',daeunDirections:{},
  first:at('00:00','earlier'),second:at('00:01','later')});
 assert.deepEqual(withoutDecades.dailyClockChanges,x.dailyClockChanges);
 assert.equal(withoutDecades.solarDailyPeriodEvidence.checkedMs,3660000);
 assert.equal(compare(born('1994-03-18'),born('1994-03-24'),{...opt,ruleId:'six-clash',
  first:at('00:00','earlier'),second:at('','')}).dailyClockChanges,null);
 const finished=compare(born('1994-03-18'),born('1994-03-24'),{...opt,ruleId:'six-clash',
  first:at('00:00','earlier'),second:{date:'2010-11-06',time:'23:01',zone:'America/St_Johns',fold:'later'}});
 assert.equal(finished.dailyClockChanges[0].endpoint,true);
 assert.equal(finished.jointDailyPeriodEvidence.checkedMs,60000);
});
test('does not infer daily elapsed coverage from noon defaults, missing decades or long spans',()=>{
 assert.equal(observe('2027-11-01','2027-11-08').jointDailyPeriodEvidence,null);
 assert.equal(observe('2027-11-10','2027-11-12',{second:{date:'2027-11-12',time:'',zone}}).jointDailyPeriodEvidence,null);
 assert.equal(observe('2027-11-10','2027-11-12',{daeunDirections:{a:'reverse'}}).jointDailyPeriodEvidence,null);
});

test('verified years, months and days are compared without treating missing Daeun as absent',()=>{
 const narrower=observe('2027-11-10','2027-11-12',{daeunDirections:{a:'reverse'}});
 assert.equal(narrower.jointDailyPeriodEvidence,null);
 const found=narrower.solarDailyPeriodEvidence;
 assert.equal(found.scope,'without-daeun');
 assert.deepEqual(found.buckets,{both:0,aOnly:0,bOnly:86400000,neither:86400000});
 assert.equal(found.checkedMs,48*3600000);
 assert.deepEqual(found.spans.map(row=>row.origins.b),[[],['ilun'],[]]);
 const skipped=observe('2027-11-10','2027-11-12',{daeunDirections:{}});
 assert.deepEqual(skipped.solarDailyPeriodEvidence,found);
 assert.equal(observe('2027-11-10','2027-11-12').solarDailyPeriodEvidence,null);
 assert.equal(observe('2027-11-01','2027-11-08',{daeunDirections:{}}).solarDailyPeriodEvidence,null);
 assert.equal(observe('2027-11-10','2027-11-12',{daeunDirections:{},second:{date:'2027-11-12',time:'',zone}}).solarDailyPeriodEvidence,null);
});

test('one confirmed decade recovers elapsed overlap without crediting a missing decade',()=>{
 const a=born('1994-03-09'),b=born('1994-03-25');
 const clocks={first:{date:'2027-11-03',time:'12:00',zone},second:{date:'2027-11-04',time:'12:00',zone}};
 const x=compare(a,b,{...opt,...clocks,daeunDirections:{b:'forward'}});
 const r=x.singleDecadeDailyEvidence;
 assert.equal(r.totals.confirmed,86400000);
 assert.equal(x.solarDailyPeriodEvidence.buckets.both,0);
 assert.ok(r.spans.every(s=>s.byPerson.b.sources.includes('daeun')&&s.byPerson.a.decade==='unverified'));
 const other=compare(b,a,{...opt,...clocks,daeunDirections:{a:'forward'}}).singleDecadeDailyEvidence;
 assert.deepEqual(other.totals,r.totals);
 assert.deepEqual(other.spans.map(s=>[s.startUtc,s.endExclusiveUtc,s.byPerson.b,s.byPerson.a]),
  r.spans.map(s=>[s.startUtc,s.endExclusiveUtc,s.byPerson.a,s.byPerson.b]));
 assert.equal(compare(a,b,{...opt,...clocks}).singleDecadeDailyEvidence,null);
 assert.equal(compare(a,b,{...opt,...clocks,second:{...clocks.second,time:''},daeunDirections:{b:'forward'}}).singleDecadeDailyEvidence,null);
});

test('one verified Daeun can be compared with the two solar periods over a long interval',()=>{
 const clocks=['2027-11-03','2027-11-10'];
 const scoped=observe(...clocks,{daeunDirections:{b:'forward'}});
 const result=scoped.singleDecadeSolarEvidence;
 assert.equal(scoped.singleDecadeDailyEvidence,null);
 assert.equal(result.scope,'one-decade-with-solar-periods');
 assert.deepEqual(result.totals,{confirmed:391115026,ruledOut:0,unresolved:213684974});
 assert.deepEqual(result.spans.map(s=>[s.status,s.byPerson.a,s.byPerson.b]),[
  ['confirmed',{decade:'unverified',sources:['wolun']},{decade:'checked',sources:['daeun']}],
  ['unresolved',{decade:'unverified',sources:[]},{decade:'checked',sources:['daeun']}],
 ]);
 assert.equal(result.spans[0].endExclusiveUtc,'2027-11-07T15:38:35.026Z');
 assert.equal(Object.values(result.totals).reduce((sum,n)=>sum+n),7*86400000);
 const opposed=observe(...clocks,{daeunDirections:{a:'reverse'}}).singleDecadeSolarEvidence;
 assert.deepEqual(opposed.totals,{confirmed:0,ruledOut:213684974,unresolved:391115026});
 const reversed=compare(born('1994-03-25'),born('1994-03-09'),{...opt,daeunDirections:{a:'forward'},
  first:{date:clocks[0],time:'12:00',zone},second:{date:clocks[1],time:'12:00',zone}}).singleDecadeSolarEvidence;
 assert.deepEqual(reversed.totals,result.totals);
 assert.deepEqual(reversed.spans[0].byPerson.a,result.spans[0].byPerson.b);
 assert.equal(observe(...clocks).singleDecadeSolarEvidence,null);
 assert.equal(observe(...clocks,{daeunDirections:{}}).singleDecadeSolarEvidence,null);
 assert.equal(observe(...clocks,{daeunDirections:{b:'forward'},second:{date:clocks[1],time:'',zone}}).singleDecadeSolarEvidence,null);
});
