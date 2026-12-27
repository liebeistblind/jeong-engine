import assert from 'node:assert/strict';import test from 'node:test';
import {chart,natalClimateVectorFor,natalRootExposureFor,climateSignMembership} from './index.mjs';
import {climateSupportEvidence} from './natal-climate-support.mjs';
import {climateContactSensitivity} from './natal-climate-support.mjs';
const result=r=>{const v=natalClimateVectorFor(r),s=climateSupportEvidence(v,natalRootExposureFor(r),r.natalInteractions?.events??r.confirmedNatalInteractions?.events,climateSignMembership);return {v,s,c:climateContactSensitivity(v,s)};};
test('confirmed contacts constrain hypothetical physical-root retention without duplicate subtraction',()=>{
 let n=0,rootIssues=0,multipleContactCount=0,suppressionCount=0,overlapping=0;
 for(let y=1988;y<=2024;y+=2)for(let month=1;month<=12;month++)for(const hour of ['02:10','10:10','18:10']){
  const r=chart({birthDate:`${y}-${String(month).padStart(2,'0')}-18`,birthTime:hour,zone:'Asia/Seoul'}),{v,s,c}=result(r);
  for(const a of c.stems){
   const ref=s.visibleStems.find(x=>x.witness===a.witness);
   const p=r.natalInteractions.events.filter(e=>e.id==='six-clash');
   for(const kind of ['exact-stem-root','same-phase-root']){
    const source=ref.rootSlots.filter(x=>x.kind===kind),actual=kind==='exact-stem-root'?a.exactRoots:a.samePhaseRoots;
    const affected=source.filter(x=>p.some(e=>e.participants.some(z=>z.position+'/branch'===x.branchWitness))).map(x=>x.witness);
    assert.deepEqual(new Set(actual.contacted),new Set(affected));
    assert.deepEqual(new Set(actual.hypotheticalRetained),new Set(source.filter(x=>!affected.includes(x.witness)).map(x=>x.witness)));
    assert.equal(actual.observed.length,actual.contacted.length+actual.hypotheticalRetained.length);
    if(affected.length)rootIssues++;
    if(source.some(x=>p.filter(e=>e.participants.some(z=>z.position+'/branch'===x.branchWitness)).length>1))multipleContactCount++;
   }
   if(a.suppression){
    suppressionCount++;if(a.suppression.triggerIds.length>1)overlapping++;
    assert.equal(a.suppression.after.T,v.result.T-ref.direction.T);
    assert.equal(a.suppression.after.M,v.result.M-ref.direction.M);
    assert.equal(a.suppression.after.distance,Math.abs(v.result.T-ref.direction.T)+Math.abs(v.result.M-ref.direction.M));
    assert.equal(a.suppression.status,'counterfactual-only');
   }
   assert.equal(a.actualEfficacy,'not-established');
  }
  n++;
 }
 console.log({actualCharts:n,rootIssues,multipleContactCount,suppressionCount,overlapping});
 assert.equal(n,684);assert.ok(rootIssues>0&&multipleContactCount>0&&suppressionCount>0&&overlapping>0);
});
test('withheld chart never returns a numerical suppression, and unknown roots are not absent',()=>{
 for(const input of [{birthDate:'1994-03-18'},{birthDate:'1994-04-05',birthTime:'09:31'},{birthDate:'2024-02-04',birthTime:'17:26'}]){
  const {c}=result(chart({...input,zone:'Asia/Seoul'}));assert.equal(c.vectorStatus,'withheld');
  assert.ok(c.stems.every(x=>x.suppression===null));
  assert.ok(c.stems.some(x=>x.exactRoots.coverage==='partial'));assert.ok(c.stems.every(x=>x.withheldRootBranches.every(b=>/^(year|month|day|hour)\/branch$/.test(b))));
  assert.ok(c.stems.every(x=>x.exactRoots.state!=='none-observed'||x.exactRoots.coverage==='complete'));
 }
});
test('remaining support references other physical stems already in the hypothetical total, with explicit tradeoffs',async()=>{
 const {remainingClimateSupport}=await import('./natal-climate-support.mjs');
 let claims=0,full=0,adverse=0,empty=0;
 for(let y=1988;y<2012;y+=2)for(let m=1;m<=12;m++)for(const birthTime of ['10:10','18:10']){
  const {s,c}=result(chart({birthDate:`${y}-${String(m).padStart(2,'0')}-18`,birthTime,zone:'Asia/Seoul'}));
  const rows=remainingClimateSupport(c,s);
  for(const row of rows){
   claims++;const primary=c.stems.find(x=>x.witness===row.primaryWitness),after=primary.suppression.after;
   assert.ok(row.worsenedAxes.length>0);assert.equal(row.actualRescue,'not-established');
   if(!row.alternatives.length)empty++;
   for(const a of row.alternatives){
    assert.notEqual(a.witness,row.primaryWitness);assert.equal(a.alreadyCounted,true);
    const other=s.visibleStems.find(x=>x.witness===a.witness);
    for(const k of ['T','M'])assert.equal(a.moderation[k],Math.abs(after[k]-other.direction[k])-Math.abs(after[k]));
    assert.deepEqual(a.supportedAxes,row.worsenedAxes.filter(k=>a.moderation[k]>0));
    assert.equal(a.coversEveryWorsenedAxis,row.worsenedAxes.every(k=>a.supportedAxes.includes(k)));
    if(a.coversEveryWorsenedAxis)full++;if(a.adverseAxes.length)adverse++;
    assert.equal(a.actualRescue,'not-established');
   }
  }
 }
 console.log({claims,full,adverse,empty});
 assert.ok(claims>0&&full>0&&adverse>0&&empty>0);
});
