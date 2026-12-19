import test from 'node:test';
import {chart as compareActivationChart,natalClockCoverageFor} from './index.mjs';
import assert from 'node:assert/strict';
import {dailyCountsAcrossCivilCandidates,dailySignalFor} from './daily-signal.mjs';
import {analyzeTimingLayers} from './timing-analysis.mjs';
const birth={birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul'};
const date='2024-02-04';

test('Four layers retain their own evidence and the Daeun order is a chosen reference',()=>{
 const r=analyzeTimingLayers(birth,{date,time:'17:26'},{direction:'forward',order:3});
 assert.deepEqual(Object.keys(r.layers),['daeun','seun','wolun','ilun']);
 assert.equal(r.layers.daeun.status,'selected-reference');
 assert.equal(r.layers.daeun.order,3);
 assert.equal(r.layers.daeun.direction,'forward');
 assert.equal(r.observation.utc,'2024-02-04T08:26:00.000Z');
 assert.ok(r.layers.seun.positions.year.branch.matches.some(x=>x.id==='six-harmony'));
 assert.equal(r.layers.seun.positions.year.branch.natal,'Sul');
 assert.equal(r.layers.seun.positions.year.branch.observed,'Myo');
 assert.equal(r.layers.daeun.positions.year.branch.natal,'Sul');
 assert.deepEqual(Object.keys(r.byPosition.year.branch.checks),['daeun','seun','wolun','ilun']);
});

test('A term boundary can change the Year and Month without changing the Day',()=>{
 const a=analyzeTimingLayers(birth,{date,time:'17:26'}),b=analyzeTimingLayers(birth,{date,time:'17:28'});
 assert.equal(a.layers.daeun.status,'not-selected');
 assert.equal(a.layers.daeun.positions,null);
 assert.deepEqual(a.layers.ilun,b.layers.ilun);
 assert.notEqual(a.layers.wolun.pillar.pillar,b.layers.wolun.pillar.pillar);
 assert.ok(a.layers.seun.positions.year.branch.matches.some(x=>x.id==='six-harmony'));
 assert.ok(b.layers.seun.positions.year.branch.matches.some(x=>x.id==='six-clash'));
 assert.ok(b.byPosition.year.branch.rules.some(x=>x.id==='six-clash'&&x.evidence.some(e=>e.levels.includes('seun')&&e.observed==='Jin')));
});

test('An ambiguous Day and unknown Hour are not treated as no-match at local noon',()=>{
 const r=analyzeTimingLayers({...birth,birthTime:'',dayRule:'late-rat'},{date},{direction:'reverse',order:1});
 assert.equal(r.layers.daeun.status,'selected-reference');
 assert.equal(r.observation.timeMode,'local-noon');
 assert.equal(r.observation.utc,'2024-02-04T03:00:00.000Z');
 assert.equal(r.layers.seun.positions.day.branch.status,'ambiguous');
 assert.equal(r.layers.seun.positions.hour.stem.status,'unknown');
 assert.equal(r.layers.seun.positions.year.branch.status,'matched');
 const monthCutover=analyzeTimingLayers({...birth,birthDate:'2024-03-05',birthTime:''},{date},{direction:'forward',order:2});
 assert.equal(monthCutover.layers.daeun.status,'withheld');
 assert.equal(monthCutover.layers.daeun.positions,null);
 assert.equal(monthCutover.layers.ilun.status,'at-observation');
 assert.throws(()=>analyzeTimingLayers(birth,{date},{order:2}),/direction and an order/);
});

test('Visible rule families are not summed and structural and symbolic matches stay separate',()=>{
 const r=analyzeTimingLayers({birthDate:'1997-06-18',birthTime:'10:10',zone:'Asia/Seoul'},{date:'2014-07-01'});
 const groups=r.byPosition.year.branch.rules;
 const expected=[['six-harm','structural-relation'],['wonjin','symbolic-marker'],['gwimun','symbolic-marker']];
 for(const [id,category] of expected){
  const g=groups.find(x=>x.id===id);
  assert.equal(g.category,category);
  assert.ok(g.evidence.some(row=>row.observed==='O'&&row.levels.includes('seun')));
 }
});


test('A repeated exact branch pair is not confused with the same label on a different pair',()=>{
 const b={birthDate:'1998-03-18',birthTime:'10:10',zone:'Asia/Seoul'};
 const r=analyzeTimingLayers(b,{date:'2024-04-14'},{direction:'forward',order:3});
 assert.equal(r.layers.seun.positions.day.branch.natal,'Ja');
 assert.deepEqual(r.byPosition.day.branch.rules.find(x=>x.id==='half-combination').evidence,[
  {observed:'Jin',levels:['seun','wolun']},{observed:'Sin',levels:['ilun']},
 ]);
});

test('Timing roles stay anchored to the natal Day Stem across all four layers',()=>{
 const r=analyzeTimingLayers(birth,{date,time:'17:26'},{direction:'forward',order:3});
 const trace=Object.values(r.layers).map(({roleTrace:t})=>[t.dayStem,t.visibleStem,t.visible.id,t.principalStem,t.principal.id]);
 assert.deepEqual(trace,[
  ['Gye','Gyeong','direct-resource','Jeong','indirect-wealth'],
  ['Gye','Gye','peer','Eul','eating-god'],
  ['Gye','Eul','eating-god','Gi','seven-killings'],
  ['Gye','Mu','direct-officer','Mu','direct-officer'],
 ]);
});
test('An unsettled Day Stem withholds the timing role, not the observed stems',()=>{
 const result=analyzeTimingLayers({...birth,birthTime:'',dayRule:'late-rat'},{date,time:'17:26'});
 assert.equal(result.layers.daeun.roleTrace,null);
 assert.deepEqual(result.layers.seun.roleTrace,{
  dayStem:null,visibleStem:'Gye',principalStem:'Eul',visible:null,principal:null,status:'ambiguous-day-stem',
 });
 const known=analyzeTimingLayers({...birth,birthTime:''},{date,time:'17:26'});
 assert.equal(known.layers.seun.roleTrace.status,'confirmed-day-stem');
 assert.equal(known.layers.seun.roleTrace.visible.id,'peer');
});

test('The timing bounds distinguish estimated decades from observed solar and civil cycles',()=>{
 const input={date,time:'17:26'};
 const r=analyzeTimingLayers(birth,input,{direction:'forward',order:3});
 const {daeun,seun,wolun,ilun}=r.layers;
 assert.equal(daeun.bounds.kind,'modeled-age');
 const next=analyzeTimingLayers(birth,input,{direction:'forward',order:4}).layers.daeun;
 assert.equal(daeun.bounds.endAgeYearsExclusive,next.bounds.startAgeYears);
 assert.equal(seun.bounds.kind,'solar-term-interval');
 assert.equal(seun.bounds.endExclusiveUtc,wolun.bounds.endExclusiveUtc);
 for(const annualOrMonthly of [seun,wolun]){
  assert.ok(annualOrMonthly.bounds.startUtc<=r.observation.utc);
  assert.ok(r.observation.utc<annualOrMonthly.bounds.endExclusiveUtc);
 }
 assert.deepEqual(ilun.bounds,{kind:'civil-day-rule',date,rule:'midnight',zone:'Asia/Seoul'});
 const untimed=analyzeTimingLayers({...birth,birthTime:''},input,{direction:'forward',order:3});
 assert.equal(untimed.layers.daeun.bounds.kind,'modeled-age-range');
 const a=untimed.layers.daeun.bounds.startAgeYears,b=untimed.layers.daeun.bounds.endAgeYearsExclusive;
 assert.ok(a.min<daeun.bounds.startAgeYears&&a.max>daeun.bounds.startAgeYears);
 assert.deepEqual(b,{min:a.min+10,max:a.max+10});
});

test('Long-flow recurrence requires the same structural signs on at least two longer horizons',()=>{
 const b={birthDate:'1998-03-18',birthTime:'10:10',zone:'Asia/Seoul'};
 const r=analyzeTimingLayers(b,{date:'2024-04-14'},{direction:'forward',order:3});
 const match=x=>x.position==='day'&&x.axis==='branch'&&x.id==='half-combination';
 assert.deepEqual(r.longFlow.available,['daeun','seun','wolun']);
 assert.deepEqual(r.longFlow.recurring.find(match).evidence,[{observed:'Jin',levels:['seun','wolun']}]);
 assert.equal(r.longFlow.differentPairs.some(match),false);
 assert.ok(r.byPosition.day.branch.rules.find(x=>x.id==='half-combination').evidence.some(x=>x.levels.includes('ilun')));
 const withoutDecade=analyzeTimingLayers(b,{date:'2024-04-14'});
 assert.deepEqual(withoutDecade.longFlow.withheld,['daeun']);
 assert.equal(withoutDecade.longFlow.recurring.some(match),true);
 const different=analyzeTimingLayers(b,{date:'2024-02-14'},{direction:'forward',order:5}).longFlow;
 assert.equal(different.recurring.some(match),false);
 assert.deepEqual(different.differentPairs.find(match).evidence,[{observed:'Sin',levels:['daeun']},{observed:'Jin',levels:['seun']}]);
});

test('Longer-horizon reflection keeps both role anchors instead of predicting or scoring them',()=>{
 const r=analyzeTimingLayers(birth,{date,time:'17:26'},{direction:'forward',order:3});
 const {daeun,seun,wolun}=r.longFlow.questions;
 assert.match(daeun.horizon,/years/);
 assert.deepEqual(daeun.questions.map(x=>x.id),['support','allocation']);
 assert.deepEqual(seun.questions.map(x=>x.id),['participation','expression']);
 assert.deepEqual(wolun.questions.map(x=>x.id),['expression','constraints']);
 assert.deepEqual(wolun.questions[0].basis,[{slot:'visible',roleId:'eating-god',roleLabel:'Eating God',natalStem:'Gye',observedStem:'Eul'}]);
 assert.equal(r.longFlow.questions.ilun,undefined);
 const withheld=analyzeTimingLayers({...birth,birthTime:'',dayRule:'late-rat'},{date}).longFlow.questions;
 assert.equal(withheld.daeun.status,'not-selected');
 assert.equal(withheld.seun.status,'ambiguous-day-stem');
 assert.deepEqual(withheld.seun.questions,[]);
});

test('A selected Daeun remains a reference even when the observation falls outside its modeled ages',()=>{
 const options={direction:'forward',order:3};
 const recent=analyzeTimingLayers(birth,{date,time:'17:26'},options).layers.daeun;
 assert.equal(recent.status,'selected-reference');
 assert.equal(recent.observationFit.status,'within-reference');
 assert.equal(recent.observationFit.yearDays,365.2425);
 assert.ok(recent.observationFit.modeledAgeYears>29&&recent.observationFit.modeledAgeYears<30);
 const other=analyzeTimingLayers(birth,{date},{...options,order:2}).layers.daeun;
 assert.equal(other.order,2);
 assert.equal(other.observationFit.status,'after-reference');
 assert.equal(analyzeTimingLayers(birth,{date:'2010-06-01'},options).layers.daeun.observationFit.status,'before-reference');
 assert.equal(analyzeTimingLayers(birth,{date:'1990-06-01'},options).layers.daeun.observationFit.status,'before-birth');
 const unknown=analyzeTimingLayers({...birth,birthTime:''},{date},options).layers.daeun;
 assert.equal(unknown.observationFit.status,'withheld');
 assert.equal(unknown.observationFit.modeledAgeYears,null);
});

test('At the next Ipchun, distinct annual and monthly horizons report the same boundary without changing daily evidence',()=>{
 const r=analyzeTimingLayers(birth,{date,time:'17:26'}),n=r.nextSolarTransitions;
 const after=analyzeTimingLayers(birth,{date,time:'17:28'});
 assert.deepEqual(Object.keys(n),['seun','wolun']);
 assert.equal(n.seun.atUtc,n.wolun.atUtc);
 assert.equal(n.seun.atUtc,r.layers.seun.bounds.endExclusiveUtc);
 assert.equal(n.seun.before.pillar,r.layers.seun.pillar.pillar);
 assert.equal(n.seun.after.pillar,after.layers.seun.pillar.pillar);
 assert.equal(n.wolun.after.pillar,after.layers.wolun.pillar.pillar);
 assert.deepEqual(r.layers.ilun,after.layers.ilun);
 const branch=n.seun.positions.year.branch;
 assert.ok(branch.onlyBefore.some(x=>x.id==='six-harmony'&&x.observed==='Myo'));
 assert.ok(branch.onlyAfter.some(x=>x.id==='six-clash'&&x.observed==='Jin'));
 const unknown=analyzeTimingLayers({...birth,birthTime:'',dayRule:'late-rat'},{date}).nextSolarTransitions;
 assert.deepEqual(unknown.seun.positions.day.branch,{status:'ambiguous'});
 assert.deepEqual(unknown.wolun.positions.hour.branch,{status:'unknown'});
});
test('The next solar period is withheld if it falls outside the supported calendar range',()=>{
 const r=analyzeTimingLayers(birth,{date:'2099-12-20',time:'12:00'});
 assert.equal(r.nextSolarTransitions.seun.status,'outside-supported-range');
 assert.equal(r.nextSolarTransitions.seun.after,null);
 assert.equal(r.nextSolarTransitions.wolun.status,'compared');
});

test('The worked March boundary advances Wolun without changing Seun or Ilun',()=>{
 const date='2024-03-05';
 const a=analyzeTimingLayers(birth,{date,time:'10:00'});
 const b=analyzeTimingLayers(birth,{date,time:'15:00'});
 const month=a.nextSolarTransitions.wolun,year=a.nextSolarTransitions.seun;
 assert.ok(month.atUtc.startsWith('2024-03-05T02:22:'));
 assert.ok(year.atUtc.startsWith('2025-02-03'));
 assert.equal(month.before.pillar,'Byeong In');
 assert.equal(month.after.pillar,'Jeong Myo');
 assert.equal(b.layers.wolun.pillar.pillar,month.after.pillar);
 assert.deepEqual(b.layers.seun,a.layers.seun);
 assert.deepEqual(b.layers.ilun,a.layers.ilun);
 assert.ok(month.positions.year.branch.onlyAfter.some(r=>r.id==='six-harmony'&&r.natal==='Sul'&&r.observed==='Myo'));
 assert.ok(a.layers.seun.positions.year.branch.matches.some(r=>r.id==='six-clash'));
});

test('Monthly boundary retains the annual context unless they share the same instant',()=>{
 const early=analyzeTimingLayers(birth,{date:'2024-02-04',time:'17:26'}).nextSolarTransitions;
 assert.deepEqual(early.wolun.annualContext,{
  status:'changes-together',before:early.seun.before,after:early.seun.after,
 });
 const march=analyzeTimingLayers(birth,{date:'2024-03-05',time:'10:00'}).nextSolarTransitions;
 assert.equal(march.wolun.annualContext.status,'unchanged');
 assert.equal(march.wolun.annualContext.before.pillar,'Gap Jin');
 assert.deepEqual(march.wolun.annualContext.before,march.wolun.annualContext.after);
 assert.equal(march.seun.annualContext,null);
});

test('Solar role transitions keep visible and principal slots independent and withhold an ambiguous Day Stem',()=>{
 const observation={date:'2024-03-05',time:'10:00'};
 const r=analyzeTimingLayers(birth,observation);
 const later=analyzeTimingLayers(birth,{...observation,time:'15:00'});
 const month=r.nextSolarTransitions.wolun.roleTransition;
 assert.equal(month.status,'compared');
 assert.equal(month.dayStem,r.layers.wolun.roleTrace.dayStem);
 assert.equal(month.slots.visible.status,'same-relation-new-role');
 assert.equal(month.slots.visible.before.id,r.layers.wolun.roleTrace.visible.id);
 assert.equal(month.slots.visible.after.id,later.layers.wolun.roleTrace.visible.id);
 assert.notEqual(month.slots.visible.before.id,month.slots.visible.after.id);
 assert.equal(month.slots.principal.before.id,r.layers.wolun.roleTrace.principal.id);
 assert.equal(month.slots.principal.after.id,later.layers.wolun.roleTrace.principal.id);
 assert.equal(month.slots.principal.status,'same-relation-new-role');
 const next=analyzeTimingLayers(birth,{date:'2024-04-06',time:'10:00'}).nextSolarTransitions.wolun.roleTransition;
 assert.equal(next.slots.visible.status,'same-relation-new-role');
 assert.equal(next.slots.principal.status,'new-relation');
 const ambiguous=analyzeTimingLayers({...birth,birthTime:'',dayRule:'late-rat'},observation);
 assert.deepEqual(ambiguous.nextSolarTransitions.wolun.roleTransition,
  {status:'ambiguous-day-stem',dayStem:null,slots:null});
});

test('The modeled decade containing the observation does not replace the selected Daeun reference',()=>{
 const selection={direction:'forward',order:2};
 const run=(date,time='12:00',b=birth)=>analyzeTimingLayers(b,{date,time},selection).layers.daeun;
 const now=run('2024-02-04');
 assert.equal(now.order,2);
 assert.equal(now.observationFit.status,'after-reference');
 assert.equal(now.observationPeriod.status,'active');
 assert.equal(now.observationPeriod.order,3);
 assert.notDeepEqual(now.observationPeriod.pillar,now.pillar);
 assert.equal(run('1990-05-01').observationPeriod.status,'before-birth');
 assert.equal(run('1994-04-01').observationPeriod.status,'before-first');
 assert.equal(run('2099-11-01','12:00',{...birth,birthDate:'1984-03-18'}).observationPeriod.status,'after-coverage');
 assert.equal(run('2024-02-04','12:00',{...birth,birthTime:''}).observationPeriod,null);
 assert.equal(analyzeTimingLayers(birth,{date:'2024-02-04'}).layers.daeun.observationPeriod,null);
});

test('Longer timing roles repeat only at the same placement and distinguish an exact role from its Five-Phase relation',()=>{
 const options={direction:'forward',order:2};
 const run=(date,b=birth)=>analyzeTimingLayers(b,{date,time:'10:00'},options).longFlow.rolePatterns;
 const april=run('2024-04-14');
 assert.deepEqual(april.available,['daeun','seun','wolun']);
 assert.deepEqual(april.sameRole.map(x=>[x.slot,x.evidence.map(e=>[e.level,e.roleId])]),
  [['principal',[['seun','direct-officer'],['wolun','direct-officer']]]]);
 assert.deepEqual(april.sameRelation.map(x=>[x.slot,x.relation,x.evidence.map(e=>[e.level,e.roleId])]),[
  ['visible','target-restrains-day',[['daeun','seven-killings'],['wolun','direct-officer']]],
 ]);
 const march=run('2024-03-05');
 assert.deepEqual(march.sameRole,[]);
 assert.deepEqual(march.sameRelation,[]);
 const ambiguous=run('2024-04-14',{...birth,birthTime:'',dayRule:'late-rat'});
 assert.deepEqual(ambiguous.available,[]);
 assert.deepEqual(ambiguous.sameRole,[]);
 assert.deepEqual(ambiguous.withheld.map(x=>x.status),Array(3).fill('ambiguous-day-stem'));
 const noSelection=analyzeTimingLayers(birth,{date:'2024-04-14'}).longFlow.rolePatterns;
 assert.deepEqual(noSelection.withheld,[{level:'daeun',status:'not-selected'}]);
 assert.deepEqual(noSelection.sameRelation,[]);
});

test('A longer period can supply a trio branch but does not mix time layers or treat unknown birth branches as absent',()=>{
 const b={birthDate:'1998-03-18',birthTime:'10:10',zone:'Asia/Seoul'};
 const options={direction:'forward',order:2};
 const run=(date,birth=b)=>analyzeTimingLayers(birth,{date,time:'10:00'},options).longFlow.branchGroups;
 const spring=run('2024-04-14');
 assert.deepEqual(Object.keys(spring.byHorizon),['daeun','seun','wolun']);
 assert.deepEqual(spring.unsettled,[]);
 const meeting={id:'seasonal-meeting',label:'Seasonal meeting',signs:['In','Myo','Jin'],
  observed:'Jin',status:'period-provides-branch',natalPairs:[[{position:'year',sign:'In'},{position:'month',sign:'Myo'}]]};
 assert.deepEqual(spring.byHorizon.seun.groups,[meeting]);
 assert.deepEqual(spring.byHorizon.wolun.groups,[meeting]);
 const august=run('2024-08-12');
 assert.deepEqual(august.byHorizon.wolun.groups.map(x=>[x.id,x.observed]),[['punishment-trio','Sin']]);
 assert.deepEqual(august.byHorizon.seun.groups,[meeting]);
 const untimed=run('2024-04-14',{...b,birthTime:''});
 assert.deepEqual(untimed.unsettled,[{position:'hour',status:'unknown'}]);
 assert.deepEqual(untimed.byHorizon.seun.groups,[{...meeting,status:'natal-completeness-unknown'}]);
 assert.deepEqual(run('2024-08-12',{...b,birthTime:''}).byHorizon.wolun.groups,[]);
 const native=run('2024-04-14',{...b,birthTime:'08:10'});
 assert.equal(native.byHorizon.seun.groups[0].status,'already-natal');
 const across=analyzeTimingLayers(birth,{date:'2022-01-15'},{direction:'forward',order:4});
 assert.equal(across.layers.daeun.pillar.branch,'Mi');
 assert.equal(across.layers.seun.pillar.branch,'Chuk');
 assert.equal(across.layers.seun.positions.year.branch.natal,'Sul');
 assert.ok(Object.values(across.longFlow.branchGroups.byHorizon).every(x=>x.groups.every(g=>g.id!=='punishment-trio')));
});

test('A period completes one harmony while preserving both natal placements of a repeated branch',()=>{
 const b={birthDate:'1994-03-18',birthTime:'22:10',zone:'Asia/Seoul'};
 const groups=analyzeTimingLayers(b,{date:'2024-07-15',time:'10:00'}).longFlow.branchGroups.byHorizon.wolun.groups;
 assert.deepEqual(groups,[{
  id:'three-harmony',label:'Three harmony',signs:['Hae','Myo','Mi'],observed:'Mi',status:'period-provides-branch',
  natalPairs:[[{position:'month',sign:'Myo'},{position:'hour',sign:'Hae'}],
   [{position:'day',sign:'Myo'},{position:'hour',sign:'Hae'}]],
 }]);
});

test('The solar boundary adds or removes a period contribution without creating or erasing an existing birth group',()=>{
 const b={birthDate:'1998-03-18',birthTime:'10:10',zone:'Asia/Seoul'};
 const run=(date,clock='10:00',record=b)=>analyzeTimingLayers(record,{date,time:clock});
 const april=run('2024-04-04');
 const toApril=april.nextSolarTransitions.wolun;
 assert.ok(toApril.atUtc.startsWith('2024-04-04T07:02:'));
 assert.deepEqual(toApril.branchGroupTransition.onlyBefore,[]);
 const meeting=toApril.branchGroupTransition.onlyAfter[0];
 assert.equal(meeting.id,'seasonal-meeting');
 assert.equal(meeting.observed,'Jin');
 assert.equal(meeting.status,'period-provides-branch');
 assert.deepEqual(meeting.natalPairs,[[{position:'year',sign:'In'},{position:'month',sign:'Myo'}]]);
 const after=run('2024-04-04','18:00');
 assert.deepEqual(after.longFlow.branchGroups.byHorizon.wolun.groups,[meeting]);
 assert.deepEqual(after.nextSolarTransitions.wolun.branchGroupTransition.onlyBefore,[meeting]);
 assert.deepEqual(after.nextSolarTransitions.wolun.branchGroupTransition.onlyAfter,[]);
 assert.deepEqual(april.layers.ilun,after.layers.ilun);
 const natal=run('2024-04-04','10:00',{...b,birthTime:'08:10'}).nextSolarTransitions.wolun.branchGroupTransition;
 assert.deepEqual(natal.onlyBefore,[]);
 assert.deepEqual(natal.onlyAfter,[]);
 assert.deepEqual(natal.alreadyNatal.map(x=>x.id),['seasonal-meeting']);
 const uncertain=run('2024-04-04','10:00',{...b,birthTime:''}).nextSolarTransitions.wolun.branchGroupTransition;
 assert.deepEqual(uncertain.unsettled,[{position:'hour',status:'unknown'}]);
 assert.equal(uncertain.onlyAfter[0].status,'natal-completeness-unknown');
 assert.deepEqual(uncertain.alreadyNatal,[]);
});

test('Concurrent solar periods distinguish two contributions, duplication and missing natal information',()=>{
 const birth={birthDate:'1998-03-18',birthTime:'10:10',zone:'Asia/Seoul'};
 const compare=(date,time)=>analyzeTimingLayers({...birth,birthTime:time},{date,time:'12:00'}).longFlow.concurrentSolarGroups;
 const summer=compare('2024-08-18','10:10'),spring=compare('2024-02-18','10:10');
 assert.deepEqual(summer.observed,{seun:'Jin',wolun:'Sin'});
 assert.deepEqual(summer.coverage,{checked:4,total:4});
 assert.deepEqual(summer.groups.find(x=>x.id==='three-harmony'),{
  id:'three-harmony',label:'Three harmony',signs:['Sin','Ja','Jin'],status:'both-solar-layers-needed',
  addedBy:['seun','wolun'],neededPeriodSigns:{minimum:2,maximum:2},anchors:[{position:'day',sign:'Ja'}],
 });
 const springPattern=spring.groups.find(x=>x.id==='seasonal-meeting');
 assert.deepEqual(springPattern.addedBy,['seun']);
 assert.equal(springPattern.status,'one-solar-layer-suffices');
 assert.equal(compare('2024-02-18','08:10').groups.find(x=>x.id==='seasonal-meeting').status,'already-natal');
 const missing=compare('2024-08-18','');
 assert.equal(missing.groups.find(x=>x.id==='three-harmony').status,'natal-completeness-unknown');
 assert.deepEqual(missing.groups.find(x=>x.id==='three-harmony').neededPeriodSigns,{minimum:1,maximum:2});
 assert.deepEqual(compare('2024-02-18','').groups.find(x=>x.id==='seasonal-meeting').neededPeriodSigns,{minimum:0,maximum:1});
 assert.deepEqual(missing.unsettled,[{position:'hour',status:'unknown'}]);
 assert.deepEqual(missing.coverage,{checked:3,total:4});
 assert.deepEqual(compare('2024-04-18','10:10').groups,[]); // Jin is not two distinct group branches.
});

test('Simultaneous year and month comparisons use the months immediately at each cutover',()=>{
 const birth={birthDate:'1998-03-18',birthTime:'10:10',zone:'Asia/Seoul'};
 const compare=(date,time='12:00')=>analyzeTimingLayers(birth,{date,time});
 const july=compare('2024-07-18').nextSolarTransitions.wolun;
 const projection=july.concurrentSolarTransition;
 assert.deepEqual(projection.before,{seun:'Jin',wolun:'Mi'});
 assert.deepEqual(projection.after,{seun:'Jin',wolun:'Sin'});
 const both=projection.onlyAfter.find(g=>g.id==='three-harmony');
 assert.equal(both.status,'both-solar-layers-needed');
 assert.deepEqual(projection.onlyBefore,[]);
 assert.deepEqual(compare('2024-08-07','09:09').longFlow.concurrentSolarGroups.groups,[]);
 assert.deepEqual(compare('2024-08-07','09:10').longFlow.concurrentSolarGroups.groups,[both]);
 const january=compare('2024-01-18').nextSolarTransitions;
 assert.equal(january.seun.atUtc,january.wolun.atUtc);
 assert.deepEqual(january.seun.concurrentSolarTransition,january.wolun.concurrentSolarTransition);
 const annualFromJuly=compare('2024-07-18').nextSolarTransitions.seun.concurrentSolarTransition;
 assert.deepEqual(annualFromJuly.before,{seun:'Jin',wolun:'Chuk'});
 assert.deepEqual(annualFromJuly.after,{seun:'Sa',wolun:'In'});
});

test('Daeun group checks use the modeled decade at the observation, not the selected reference',()=>{
 const birth={birthDate:'1998-03-18',birthTime:'10:10',zone:'Asia/Seoul'};
 const compare=(date,input=birth,order=1)=>analyzeTimingLayers(input,{date,time:'12:00'},{direction:'forward',order});
 const july=compare('2024-07-18'), view=july.longFlow.observedDaeunGroups;
 assert.equal(july.layers.daeun.pillar.branch,'Jin');
 assert.equal(view.status,'compared');
 assert.deepEqual(view.period,{order:3,branch:'O'});
 assert.deepEqual(view.comparisons.wolun.observed,{daeun:'O',wolun:'Mi'});
 assert.deepEqual(view.comparisons.wolun.groups.find(g=>g.id==='seasonal-meeting'),{
  id:'seasonal-meeting',label:'Seasonal meeting',signs:['Sa','O','Mi'],status:'both-modeled-layers-needed',
  addedBy:['daeun','wolun'],neededPeriodSigns:{minimum:2,maximum:2},anchors:[{position:'hour',sign:'Sa'}],
 });
 assert.deepEqual(view.comparisons.seun.groups,[]);
 assert.deepEqual(compare('2024-07-18',birth,4).longFlow.observedDaeunGroups.comparisons,view.comparisons);
 const annual=compare('2027-08-18').longFlow.observedDaeunGroups;
 assert.deepEqual(annual.comparisons.seun.observed,{daeun:'O',seun:'Mi'});
 assert.ok(annual.comparisons.seun.groups.some(g=>g.id==='seasonal-meeting'));
 assert.equal(compare('2024-07-18',{...birth,birthTime:''}).longFlow.observedDaeunGroups.status,'birth-time-required');
 assert.equal(compare('1997-08-18').longFlow.observedDaeunGroups.status,'before-birth');
 assert.equal(compare('1998-08-18').longFlow.observedDaeunGroups.status,'before-first');
 assert.equal(analyzeTimingLayers(birth,{date:'2024-07-18'}).longFlow.observedDaeunGroups.status,'not-selected');
});

test('All twelve solar-month endpoints align both anchors throughout representative years',()=>{
 // Use day 18 so calendar month inputs do not land on their solar entry boundaries.
 const years=[1902,1958,1988,1994,2024,2099];
 for(const year of years)for(let month=1;month<=12;month++){
  const date=year+'-'+String(month).padStart(2,'0')+'-18';
  const r=analyzeTimingLayers(birth,{date,time:'12:00'});
  const next=r.nextSolarTransitions;
  const monthly=next.wolun.concurrentSolarTransition;
  if(next.wolun.status==='compared'){
   assert.equal(monthly.before.wolun,next.wolun.before.branch,date);
   assert.equal(monthly.after.wolun,next.wolun.after.branch,date);
   assert.equal(monthly.before.seun,next.wolun.annualContext.before.branch,date);
   assert.equal(monthly.after.seun,next.wolun.annualContext.after.branch,date);
   if(next.seun.atUtc===next.wolun.atUtc)assert.deepEqual(monthly,next.seun.concurrentSolarTransition,date);
  }else assert.equal(monthly,undefined,date);
  if(next.seun.status==='compared'){
   const annual=next.seun.concurrentSolarTransition;
   assert.deepEqual(annual.before,{seun:next.seun.before.branch,wolun:'Chuk'},date);
   assert.deepEqual(annual.after,{seun:next.seun.after.branch,wolun:'In'},date);
  }
 }
});

test('Ilun compares with Seun and Wolun independently, excluding the selected reference decade',()=>{
 const input={birthDate:'1998-03-18',birthTime:'10:10',zone:'Asia/Seoul',dayRule:'late-rat'};
 const r=analyzeTimingLayers(input,{date:'2024-08-08',time:'22:59'});
 const views=r.dailySolarGroups;
 assert.deepEqual(views.seun.observed,{seun:'Jin',ilun:'Jin'});
 assert.deepEqual(views.seun.groups,[]);
 assert.deepEqual(views.wolun.observed,{wolun:'Sin',ilun:'Jin'});
 assert.deepEqual(views.wolun.groups.find(g=>g.id==='three-harmony'),{
  id:'three-harmony',label:'Three harmony', signs:['Sin','Ja','Jin'],
  status:'both-daily-context-layers-needed',addedBy:['wolun','ilun'],
  neededPeriodSigns:{minimum:2,maximum:2},anchors:[{position:'day',sign:'Ja'}],
 });
 assert.deepEqual(analyzeTimingLayers(input,{date:'2024-08-08',time:'22:59'},{direction:'forward',order:7}).dailySolarGroups,views);
 const after=analyzeTimingLayers(input,{date:'2024-08-08',time:'23:00'}).dailySolarGroups;
 assert.deepEqual(after.wolun.observed,{wolun:'Sin',ilun:'Sa'});
 assert.ok(!after.wolun.groups.some(g=>g.id==='three-harmony'));
 const midnight=analyzeTimingLayers({...input,dayRule:'midnight'},{date:'2024-08-08',time:'23:00'});
 assert.deepEqual(midnight.dailySolarGroups,views);
 const partial=analyzeTimingLayers({...input,dayRule:'midnight',birthTime:''},{date:'2024-08-08',time:'22:59'}).dailySolarGroups.wolun;
 assert.equal(partial.groups.find(g=>g.id==='three-harmony').status,'natal-completeness-unknown');
 assert.deepEqual(partial.groups.find(g=>g.id==='three-harmony').neededPeriodSigns,{minimum:1,maximum:2});
 assert.deepEqual(partial.coverage,{checked:3,total:4});
});

test('Concurrent daily comparisons retain different natal witnesses and only the additional signs',()=>{
 const input={birthDate:'1998-03-18',birthTime:'10:10',zone:'Asia/Seoul'};
 const {seun,wolun}=analyzeTimingLayers(input,{date:'2024-02-14',time:'12:00'}).dailySolarGroups;
 assert.deepEqual(seun.groups.map(({id,addedBy,anchors})=>({id,addedBy,anchors})),[
  {id:'three-harmony',addedBy:['seun','ilun'],anchors:[{position:'day',sign:'Ja'}]},
 ]);
 assert.deepEqual(wolun.groups.map(({id,addedBy,anchors})=>({id,addedBy,anchors})),[
  {id:'punishment-trio',addedBy:['ilun'],anchors:[{position:'hour',sign:'Sa'}]},
 ]);
 assert.deepEqual(wolun.groups[0].neededPeriodSigns,{minimum:1,maximum:1});
 assert.equal(wolun.groups[0].status,'one-daily-context-layer-suffices');
});

test('Daily comparisons change their solar branch at the term without advancing Ilun',()=>{
 const input={birthDate:'1998-03-18',birthTime:'10:10',zone:'Asia/Seoul'};
 const at=(date,time)=>analyzeTimingLayers(input,{date,time}).dailySolarGroups;
 const before=at('2024-08-07','09:09'),after=at('2024-08-07','09:10');
 assert.deepEqual(after.seun,before.seun);
 assert.deepEqual(before.wolun.observed,{wolun:'Mi',ilun:'Myo'});
 assert.deepEqual(after.wolun.observed,{wolun:'Sin',ilun:'Myo'});
 const annualBefore=at('2024-02-04','17:26'),annualAfter=at('2024-02-04','17:28');
 assert.deepEqual(annualBefore.seun.observed,{seun:'Myo',ilun:'Sul'});
 assert.deepEqual(annualAfter.seun.observed,{seun:'Jin',ilun:'Sul'});
 assert.deepEqual(annualBefore.wolun.observed,{wolun:'Chuk',ilun:'Sul'});
 assert.deepEqual(annualAfter.wolun.observed,{wolun:'In',ilun:'Sul'});
});

test('The observation calendar window uses the modeled active decade and its integer-millisecond edges',()=>{
 const input={birthDate:'1998-03-18',birthTime:'10:10',zone:'Asia/Seoul'};
 const at=(date,order=1,birth=input)=>analyzeTimingLayers(birth,{date,time:'12:00'},{direction:'forward',order}).layers.daeun;
 const current=at('2024-07-18'),d=current.observationPeriod,w=current.observationWindow;
 assert.equal(w.kind,'modeled-elapsed-window');
 assert.equal(w.order,3);
 assert.deepEqual(at('2024-07-18',4).observationWindow,w);
 assert.equal(w.yearDays,365.2425);
 const origin=Date.parse('1998-03-18T01:10:00.000Z'),yearMs=w.yearDays*86400000;
 const ageAt=t=>(t-origin)/yearMs;
 assert.ok(ageAt(Date.parse(w.startUtc))>=d.startAgeYears);
 assert.ok(ageAt(Date.parse(w.startUtc)-1)<d.startAgeYears);
 assert.ok(ageAt(Date.parse(w.endExclusiveUtc))>=d.endAgeYearsExclusive);
 assert.ok(ageAt(Date.parse(w.endExclusiveUtc)-1)<d.endAgeYearsExclusive);
 assert.ok(Date.parse(w.startUtc)<Date.parse('2024-07-18T03:00:00.000Z'));
 assert.ok(Date.parse(w.endExclusiveUtc)>Date.parse('2024-07-18T03:00:00.000Z'));
 const previous=at('2014-07-18').observationWindow,future=at('2034-07-18').observationWindow;
 assert.equal(previous.endExclusiveUtc,w.startUtc);
 assert.equal(future.startUtc,w.endExclusiveUtc);
 assert.equal(at('2024-07-18',1,{...input,birthTime:''}).observationWindow,null);
 assert.equal(at('1998-03-18').observationWindow,null);
 assert.equal(at('1997-07-18').observationWindow,null);
 assert.equal(analyzeTimingLayers(input,{date:'2024-07-18'}).layers.daeun.observationWindow,null);
});

test('An observation changes decades on the first entered minute after its modeled boundary',()=>{
 const input={birthDate:'1998-03-18',birthTime:'10:10',zone:'Asia/Seoul'};
 const at=time=>analyzeTimingLayers(input,{date:'2024-03-10',time},{direction:'forward',order:2});
 const a=at('12:42'),b=at('12:43');
 assert.equal(a.layers.daeun.observationPeriod.order,2);
 assert.equal(b.layers.daeun.observationPeriod.order,3);
 const edge=a.layers.daeun.observationWindow.endExclusiveUtc;
 assert.equal(edge,b.layers.daeun.observationWindow.startUtc);
 assert.ok(a.observation.utc<edge&&edge<b.observation.utc);
 assert.equal(a.layers.daeun.observationFit.status,'within-reference');
 assert.equal(b.layers.daeun.observationFit.status,'after-reference');
 for(const level of ['seun','wolun','ilun'])assert.deepEqual(a.layers[level].pillar,b.layers[level].pillar);
});

test('The final modeled decade ends at the ten-period coverage limit',()=>{
 const input={birthDate:'1940-03-18',birthTime:'10:10',zone:'Asia/Seoul'};
 for(const direction of ['forward','reverse']){
  const at=(date,order=10)=>analyzeTimingLayers(input,{date,time:'12:00'},{direction,order}).layers.daeun;
  const final=at('2038-07-18');
  assert.equal(final.observationPeriod.order,10);
  assert.equal(final.bounds.endAgeYearsExclusive,final.observationPeriod.endAgeYearsExclusive);
  const afterward=at('2060-07-18');
  assert.equal(afterward.observationPeriod.status,'after-coverage');
  assert.equal(afterward.observationWindow,null);
  assert.equal(afterward.observationFit.status,'after-reference');
 }
});

test('At the edge of the first solar cycle the valid day and its comparison survive independently',()=>{
 const before=analyzeTimingLayers(birth,{date:'1901-02-03',time:'12:00',zone:'UTC'},{direction:'forward',order:2});
 const after=analyzeTimingLayers(birth,{date:'1901-02-04',time:'12:00',zone:'UTC'});
 assert.equal(before.solarCoverage,'outside-supported-range');
 assert.equal(before.layers.ilun.pillar.pillar,'Im Ja');
 assert.equal(before.outlook.at.daeun.status,'before-birth');
 assert.equal(before.layers.daeun.status,'selected-reference');
 assert.equal(before.layers.seun.pillar,null);
 assert.equal(before.layers.wolun.roleTrace,null);
 assert.equal(before.byPosition.day.branch.checks.seun,'outside-supported-range');
 assert.equal(before.dailySolarGroups,null);
 assert.ok(before.boundaryTimeline.groups.some(row=>row.events.some(event=>event.level==='ilun')));
 assert.equal(before.boundaryTimeline.withheld.filter(row=>row.reason==='outside-supported-range'&&['seun','wolun'].includes(row.level)).length,4);
 assert.equal(after.solarCoverage,'available');
 assert.equal(after.layers.seun.pillar.pillar,'Sin Chuk');
 assert.equal(after.layers.wolun.pillar.pillar,'Gyeong In');
 assert.throws(()=>analyzeTimingLayers(birth,{date:'1901-02-30',zone:'UTC'}),/does not exist/);
});
test('A direction alone locates the active decade without adding a reference to cross-layer checks',()=>{
 const observation={date:'2024-04-14',time:'10:00'};
 const directed=analyzeTimingLayers(birth,observation,{direction:'forward'});
 const reference=analyzeTimingLayers(birth,observation,{direction:'forward',order:2});
 assert.equal(directed.layers.daeun.status,'observation-only');
 assert.equal(directed.layers.daeun.pillar,null);
 assert.equal(directed.layers.daeun.positions,null);
 assert.equal(directed.layers.daeun.observationPeriod.order,3);
 assert.deepEqual(directed.layers.daeun.observationWindow,reference.layers.daeun.observationWindow);
 assert.deepEqual(directed.outlook.at.daeun,reference.outlook.at.daeun);
 assert.equal(directed.byPosition.day.stem.checks.daeun,undefined);
 assert.equal(directed.longFlow.observedDaeunGroups.period.order,3);
 assert.equal(directed.longFlow.observedDaeunGroups.referenceOrder,null);
 assert.equal(reference.longFlow.observedDaeunGroups.referenceOrder,2);
 const untimed=analyzeTimingLayers({...birth,birthTime:''},observation,{direction:'forward'});
 assert.equal(untimed.outlook.at.daeun.status,'birth-time-required');
 assert.equal(untimed.layers.daeun.observationPeriod,null);
});
test('A retained solar trio can switch its birth anchor without changing the required period sign',()=>{
 const record={birthDate:'1998-03-18',birthTime:'10:10',zone:'Asia/Seoul'};
 const first=analyzeTimingLayers(record,{date:'2024-02-15'});
 const second=analyzeTimingLayers(record,{date:'2024-03-15'});
 const group=first.nextSolarTransitions.wolun.concurrentSolarTransition.retained.find(row=>row.before.id==='seasonal-meeting');
 assert.deepEqual(group.evidenceChanged,{natalAnchors:true,periodSigns:false});
 assert.deepEqual(group.before.anchors,[{position:'month',sign:'Myo'}]);
 assert.deepEqual(group.after.anchors,[{position:'year',sign:'In'}]);
 assert.deepEqual(group.before.addedBy,['seun']);
 assert.deepEqual(group.after.addedBy,['seun']);
 assert.deepEqual(first.nextSolarTransitions.wolun.concurrentSolarTransition,second.enteredSolarTransitions.wolun.concurrentSolarTransition);
});

test('The observed decade does not count as an additional sign when its branch is already present',()=>{
 const result=analyzeTimingLayers({birthDate:'1994-02-05',birthTime:'10:10',zone:'Asia/Seoul'},
  {date:'2024-08-18',time:'12:00'},{direction:'forward'});
 const view=result.longFlow.observedDaeunGroups;
 assert.deepEqual(view.period,{order:3,branch:'Sa'});
 assert.deepEqual(view.comparisons.wolun.groups.find(row=>row.id==='punishment-trio'),{
  id:'punishment-trio',label:'Complete punishment trio',signs:['In','Sa','Sin'],status:'one-modeled-layer-suffices',
  addedBy:['wolun'],neededPeriodSigns:{minimum:1,maximum:1},anchors:[{position:'month',sign:'In'}],
 });
});

test('Layered timing gives the same daily activation as the overlay for the same observed day pillar',()=>{
 const birth={birthDate:'1998-03-18',zone:'Asia/Seoul',dayRule:'late-rat'};
 const date='2026-06-03',time='13:00';
 for(const birthTime of ['10:10','']){
  const record={...birth,birthTime};
  const timing=analyzeTimingLayers(record,{date,time,zone:'America/New_York'});
  const src=compareActivationChart({...record,ilunDate:date,ilunTime:time});
  assert.equal(timing.layers.ilun.pillar.pillar,src.ilun.pillar.pillar);
  assert.deepEqual(timing.dailyActivation,src.ilun.signal);
  assert.equal(timing.dailyActivation.score===null,birthTime==='');
  assert.equal(timing.dailyActivation.checks.length,8);
 }
 const edge=analyzeTimingLayers({...birth,birthTime:'10:10'},{date:'1901-01-01',time:'12:00'});
 assert.equal(edge.solarCoverage,'outside-supported-range');
 assert.equal(edge.dailyActivation.possible,8);
});

test('One Ilun observation distinguishes exact modeled counts from the partial envelope',()=>{
 const birth={birthDate:'1998-03-18',zone:'Asia/Seoul',dayRule:'midnight'};
 const observation={date:'2026-06-03',time:'13:00',zone:'America/New_York'};
 const reading=analyzeTimingLayers(birth,observation);
 const day=reading.layers.ilun.pillar,coverage=natalClockCoverageFor(birth);
 const oracle=[...new Set(coverage.charts.map(candidate=>dailySignalFor(candidate,day).score))].sort((a,b)=>a-b);
 assert.deepEqual(reading.dailyActivation.possibleScoreRange,{min:2,max:4});
 assert.equal(reading.dailyActivation.score,null);
 assert.deepEqual(oracle,[2,3]);
 assert.deepEqual(reading.dailyActivationPossibilities,{
  profile:'jeong-ilun-civil-candidate-counts@1',clockBasis:'civil',distinctCharts:12,counts:oracle,
 });
 assert.equal(analyzeTimingLayers({...birth,birthTime:'10:10'},observation).dailyActivationPossibilities,null);
 assert.equal(analyzeTimingLayers({...birth,birthLongitude:130},observation).dailyActivationPossibilities,null);
 const late=analyzeTimingLayers({...birth,dayRule:'late-rat'},observation);
 assert.equal(late.dailyActivation.confirmed,4);
 assert.deepEqual(late.dailyActivation.possibleScoreRange,{min:1,max:5});
 assert.deepEqual(late.dailyActivationPossibilities.counts,oracle);
 const [candidate]=coverage.charts;
 const bad={...candidate,year:{...candidate.year,stem:candidate.year.stem==='Gap'?'Eul':'Gap'}};
 assert.equal(dailyCountsAcrossCivilCandidates(reading.dailyActivation,[candidate,bad],day),null);
});

test('A possible daily total can be replayed from the confirmed count and one set of missing signs',()=>{
 const birth={birthDate:'1998-03-18',zone:'Asia/Seoul',dayRule:'midnight'};
 const observation={date:'2026-06-03',time:'13:00',zone:'America/New_York'};
 const reading=analyzeTimingLayers(birth,observation);
 const {dailyActivation:known,dailyActivationExamples:examples}=reading;
 assert.equal(known.score,null);
 assert.equal(known.activated,2);
 assert.deepEqual(examples.map(r=>r.count),[2,3]);
 for(const {count,checks} of examples){
  assert.deepEqual(checks.map(row=>[row.position,row.axis]),[['hour','stem'],['hour','branch']]);
  assert.equal(known.activated+checks.filter(row=>row.status==='active').length,count);
  assert.ok(checks.every(row=>row.natal&&!Object.hasOwn(row,'birthTime')));
 }
 assert.equal(analyzeTimingLayers({...birth,birthLongitude:130},observation).dailyActivationExamples,null);
 assert.equal(analyzeTimingLayers({...birth,birthTime:'10:10'},observation).dailyActivationExamples,null);
});

test('The same possible Ilun total can come from different withheld locations',()=>{
 const birth={birthDate:'1998-03-18',zone:'Asia/Seoul',dayRule:'midnight'};
 const observation={date:'2026-06-03',time:'12:00',zone:'Asia/Seoul'};
 const {dailyActivation,dailyActivationExamples:cases}=analyzeTimingLayers(birth,observation);
 assert.equal(dailyActivation.score,null);
 const active=rows=>rows.filter(row=>row.status==='active').map(({position,axis})=>position+'/'+axis);
 assert.equal(cases.find(row=>row.count===2).alternative,undefined);
 const three=cases.find(row=>row.count===3);
 assert.deepEqual([active(three.checks)[0],active(three.alternative)[0]].sort(),['hour/branch','hour/stem']);
 assert.equal(three.checks.length,2);
 assert.equal(three.alternative.length,2);
});

test('One possible daily count can have identical match locations but different relations',()=>{
 const birth={birthDate:'1998-03-18',zone:'Asia/Seoul',dayRule:'midnight'};
 const observation={date:'2026-06-04',time:'12:00',zone:'Asia/Seoul'};
 const reading=analyzeTimingLayers(birth,observation);
 assert.equal(reading.dailyActivation.score,null);
 assert.equal(reading.dailyActivation.activated,3);
 assert.deepEqual(reading.dailyActivationPossibilities.counts,[3,4,5]);
 const fifth=reading.dailyActivationExamples.find(r=>r.count===5);
 assert.equal(fifth.alternativeReason,'same-locations-different-rules');
 const active=rs=>rs.filter(r=>r.status==='active').map(r=>r.position+'/'+r.axis);
 assert.deepEqual(active(fifth.checks),['hour/stem','hour/branch']);
 assert.deepEqual(active(fifth.alternative),active(fifth.checks));
 const r=rs=>rs.find(x=>x.position==='hour'&&x.axis==='branch');
 assert.deepEqual([r(fifth.checks).natal,r(fifth.checks).observed,r(fifth.checks).matches.map(x=>x.id)],['Ja','Yu',['six-break']]);
 assert.deepEqual([r(fifth.alternative).natal,r(fifth.alternative).observed,r(fifth.alternative).matches.map(x=>x.id)],['Sul','Yu',['six-harm']]);
 const p=reading.layers.ilun.pillar, candidates=natalClockCoverageFor(birth).charts;
 const reordered=dailyCountsAcrossCivilCandidates(reading.dailyActivation,[...candidates].reverse(),p,{includeExamples:true});
 assert.deepEqual(reordered.examples,reading.dailyActivationExamples);
 for(const t of ['00:10','21:10'])assert.equal(analyzeTimingLayers({...birth,birthTime:t},observation).dailyActivationExamples,null);
});
