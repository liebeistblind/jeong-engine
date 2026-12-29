import test from 'node:test';import assert from 'node:assert/strict';
import {chart,natalClockCoverageFor,natalStructuralStrengthPossibilitiesFor} from './index.mjs';
import {prepareStageStrengthEvidence} from './stage-strength-joint.mjs';
import {prepareMultipleNatalContactClimateStrength} from './multiple-contact-climate-strength.mjs';
import {prepareStageContactEvidence,readStageContactClaim} from './stage-contact-joint.mjs';
const pos=['year','month','day','hour'],sig=p=>pos.map(k=>p[k].pillar).join('|'),allowed=['stem-combination','stem-clash','six-clash'];
const win=(x,y)=>Math.abs(y)<Math.abs(x)?'toward-zero':Math.abs(y)>Math.abs(x)?'away-from-zero':'unchanged-distance',direction=x=>x>0?'increase':x<0?'decrease':'unchanged';
const join=xs=>xs.some(x=>x==='excluded')?'excluded':xs.every(x=>x==='supported')?'supported':'unresolved';
const prec=[{kind:'stage',position:'month',oneOf:['growth','peak','establishment']},{kind:'strength',oneOf:['jung-gang','sin-wang']},{kind:'season',oneOf:['wang','sang']}];
const after=[{kind:'thermal-direction',oneOf:['toward-zero']},{kind:'strength-direction',oneOf:['decrease','unchanged']},{kind:'strength-grade',oneOf:['sin-yak','so-yak','jung-gang']}];
const physical=(id,participants,omitted)=>({rule:id,participants,omitted});
function verify(input,physicalContacts,stageConditions=prec,afterConditions=after){
 const m=prepareStageContactEvidence(input),s=prepareStageStrengthEvidence(input),c=prepareMultipleNatalContactClimateStrength(input);
 assert.equal(m.status,'prepared-stage-contact-evidence');
 const v=m.query({stageConditions,physicalContacts,afterConditions}),st=s.query(stageConditions),ct=c.query(physicalContacts);
 assert.equal(v.status,'compared-stage-contact-evidence');assert.equal(v.candidateCount,m.candidateCount);assert.equal(v.cellCount,v.candidateCount*6);assert.equal(v.stageContributesToStrengthNumerator,false);assert.equal(v.seasonContributesToStrengthNumerator,false);
 const charts=input.birthTime?[chart(input).pillars]:natalClockCoverageFor(input).charts,actual=charts.map(sig);
 assert.deepEqual(s.overview().rows.map(x=>x.signature).sort(),[...actual].sort());assert.deepEqual(c.overview().rows.map(x=>x.signature).sort(),[...actual].sort());
 const keyS=new Map(s.overview().rows.map(x=>[x.chart,x.signature])),keyC=new Map(c.overview().rows.map(x=>[x.signature,x.chart])),strength=natalStructuralStrengthPossibilitiesFor(input),raw=new Map((strength.candidates??[{signature:actual[0],baseline:strength.baseline.baseline,modelSensitivity:strength.baseline.modelSensitivity}]).map(x=>[x.signature,x]));
 for(const r of v.rows){
  const stage=st.rows.find(x=>x.id===r.id),signature=keyS.get(r.chart),contact=ct.rows.find(x=>x.chart===keyC.get(signature)),baseline=raw.get(signature),p=baseline.modelSensitivity.results.find(x=>x.id===r.strengthProfile);
  assert.deepEqual(r.evidence,stage.evidence);assert.equal(r.stageState,stage.state);
  const state=contact.state==='checked-counterfactual'?'supported':contact.state==='not-detected'?'excluded':'unresolved';assert.equal(r.contactState,state);
  let values={};
  if(state==='supported'){
   const cp=contact.strength.profiles.find(x=>x.profile===r.strengthProfile);assert.equal(cp.before.numerator,p.numerator);assert.equal(cp.before.grade,p.grade);assert.equal(contact.strength.season.state,baseline.baseline.season.state);
   values={'thermal-direction':win(contact.climate.before.T,contact.climate.after.T),'moisture-direction':win(contact.climate.before.M,contact.climate.after.M),'strength-direction':direction(cp.deltaNumerator),'strength-grade':cp.after.grade};
   assert.deepEqual(r.contactSource.omittedIds,contact.omittedIds);assert.equal(r.contactSource.profile.deltaNumerator,cp.deltaNumerator);assert.deepEqual(r.contactSource.profile.rootChanges,cp.rootChanges);
  } else assert.equal(r.contactSource,null);
  const ev=afterConditions.map(q=>{const value=values[q.kind]??null;return {kind:q.kind,value,state:value===null?state==='excluded'?'excluded':'unresolved':q.oneOf.includes(value)?'supported':'excluded'};});
  assert.deepEqual(r.after,ev);assert.equal(r.state,join([stage.state,state,...ev.map(x=>x.state)]));
 }
 assert.equal(Object.values(v.totals).reduce((a,b)=>a+b,0),v.cellCount);
 const labels=[...stageConditions.map((_,i)=>'stage-'+(i+1)),'contact',...afterConditions.map((_,i)=>'after-'+(i+1))],matrix=v.rows.map(r=>[...r.evidence.map(e=>e.state),r.contactState,...r.after.map(e=>e.state)]);
 assert.deepEqual(v.individual,labels.map((id,i)=>({id,counts:Object.fromEntries(['supported','excluded','unresolved'].map(k=>[k,matrix.filter(r=>r[i]===k).length]))})));
 function combinations(xs,n){if(!n)return [[]];return xs.flatMap((x,i)=>combinations(xs.slice(i+1),n-1).map(y=>[x,...y]));}
 if(v.minimalConflict){assert.equal(v.totals.supported,0);assert.ok(v.individual.every(x=>x.counts.supported>0));const indices=v.minimalConflict.map(x=>labels.indexOf(x));assert.ok(matrix.every(r=>indices.some(i=>r[i]==='excluded')));for(let n=1;n<indices.length;n++)assert.ok(!combinations(labels.map((_,i)=>i),n).some(ids=>matrix.every(r=>ids.some(i=>r[i]==='excluded'))));}
 else if(!v.totals.supported&&v.individual.every(x=>x.counts.supported>0))assert.ok(!matrix.every(r=>r.includes('excluded')));
 const r=v.rows[0],q={cell:r.id,state:r.state,stageProfile:r.stageProfile,strengthProfile:r.strengthProfile},checked=readStageContactClaim(v,q);assert.equal(checked.status,'checked-stage-contact-claim');assert.deepEqual(checked.evidence,r.evidence);
 assert.equal(readStageContactClaim(structuredClone(v),q).status,'rejected');assert.equal(readStageContactClaim(v,{...q,state:'forged'}).status,'rejected');
 const original=r.state;r.state='forged';assert.deepEqual(readStageContactClaim(v,q),checked);r.state=original;
 return v;
}
test('same whole chart and fixed structural profile combine stage evidence and actual-contact sensitivity without false joins',()=>{
 let charts=0,cells=0,checked=0,excluded=0,unresolved=0,supported=0,unknown=0,shared=0;
 const dates=['1988-01-18','1988-06-18','1994-03-18','1994-03-23','1994-03-24','2003-03-18','2024-06-18','2024-09-18'];
 for(const birthDate of dates)for(const birthTime of ['02:10','10:10','18:10']){
  const input={birthDate,birthTime,zone:'Asia/Seoul'},reading=chart(input),events=reading.natalInteractions.events.filter(e=>allowed.includes(e.id));
  const conditions=events.slice(0,2).map(e=>{const pp=e.participants.map(p=>p.position),omitted=pp.filter(p=>e.id==='six-clash'||p!=='day').slice(0,1);return physical(e.id,pp,omitted);}).filter(x=>x.omitted.length);
  const absent=physical('six-clash',['year','month'],['year']);
  const query=conditions.length?conditions:[absent],v=verify(input,query);charts++;cells+=v.cellCount;for(const r of v.rows){if(r.contactState==='supported')checked++;else if(r.contactState==='excluded')excluded++;else unresolved++;if(r.state==='supported')supported++;if(r.contactSource?.byWitness?.some(w=>w.conditions.length>1))shared++;}
  const conservative=verify(input,query,[{kind:'strength',oneOf:['sin-yak','so-yak','jung-gang','so-gang','sin-wang']}],[{kind:'strength-direction',oneOf:['increase','decrease','unchanged']}]);
  assert.equal(conservative.totals.supported,conservative.rows.filter(r=>r.contactState==='supported').length);
 }
 for(const birthDate of ['1994-03-18','1994-03-24','2000-03-24']){
  const input={birthDate,zone:'Asia/Seoul',dayRule:'late-rat'},v=verify(input,[physical('six-clash',['day','hour'],['hour'])],[{kind:'stage',position:'hour',oneOf:['growth','peak','establishment']}],[{kind:'strength-direction',oneOf:['decrease','unchanged']}]);
  unknown+=v.cellCount;assert.equal(v.chosenBirthChart,false);
 }
 const edge=prepareStageContactEvidence({birthDate:'1994-04-05',birthTime:'09:31',zone:'Asia/Seoul'});assert.equal(edge.status,'withheld');
 assert.equal(charts,24);assert.ok(checked>0&&excluded>0&&unknown>0);console.log({charts,cells,checked,excluded,unresolved,supported,unknown,shared});
});
test('two stage conventions can each match but never make a jointly supported claim when actual contact is present',()=>{
 const b='Ja Chuk In Myo Jin Sa O Mi Sin Yu Sul Hae'.split(' '),stage=['growth','exposure','assuming-a-role','establishment','peak','easing','strain','closure','storage','discontinuity','formation','nurture'];
 let tested=0;
 for(const birthDate of ['1994-03-23','1994-03-24'])for(const birthTime of ['02:10','10:10','18:10']){
  const input={birthDate,birthTime,zone:'Asia/Seoul'},r=chart(input),day=r.pillars.day.stem,branch=r.pillars.year.branch;
  assert.ok(day==='Mu'||day==='Gi');const i=b.indexOf(branch),fire=day==='Mu'?'In':'Yu',water=day==='Mu'?'Sin':'Myo',sign=day==='Mu'?1:-1,values=[fire,water].map(start=>stage[(12+sign*(i-b.indexOf(start)))%12]);assert.notEqual(...values);
  const event=r.natalInteractions.events.find(e=>allowed.includes(e.id));if(!event)continue;
  const parts=event.participants.map(p=>p.position),omit=parts.find(p=>event.id==='six-clash'||p!=='day');if(!omit)continue;
  const conditions=values.map(v=>({kind:'stage',position:'year',oneOf:[v]})),afterConditions=[{kind:'strength-direction',oneOf:['increase','decrease','unchanged']}];
  const v=verify(input,[physical(event.id,parts,[omit])],conditions,afterConditions);
  assert.equal(v.totals.supported,0);assert.deepEqual(v.individual.map(x=>x.counts.supported),[3,3,6,6]);assert.deepEqual(v.minimalConflict,['stage-1','stage-2']);tested++;
 }
 assert.ok(tested>0);console.log({strictStageContactConflicts:tested});
});
