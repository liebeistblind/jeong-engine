import test from 'node:test';
import assert from 'node:assert/strict';
import {prepareHaegongActualDaeunSupportFromPhysicalDomain as prepare} from './timing-haegong-actual-daeun-support.mjs';
import {timingHaegongFromPhysicalDomain} from './timing-haegong.mjs';
import {resolveTimingPhysicalDomain} from './timing-physical-domain.mjs';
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

const birth={birthDate:'1994-03-18',birthTime:'',zone:'Asia/Seoul',dayRule:'late-rat'};
const fixtures=[[birth,{date:'2020-03-14',time:'11:06',zone:'Asia/Seoul'},'forward'],[{...birth,birthDate:'1994-04-05'},{date:'2026-12-27',time:'10:00',zone:'Asia/Seoul'},'forward'],[{...birth,birthDate:'2000-01-01',birthLongitude:127.47},{date:'2026-12-27',time:'10:00',zone:'Asia/Seoul'},'reverse']];
const questions=[
 {anchor:'year',target:'hour',scope:'combined',required:['harmony']},
 {anchor:'day',target:'hour',scope:'combined',required:['clash']},
 {anchor:'day',target:'daeun',scope:'combined',required:['noble']},
 {anchor:'year',target:'daeun',scope:'timing',required:['punishment']},
 {anchor:'day',target:'daeun',scope:'combined',required:['clash']},
 {anchor:'year',target:'seun',scope:'combined',required:['harmony']},
 {anchor:'day',target:'hour',scope:'timing',required:['harmony','clash']},
 {anchor:'year',target:'daeun',scope:'combined',required:['harmony']},
 {anchor:'day',target:'seun',scope:'combined',required:['punishment']},
 {anchor:'day',target:'hour',scope:'natal',required:['noble']},
 {anchor:'day',target:'daeun',scope:'combined',required:['harmony']},
 {anchor:'year',target:'hour',scope:'timing',required:['punishment']}];
const good=(v,s,q,p)=>{const hits=modelHit(v,s,q.anchor,q.target,q.scope,p);return q.required.every(f=>hits.has(f));};
test('same candidate and same actual decade jointly satisfy distinct anchors and targets; relaxed contradiction is not physical uncertainty',()=>{
 let checked=0,exclusions=0,individuallyPossibleConflicts=0,actualJoint=0,example=null,positive=null;
 for(const [b,obs,direction] of fixtures){
  const basis=resolveTimingPhysicalDomain(b,obs,{direction}),view=timingHaegongFromPhysicalDomain(basis),prep=prepare(basis);
  assert.equal(prep.status,'prepared-conditional-daeun-support');
  const m=stable(b,view.observationUtc,direction);
  const pairs=[];for(let i=0;i<questions.length;i++)for(let j=i+1;j<questions.length;j++)pairs.push([i,j]);
  pairs.push([0,2,5],[2,4,10],[1,5,7,9]);
  const witness=new Map();
  for(const row of view.candidates){
   const actual=m.rows.find(r=>r.signature===row.signature)?.periods.filter(p=>p.status==='active')??[];
   const samples=m.sampledOptions.filter(p=>p.signature===row.signature&&p.status==='active');
   witness.set(row.signature,{actual,samples,relaxed:questions.map(q=>branches.filter(b=>good(view,row.signature,q,'Gap '+b))),real:questions.map(q=>new Set(actual.filter(p=>good(view,row.signature,q,p.pillar)).map(p=>p.pillar)))});
  }
  for(const ids of pairs){const query=ids.map(i=>questions[i]),result=prep.queryMultiple(query);assert.equal(result.status,'multiple-conditional-evidence-only');assert.equal(result.countsAreProbabilities,false);assert.equal(result.actualVoidRemoval,'unresolved');assert.equal(Object.values(result.jointSummary).reduce((n,x)=>n+x,0),result.rows.length);for(const [state,value] of Object.entries(result.jointSummary))assert.equal(value,result.rows.filter(r=>r.joint.state===state).length);
   for(const row of result.rows){
    const x=witness.get(row.signature),sets=ids.map(i=>x.relaxed[i]),inter=branches.filter(b=>sets.every(s=>s.includes(b)));
    assert.deepEqual(row.joint.relaxedHypotheses,inter);
    const actual=x.actual.filter(p=>ids.every(i=>x.real[i].has(p.pillar))),duration=actual.reduce((n,p)=>n+p.modeledMs,0);
    assert.deepEqual(row.joint.retainedModeledMatched,[...new Set(actual.map(p=>p.pillar))].sort());assert.equal(row.joint.retainedModeledMs,duration);
    const matchedSamples=x.samples.filter(p=>query.every(q=>good(view,row.signature,q,p.pillar)));assert.equal(row.joint.sampledActiveOccurrences,matchedSamples.reduce((n,p)=>n+p.occurrences,0));assert.deepEqual(row.joint.sampledActiveMatched,[...new Set(matchedSamples.map(p=>p.pillar))].sort());
    assert.equal(row.joint.fullContinuousConclusion,'not-asserted');
    if(inter.length===0){assert.equal(row.joint.state,'excluded-in-relaxed-domain');assert.equal(duration,0);exclusions++;}
    if(inter.length===0&&sets.every(s=>s.length)){
     assert.ok(row.joint.minimalRelaxedConflict);const subset=row.joint.minimalRelaxedConflict.map(i=>sets[i-1]);assert.equal(branches.filter(b=>subset.every(s=>s.includes(b))).length,0);
     for(let i=0;i<subset.length;i++)assert.ok(branches.some(b=>subset.filter((_,j)=>i!==j).every(s=>s.includes(b))));
     individuallyPossibleConflicts++;example??={birth:b.birthDate,observation:obs,dateDirection:direction,signature:row.signature,questions:query,sets,conflict:row.joint.minimalRelaxedConflict};
    }else assert.equal(row.joint.minimalRelaxedConflict,null);
    if(duration){actualJoint++;positive??={birth:b.birthDate,signature:row.signature,questions:query,actual:row.joint.retainedModeledMatched,modeledMs:duration};}
    checked++;
   }
  }
 }
 assert.ok(exclusions&&individuallyPossibleConflicts&&actualJoint);console.log(JSON.stringify({checked,exclusions,individuallyPossibleConflicts,actualJoint,example,positive}));
});
test('reject detached basis, repeated questions and invalid question count; query result cannot mutate cached support',()=>{
 const obs={date:'2020-03-14',time:'11:06',zone:'Asia/Seoul'},basis=resolveTimingPhysicalDomain(birth,obs,{direction:'forward'}),p=prepare(basis);assert.equal(prepare(basis),p);assert.equal(prepare(structuredClone(basis)).reason,'trusted-physical-domain-required');assert.equal(p.queryMultiple([questions[0]]).reason,'two-to-four-questions-required');assert.equal(p.queryMultiple([questions[0],questions[0]]).reason,'distinct-questions-required');const q=p.queryMultiple([questions[2],questions[4]]),copy=structuredClone(q);q.rows[0].joint.relaxedHypotheses.push('bad');assert.deepEqual(p.queryMultiple([questions[2],questions[4]]),copy);
});

test('a sampled joint witness at a crossed calendar minute cannot become a retained continuous model witness',()=>{
 const birth={birthDate:'1994-04-05',birthTime:'',zone:'Asia/Seoul',birthLongitude:127.47,dayRule:'late-rat'},obs={date:'2026-12-27',time:'10:00',zone:'Asia/Seoul'},direction='reverse';
 const basis=resolveTimingPhysicalDomain(birth,obs,{direction}),view=timingHaegongFromPhysicalDomain(basis),p=prepare(basis);
 const sig='Gap Sul|Jeong Myo|Sin Yu|Gye Sa';
 const conditions=[{anchor:'day',target:'daeun',scope:'combined',required:['clash']},{anchor:'day',target:'daeun',scope:'timing',required:['punishment']}];
 const result=p.queryMultiple(conditions),row=result.rows.find(r=>r.signature===sig);
 assert.equal(row.joint.state,'no-support-in-retained-model-unresolved-outside');
 assert.deepEqual(row.joint.relaxedHypotheses,['Ja']);assert.deepEqual(row.joint.sampledActiveMatched,['Gap Ja']);assert.equal(row.joint.sampledActiveOccurrences,1);
 assert.deepEqual(row.joint.retainedModeledMatched,[]);assert.equal(row.joint.retainedModeledMs,0);assert.equal(row.joint.fullContinuousConclusion,'not-asserted');
 const model=stable(birth,view.observationUtc,direction),sample=model.sampledOptions.find(r=>r.signature===sig&&r.pillar==='Gap Ja');assert.equal(sample.occurrences,1);
 assert.ok(conditions.every(q=>good(view,sig,q,sample.pillar)));assert.equal(model.withheld.length,13);
 const retained=model.rows.find(r=>r.signature===sig)?.periods.filter(p=>p.status==='active')??[];assert.equal(retained.filter(p=>conditions.every(q=>good(view,sig,q,p.pillar))).length,0);
 console.log(JSON.stringify({signature:sig,sampleUtc:sample.firstUtc,withheldMinutes:model.withheld.length,questions:conditions,result:row.joint}));
});
