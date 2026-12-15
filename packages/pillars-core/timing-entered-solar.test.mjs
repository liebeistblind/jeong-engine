import {test} from 'node:test';
import assert from 'node:assert/strict';
import {analyzeTimingLayers} from './timing-analysis.mjs';
import {civilClockAt,solarMonthSequenceFor} from './index.mjs';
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

test('Past and future traces align around each of the twelve starts, including month-only boundaries',()=>{
 const zone='Asia/Seoul';
 const at=(ms,input=birth)=>{
  const {date,time}=civilClockAt(ms,zone);
  return analyzeTimingLayers(input,{date,time:time.slice(0,5)});
 };
 for(const period of solarMonthSequenceFor(2024)){
  const boundary=Date.parse(period.startUtc);
  const before=at(Math.floor((boundary-1)/60000)*60000);
  const after=at(Math.ceil(boundary/60000)*60000);
  const expectedYearChange=period.ordinal===1;
  assert.deepEqual(before.nextSolarTransitions.wolun,after.enteredSolarTransitions.wolun);
  assert.equal(after.enteredSolarTransitions.wolun.annualContext.status,expectedYearChange?'changes-together':'unchanged');
  assert.deepEqual(after.enteredSolarTransitions.wolun.after,period.pillar);
  if(expectedYearChange)assert.deepEqual(before.nextSolarTransitions.seun,after.enteredSolarTransitions.seun);
 }
 const unsettled={...birth,birthTime:'',dayRule:'late-rat'};
 const feb=Date.parse(solarMonthSequenceFor(2024)[0].startUtc);
 const before=at(Math.floor((feb-1)/60000)*60000,unsettled);
 const after=at(Math.ceil(feb/60000)*60000,unsettled);
 assert.deepEqual(before.nextSolarTransitions,after.enteredSolarTransitions);
 for(const result of Object.values(after.enteredSolarTransitions)){
  assert.equal(result.positions.day.stem.status,'ambiguous');
  assert.equal(result.positions.hour.branch.status,'unknown');
  assert.equal(result.roleTransition.status,'ambiguous-day-stem');
 }
});

test('A joint annual/monthly boundary returns personal role evidence rather than a calendar-only label',()=>{
 const get=(natal,observation)=>analyzeTimingLayers(natal,observation).enteredSolarTransitions.wolun;
 const date={date:'2024-02-04',time:'17:28'};
 const first=get(birth,date).annualMonthlyRoleContext;
 const second=get({...birth,birthDate:'1994-03-19'},date).annualMonthlyRoleContext;
 assert.equal(first.dayStem,'Gye');
 assert.equal(second.dayStem,'Gap');
 assert.equal(first.slots.visible.change,'relation-basis-changed');
 assert.deepEqual(first.slots.visible.changedHorizons,['seun','wolun']);
 assert.equal(first.slots.visible.after.roles.seun.stem,second.slots.visible.after.roles.seun.stem);
 assert.equal(first.slots.visible.after.roles.seun.id,'hurting-officer');
 assert.equal(second.slots.visible.after.roles.seun.id,'peer');
 assert.notDeepEqual(first.slots.principal.after.roles,second.slots.principal.after.roles);
 const unsettled=get({...birth,birthTime:'',dayRule:'late-rat'},date).annualMonthlyRoleContext;
 assert.deepEqual(unsettled,{status:'ambiguous-day-stem',dayStem:null,slots:null});
});

test('An isolated monthly shift can change exact evidence without changing its wider relation',()=>{
 const view=analyzeTimingLayers(birth,{date:'2024-07-18',time:'12:00'}).enteredSolarTransitions.wolun;
 assert.equal(view.annualContext.status,'unchanged');
 const {visible,principal}=view.annualMonthlyRoleContext.slots;
 assert.deepEqual(visible.changedHorizons,['wolun']);
 assert.deepEqual(visible.before.roles.seun,visible.after.roles.seun);
 assert.equal(visible.before.roles.wolun.id,'direct-resource');
 assert.equal(visible.after.roles.wolun.id,'indirect-resource');
 assert.equal(visible.change,'exact-role-basis-changed');
 assert.equal(principal.before.status,'different-relations');
 assert.equal(principal.after.status,'same-relation');
 assert.equal(principal.change,'alignment-changed');
});
