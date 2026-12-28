import test from 'node:test';import assert from 'node:assert/strict';
import {prepareTemporalBranchConditionalDaeun as prepare,fromPhysicalDomain as from} from './temporal-branch-conditional-daeun.mjs';
import {prepareTemporalBranchAllocation as direct} from './temporal-branch-allocation.mjs';
import {resolveTimingPhysicalDomain as physical} from './timing-physical-domain.mjs';
import {daeunCandidateObservationPossibilities as sampled,daeunStableRecordedMinuteIntervals as stable,natalClockCoverageFor,timingAt} from './index.mjs';
const b={birthDate:'1994-03-18',birthTime:'',zone:'Asia/Seoul',dayRule:'late-rat'},o={date:'2020-03-14',time:'11:06',zone:'Asia/Seoul'};
const natal=['year','month','day','hour'],signs='Ja Chuk In Myo Jin Sa O Mi Sin Yu Sul Hae'.split(' ');
const inactive=r=>['before-birth','before-first'].includes(r.status),stateKey=r=>r.status==='active'?r.pillar?.split(' ')[1]:inactive(r)?null:undefined;
const sig=p=>natal.map(k=>p[k].pillar).join('|'),branch=r=>r.pillar?.split(' ')[1],family=e=>e.rule+'/'+e.positions.join('/');
const exact=id=>({kind:'exact-witness',id}),broad=id=>({kind:'family-positions',id}),sum=(xs,k)=>xs.reduce((n,r)=>n+r[k],0);
function oracle(charts,obs,scope,sampleRows,modeledRows){
 const period=Object.fromEntries(['seun','wolun','ilun'].map(k=>[k,obs[k].pillar.branch]));
 return charts.map(p=>({signature:sig(p),options:[...signs,...(sampleRows.some(r=>r.signature===sig(p)&&inactive(r))||modeledRows.find(r=>r.signature===sig(p))?.periods.some(inactive)?[null]:[])].map(daeun=>{
  const d=direct({...Object.fromEntries(natal.map(k=>[k,p[k].branch])),...period,...(daeun===null?{}:{daeun})},scope,{inactive:daeun===null?['daeun']:[]}),overview=d.overview();
  return {daeun,d,events:overview.events.filter(e=>e.tier!==null&&(scope==='all'||e.scope===scope))};
 })}));
}
function supports(row,questions){
 return row.options.flatMap(v=>{
  const matches=questions.map(q=>v.events.find(e=>q.kind==='exact-witness'?e.id===q.id:family(e)===q.id));
  if(matches.some(x=>!x))return [];
  const ids=[...new Set(matches.map(x=>x.id))];
  return v.d.query(ids).jointCount!=='0'?[v.daeun]:[];
 });
}
test('actual candidate and independently sampled calendar projections agree with every relaxed allocation and retained birth interval',()=>{
 let evaluations=0,positive=0,excluded=0,conflicts=0;
 const fixtures=[[b,o,'forward'],[{...b,birthDate:'1994-04-05'}, {date:'2026-12-27',time:'10:00',zone:'Asia/Seoul'},'reverse'],[{...b,birthDate:'1988-10-30',zone:'America/St_Johns'}, {date:'2026-12-27',time:'10:00',zone:'Asia/Seoul'},'forward']];
 for(const [birth,obs,direction] of fixtures){
  const basis=physical(birth,obs,{direction}),v=from(basis);assert.equal(v.status,'prepared-temporal-branch-conditional-daeun');assert.equal(from(basis),v);assert.equal(from(structuredClone(basis)).status,'withheld');
  const c=natalClockCoverageFor(birth).charts,at=timingAt({...obs,dayRule:birth.dayRule,allowPartialSolarRange:true}),m=stable(birth,at.observationUtc,direction),s=sampled(birth,at.observationUtc,direction);
  const meta=v.coverage();assert.equal(meta.coveredBirthMs,m.coveredMs);assert.equal(meta.recordedMinuteOccurrences,s.occurrences);assert.equal(meta.withheldMinutes,m.withheld.length);assert.deepEqual(m.sampledOptions,s.options);
  for(const scope of ['all','cross','period']){
   const model=oracle(c,at,scope,s.options,m.rows),cat=v.catalog(scope),all=model.flatMap(r=>r.options.flatMap(o=>o.events));
   assert.deepEqual([...cat.exact].sort(),[...new Set(all.map(e=>e.id))].sort());assert.deepEqual([...cat.families].sort(),[...new Set(all.map(family))].sort());
   const actualEvents=all.filter(e=>e.positions.includes('daeun')),q0=actualEvents[0];assert.ok(q0);
   const conditions=[...new Map(actualEvents.map(e=>[family(e),broad(family(e))])).values()].slice(0,7),exact0=exact(q0.id),broad0=broad(family(q0));
   const questions=[[exact0],[broad0],[exact0,broad0],...conditions.map(q=>[q])];
   for(let i=0;i<conditions.length;i++)for(let j=i+1;j<Math.min(conditions.length,i+3);j++)questions.push([conditions[i],conditions[j]]);
   for(const qs of questions){
    const a=v.query(qs,scope);assert.equal(a.status,'conditional-allocation-evidence');assert.equal(a.rows.length,c.length);
    for(let i=0;i<c.length;i++){
     const r=a.rows[i],d=model[i];assert.equal(r.signature,d.signature);
     const sr=s.options.filter(x=>x.signature===r.signature),mr=m.rows.find(x=>x.signature===r.signature)?.periods??[];
     const check=(res,qs0)=>{
      const support=supports(d,qs0),ys=sr.filter(x=>support.includes(stateKey(x))),ym=mr.filter(x=>support.includes(stateKey(x)));
      assert.deepEqual(res.relaxedBranches,support.filter(x=>x!==null));assert.equal(res.relaxedInactive,support.includes(null));assert.equal(res.inactiveSampledOccurrences,sum(ys.filter(inactive),'occurrences'));assert.equal(res.inactiveModeledBirthMs,sum(ym.filter(inactive),'modeledMs'));assert.equal(res.sampledOccurrences,sum(ys,'occurrences'));assert.equal(res.modeledBirthMs,sum(ym,'modeledMs'));assert.deepEqual(res.sampledWitnesses.map(x=>x.pillar),ys.map(x=>x.pillar));
      assert.equal(res.state,!support.length?'excluded-in-relaxed-branch-domain':ym.length?'retained-modeled-support':ys.length?'recorded-minute-sample-only':'unresolved-outside-retained-model');
      evaluations++;positive+=res.modeledBirthMs>0;excluded+=support.length===0;
     };
     r.individual.forEach((x,j)=>check(x,[qs[j]]));check(r.joint,qs);
     const conflict=r.joint.relaxedMinimalConflict;
     if(conflict){assert.equal(r.joint.relaxedBranches.length,0);assert.equal(r.joint.relaxedInactive,false);assert.ok(conflict.every(j=>r.individual[j-1].relaxedBranches.length>0||r.individual[j-1].relaxedInactive));assert.equal(supports(d,conflict.map(j=>qs[j-1])).length,0);conflicts++;}
     assert.equal(r.inactiveSampleOccurrences,sum(sr.filter(inactive),'occurrences'));assert.equal(r.inactiveModeledBirthMs,sum(mr.filter(inactive),'modeledMs'));
    }
   }
  }
 }
 assert.ok(evaluations>1000&&positive&&excluded&&conflicts);console.log({evaluations,positive,excluded,conflicts});
});
test('incomplete and malformed physical contexts are withheld; aliases do not duplicate consumption; detached output',()=>{
 assert.equal(prepare({...b,birthTime:'10:10'},o,{direction:'forward'}).status,'withheld');
 assert.equal(prepare(b,o).status,'withheld');const v=prepare(b,o,{direction:'forward'}),cat=v.catalog('cross');
 const id=cat.exact.find(x=>x.startsWith('six-clash/')&&x.includes('/daeun:')),parts=id.split('/'),fam=parts.map((x,i)=>i?x.split(':')[0]:x).join('/');
 const a=v.query([exact(id)],'cross'),z=v.query([exact(id),broad(fam)],'cross');
 assert.deepEqual(z.rows.map(r=>r.joint),a.rows.map(r=>r.joint));assert.equal(v.query([exact(id),exact(id)],'cross').status,'withheld');
 assert.equal(v.query([exact('six-clash/hour:Ja/day:O')],'all').status,'withheld');assert.equal(v.query([broad('six-clash/year/day')],'cross').status,'withheld');
 const saved=v.coverage();let x=v.coverage();x.recordedMinuteOccurrences=0;assert.deepEqual(v.coverage(),saved);let out=v.query([exact(id)],'cross');out.rows[0].joint.relaxedBranches.push('bad');assert.deepEqual(v.query([exact(id)],'cross'),a);
});

test('a real first-decade transition retains inactive and active chart witnesses separately, never an invented Daeun',()=>{
 const birth={...b,birthDate:'2024-11-03',zone:'America/New_York'},obs={date:'2033-08-29',time:'12:00',zone:'America/New_York'},direction='reverse';
 const basis=physical(birth,obs,{direction}),v=from(basis);
 assert.equal(v.status,'prepared-temporal-branch-conditional-daeun');
 const c=natalClockCoverageFor(birth).charts,at=timingAt({...obs,dayRule:birth.dayRule,allowPartialSolarRange:true}),m=stable(birth,at.observationUtc,direction),s=sampled(birth,at.observationUtc,direction);
 assert.ok(s.options.some(inactive)&&s.options.some(x=>x.status==='active'));
 let inactiveSupports=0,activeOnly=0,comparisons=0;
 for(const scope of ['all','cross','period']){
  const model=oracle(c,at,scope,s.options,m.rows),cat=v.catalog(scope);
  for(const id of cat.families){
   const q=broad(id),got=v.query([q],scope);
   for(const [i,row] of got.rows.entries()){
    const expected=supports(model[i],[q]),sr=s.options.filter(x=>x.signature===row.signature),mr=m.rows.find(x=>x.signature===row.signature)?.periods??[];
    const ys=sr.filter(x=>expected.includes(stateKey(x))),ym=mr.filter(x=>expected.includes(stateKey(x)));
    assert.equal(row.joint.relaxedInactive,expected.includes(null));
    assert.equal(row.joint.inactiveSampledOccurrences,sum(ys.filter(inactive),'occurrences'));
    assert.equal(row.joint.inactiveModeledBirthMs,sum(ym.filter(inactive),'modeledMs'));
    assert.equal(row.joint.sampledOccurrences,sum(ys,'occurrences'));assert.equal(row.joint.modeledBirthMs,sum(ym,'modeledMs'));
    if(id.split('/').includes('daeun')){assert.equal(row.joint.relaxedInactive,false);assert.equal(row.joint.inactiveSampledOccurrences,0);activeOnly++;}
    if(row.joint.inactiveSampledOccurrences>0){inactiveSupports++;assert.ok(row.joint.allocationWitnesses.some(w=>w.daeunActivity==='inactive'&&w.daeunBranch===null));}
    comparisons++;
   }
  }
 }
 assert.ok(inactiveSupports>0&&activeOnly>0);console.log({comparisons,inactiveSupports,activeOnly});
});
test('coverage exhaustion is unavailable rather than an inactive Daeun or an observed branch',()=>{
 const birth={...b,birthDate:'1940-03-18'},obs={date:'2060-07-18',time:'12:00',zone:'Asia/Seoul'},direction='reverse';
 const basis=physical(birth,obs,{direction}),v=from(basis);assert.equal(v.status,'prepared-temporal-branch-conditional-daeun');
 const at=timingAt({...obs,dayRule:birth.dayRule,allowPartialSolarRange:true}),s=sampled(birth,at.observationUtc,direction),m=stable(birth,at.observationUtc,direction);
 assert.ok(s.options.length&&s.options.every(x=>x.status==='after-coverage'));
 assert.ok(m.rows.length&&m.rows.every(x=>x.periods.every(y=>y.status==='after-coverage')));
 const id=v.catalog('all').families.find(x=>!x.split('/').includes('daeun'));assert.ok(id);
 const result=v.query([broad(id)],'all');assert.equal(result.status,'conditional-allocation-evidence');
 for(const row of result.rows){
  const sr=s.options.filter(x=>x.signature===row.signature),mr=m.rows.find(x=>x.signature===row.signature)?.periods??[];
  assert.equal(row.inactiveSampleOccurrences,0);assert.equal(row.inactiveModeledBirthMs,0);
  assert.equal(row.unavailableSampleOccurrences,sum(sr,'occurrences'));assert.equal(row.unavailableModeledBirthMs,sum(mr,'modeledMs'));
  assert.equal(row.joint.relaxedInactive,false);assert.equal(row.joint.sampledOccurrences,0);assert.equal(row.joint.modeledBirthMs,0);
  assert.ok(['excluded-in-relaxed-branch-domain','unresolved-outside-retained-model'].includes(row.joint.state));
  assert.ok(row.joint.allocationWitnesses.every(w=>w.daeunActivity!=='inactive'));
 }
 assert.equal(sum(result.rows,'unavailableSampleOccurrences'),s.occurrences);
});
