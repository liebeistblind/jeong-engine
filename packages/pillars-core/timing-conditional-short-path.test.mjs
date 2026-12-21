import test from 'node:test';
import assert from 'node:assert/strict';
import {comparePersonalTimingObservations as compare} from './timing-analysis.mjs';
import {chart,tenGodFor} from './index.mjs';
import {conditionalLifeQuestionAgreement} from './timing-question-occupied-evidence.mjs';
const zone='Asia/Seoul',birth={birthDate:'1994-03-09',birthTime:'',dayRule:'late-rat',zone};
const first={date:'2025-04-04',time:'01:00',zone},second={date:'2025-04-06',time:'18:00',zone};
const compareUnknown=(last=second)=>compare(birth,first,last,{direction:'reverse'});

test('one feasible Day Stem stays fixed through the same three observed horizons',()=>{
 const out=compareUnknown(),r=out.conditionalShortTiming;
 assert.equal(out.jointPersonalPath,null);
 assert.equal(out.daeunPathBetween,null);
 assert.equal(r.scope,'without-daeun');
 assert.ok(r.alternatives.length>=2);
 const starts=[...new Set([...out.solarPathBetween.spans,...out.ilunBetween.occupied.segments].map(x=>x.startUtc))].sort();
 for(const {dayStem,spans,questions} of r.alternatives){
  assert.deepEqual(spans.map(x=>x.startUtc),starts);
  assert.equal(spans.reduce((sum,row)=>sum+row.elapsedMs,0),65*3600000);
  for(const span of spans){
   assert.deepEqual(Object.keys(span.roles).sort(),['ilun','seun','wolun']);
   for(const roles of Object.values(span.roles)){
    assert.equal(roles.dayStem,dayStem);
    assert.equal(tenGodFor(dayStem,roles.visible.stem).id,roles.visible.id);
    assert.equal(tenGodFor(dayStem,roles.principal.stem).id,roles.principal.id);
   }
  }
  assert.equal(questions.find(x=>x.id==='creative-project').status,'partial');
  assert.ok(questions.every(q=>q.spans.every(span=>span.unknown.length===2&&span.unknown.every(x=>x.level==='daeun'))));
 }
 const [a,b]=r.alternatives;
 assert.notEqual(a.spans[0].roles.seun.visible.id,b.spans[0].roles.seun.visible.id);
 assert.deepEqual(a.spans.map(s=>[s.seun,s.wolun,s.ilun]),b.spans.map(s=>[s.seun,s.wolun,s.ilun]));
 assert.equal(out.occupiedLifeQuestions.find(x=>x.id==='creative-project').status,'path-unavailable');
});

test('Ipchun splits the same observed time for both births even when Ilun does not change',()=>{
 const from={date:'2027-02-04',time:'10:40',zone},to={...from,time:'10:52'};
 const input={...birth,birthDate:'1994-03-18'};
 const read=compare(input,from,to),r=read.conditionalShortTiming;
 assert.equal(read.ilunBetween.events.length,0);
 assert.equal(read.daeunPathBetween,null);
 assert.equal(r.alternatives.length,2);
 const expected={
  Gye:[['direct-wealth','indirect-resource','hurting-officer'],['indirect-wealth','rival','hurting-officer']],
  Gap:[['eating-god','direct-officer','peer'],['hurting-officer','indirect-resource','peer']],
 };
 const witnesses={Gye:'22:59',Gap:'23:01'};
 for(const {dayStem,spans} of r.alternatives){
  assert.deepEqual(spans.map(s=>[s.seun,s.wolun,s.ilun]),[['Byeong O','Sin Chuk','Gap In'],['Jeong Mi','Im In','Gap In']]);
  assert.deepEqual(spans.map(s=>['seun','wolun','ilun'].map(level=>s.roles[level].visible.id)),expected[dayStem]);
  assert.equal(spans.reduce((sum,row)=>sum+row.elapsedMs,0),12*60000);
  const witness=compare({...input,birthTime:witnesses[dayStem]},from,to);
  assert.equal(witness.conditionalShortTiming,null);
  assert.equal(witness.solarPathBetween.spans[0].roles.seun.dayStem,dayStem);
  assert.equal(witness.ilunBetween.occupied.segments[0].visible.id,spans[0].roles.ilun.visible.id);
 }
 assert.equal(compare({...input,dayRule:'midnight'},from,to).conditionalShortTiming,null);
});
test('the same elapsed creative-project factor can be supported by different levels under the two birth cases',()=>{
 const from={date:'2027-02-04',time:'10:40',zone},to={...from,time:'10:52'};
 const r=compare({...birth,birthDate:'1994-03-18'},from,to).conditionalShortTiming;
 const choices=Object.fromEntries(r.alternatives.map(({dayStem,questions})=>[dayStem,questions.find(x=>x.id==='creative-project')]));
 const evidence=(q,id)=>q.factors.find(x=>x.id==='making-and-sharing'&&x.role.id===id);
 assert.equal(evidence(choices.Gye,'hurting-officer').elapsedMs,720000);
 assert.equal(evidence(choices.Gap,'hurting-officer').elapsedMs,720000);
 assert.deepEqual(evidence(choices.Gye,'hurting-officer').origins,['ilun','wolun']);
 assert.deepEqual(evidence(choices.Gap,'hurting-officer').origins,['seun']);
 assert.ok(Object.values(choices).every(q=>q.status==='partial'&&q.spans.every(row=>row.unknown.length===2&&row.unknown.every(x=>x.level==='daeun'))));
});
test('never adds conditional roles when the clock is missing or the birth Day Stem is known',()=>{
 assert.equal(compareUnknown({...second,time:''}).conditionalShortTiming,null);
 assert.equal(compareUnknown({...second,date:'2025-04-08'}).conditionalShortTiming,null);
 const known=compare({...birth,birthTime:'10:10'},first,second);
 assert.equal(known.conditionalShortTiming,null);
 assert.equal(known.occupiedLifeQuestions.find(x=>x.id==='creative-project').scope,'without-daeun');
});

test('an Ilun-only cutover keeps each feasible birth case alongside the held Seun and Wolun',()=>{
 const input={...birth,birthDate:'1994-03-18'};
 const from={date:'2027-02-07',time:'21:00',zone},to={date:'2027-02-08',time:'02:00',zone};
 const read=compare(input,from,to),report=read.conditionalShortTiming;
 assert.equal(read.solarPathBetween.events.length,0);
 assert.equal(read.ilunBetween.events.length,1);
 assert.equal(read.daeunPathBetween,null);
 assert.equal(report.scope,'without-daeun');
 const cases={Gye:{clock:'22:59',dayRoles:['indirect-wealth','direct-officer']},Gap:{clock:'23:01',dayRoles:['hurting-officer','indirect-wealth']}};
 assert.deepEqual(report.alternatives.map(x=>x.dayStem).sort(),Object.keys(cases).sort());
 for(const {dayStem,spans,questions} of report.alternatives){
  const witness=compare({...input,birthTime:cases[dayStem].clock},from,to);
  assert.deepEqual(spans.map(x=>x.elapsedMs),[7200000,10800000]);
  assert.equal(spans[1].startUtc,'2027-02-07T14:00:00.000Z');
  assert.equal(spans[0].seun,spans[1].seun);
  assert.equal(spans[0].wolun,spans[1].wolun);
  assert.deepEqual(spans.map(x=>x.roles.ilun.visible.id),cases[dayStem].dayRoles);
  assert.deepEqual(spans.map(x=>x.roles.ilun.visible.id),witness.ilunBetween.occupied.segments.map(x=>x.visible.id));
  for(const level of ['seun','wolun']){
   assert.equal(spans[0].roles[level].visible.id,witness.solarPathBetween.spans[0].roles[level].visible.id);
   assert.equal(spans[0].roles[level].principal.id,witness.solarPathBetween.spans[0].roles[level].principal.id);
  }
  assert.ok(questions.every(q=>q.spans.every(span=>span.unknown.every(x=>x.level==='daeun'))));
 }
 assert.equal(compare(input,from,{...from,time:'22:00'}).conditionalShortTiming.held,true);
});

test('shared creative factors and candidate-only cautions keep distinct sources and count each interval once',()=>{
 const input={...birth,birthDate:'1994-03-18'};
 const from={date:'2027-02-07',time:'21:00',zone},to={date:'2027-02-08',time:'02:00',zone};
 const alternatives=compare(input,from,to).conditionalShortTiming.alternatives;
 const report=conditionalLifeQuestionAgreement(alternatives,'creative-project');
 assert.deepEqual(report.scope,['seun','wolun','ilun']);
 assert.equal(report.elapsedMs,18000000);
 const factor=id=>report.factors.find(x=>x.id===id);
 assert.equal(factor('making-and-sharing').allMs,18000000);
 assert.equal(factor('project-resources').allMs,18000000);
 assert.equal(factor('schedule-obligations').someMs,18000000);
 assert.equal(factor('tools-and-learning').someMs,18000000);
 const start=factor('making-and-sharing').intervals[0];
 const evidence=stem=>start.byStem.find(x=>x.dayStem===stem).evidence;
 assert.deepEqual(evidence('Gye').flatMap(x=>x.origins.map(o=>o.level)),['wolun']);
 assert.deepEqual([...new Set(evidence('Gap').flatMap(x=>x.origins.map(o=>o.level)))],['seun','ilun']);
 assert.deepEqual(factor('schedule-obligations').intervals[0].byStem.map(x=>x.state).sort(),['not-observed','observed']);
 assert.ok(report.factors.every(x=>x.allMs+x.someMs+x.noneMs+x.unresolvedMs===report.elapsedMs));
 assert.equal(conditionalLifeQuestionAgreement([alternatives[0]],'creative-project'),null);
 const altered=structuredClone(alternatives);
 const gap=altered.find(x=>x.dayStem==='Gap').questions.find(q=>q.id==='creative-project');
 gap.spans[0].unknown.push({level:'ilun',slot:'visible'});
 assert.equal(conditionalLifeQuestionAgreement(altered,'creative-project').factors.find(x=>x.id==='schedule-obligations').unresolvedMs,7200000);
 gap.spans[0].startUtc='2027-02-07T12:30:00.000Z';
 assert.equal(conditionalLifeQuestionAgreement(altered,'creative-project'),null);
});

test('all 60 consecutive natal days preserve both late-Rat witnesses at an Ilun-only cutover',()=>{
 const from={date:'2027-02-07',time:'21:00',zone},to={date:'2027-02-08',time:'02:00',zone};
 const recordedDayStems=new Set(),visibleRoles=new Set(),datedPillars=new Set();
 const start=Date.UTC(1994,2,18);
 for(let day=0;day<60;day++){
  const birthDate=new Date(start+86400000*day).toISOString().slice(0,10);
  const input={...birth,birthDate};
  datedPillars.add(chart({...input,birthTime:'22:59'}).pillars.day.pillar);
  const unknown=compare(input,from,to);
  const alternatives=unknown.conditionalShortTiming.alternatives;
  assert.equal(alternatives.length,2,birthDate);
  for(const birthTime of ['22:59','23:01']){
   const known=compare({...input,birthTime},from,to);
   const expected=known.ilunBetween.occupied;
   const found=alternatives.find(x=>x.dayStem===expected.dayStem);
   assert.ok(found,birthDate+' '+birthTime);
   recordedDayStems.add(expected.dayStem);
   assert.deepEqual(found.spans.map(x=>x.elapsedMs),[7200000,10800000]);
   assert.deepEqual(found.spans.map(x=>[x.roles.ilun.visible.id,x.roles.ilun.principal.id]),
    expected.segments.map(x=>[x.visible.id,x.principal.id]),birthDate+' '+birthTime);
   for(const x of found.spans)visibleRoles.add(x.roles.ilun.visible.id);
  }
  for(const question of alternatives[0].questions){
   const agreement=conditionalLifeQuestionAgreement(alternatives,question.id);
   assert.equal(agreement.elapsedMs,18000000);
   assert.ok(agreement.factors.every(x=>x.allMs+x.someMs+x.noneMs+x.unresolvedMs===agreement.elapsedMs));
  }
 }
 assert.equal(datedPillars.size,60);
 assert.equal(recordedDayStems.size,10);
 assert.equal(visibleRoles.size,10);
});

test('a held short path retains each possible Day Stem without inventing a change',()=>{
 const zone='Asia/Seoul',input={birthDate:'1994-03-18',birthTime:'',zone,dayRule:'late-rat'};
 const from={date:'2027-02-07',time:'21:00',zone},to={...from,time:'22:00'};
 const result=compare(input,from,to),view=result.conditionalShortTiming;
 assert.equal(view.held,true);
 assert.deepEqual(result.solarPathBetween.events,[]);
 assert.deepEqual(result.ilunBetween.events,[]);
 assert.equal(result.daeunPathBetween,null);
 const times={Gye:'22:59',Gap:'23:01'};
 assert.deepEqual(view.alternatives.map(x=>x.dayStem).sort(),Object.keys(times).sort());
 for(const {dayStem,spans,questions} of view.alternatives){
  const named=compare({...input,birthTime:times[dayStem]},from,to).occupiedLifeQuestions;
  assert.equal(spans.length,1);
  assert.equal(spans[0].elapsedMs,3600000);
  for(const outcome of questions){
   const independentlyCalculated=named.find(x=>x.id===outcome.id);
   assert.equal(independentlyCalculated.held,true);
   assert.deepEqual(outcome.spans,independentlyCalculated.spans);
   assert.deepEqual(outcome.factors,independentlyCalculated.factors);
  }
 }
 const q=conditionalLifeQuestionAgreement(view.alternatives,'creative-project');
 assert.equal(q.elapsedMs,3600000);
 assert.ok(q.factors.some(x=>x.someMs===3600000));
 assert.ok(q.factors.every(x=>x.unresolvedMs===0));
 assert.equal(compare(input,from,{...to,date:'2027-02-08',time:''}).conditionalShortTiming,null);
 assert.equal(compare(input,from,from).conditionalShortTiming,null);
});

test('Agreement on a factor separates common evidence slots from disjoint and unverified slots',()=>{
 const from={date:'2027-02-07',time:'21:00',zone},to={date:'2027-02-08',time:'02:00',zone};
 const forDate=birthDate=>compare({...birth,birthDate},from,to).conditionalShortTiming.alternatives;
 const factor=a=>conditionalLifeQuestionAgreement(a,'creative-project').factors.find(row=>row.id==='making-and-sharing');
 const different=forDate('1994-03-18');
 const one=factor(different);
 assert.deepEqual(one.originAgreement,{sharedSlotMs:0,differentSlotMs:18000000,unresolvedSlotMs:0});
 assert.ok(one.intervals.every(({origins})=>origins.state==='differentSlot'));
 const same=factor(forDate('1994-03-19'));
 assert.deepEqual(same.originAgreement,{sharedSlotMs:18000000,differentSlotMs:0,unresolvedSlotMs:0});
 assert.ok(same.intervals.every(({origins})=>origins.shared.some(o=>o.level==='seun'&&o.slot==='visible')));
 const missing=structuredClone(different);
 const row=missing.find(item=>item.dayStem==='Gye').questions.find(q=>q.id==='creative-project').spans[0];
 row.unknown.push({level:'seun',slot:'visible'});
 const held=factor(missing);
 assert.deepEqual(held.originAgreement,{sharedSlotMs:0,differentSlotMs:10800000,unresolvedSlotMs:7200000});
 assert.equal(held.allMs,one.allMs);
 const unrelated=structuredClone(different);
 const candidates=unrelated.map(item=>item.questions.find(q=>q.id==='creative-project').spans[0]);
 const unrelatedSlot={level:'seun',slot:'principal'};
 assert.ok(candidates.every(row=>row.evidence.filter(item=>item.id==='making-and-sharing')
  .every(item=>!item.origins.some(slot=>slot.level===unrelatedSlot.level&&slot.slot===unrelatedSlot.slot))));
 candidates[0].unknown.push(unrelatedSlot);
 const stillDifferent=factor(unrelated);
 assert.deepEqual(stillDifferent.originAgreement,one.originAgreement);
 candidates[1].unknown.push(unrelatedSlot);
 const bothMissing=factor(unrelated);
 assert.deepEqual(bothMissing.originAgreement,held.originAgreement);
 for(const item of [one,same,held,stillDifferent,bothMissing])
  assert.equal(Object.values(item.originAgreement).reduce((a,b)=>a+b,0),item.allMs);
});

test('Timing candidates can agree on a period without using the same stem position',()=>{
 const from={date:'2027-02-07',time:'21:00',zone},to={date:'2027-02-08',time:'02:00',zone};
 const cases=birthDate=>compare({...birth,birthDate},from,to).conditionalShortTiming.alternatives;
 const pick=(alternatives,options)=>conditionalLifeQuestionAgreement(alternatives,'creative-project',options)
  .factors.find(row=>row.id==='making-and-sharing');
 const overlap=pick(cases('1994-03-10'));
 assert.equal(overlap.allMs,18000000);
 assert.deepEqual(overlap.originAgreement,{sharedSlotMs:0,differentSlotMs:18000000,unresolvedSlotMs:0});
 assert.deepEqual(overlap.periodAgreement,{sharedPeriodMs:18000000,differentPeriodMs:0,unresolvedPeriodMs:0});
 assert.deepEqual(overlap.intervals.map(({elapsedMs,origins})=>[elapsedMs,origins.periods.shared]),
  [[7200000,['seun']],[10800000,['seun','ilun']]]);
 assert.deepEqual(overlap.sharedSourceRuns.map(({startUtc,endExclusiveUtc,elapsedMs,origins})=>
  [startUtc,endExclusiveUtc,elapsedMs,origins.periods.shared,origins.shared]),[
  ['2027-02-07T12:00:00.000Z','2027-02-07T14:00:00.000Z',7200000,['seun'],[]],
  ['2027-02-07T14:00:00.000Z','2027-02-07T17:00:00.000Z',10800000,['seun','ilun'],[]],
 ]);
 assert.equal(overlap.sharedSourceRuns.reduce((sum,x)=>sum+x.elapsedMs,0),overlap.allMs);

 for(const span of overlap.intervals)assert.deepEqual(span.byStem.map(({dayStem,evidence})=>[
  dayStem,evidence.flatMap(x=>x.origins).filter(x=>x.level==='seun').map(x=>x.slot),
 ]),[['Eul',['visible']],['Byeong',['principal']]]);
 const solarOnly=pick(cases('1994-03-10'),{scope:'year-month'});
 assert.ok(solarOnly.intervals.every(row=>JSON.stringify(row.origins.periods.shared)==='["seun"]'));
 const different=cases('1994-03-18');
 const disjoint=pick(different);
 assert.deepEqual(disjoint.periodAgreement,{sharedPeriodMs:0,differentPeriodMs:18000000,unresolvedPeriodMs:0});
 const row=different.find(item=>item.dayStem==='Gye').questions.find(q=>q.id==='creative-project').spans[0];
 row.unknown.push({level:'seun',slot:'principal'});
 const unverifiedLevel=pick(different);
 assert.deepEqual(unverifiedLevel.originAgreement,disjoint.originAgreement);
 assert.deepEqual(unverifiedLevel.periodAgreement,{sharedPeriodMs:0,differentPeriodMs:10800000,unresolvedPeriodMs:7200000});
 for(const factor of [overlap,solarOnly,disjoint,unverifiedLevel])
  assert.equal(Object.values(factor.periodAgreement).reduce((a,b)=>a+b,0),factor.allMs);
});

test('Shared-period Timing lesson fixes both observation clocks and keeps the birth hour unknown',async()=>{
 const {workedTimingExample}=await import('./worked-calendar-examples.mjs');
 const key='timing-common-period-different-slots',cfg=workedTimingExample('?example='+key+'&birthTime=08%3A00');
 assert.equal(workedTimingExample('?example='+key+'&example='+key),null);
 assert.deepEqual([cfg.birthDate,cfg.birthTime,cfg.zone,cfg.dayRule,cfg.direction,cfg.lesson],
  ['1994-03-10','','Asia/Seoul','late-rat','skip','conditional-ilun-common-period']);
 const alts=compare({...birth,birthDate:cfg.birthDate},
  {date:cfg.observationDate,time:cfg.observationTime,zone:cfg.observationZone},
  {date:cfg.comparisonDate,time:cfg.comparisonTime,zone:cfg.observationZone}).conditionalShortTiming.alternatives;
 const factor=conditionalLifeQuestionAgreement(alts,'creative-project').factors.find(x=>x.id==='making-and-sharing');
 assert.equal(factor.periodAgreement.sharedPeriodMs,18000000);
 assert.equal(factor.originAgreement.sharedSlotMs,0);
});

test('unknown birth agreement does not join matching source ranges across a gap',()=>{
 const from={date:'2027-02-07',time:'21:00',zone},to={date:'2027-02-08',time:'02:00',zone};
 const candidates=structuredClone(compare({...birth,birthDate:'1994-03-18'},from,to).conditionalShortTiming.alternatives);
 const gapStart='2027-02-07T12:15:00.000Z',gapEnd='2027-02-07T12:45:00.000Z';
 for(const [i,{questions}] of candidates.entries()){
  const spans=questions.find(x=>x.id==='creative-project').spans,span=spans[0];
  spans.splice(0,1,{...span,endExclusiveUtc:gapStart,elapsedMs:900000},
   {...span,startUtc:gapStart,endExclusiveUtc:gapEnd,elapsedMs:1800000,
    evidence:i?span.evidence:span.evidence.filter(x=>x.id!=='making-and-sharing')},
   {...span,startUtc:gapEnd,elapsedMs:4500000});
 }
 const outcome=conditionalLifeQuestionAgreement(candidates,'creative-project').factors.find(x=>x.id==='making-and-sharing');
 assert.equal(outcome.allMs,16200000);
 assert.deepEqual(outcome.sharedSourceRuns.map(x=>[x.startUtc,x.endExclusiveUtc,x.elapsedMs]),[
  ['2027-02-07T12:00:00.000Z',gapStart,900000],
  [gapEnd,'2027-02-07T17:00:00.000Z',15300000],
 ]);
});

test('coexisting creative factors must share one Day Stem case, not just a clock',()=>{
 const input={...birth,birthDate:'1994-03-18'};
 const from={date:'2027-02-07',time:'21:00',zone},to={date:'2027-02-08',time:'02:00',zone};
 const alts=compare(input,from,to).conditionalShortTiming.alternatives;
 const summary=(a=alts,scope)=>conditionalLifeQuestionAgreement(a,'creative-project',scope?{scope}:undefined);
 const select=(report,lead='tools-and-learning')=>report.pairs.find(p=>p.focusId===lead&&p.checkId==='schedule-obligations');
 const result=summary(),split=select(result);
 const periodStates=report=>report.pairs.find(p=>p.focusId==='making-and-sharing'&&p.checkId==='project-resources');
 const both=periodStates(result);
 assert.equal(both.totals.all,18000000,'both factors appear in both birth cases');
 const periods=pair=>pair.intervals.map(r=>r.periodCases.map(({dayStem,status,commonPeriods})=>[dayStem,status,commonPeriods]));
 const expectation=[
  [['Gye','different-periods-only',[]],['Gap','same-period',['seun']]],
  [['Gye','different-periods-only',[]],['Gap','same-period',['seun','ilun']]],
 ];
 assert.deepEqual(periods(both),expectation);
 assert.deepEqual(periods(periodStates(summary([...alts].reverse()))),expectation.map(rows=>[...rows].reverse()));
 assert.deepEqual(periods(periodStates(summary(alts,'year-month'))),expectation.map(rows=>rows.map(
  ([stem,state,levels])=>[stem,state,levels.filter(level=>level!=='ilun')])));
 assert.deepEqual(split.totals,{all:0,some:0,split:18000000,absent:0,unresolved:0});
 assert.deepEqual(split.intervals.map(x=>[x.status,x.focusCases,x.checkCases,x.present,x.unresolved]),[
  ['split',['Gap'],['Gye'],[],[]],['split',['Gap'],['Gye'],[],[]],
 ]);
 const joint=select(result,'making-and-sharing');
 assert.equal(joint.totals.some,18000000);
 assert.ok(joint.intervals.every(x=>x.present.includes('Gye')));
 assert.deepEqual(joint.intervals.map(x=>x.caseCounts),[
  {confirmed:1,excluded:1,unresolved:0},{confirmed:1,excluded:1,unresolved:0},
 ]);
 const partial=structuredClone(alts);
 partial.find(x=>x.dayStem==='Gap').questions.find(q=>q.id==='creative-project').spans[0].unknown.push({level:'wolun',slot:'principal'});
 const partialJoint=select(summary(partial),'making-and-sharing');
 assert.deepEqual(partialJoint.intervals.map(x=>x.caseCounts),[
  {confirmed:1,excluded:0,unresolved:1},{confirmed:1,excluded:1,unresolved:0},
 ]);
 assert.deepEqual(select(summary([...partial].reverse()),'making-and-sharing').intervals.map(x=>x.caseCounts),
  partialJoint.intervals.map(x=>x.caseCounts));
 assert.deepEqual(split.intervals[0].caseCounts,{confirmed:0,excluded:2,unresolved:0});
 for(const pair of result.pairs)assert.equal(Object.values(pair.totals).reduce((a,b)=>a+b,0),result.elapsedMs);
 const uncertain=structuredClone(alts);
 const slot=uncertain.find(x=>x.dayStem==='Gye').questions.find(q=>q.id==='creative-project').spans[0];
 slot.unknown.push({level:'wolun',slot:'principal'});
 assert.equal(select(summary(uncertain)).totals.unresolved,7200000);
 assert.equal(select(summary(uncertain)).totals.split,10800000);
 assert.equal(select(summary(alts,'year-month')).totals.split,18000000);
 assert.equal(select(summary([...alts].reverse())).totals.split,18000000);
});

test('compare a named common period across all feasible cases, not merely within each case',()=>{
 const from={date:'2027-02-07',time:'21:00',zone},to={date:'2027-02-08',time:'02:00',zone};
 const cases=birthDate=>compare({...birth,birthDate},from,to).conditionalShortTiming.alternatives;
 const selected=(a,id,focus,check,scope)=>conditionalLifeQuestionAgreement(a,id,scope?{scope}:undefined).pairs.find(
  p=>p.focusId===focus&&p.checkId===check).intervals;
 const resource=(a,scope)=>selected(a,'resource-commitment','resource-allocation','fixed-obligations',scope);
 const creative=a=>selected(a,'creative-project','making-and-sharing','project-resources');
 const supported=cases('1994-01-02');
 const outcome=resource(supported);
 assert.deepEqual(outcome.map(x=>[x.elapsedMs,x.acrossCasePeriods]),[
  [7200000,{status:'shared',shared:['wolun'],unchecked:[]}],
  [10800000,{status:'shared',shared:['wolun'],unchecked:[]}],
 ]);
 for(const alternate of [resource([...supported].reverse()),resource(supported,'year-month')])
  assert.deepEqual(alternate.map(x=>x.acrossCasePeriods),outcome.map(x=>x.acrossCasePeriods));
 const mixed=cases('1994-03-18');
 assert.ok(creative(mixed).every(x=>x.status==='all'&&x.acrossCasePeriods.status==='none'));
 const partial=structuredClone(mixed);
 const row=partial.find(x=>x.dayStem==='Gye').questions.find(q=>q.id==='creative-project').spans[0];
 for(const item of row.evidence)item.origins=item.origins.filter(o=>o.level!=='seun'||o.slot!=='principal');
 row.evidence=row.evidence.filter(e=>e.origins.length);
 row.unknown.push({level:'seun',slot:'principal'},{level:'seun',slot:'principal'});
 assert.deepEqual(creative(partial).map(x=>x.acrossCasePeriods),[
  {status:'unresolved',shared:[],unchecked:['seun']},
  {status:'none',shared:[],unchecked:[]},
 ]);
 const incomplete=structuredClone(supported);
 const only=incomplete[0].questions.find(q=>q.id==='resource-commitment').spans[0];
 only.evidence=only.evidence.filter(e=>e.id!=='fixed-obligations');
 only.unknown.push({level:'wolun',slot:'principal'});
 assert.equal(resource(incomplete)[0].acrossCasePeriods,null);
});

test('conditional timing identifies which factor needs Ilun on each possible chart',()=>{
 const from={date:'2024-01-19',time:'22:00',zone},to={date:'2024-01-21',time:'03:00',zone};
 const a=compare({...birth,birthDate:'1994-01-31'},from,to).conditionalShortTiming.alternatives;
 const find=(cases,scope)=>conditionalLifeQuestionAgreement(cases,'shared-commitments',scope?{scope}:undefined)
  .pairs.find(x=>x.focusId==='support-available'&&x.checkId==='pressure-or-boundaries').intervals;
 const rows=find(a);
 assert.deepEqual(rows[0].dayBasis,[{dayStem:'Jeong',status:'without-day'},{dayStem:'Mu',status:'focus-needs-day',
  witnesses:[{factorId:'support-available',slot:'principal',
   role:{id:'direct-resource',label:'Direct Resource',dayStem:'Mu',stem:'Jeong'}}]}]);
 assert.deepEqual([rows[0].startUtc,rows[0].endExclusiveUtc],['2024-01-19T13:00:00.000Z','2024-01-19T14:00:00.000Z']);
 assert.deepEqual(find([...a].reverse())[0].dayBasis,[...rows[0].dayBasis].reverse());
 assert.ok(rows.slice(1).every(s=>s.dayBasis.every(x=>x.status==='without-day')));
 assert.ok(find(a,'year-month').every(s=>s.dayBasis.length===0));
 const partial=structuredClone(a);
 const slot=partial.find(x=>x.dayStem==='Mu').questions.find(q=>q.id==='shared-commitments').spans[0];
 for(const entry of slot.evidence)entry.origins=entry.origins.filter(x=>x.level!=='wolun'||x.slot!=='principal');
 slot.evidence=slot.evidence.filter(x=>x.origins.length);
 slot.unknown.push({level:'wolun',slot:'principal'});
 const first=find(partial)[0];
 assert.deepEqual(first.caseCounts,rows[0].caseCounts);
 assert.deepEqual(first.dayBasis,[{dayStem:'Jeong',status:'without-day'},{dayStem:'Mu',status:'unverified'}]);
});

test('the worked Ilun example keeps the birth hour blank and restores exact daily evidence',async()=>{
 const {workedTimingExample}=await import('./worked-calendar-examples.mjs');
 const key='timing-ilun-witness',cfg=workedTimingExample('?example='+key+'&birthTime=11:00&comparisonDate=2039-01-01');
 assert.equal(workedTimingExample('?example='+key+'&example=timing-four-periods'),null);
 assert.deepEqual([cfg.birthTime,cfg.explicitUnknownTime,cfg.observationDate,cfg.observationTime,cfg.comparisonDate,cfg.comparisonTime],
  ['',true,'2024-01-19','22:00','2024-01-21','03:00']);
 const at=(date,time)=>({date,time,zone:cfg.observationZone});
 const r=compare({birthDate:cfg.birthDate,birthTime:cfg.birthTime,zone:cfg.zone,dayRule:cfg.dayRule},
  at(cfg.observationDate,cfg.observationTime),at(cfg.comparisonDate,cfg.comparisonTime));
 const row=conditionalLifeQuestionAgreement(r.conditionalShortTiming.alternatives,'shared-commitments').pairs
  .find(x=>x.focusId==='support-available'&&x.checkId==='pressure-or-boundaries').intervals[0];
 assert.deepEqual([row.startUtc,row.endExclusiveUtc,row.dayBasis[0].dayStem,row.dayBasis[0].status],
  ['2024-01-19T13:00:00.000Z','2024-01-19T14:00:00.000Z','Jeong','without-day']);
 const w=row.dayBasis[1].witnesses[0];
 assert.deepEqual([row.dayBasis[1].dayStem,w.slot,w.role.stem,w.role.id],['Mu','principal','Jeong','direct-resource']);
});
