import test from 'node:test';
import assert from 'node:assert/strict';
import {natalClockCoverageFor} from './index.mjs';
import {comparePersonalTimingObservations} from './timing-analysis.mjs';
import {summarizeQuestionBirthCases} from './reading-birth-case-agreement.mjs';

const subject='resource-commitment',factor='resource-allocation', zone='Asia/Seoul';
const birth={birthDate:'1994-03-09',zone,dayRule:'late-rat'};
const first={date:'2025-01-04',time:'12:00',zone},second={date:'2025-01-07',time:'12:00',zone};
const slot=x=>x.factors.find(f=>f.id===factor).background.slotAgreement.find(r=>r.level==='wolun'&&r.slot==='principal');

test('the same thirteen timed natal charts reproduce two distinct month/Day Branch conclusions',()=>{
 const paired=comparePersonalTimingObservations(birth,first,second).questionReadings[subject].conditional;
 assert.equal(paired.cases,13);
 assert.deepEqual(paired.scope,{background:['seun','wolun'],nearTerm:['ilun'],daeun:'not-evaluated'});
 const monthly=slot(paired);
 assert.deepEqual(monthly.variants.map(v=>[v.before.state,v.after.roleId,v.after.branch.natal,v.after.branch.rules,v.cases]),[
  ['not-seen','direct-wealth','O',['six-harm'],12],
  ['not-seen','indirect-wealth','Mi',['punishment-pair','six-clash'],1],
 ]);
 const coverage=natalClockCoverageFor(birth,{hourWindows:true});
 const charts=new Map(coverage.hourWindows.map(w=>[['year','month','day','hour'].map(k=>w.pillars[k].pillar).join('|'),w]));
 assert.equal(charts.size,13);
 const directCounts=new Map();
 for(const w of charts.values()){
  const r=comparePersonalTimingObservations({...birth,birthTime:w.first,fold:w.fold??''},first,second).questionReadings[subject];
  const source=reading=>reading.factors.find(x=>x.id===factor).background.find(x=>x.level==='wolun'&&x.slot==='principal');
  assert.equal(source(r.before),undefined);
  const after=source(r.after);
  const k=JSON.stringify([after.roleId,after.branchContext.natal,after.branchContext.rules.map(x=>x.id).sort()]);
  directCounts.set(k,(directCounts.get(k)??0)+1);
 }
 for(const scenario of monthly.variants)assert.equal(directCounts.get(JSON.stringify([
  scenario.after.roleId,scenario.after.branch.natal,scenario.after.branch.rules,
 ])),scenario.cases);
 const corrected=comparePersonalTimingObservations({...birth,birthLongitude:127},first,second).questionReadings[subject];
 assert.equal(corrected.conditional,null);
 assert.equal(corrected.conditionalUnavailable,'longitude-corrected-cases-not-checked');
 assert.equal(comparePersonalTimingObservations({...birth,birthTime:'10:10'},first,second).questionReadings[subject].conditional,null);
});

test('an unverified slot is not absence, and two different anchors may not be paired as one case',()=>{
 const snapshot=(sign,{checked=true,source=null}={})=>({
  id:subject,natal:{dayStem:'Gap',questionAnchor:{position:'day',branch:sign},roles:[],rootRoster:{positions:[]}},
  coverage:[{level:'seun',status:'checked'},{level:'wolun',status:checked?'checked':'partial',slotsChecked:checked?['visible','principal']:['visible']}],
  factors:[{id:factor,lane:'lead',background:source?[source]:[],nearTerm:[]}],
 });
 const shared={level:'wolun',slot:'principal',roleId:'direct-wealth',stem:'Gi',branchContext:null};
 const one=snapshot('O',{checked:false}),two=snapshot('O',{source:shared});
 const report=summarizeQuestionBirthCases([{before:one,after:two}],subject);
 const found=slot(report).variants[0];
 assert.equal(found.before.state,'unconfirmed');
 assert.equal(found.after.state,'seen');
 assert.equal(found.after.branch,null);
 assert.equal(summarizeQuestionBirthCases([{before:one,after:snapshot('Mi',{source:shared})}],subject).status,'unavailable');
 const wrongLane={...two,factors:two.factors.map(x=>({...x,lane:'caution'}))};
 assert.equal(summarizeQuestionBirthCases([{before:one,after:wrongLane}],subject).status,'unavailable');

});
