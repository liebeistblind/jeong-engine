import assert from 'node:assert/strict';
import {conditionalGroupPatternCoverage as coverage} from '../packages/pillars-core/timing-conditional-group-coverage.mjs';
import {analyzeTimingLayers} from '../packages/pillars-core/timing-analysis.mjs';
const synth=[['1994-03-18','','late-rat'],['1994-01-07','','midnight'],['1994-02-04','','midnight'],['1994-04-05','','midnight'],['1990-07-15','','midnight'],['2000-01-01','','midnight']].map(([birthDate,birthTime,dayRule])=>({birthDate,birthTime,dayRule,zone:'Asia/Seoul'}));
const levels=['daeun','seun','wolun','ilun'];let samples=0,groups=0,guarded=0,patterns=0;const counts={};
for(const b of synth)for(let month=1;month<=3;month++)for(let day=1;day<=27;day++){
 const date='2024-'+String(month+5).padStart(2,'0')+'-'+String(day).padStart(2,'0');
 const t=analyzeTimingLayers(b,{date,time:'12:00'},{direction:'forward'}),result=coverage(t);samples++;
 if(t.natalSolarMinute||t.longFlow.observedBranchRoutes.status!=='checked'){assert.equal(result.status,'withheld');guarded++;continue;}
 assert.equal(result.status,'checked-candidate-pattern-coverage',JSON.stringify({b,date,status:result.reason}));
 const group=t.longFlow.observedBranchRoutes.groups.filter(g=>['three-harmony','seasonal-meeting'].includes(g.id));assert.equal(result.groups.length,group.length);
 const available={};for(const w of Object.values(t.rootExposure.witnesses))if(levels.includes(w.source)&&w.axis==='branch')available[w.source]=w.branch;
 for(let i=0;i<group.length;i++){
  const g=group[i],actual=result.groups[i];groups++;
  // Independent exhaustive subset oracle per represented pattern. Treat
  // already-natal as a valid empty route, never a missing or selected candidate.
  const checkedMasks=g.patterns.map(p=>{
   return Array.from({length:16},(_,m)=>m).filter(m=>p.routes.some(r=>r.every(x=>available[x.level]===x.sign&&(m&(1<<levels.indexOf(x.level))))));
  });
  const complete=checkedMasks.map(m=>m.length>0);patterns+=complete.length;
  const all=complete.every(Boolean),some=complete.some(Boolean);
  assert.equal(actual.status,all?'all-patterns-covered':some?'some-patterns-covered':'no-checked-pattern-covered');
  const present=checkedMasks.filter(m=>m.length);
  const minimums=present.map(m=>Math.min(...m.map(x=>x.toString(2).replaceAll('0','').length)));
  assert.deepEqual(actual.minimumRangeAcrossCoveredPatterns,some?[Math.min(...minimums),Math.max(...minimums)]:null);
  const required=some?levels.filter((_,n)=>present.every(p=>p.every(m=>m&(1<<n)))):null;
  assert.deepEqual(actual.requiredWhenCoveredAmongChecked,required);
  assert.deepEqual(actual.universallyRequiredAmongChecked,all?required:null);
  const natal=checkedMasks.some(m=>m.includes(0));assert.equal(actual.alreadyNatalPossible,natal);assert.equal(actual.allPatternsRequireTiming,all&&!natal);
  const key=all?(natal?'all-complete-some-already-natal':required.length?'all-complete-common-required':'all-complete-no-common-required'):some?(natal?'mixed-including-natal':'mixed-timing-completion'):'no-checked-route';
  counts[key]=(counts[key]??0)+1;
 }
}
assert.equal(samples,486);assert.equal(groups,726);
console.log(JSON.stringify({samples,groups,patterns,guarded,counts,exactPatternSubsetOracle:true},null,2));
