import test from 'node:test';
import assert from 'node:assert/strict';
import {natalClockCoverageFor} from './index.mjs';
import {comparePersonalTimingObservations} from './timing-analysis.mjs';
import {summarizeCareerBirthCases} from './reading-birth-case-agreement.mjs';

const id='new-requirements';
const snapshot=(stem,active,complete=true,root=false)=>({
 id:'career-transition',natal:{dayStem:stem,roles:[],rootRoster:{positions:[]}},
 coverage:[{level:'seun',status:'checked'},{level:'wolun',status:complete?'checked':'unavailable'},{level:'ilun',status:'checked'}],
 factors:[{id,lane:'caution',background:active?[{rootContext:{status:root?'root-confirmed':'no-exact-root-in-checked-chart',
  sources:root?[{position:'hour'}]:[]}}]:[],nearTerm:[]}],
});

test('same-case pairing never combines a first date from one birth chart with a later date from another',()=>{
 const a1=snapshot('Gap',true,true,true),a2=snapshot('Gap',false);
 const b1=snapshot('Eul',false),b2=snapshot('Eul',true,true,true);
 const x=summarizeCareerBirthCases([{before:a1,after:a2},{before:b1,after:b2}]);
 const background=x.factors[0].background;
 assert.deepEqual(background.movements,{continued:0,ended:1,appeared:1,neither:0,unconfirmed:0});
 assert.deepEqual(background.rootMovement,{both:0,firstOnly:1,secondOnly:1,neither:0,unconfirmed:0});
 assert.equal(background.status,'depends-on-birth-case');
 assert.equal(background.commonMovement,null);
 assert.equal(summarizeCareerBirthCases([{before:a1,after:b2}]).status,'unavailable');
 assert.deepEqual(x.scope,{background:['seun','wolun'],nearTerm:['ilun'],daeun:'not-evaluated'});
});

test('missing monthly information cannot be a checked absence across feasible cases',()=>{
 const x=summarizeCareerBirthCases([{before:snapshot('Gap',false,false),after:snapshot('Gap',true)},
  {before:snapshot('Eul',false),after:snapshot('Eul',true)}]);
 assert.equal(x.factors[0].background.status,'partly-unconfirmed');
 assert.equal(x.factors[0].background.movements.appeared,1);
 assert.equal(x.factors[0].background.movements.unconfirmed,1);
 assert.equal(x.factors[0].nearTerm.commonMovement,'neither');
});

test('actual untimed career comparisons agree with independently calculated representative birth times for each case',()=>{
 const zone='Asia/Seoul',birth={birthDate:'1994-03-09',zone,dayRule:'late-rat'};
 const first={date:'2025-04-03',time:'12:00',zone},second={date:'2025-04-05',time:'12:00',zone};
 const coverage=natalClockCoverageFor(birth,{hourWindows:true});
 const symbolicKey=pillars=>['year','month','day','hour'].map(pos=>pillars[pos].pillar).join('|');
 const windows=new Map(coverage.hourWindows.map(w=>[symbolicKey(w.pillars),w]));
 const x=comparePersonalTimingObservations(birth,first,second).careerReading.conditional;
 assert.equal(x.status,'conditional');
 assert.equal(x.cases,windows.size);
 assert.equal(x.cases,13);
 const requirement=x.factors.find(f=>f.id==='new-requirements').background;
 assert.equal(requirement.commonMovement,'appeared');
 assert.equal(requirement.movements.appeared,13);
 assert.deepEqual(requirement.rootMovement,{both:0,firstOnly:0,secondOnly:3,neither:10,unconfirmed:0});
 const direct=[...windows.values()].map(w=>comparePersonalTimingObservations({...birth,birthTime:w.first,fold:w.fold??''},first,second).careerReading);
 const movement=(a,b)=>a?(b?'continued':'ended'):(b?'appeared':'neither');
 for(const factor of x.factors)for(const scope of ['background','nearTerm']){
  const expected={continued:0,ended:0,appeared:0,neither:0,unconfirmed:0};
  const found={both:0,firstOnly:0,secondOnly:0,neither:0,unconfirmed:0};
  for(const {before,after} of direct){
   const role=r=>r.factors.find(y=>y.id===factor.id)[scope];
   const rooted=r=>role(r).some(source=>source.rootContext?.status==='root-confirmed');
   expected[movement(role(before).length,role(after).length)]++;
   found[rooted(before)?(rooted(after)?'both':'firstOnly'):(rooted(after)?'secondOnly':'neither')]++;
  }
  assert.deepEqual(factor[scope].movements,expected,factor.id+' '+scope);
  assert.deepEqual(factor[scope].rootMovement,found,factor.id+' '+scope);
  assert.equal(Object.values(factor[scope].movements).reduce((a,b)=>a+b,0),windows.size);
 }
 const corrected=comparePersonalTimingObservations({...birth,birthLongitude:127},first,second).careerReading;
 assert.equal(corrected.conditional,null);
 assert.equal(corrected.conditionalUnavailable,'longitude-corrected-cases-not-checked');
});
