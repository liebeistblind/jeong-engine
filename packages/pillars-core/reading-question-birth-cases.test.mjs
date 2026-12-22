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

test('late-Rat candidates keep the same role on the same chart, not a majority verdict',()=>{
 const record={birthDate:'1994-03-08',birthTime:'',zone,dayRule:'late-rat'};
 const at=date=>({date,time:'12:00',zone});
 function result(start,end,question){
  const x=comparePersonalTimingObservations(record,at(start),at(end)).questionReadings['career-transition'].conditional;
  assert.equal(x.cases,13);
  return x.factors.find(f=>f.id===question).nearTerm.slotAgreement.find(v=>v.level==='ilun'&&v.slot==='visible');
 }
 const expected={ 'rules-changed':12,'witness-changed':0,'no-checked-change':0,'role-not-retained':1,unconfirmed:0};
 const changed=result('2025-03-02','2025-03-12','preparation');
 assert.deepEqual(changed.anchorContext,expected);
 assert.deepEqual(changed.variants[0].before.branch.rules,['six-break']);
 assert.deepEqual(changed.variants[0].after.branch.rules,['six-harm']);
 assert.deepEqual(result('2025-03-07','2025-03-27','transferable-output').anchorContext,
  {...expected,'rules-changed':0,'witness-changed':12});
});

test('a missing branch never adds to the checked changed or not-retained groups',()=>{
 const day='Gap', id='career-transition', factorId='preparation';
 const make=(sign,rules)=>{
  const source={level:'ilun',slot:'visible',roleId:'direct-resource',stem:'Gye',
    branchContext:sign?{position:'month',natal:'Myo',observed:sign,rules:rules.map(id=>({id}))}:null};
  return {id,natal:{dayStem:day,questionAnchor:{position:'month',branch:'Myo'},coverage:[],roles:[],rootRoster:{}},
    coverage:[{level:'ilun',status:'checked',slotsChecked:['visible','principal']}],
    factors:[{id:factorId,lane:'lead',background:[],nearTerm:[source]}]};
 };
 const a=make('Yu',['six-clash']),b=make('Mi',['half-combination']),c=make(null,[]);
 const slots=summarizeQuestionBirthCases([{before:a,after:b},{before:a,after:c},{before:a,after:a}],id).factors[0].nearTerm.slotAgreement[0];
 assert.deepEqual(slots.anchorContext,{'rules-changed':1,'witness-changed':0,'no-checked-change':1,'role-not-retained':0,unconfirmed:1});
});
