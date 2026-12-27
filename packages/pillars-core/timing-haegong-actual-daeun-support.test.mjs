import test from 'node:test';import assert from 'node:assert/strict';
import {prepareHaegongActualDaeunSupport as prepare,prepareHaegongActualDaeunSupportFromPhysicalDomain as fromBasis} from './timing-haegong-actual-daeun-support.mjs';
import {timingHaegongFor,timingHaegongFromPhysicalDomain} from './timing-haegong.mjs';
import {resolveTimingPhysicalDomain,timingPhysicalDomainInputs} from './timing-physical-domain.mjs';
import {daeunStableRecordedMinuteIntervals as stable} from './index.mjs';
const natal=['year','month','day','hour'],period=['daeun','seun','wolun','ilun'],positions=[...natal,...period],branches='Ja Chuk In Myo Jin Sa O Mi Sin Yu Sul Hae'.split(' ');
const code=s=>s.split(' ').map(x=>branches.indexOf(x)).sort((a,b)=>a-b).join(',');
const defs={harmony:['Ja Chuk','In Hae','Myo Sul','Jin Yu','Sa Sin','O Mi','Sin Ja Jin','Hae Myo Mi','In O Sul','Sa Yu Chuk','In Myo Jin','Sa O Mi','Sin Yu Sul','Hae Ja Chuk'],clash:['Ja O','Chuk Mi','In Sin','Myo Yu','Jin Sul','Sa Hae'],punishment:['Ja Myo','Jin Jin','O O','Yu Yu','Hae Hae','In Sa Sin','Chuk Sul Mi']};
const rules=Object.fromEntries(Object.entries(defs).map(([f,v])=>[f,new Set(v.map(code))]));
const noble={Gap:['Chuk','Mi'],Mu:['Chuk','Mi'],Gyeong:['Chuk','Mi'],Eul:['Ja','Sin'],Gi:['Ja','Sin'],Byeong:['Hae','Yu'],Jeong:['Hae','Yu'],Sin:['In','O'],Im:['Myo','Sa'],Gye:['Myo','Sa']};
function modelHit(view,signature,anchor,target,scope,daeun){
 const chart=Object.fromEntries(natal.map((k,i)=>[k,signature.split('|')[i]])),known={...chart,...view.observed,daeun};
 const br=Object.fromEntries(Object.entries(known).map(([k,v])=>[k,v.split(' ')[1]])),slots=positions.filter(p=>br[p]);
 const block=view.candidates.find(c=>c.signature===signature).views.find(x=>x.anchor===anchor).voidPair;
 const hits=new Set();if(!block.includes(br[target]))return hits;
 for(let mask=1;mask<1<<slots.length;mask++){
  const p=slots.filter((_,i)=>mask>>i&1);if(!p.includes(target))continue;
  const timing=p.some(x=>period.includes(x));if(scope==='natal'&&timing||scope==='timing'&&!timing)continue;
  if(p.length===1&&noble[chart.day.split(' ')[0]].includes(br[target]))hits.add('noble');
  if(p.length!==2&&p.length!==3)continue;for(const [f,set] of Object.entries(rules))if(set.has(code(p.map(x=>br[x]).join(' '))))hits.add(f);
 }
 return hits;
}
const b={birthDate:'1994-03-18',birthTime:'',zone:'Asia/Seoul',dayRule:'late-rat'};
const fixtures=[[b,{date:'2020-03-14',time:'11:06',zone:'Asia/Seoul'},'forward'],[{...b,birthDate:'1994-04-05'},{date:'2026-12-27',time:'10:00',zone:'Asia/Seoul'},'forward'],[{...b,birthDate:'2000-01-01',birthLongitude:127.47},{date:'2026-12-27',time:'10:00',zone:'Asia/Seoul'},'reverse']];
test('exact modeled Daeun evidence agrees with independent same-chart physical subset rules; relaxed exclusions remain separate',()=>{
 let comparisons=0,matched=0,unresolved=0,relaxedExcluded=0,modeledNarrower=0,example=null;
 for(const [birth,obs,direction] of fixtures){
  const o=prepare(birth,obs,{direction});assert.equal(o.status,'prepared-conditional-daeun-support');
  const view=timingHaegongFor(birth,obs,{direction}),m=stable(birth,view.observationUtc,direction);
  for(const anchor of ['year','day'])for(const target of ['hour','daeun','seun'])for(const scope of ['combined','timing','natal'])for(const required of [['harmony','clash'],['punishment','noble']]){
   const q=o.query({anchor,target,scope,required});assert.equal(q.actualVoidRemoval,'unresolved');assert.equal(q.countsAreProbabilities,false);
   for(const r of q.rows){
    const active=m.rows.find(x=>x.signature===r.signature)?.periods.filter(x=>x.status==='active')??[];
    const theory=active.map(p=>({p,hit:modelHit(view,r.signature,anchor,target,scope,p.pillar)}));
    for(const [i,conditions] of [...required.map(f=>[f]),required].entries()){
     const hit=theory.filter(t=>conditions.every(f=>t.hit.has(f))),expected=hit.reduce((n,t)=>n+t.p.modeledMs,0);
     const x=i===required.length?r.joint:r.individual[i];assert.equal(x.retainedModeledMs,expected);assert.deepEqual(x.retainedModeledMatched,[...new Set(hit.map(x=>x.p.pillar))].sort());assert.equal(x.fullContinuousConclusion,'not-asserted');
     if(x.state==='retained-model-support')matched++;if(x.state==='no-support-in-retained-model-unresolved-outside'){unresolved++;if(x.relaxedHypotheses.length)modeledNarrower++;}
     if(x.state==='excluded-in-relaxed-domain'){relaxedExcluded++;assert.equal(expected,0);}
     if(x.state==='retained-model-support'&&x.retainedModeledMatched.length===1&&active.length===2)example??={signature:r.signature,anchor,target,scope,conditions,active:active.map(x=>({pillar:x.pillar,ms:x.modeledMs})),matched:x.retainedModeledMatched,ms:x.retainedModeledMs};
     comparisons++;
    }
   }
  }
 }
 assert.ok(matched&&unresolved&&relaxedExcluded&&modeledNarrower);console.log(JSON.stringify({comparisons,matched,unresolved,relaxedExcluded,modeledNarrower,example}));
});

test('refuse fully recorded births and missing direction rather than fabricating a candidate domain',()=>{const obs={date:'2026-12-27',time:'10:00',zone:'Asia/Seoul'};assert.equal(prepare({...b,birthTime:'10:10'},obs,{direction:'forward'}).status,'withheld');assert.equal(prepare(b,obs,{}).status,'withheld');});

test('same trusted immutable physical basis reuses domain and evidence; detached or mutated evidence cannot enter conditional support',()=>{
 const obs={date:'2020-03-14',time:'11:06',zone:'Asia/Seoul'},basis=resolveTimingPhysicalDomain(b,obs,{direction:'forward'});
 const a=fromBasis(basis),again=fromBasis(basis);assert.equal(a,again);assert.equal(timingHaegongFromPhysicalDomain(basis),timingHaegongFromPhysicalDomain(basis));
 assert.equal(fromBasis(structuredClone(basis)).reason,'trusted-physical-domain-required');
 const input=timingPhysicalDomainInputs(basis);assert.ok(Object.isFrozen(input)&&Object.isFrozen(input.birth));assert.throws(()=>{input.birth.birthDate='2001-01-01'},TypeError);
 const question={anchor:'day',target:'daeun',scope:'combined',required:['noble']},q=a.query(question),checked=structuredClone(q);q.rows[0].joint.relaxedHypotheses.push('bad');assert.deepEqual(a.query(question),checked);
 assert.deepEqual(a.query(question),prepare(b,obs,{direction:'forward'}).query(question));
 const different=resolveTimingPhysicalDomain({...b,birthDate:'2000-01-01'},obs,{direction:'forward'});assert.notEqual(fromBasis(different),a);
});
