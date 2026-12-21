import test from 'node:test';
import assert from 'node:assert/strict';
import {partialRelationshipOverlap} from './relationship-one-decade.mjs';
import {workedRelationshipExample} from './worked-calendar-examples.mjs';
import {compareRelationshipTimingObservations as compare} from './relationship-analysis.mjs';

const zone='Asia/Seoul';
const born=birthDate=>({birthDate,birthTime:'10:10',zone});
const a=born('1994-03-09'),b=born('1994-03-25');
const first='2027-11-03',second='2027-11-04',day=86400000;
const cue={axis:'branch',aPosition:'day',bPosition:'day',ruleId:'half-combination'};
const run=(options={},x=a,y=b)=>compare(x,y,{
 ...cue,daeunDirections:{a:'reverse',b:'forward'},contextLens:'partners',
 first:{date:first,time:'12:00',zone},second:{date:second,time:'12:00',zone},...options,
});
const row=view=>view?.blocks.flatMap(b=>b.rows)
 .find(x=>x.aPosition==='day'&&x.bPosition==='day'&&x.rule.id==='half-combination');

test('both checked personal decades can add a contextual witness without erasing the calendar-only reading',()=>{
 const result=run();
 assert.deepEqual(row(result.questionShortElapsed).union,{aOnly:day,bOnly:0,both:0,neither:0});
 const combined=result.questionShortJointElapsed;
 assert.equal(combined.scope,'with-both-personal-decades');
 assert.equal(combined.checkedMs,day);
 assert.deepEqual(combined.scales,['daeun','seun','wolun','ilun']);
 const read=row(combined);
 assert.deepEqual(read.union,{aOnly:0,bOnly:0,both:day,neither:0});
 assert.deepEqual(read.simultaneousScales,{sharedMs:0,disjointMs:day});
 assert.deepEqual(read.sourceSpans.map(s=>[s.elapsedMs,s.origins]),[
  [43200000,{a:['wolun','ilun'],b:['daeun']}],
  [43200000,{a:['wolun'],b:['daeun']}],
 ]);
 assert.deepEqual(read.union,result.jointDailyPeriodEvidence.buckets);
});

test('a verified personal cutover has no extra duration or missed elapsed time',()=>{
 const r=run({first:{date:'2027-11-20',time:'12:00',zone},second:{date:'2027-11-21',time:'12:00',zone}});
 const read=row(r.questionShortJointElapsed);
 assert.equal(r.questionShortJointElapsed.checkedMs,day);
 assert.deepEqual(read.union,{aOnly:0,bOnly:17002101,both:0,neither:69397899});
 assert.deepEqual(read.union,r.jointDailyPeriodEvidence.buckets);
 assert.equal(read.sourceSpans[0].endExclusiveUtc,'2027-11-20T07:43:22.101Z');
 assert.deepEqual(read.sourceSpans[0].origins,{a:[],b:['daeun']});
});

test('an unverified personal decade does not replace the verified calendar comparison',()=>{
 const expected=row(run().questionShortElapsed).union;
 for(const result of [run({daeunDirections:{a:'reverse'}}),run({},a,{...b,birthTime:''})]){
  assert.equal(result.questionShortJointElapsed,null);
  assert.deepEqual(row(result.questionShortElapsed).union,expected);
 }
 const early=run({first:{date:'1994-11-03',time:'12:00',zone},second:{date:'1994-11-04',time:'12:00',zone}});
 assert.equal(early.questionShortJointElapsed,null);
 assert.equal(early.questionShortElapsed.checkedMs,day);
 const untimedObservation=run({second:{date:second,time:'',zone}});
 assert.equal(untimedObservation.questionShortJointElapsed,null);
 assert.equal(untimedObservation.questionShortElapsed,null);
});

test('the contextual joint view uses the question rather than the manually selected example pair',()=>{
 const initial=run().questionShortJointElapsed;
 const changed=run({ruleId:'six-harmony',aPosition:'year',bPosition:'month'}).questionShortJointElapsed;
 assert.ok(changed);
 assert.deepEqual(changed,initial);
 assert.equal(row(run({contextLens:'collaboration'}).questionShortJointElapsed),undefined);
 const swapped=run({daeunDirections:{a:'forward',b:'reverse'}},b,a).questionShortJointElapsed;
 assert.deepEqual(row(swapped).sourceSpans.map(s=>[s.elapsedMs,s.origins]),[
  [43200000,{a:['daeun'],b:['wolun','ilun']}],
  [43200000,{a:['daeun'],b:['wolun']}],
 ]);
});

test('two decades that enter mid-interval are not promoted to full contextual coverage',()=>{
 const result=run({
  first:{date:'1997-03-23',time:'12:00',zone},
  second:{date:'1997-03-24',time:'09:00',zone},
 },born('1994-03-07'),born('1994-03-27'));
 assert.equal(result.questionShortElapsed.checkedMs,21*3600000);
 assert.ok(result.jointDailyPeriodEvidence?.checkedMs>0);
 assert.ok(result.jointDailyPeriodEvidence?.uncheckedMs>0);
 assert.equal(result.questionShortJointElapsed,null);
});


test('one independently verified decade can establish question overlap without assuming the other decade',()=>{
 const result=run({daeunDirections:{b:'forward'}});
 const compared=result.questionShortOneDecadeElapsed;
 assert.equal(compared.verifiedPerson,'b');
 assert.deepEqual(row(result.questionShortElapsed).union,{aOnly:day,bOnly:0,both:0,neither:0});
 const out=row(compared);
 assert.deepEqual(out.totals,{confirmed:day,ruledOut:0,unresolved:0});
 assert.deepEqual(out.totals,result.singleDecadeDailyEvidence.totals);
 assert.equal(out.spans.length,2);
 for(const span of out.spans){
  assert.equal(span.byPerson.a.decade,'unverified');
  assert.deepEqual(span.byPerson.b,{decade:'checked',sources:['daeun']});
 }
 const other=run({daeunDirections:{a:'forward'}},b,a).questionShortOneDecadeElapsed;
 assert.equal(other.verifiedPerson,'a');
 assert.deepEqual(row(other).totals,out.totals);
});

test('a missing decade cannot rule out a match when the other chart is checked and matches',()=>{
 const result=run({daeunDirections:{b:'forward'},first:{date:'2027-11-20',time:'12:00',zone},second:{date:'2027-11-21',time:'12:00',zone}});
 const out=row(result.questionShortOneDecadeElapsed);
 assert.deepEqual(out.totals,{confirmed:0,ruledOut:69397899,unresolved:17002101});
 assert.deepEqual(out.totals,result.singleDecadeDailyEvidence.totals);
 assert.equal(out.spans[0].endExclusiveUtc,'2027-11-20T07:43:22.101Z');
 assert.equal(out.spans.reduce((sum,x)=>sum+x.elapsedMs,0),day);
});

test('one-decade context is optional and never substitutes a different question or a missing clock',()=>{
 assert.equal(run().questionShortOneDecadeElapsed,null);
 assert.equal(run({daeunDirections:{}}).questionShortOneDecadeElapsed,null);
 assert.equal(run({daeunDirections:{b:'forward'},second:{date:second,time:'',zone}}).questionShortOneDecadeElapsed,null);
 assert.equal(row(run({daeunDirections:{b:'forward'},contextLens:'collaboration'}).questionShortOneDecadeElapsed),undefined);
 const changed=run({daeunDirections:{b:'forward'},ruleId:'six-harmony',aPosition:'year',bPosition:'month'}).questionShortOneDecadeElapsed;
 assert.deepEqual(changed,run({daeunDirections:{b:'forward'}}).questionShortOneDecadeElapsed);
});


test('the one-decade exercise is a fixed fictional scenario with only one direction filled in',()=>{
 const key='relationship-short-question-one-decade';
 const {observation,lesson}=workedRelationshipExample('?example='+key+'&aDate=1901-01-01');
 assert.deepEqual(observation.directions,{a:'',b:'forward'});
 assert.deepEqual([observation.first,observation.second,observation.time],[first,second,'12:00']);
 assert.equal(lesson,'short-question-personal-decades');
 assert.equal(workedRelationshipExample('?example='+key+'&example='+key),null);
});


test('staggered contextual decades preserve each verified start and count distinct outcomes once',()=>{
 const x=born('1994-03-07'),y=born('1994-03-27');
 const opts={first:{date:'1997-03-23',time:'12:00',zone},second:{date:'1997-03-24',time:'09:00',zone}};
 const result=run(opts,x,y),v=result.questionShortStaggeredDecades;
 assert.equal(result.questionShortJointElapsed,null);assert.equal(result.questionShortOneDecadeElapsed,null);
 assert.equal(v.scope,'question-with-staggered-personal-decades');assert.equal(v.checkedMs,75600000);
 assert.deepEqual(v.verifiedDecadeMilliseconds,{a:75600000,b:38725899});
 const trace=row(v);
 assert.deepEqual(trace.totals,{confirmed:6325899,ruledOut:32400000,unresolved:36874101});
 assert.deepEqual(trace.totals,result.staggeredDecadeDailyEvidence.totals);
 const firstHit=trace.spans.find(x=>x.status==='confirmed');
 assert.equal(firstHit.startUtc,'1997-03-23T13:14:34.101Z');
 assert.deepEqual(firstHit.byPerson.a.sources,['ilun']);assert.deepEqual(firstHit.byPerson.b.sources,['daeun']);
 assert.equal(trace.spans[0].byPerson.b.decade,'unverified');
 assert.equal(trace.spans.reduce((sum,x)=>sum+x.elapsedMs,0),v.checkedMs);
 const swapped=run({...opts,daeunDirections:{a:'forward',b:'reverse'}},y,x).questionShortStaggeredDecades;
 assert.deepEqual(swapped.verifiedDecadeMilliseconds,{b:75600000,a:38725899});
 assert.deepEqual(row(swapped).totals,trace.totals);
 assert.deepEqual(row(swapped).spans[1].byPerson,{a:firstHit.byPerson.b,b:firstHit.byPerson.a});
 const differentManual=run({...opts,ruleId:'six-harmony',aPosition:'year',bPosition:'month'},x,y).questionShortStaggeredDecades;
 assert.deepEqual(differentManual,v);
});
test('staggered contextual coverage cannot synthesize missing clock or wholly unchecked decades',()=>{
 const x=born('1994-03-07'),y=born('1994-03-27');
 const opts={first:{date:'1997-03-23',time:'12:00',zone},second:{date:'1997-03-24',time:'09:00',zone}};
 assert.equal(run().questionShortStaggeredDecades,null);
 assert.equal(run({...opts,second:{...opts.second,time:''}},x,y).questionShortStaggeredDecades,null);
 assert.equal(run({...opts,daeunDirections:{a:'reverse'}},x,y).questionShortStaggeredDecades,null);
 assert.equal(run({...opts,daeunDirections:{}},x,y).questionShortStaggeredDecades,null);
});

test('one known Daeun is the necessary confirming source only when the calendar cannot suffice',()=>{
 const out=row(run({daeunDirections:{b:'forward'}}).questionShortOneDecadeElapsed);
 assert.deepEqual(out.confirmedSources,{calendar:0,a:0,b:day,'a-b':0});
 assert.ok(out.spans.every(x=>x.confirmedBasis==='b'));
 const swap=row(run({daeunDirections:{a:'forward'}},b,a).questionShortOneDecadeElapsed);
 assert.deepEqual(swap.confirmedSources,{calendar:0,a:day,b:0,'a-b':0});
 assert.ok(swap.spans.every(x=>x.confirmedBasis==='a'));
 const gap=row(run({daeunDirections:{b:'forward'},first:{date:'2027-11-20',time:'12:00',zone},
  second:{date:'2027-11-21',time:'12:00',zone}}).questionShortOneDecadeElapsed);
 assert.equal(gap.totals.confirmed,0);assert.ok(gap.spans.every(x=>x.confirmedBasis===undefined));
});
test('calendar, one-decade and two-decade contributions partition confirmed time once',()=>{
 const hour=3600000, ms=i=>Date.UTC(2028,0,1,i), at=i=>new Date(ms(i)).toISOString();
 const e=hit=>({status:hit?'same-sign-and-rule':'no-supported-match'});
 const frame=(i,a,b)=>({startUtc:at(i),endExclusiveUtc:at(i+1),evidence:{
  seun:{a:e(a),b:e(b)},wolun:{a:e(false),b:e(false)},ilun:{a:e(a),b:e(b)},
 }});
 const clock=[frame(0,true,true),frame(1,true,false),frame(2,false,true),frame(3,false,false),frame(4,false,true),frame(5,true,false)];
 const span=(i,j,match)=>({from:ms(i),to:ms(j),match});
 const aWindows=[span(0,4,true),span(4,5,false)];
 const bWindows=[span(1,4,true)];
 const out=partialRelationshipOverlap(clock,{a:aWindows,b:bWindows},at(0),at(6));
 assert.deepEqual(out.totals,{confirmed:4*hour,ruledOut:hour,unresolved:hour});
 assert.deepEqual(out.confirmedSources,{calendar:hour,a:hour,b:hour,'a-b':hour});
 assert.deepEqual(out.spans.map(x=>x.confirmedBasis),['calendar','b','a','a-b',undefined,undefined]);
});

test('unresolved time points to the missing person, but a confirmed absence cannot be reopened by an unknown decade',()=>{
 const opts={first:{date:'2027-11-20',time:'12:00',zone},second:{date:'2027-11-21',time:'12:00',zone}};
 const v=row(run({...opts,daeunDirections:{b:'forward'}}).questionShortOneDecadeElapsed);
 assert.deepEqual(v.unresolvedDecades,{a:17002101,b:0,'a-b':0});
 assert.deepEqual(v.spans.filter(x=>x.unresolvedDecades).map(x=>[x.unresolvedDecades,x.startUtc,x.endExclusiveUtc]),
  [['a','2027-11-20T03:00:00.000Z','2027-11-20T07:43:22.101Z']]);
 assert.ok(v.spans.filter(x=>x.status==='ruledOut').every(x=>!x.unresolvedDecades));
 assert.deepEqual(row(run({...opts,daeunDirections:{a:'forward'}},b,a).questionShortOneDecadeElapsed).unresolvedDecades,{a:0,b:17002101,'a-b':0});
 const hr=3600000,ms=i=>Date.UTC(2028,0,1,i),at=i=>new Date(ms(i)).toISOString();
 const e=v=>({status:v?'same-sign-and-rule':'no-supported-match'});
 const cases=[[false,true],[false,false],[true,false],[false,false]];
 const clock=cases.map(([a,b],i)=>({startUtc:at(i),endExclusiveUtc:at(i+1),evidence:{
  seun:{a:e(a),b:e(b)},wolun:{a:e(false),b:e(false)},ilun:{a:e(false),b:e(false)},
 }}));
 const own={a:[{from:ms(3),to:ms(4),match:false}],b:[]};
 const synth=partialRelationshipOverlap(clock,own,at(0),at(4));
 assert.deepEqual(synth.unresolvedDecades,{a:hr,b:hr,'a-b':hr});
 assert.deepEqual(synth.totals,{confirmed:0,ruledOut:hr,unresolved:3*hr});
 assert.deepEqual(synth.spans.map(x=>x.unresolvedDecades),['a','a-b','b',undefined]);
});
