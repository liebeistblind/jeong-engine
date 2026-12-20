import assert from 'node:assert/strict';
import {test} from 'node:test';
import {chart,daeunObservationPossibilities,hiddenStemsFor,monthRootClockPossibilitiesFor,tenGodFor,timingAt} from './index.mjs';
import {relationshipConditionalRoles,relationshipPairPossibilities} from './relationship-analysis.mjs';
import {reviewCandidateDates} from './date-review.mjs';
import {analyzeTimingLayers} from './timing-analysis.mjs';
import {workedCalendarExample,workedDateExample,workedRelationshipExample,workedTimingExample} from './worked-calendar-examples.mjs';

test('Only links to a single named calendar lesson can prefill the calculator',()=>{
 assert.deepEqual(workedCalendarExample('?example=2027-before-ipchun&birthDate=1901-01-01'),{calendar:'gregorian',date:'2027-02-04',time:'10:40'});
 assert.deepEqual(workedCalendarExample('?example=2027-after-ipchun'),{calendar:'gregorian',date:'2027-02-04',time:'10:52'});
 assert.deepEqual(workedCalendarExample('?example=2027-seollal'),{calendar:'korean-lunar',date:'2027-01-01',time:'12:00'});
 for(const search of ['', '?example=2099-01-01','?example=constructor','?example=2027-seollal&example=2027-before-ipchun']){
  assert.equal(workedCalendarExample(search),null);
 }
});

test('The two named Day Pillar studies share exactly three pillars without accepting arbitrary inputs',()=>{
 const primary=workedCalendarExample('?example=day-pillar-gap-in-spring&date=1901-01-01');
 const alternate=workedCalendarExample('?example=day-pillar-gap-in-summer&zone=America%2FLos_Angeles');
 assert.deepEqual(primary,{calendar:'gregorian',date:'2027-02-04',time:'12:00',lesson:'day-pillar-studies'});
 assert.deepEqual(alternate,{calendar:'gregorian',date:'2027-06-04',time:'12:00',lesson:'day-pillar-studies'});
 assert.equal((Date.parse(alternate.date)-Date.parse(primary.date))/86400000,120);
 const [spring,summer]=[primary,alternate].map(({date,time})=>chart({birthDate:date,birthTime:time,zone:'Asia/Seoul',dayRule:'midnight'}));
 for(const position of ['year','day','hour'])assert.deepEqual(spring.pillars[position],summer.pillars[position]);
 assert.equal(spring.pillars.day.pillar,'Gap In');
 assert.equal(spring.pillars.month.pillar,'Im In');
 assert.equal(summer.pillars.month.pillar,'Eul Sa');
 assert.equal(spring.solarBoundary.previous,'Start of Spring');
 assert.equal(summer.solarBoundary.previous,'Start of Summer');
 assert.equal(tenGodFor('Gap',spring.pillars.month.stem).id,'indirect-resource');
 assert.equal(tenGodFor('Gap',summer.pillars.month.stem).id,'rival');
 assert.equal(workedCalendarExample('?example=day-pillar-gap-in-spring&example=day-pillar-gap-in-summer'),null);
});

test('The June lesson keeps the Month and Day Stem fixed while changing the Day Branch',()=>{
 const samples=['gap-ja','gap-sul'].map(id=>workedCalendarExample('?example=day-pillar-'+id+'-june'));
 for(const s of samples)assert.equal(s.lesson,'day-pillar-branch-study');
 const [a,b]=samples.map(({date,time})=>chart({birthDate:date,birthTime:time,zone:'Asia/Seoul',dayRule:'midnight'}));
 for(const where of ['year','month','hour'])assert.deepEqual(a.pillars[where],b.pillars[where]);
 assert.equal(a.pillars.month.pillar,'Byeong O');
 assert.deepEqual([a.pillars.day.pillar,b.pillars.day.pillar],['Gap Ja','Gap Sul']);
 const main=d=>hiddenStemsFor(d.branch).find(h=>h.role==='principal')?.stem;
 const aMain=main(a.pillars.day),bMain=main(b.pillars.day);
 assert.deepEqual([aMain,bMain],['Gye','Mu']);
 assert.deepEqual([tenGodFor(a.pillars.day.stem,aMain).id,tenGodFor(b.pillars.day.stem,bMain).id],['direct-resource','indirect-wealth']);
});

test('Only the named Timing lesson fills its fictional birth chart and observation',()=>{
 const example=workedTimingExample('?example=timing-mixed-cues&birthDate=1901-01-01&observationTime=00:00');
 assert.deepEqual(example,{birthDate:'1998-03-18',birthTime:'10:10',zone:'Asia/Seoul',dayRule:'midnight',
  observationDate:'2026-06-03',observationTime:'12:00'});
 assert.equal(workedTimingExample('?example=timing-mixed-cues&example=timing-mixed-cues'),null);
 assert.equal(workedTimingExample('?example=2027-seollal'),null);
 assert.equal(workedCalendarExample('?example=timing-mixed-cues'),null);
});

test('Relationship practice uses two fixed synthetic inputs and rejects ambiguous or unrelated selections',()=>{
 const sample=workedRelationshipExample('?example=relationship-two-cues&aDate=1901-01-01&time=00:00');
 assert.deepEqual(sample,{aDate:'1994-03-09',bDate:'1994-03-25',time:'10:10',zone:'Asia/Seoul',dayRule:'midnight'});
 assert.equal(workedTimingExample('?example=relationship-two-cues'),null);
 assert.equal(workedRelationshipExample('?example=relationship-two-cues&example=relationship-two-cues'),null);
 assert.equal(workedRelationshipExample('?example=timing-mixed-cues'),null);
});

test('Conditional pair practice leaves only A time unknown and cannot read personal fields from its link',()=>{
 const sample=workedRelationshipExample('?example=relationship-conditional-pair&aTime=07:10&bTime=13:10&zone=UTC');
 assert.deepEqual(sample,{aDate:'1998-03-18',bDate:'1994-03-18',aTime:'',bTime:'10:10',zone:'Asia/Seoul',dayRule:'midnight',lens:'partners',lesson:'conditional-pairs'});
 const {aDate,bDate,aTime,bTime,zone,dayRule}=sample;
 const result=relationshipPairPossibilities({birthDate:aDate,birthTime:aTime,zone,dayRule},
  {birthDate:bDate,birthTime:bTime,zone,dayRule},{aPosition:'hour',bPosition:'day'});
 assert.deepEqual(result.existing,{stem:'withheld',branch:'withheld'});
 const kinds=result.outcomes.map(row=>['stem','branch'].map(axis=>row[axis].map(rule=>rule.id).join('+')).join('|'));
 for(const pattern of ['stem-combination|six-harm','|six-harmony','|'])assert.ok(kinds.includes(pattern));
 assert.ok(!kinds.includes('stem-combination|six-harmony'));
});

test('Date selection keeps a fixed fictional chart and range distinct from schedule input',()=>{
 const sample=workedDateExample('?example=date-selection-natal-cues&birthDate=1901-01-01&end=2099-12-31');
 assert.deepEqual(sample,{birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul',dayRule:'midnight',
  start:'2027-02-01',end:'2027-02-03',time:'12:00'});
 assert.equal(workedDateExample('?example=date-selection-natal-cues&example=relationship-two-cues'),null);
 assert.equal(workedDateExample('?example=timing-mixed-cues'),null);
});

test('The annual role lesson distinguishes its selected reference from the observed decade',()=>{
 const sample=workedTimingExample('?example=timing-annual-roles&direction=reverse&order=9');
 const {observationDate:date,observationTime:time,direction,order,...birth}=sample;
 assert.deepEqual([direction,order],['forward',2]);
 const result=analyzeTimingLayers(birth,{date,time},{direction,order});
 assert.equal(result.layers.daeun.pillar.pillar,'Gi Sa');
 assert.equal(result.layers.daeun.observationPeriod.pillar.pillar,'Gyeong O');
 assert.equal(result.layers.daeun.observationPeriod.order,3);
 assert.ok(result.longFlow.rolePatterns.sameRole.some(({slot,evidence})=>slot==='principal'&&
  evidence.map(row=>row.level+':'+row.roleId).join(',')==='seun:direct-officer,wolun:direct-officer'));
 assert.ok(result.longFlow.rolePatterns.sameRelation.some(({slot,evidence})=>slot==='visible'&&
  evidence.map(row=>row.level+':'+row.roleId).join(',')==='daeun:seven-killings,wolun:direct-officer'));
 assert.equal(workedTimingExample('?example=timing-annual-roles&example=timing-mixed-cues'),null);
});
test('Daeun practice varies only the observation date while birth time and exact dates remain unresolved',()=>{
 const march=workedTimingExample('?example=timing-daeun-unknown-march&birthTime=10:10&order=9&direction=reverse');
 const july=workedTimingExample('?example=timing-daeun-unknown-july&birthDate=1901-01-01');
 assert.equal(march.birthTime,'');
 assert.equal(march.order,2);
 assert.equal(march.direction,'forward');
 assert.deepEqual({...march,observationDate:'2024-07-18'},july);
 const replay=({observationDate:date,observationTime:time,direction,order,lesson,...birth})=>{
  const observed=timingAt({date,time,zone:birth.zone});
  return daeunObservationPossibilities(birth,observed.observationUtc,direction);
 };
 const a=replay(march),b=replay(july);
 assert.deepEqual([a.status,b.status],['multiple-modeled-outcomes','same-modeled-outcome']);
 assert.deepEqual(a.options.map(x=>x.order),[2,3]);
 assert.deepEqual(b.options.map(x=>x.order),[3]);
 assert.notEqual(b.options[0].windowLimits.earliest.startUtc,b.options[0].windowLimits.latest.startUtc);
});

test('The two retained-group practice links replay one cutoff and ignore supplied chart fields',()=>{
 const before=workedTimingExample('?example=timing-retained-trio-before&birthDate=1901-01-01&zone=UTC');
 const after=workedTimingExample('?example=timing-retained-trio-after');
 assert.equal(before.birthDate,'1998-03-18');
 assert.equal(before.zone,'Asia/Seoul');
 assert.equal(before.lesson,'retained-solar-trio');
 const run=({observationDate,observationTime,...birth})=>analyzeTimingLayers(birth,{date:observationDate,time:observationTime});
 const a=run(before).nextSolarTransitions.wolun,b=run(after).enteredSolarTransitions.wolun;
 assert.equal(a.atUtc,b.atUtc);
 assert.deepEqual(a.concurrentSolarTransition,b.concurrentSolarTransition);
 assert.ok(a.concurrentSolarTransition.retained.some(row=>row.evidenceChanged.natalAnchors));
});

test('The daylight-saving practice links change the observation clock and preserve the birth zone',()=>{
 const a=workedTimingExample('?example=timing-ilun-spring-clock&observationZone=UTC'),b=workedTimingExample('?example=timing-ilun-autumn-clock');
 for(const sample of [a,b]){
  assert.equal(sample.zone,'Asia/Seoul');
  assert.equal(sample.observationZone,'America/New_York');
 }
 const run=({observationDate,observationTime,observationZone,...birth})=>
  analyzeTimingLayers(birth,{date:observationDate,time:observationTime,zone:observationZone});
 assert.deepEqual([run(a).ilunWindow.elapsedMs,run(b).ilunWindow.elapsedMs],[23*3600000,25*3600000]);
});

test('A fictional daily contrast keeps the activation total and changes the mix of cues',()=>{
 const run=key=>{
  const {observationDate:date,observationTime:time,...birth}=workedTimingExample('?example='+key+'&birthDate=1901-01-01');
  return analyzeTimingLayers(birth,{date,time}).dailyActivation;
 };
 const first=run('timing-mixed-cues'),second=run('timing-equal-activation');
 assert.deepEqual([first.score,second.score],[3,3]);
 assert.deepEqual(first.footprint,{coordinationOnly:1,adjustmentOnly:1,both:1,otherOnly:0});
 assert.deepEqual(second.footprint,{coordinationOnly:2,adjustmentOnly:1,both:0,otherOnly:0});
});

test('The joint clock lesson cannot put a time into either teaching chart',()=>{
 const selected=workedRelationshipExample('?example=relationship-joint-clock-cues&time=10%3A10&zone=Europe%2FLondon&bDate=2026-03-06');
 assert.deepEqual(selected,{aDate:'2024-03-10',bDate:'2024-11-03',time:'',zone:'America/New_York',dayRule:'midnight',lesson:'joint-clock-cues'});
 assert.equal(workedRelationshipExample('?example=relationship-two-cues&example=relationship-joint-clock-cues'),null);
});

test('Repeated start practice keeps an explicitly chosen finish and does not fill birth data',()=>{
 const sample=workedDateExample('?example=date-selection-repeated-start&birthDate=1901-01-01&fold=later&windowEnd=08:00');
 assert.equal(sample.birthDate,undefined);
 assert.deepEqual([sample.fold,sample.endFold,sample.windowEnd],['','earlier','01:45']);
 const result=reviewCandidateDates(null,sample);
 assert.equal(result.mode,'schedule-only');
 assert.deepEqual(result.rows[0].repeatedLocalClocks.choices.map(row=>row.elapsedMinutes),[15,null]);
 assert.equal(workedDateExample('?example=date-selection-repeated-start&example=date-selection-natal-cues'),null);
});

test('Unknown-Hour practice keeps the birth time blank despite supplied query data',()=>{
 const input=workedTimingExample('?example=timing-unknown-hour-counts&birthTime=10:10');
 assert.equal(input.birthTime,'');
 assert.equal(input.lesson,'ilun-possible-totals');
 const {observationDate:date,observationTime:time,...birth}=input;
 const r=analyzeTimingLayers(birth,{date,time});
 assert.equal(r.dailyActivation.score,null);
 assert.deepEqual(r.dailyActivationPossibilities.counts,[2,3]);
 assert.ok(r.dailyActivationExamples.find(x=>x.count===3).alternative);
});

test('Both worked Midnight links point to the same structural comparison at one exact boundary',()=>{
 const run=id=>{
  const {observationDate:date,observationTime:time,lesson,...birth}=workedTimingExample('?example='+id+'&birthDate=1901-01-01');
  assert.equal(lesson,'ilun-pair-cutoff');
  assert.equal(birth.birthTime,'10:10');
  assert.equal(birth.dayRule,'midnight');
  return analyzeTimingLayers(birth,{date,time});
 };
 const before=run('timing-ilun-pairs-before'),at=run('timing-ilun-pairs-at');
 assert.equal(before.ilunTransitions.next.atUtc,'2026-06-03T15:00:00.000Z');
 assert.deepEqual(before.ilunTransitions.next,at.ilunTransitions.entered);
 assert.equal(before.ilunTransitions.next.positions.month.branch.onlyAfter[0].id,'six-clash');
});

test('The two-window lesson exposes four hypothetical pairings without resolving either endpoint',()=>{
 const sample=workedDateExample('?example=date-selection-repeated-both&birthDate=1901-01-01&fold=later&endFold=earlier');
 assert.equal(sample.birthDate,undefined);
 assert.equal(sample.fold,'');assert.equal(sample.endFold,'');
 const row=reviewCandidateDates(null,sample).rows[0];
 assert.equal(row.window,null);
 assert.equal(row.fit.status,'confirm-clock');
 assert.deepEqual(row.repeatedWindowPairs.map(x=>x.elapsedMinutes),[15,75,null,15]);
});

test('Seoul practice shows which hypothetical window reaches the minimum without choosing a clock',()=>{
 const sample=workedDateExample('?example=date-selection-seoul-minimum&minimumMinutes=1&fold=earlier');
 assert.equal(sample.birthDate,undefined);
 assert.equal(sample.minimumMinutes,30);
 assert.equal(sample.fold,'');
 assert.equal(sample.endFold,'');
 const row=reviewCandidateDates(null,sample).rows[0];
 assert.equal(row.window,null);
 assert.equal(row.fit.status,'confirm-clock');
});

test('The Ipchun outlook lesson replays one shared boundary with distinct yearly and monthly evidence',()=>{
 const run=id=>{
  const q=workedTimingExample('?example=timing-ipchun-outlook-'+id+'&observationTime=07%3A00');
  return analyzeTimingLayers(q,{date:q.observationDate,time:q.observationTime,zone:q.observationZone});
 };
 const before=run('before').nextSolarTransitions,after=run('after').enteredSolarTransitions;
 assert.equal(before.seun.atUtc,before.wolun.atUtc);
 for(const level of ['seun','wolun']){
  assert.equal(before[level].atUtc,after[level].atUtc);
  assert.deepEqual(before[level].outlookTransition,after[level].outlookTransition);
 }
 assert.deepEqual(before.seun.outlookTransition.onlyAfter.map(x=>x.id),['allocation']);
 assert.deepEqual(before.wolun.outlookTransition.onlyAfter.map(x=>x.id),['support','shared-capacity']);
});

test('The daily worked links preserve the birth chart and distinguish present but different rules from exact repeats',()=>{
 const outcomes=id=>{
  const q=workedTimingExample('?example='+id);
  const cues=analyzeTimingLayers(q,{date:q.observationDate,time:q.observationTime}).outlook.dailyStructuralEchoes;
  return [q.birthDate,q.birthTime,cues];
 };
 const [date,time,sim]=outcomes('timing-daily-similar-rule');
 const [sameDate,sameTime,exact]=outcomes('timing-daily-exact-repeat');
 assert.deepEqual([date,time],[sameDate,sameTime]);
 assert.deepEqual([sim.matches.length,sim.differentPairs[0].id], [0,'punishment-pair']);
 assert.deepEqual(exact.matches.map(row=>row.observed),['Mi','Mi']);
});

test('The conditional reference lesson changes only Chart A’s possible anchor, not Chart B’s day pillar',()=>{
 const sample=workedRelationshipExample('?example=relationship-conditional-day-anchor&bDate=1901-01-01');
 const a={birthDate:sample.aDate,birthTime:sample.aTime,zone:sample.zone,dayRule:sample.dayRule};
 const b={birthDate:sample.bDate,birthTime:sample.bTime,zone:sample.zone,dayRule:sample.bDayRule};
 assert.equal(a.birthTime,'');
 assert.equal(b.dayRule,'midnight');
 assert.equal(chart(b).pillars.day.pillar,'Gye Myo');
 const options=relationshipConditionalRoles(a,b,{direction:'aFromB',position:'day'});
 assert.deepEqual(options.examples.map(row=>[row.anchor,row.stem,row.branch,row.visible.id,row.hidden.id]),[
  ['Gap','Gye','Myo','direct-resource','rival'],
  ['Eul','Gye','Myo','indirect-resource','peer'],
 ]);
});

test('Worked cutoff lessons include a direction without substituting a reference decade',()=>{
 for(const [id,date,natal,status] of [
  ['timing-cutoff-reading-change','2024-07-18','Ja','changes-reading'],
  ['timing-cutoff-evidence-change','2026-06-05','Myo','same-reading-new-evidence'],
 ]){
  const sample=workedTimingExample('?example='+id+'&direction=reverse&order=9&observationDate=1901-01-01');
  assert.equal(sample.observationDate,date);
  assert.equal(sample.direction,'forward');
  assert.equal(sample.order,undefined);
  const result=analyzeTimingLayers(sample,{date,time:sample.observationTime},{direction:sample.direction});
  assert.equal(result.layers.daeun.status,'observation-only');
  const change=result.ilunTransitions.next.structuralContextTransition;
  assert.ok(change.changes.some(row=>row.natal===natal&&row.status===status));
 }
});

test('Natal precedent practice uses only its defined fictional charts',()=>{
 const sample=workedRelationshipExample('?example=relationship-natal-precedent&aDate=1901-01-01&time=00%3A00');
 assert.deepEqual([sample.aDate,sample.bDate,sample.time],['1994-03-18','1994-05-10','10:10']);
 assert.equal(sample.lesson,'natal-precedent');
 const different=workedRelationshipExample('?example=relationship-natal-precedent-different-signs&bDate=1901-01-01');
 assert.deepEqual([different.aDate,different.bDate,different.time],['1994-03-18','1994-01-07','10:10']);
 assert.equal(different.lesson,'natal-precedent');
});

test('The two Month-root lessons fix the same date and leave the birth clock unknown',()=>{
 for(const [key,rule,options] of [['midnight','midnight',2],['late-rat','late-rat',3]]){
  const sample=workedCalendarExample('?example=month-root-clock-'+key+'&time=10%3A10&date=1901-01-01');
  assert.deepEqual([sample.date,sample.time,sample.dayRule],['2024-03-05','',rule]);
  const result=monthRootClockPossibilitiesFor({birthDate:sample.date,birthTime:sample.time,dayRule:rule,zone:'Asia/Seoul'});
  assert.equal(result.status,'conditional');
  assert.equal(result.options.length,options);
 }
});

test('the worked conditional share example keeps the birth clock unknown and the booking zone separate',()=>{
 const key='date-selection-hour-window-shares';
 const sample=workedDateExample('?example='+key+'&birthTime=10:10&observationZone=UTC');
 assert.equal(Object.isFrozen(sample),true);
 assert.deepEqual([sample.birthTime,sample.explicitUnknownTime,sample.zone,sample.observationZone,sample.position,sample.endDayOffset],
  ['',true,'Asia/Seoul','America/New_York','hour',1]);
 assert.equal(workedDateExample('?example='+key+'&example='+key),null);
});

test('the long one-decade practice presets only Chart B and rejects duplicate example keys',()=>{
 const name='relationship-one-decade-long';
 const sample=workedRelationshipExample('?example='+name+'&aDate=1901-01-01&directionA=reverse');
 assert.ok(sample.oneDecadeLong&&Object.isFrozen(sample.observation));
 assert.equal(sample.aDate,'1994-03-09');
 assert.deepEqual(sample.observation.directions,{a:'',b:'forward'});
 assert.deepEqual([sample.observation.first,sample.observation.second],['2027-11-03','2027-11-10']);
 assert.equal(workedRelationshipExample('?example='+name+'&example=relationship-solar-layer-overlap'),null);
});
