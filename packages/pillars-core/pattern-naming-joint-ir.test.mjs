import test from 'node:test';import assert from 'node:assert/strict';
import {preparePatternNamingDirection as prepare} from './pattern-naming-direction.mjs';
import {readPatternEvidenceIR as ir} from './pattern-evidence-ir.mjs';import {explainPatternEvidence as trace} from './pattern-reasoning-trace.mjs';
const source='naming-joint',b={birthDate:'1991-10-13',birthTime:'00:10',zone:'Asia/Seoul',dayRule:'midnight'},profile='ordered-roots-base',parts=[{kind:'given',onsets:['tʃ','m','',null],meaning:{label:'Earth image',phase:'Earth'}},{kind:'family',onsets:['k','dʒ'],meaning:{label:'Water image',phase:'Water'}}];
const q={from:'eating-god',to:'direct-wealth',mode:'direct',requireReserve:'any-allocation',externalRoots:false,channel:'meaning',occurrence:0,match:'source',relation:'same-phase',axes:['thermal']};
const p1={...q,channel:'sound',requireReserve:'ignore',relation:'generates',axes:['structure']},p2={...p1,relation:'generated-by',axes:['thermal']};
function run(p,requirements,profileId=profile){const req={profile:profileId,requirements},r=p.query(req),x=ir(source,r,req),y=trace(source,r,req);assert.equal(x.status,'checked-pattern-evidence-ir',x.reason);assert.equal(y.status,'checked-pattern-reasoning-trace',y.reason);return {x,y,r,req};}
test('whole symbolic domain retains both phase alternatives without assigning a polarity',()=>{
 const {x,y,r,req}=run(prepare(b,parts),[p1,p2]);assert.deepEqual(y.conjunction.joint,{supported:0,excluded:60000,unresolved:0});
 assert.equal(y.conjunction.reasonCoverage['different-symbolic-hypotheses'],60000);
 assert.equal(y.conjunction.unit,'birth-millisecond');assert.equal(y.conjunction.candidateCount,1);
 const o=y.records[0].occurrences[0];assert.deepEqual(o.individual.map(i=>i.supportingHypotheses),[['Byeong','Jeong'],['Gyeong','Sin']]);
 assert.equal(o.sharedSupportingHypotheses.length,0);assert.ok(o.alternatives.every(h=>h.physicalStem===false));assert.equal(y.conjunction.polaritySelected,false);
 assert.equal(x.records[0].natalBasis[0].observedGeneration,true);assert.equal(x.records[0].allocation.state,'supported');assert.equal(y.records[0].intervals[0].kind,'birth-time');
 assert.equal(y.actualEventEffect,'not-established');assert.equal(y.conjunction.rankingAltered,false);r.rows[0].occurrences[0].options[0].state='supported';assert.deepEqual(trace(source,r,req),y);
 assert.equal(trace(source,structuredClone(r),req).status,'withheld');assert.equal(trace(source,r,{...req,requirements:[p2,p1]}).status,'withheld');
});
test('unresolved alternative disagreement is not false, and withheld direction is not negative',()=>{
 const alternative=run(prepare(b,parts),[q]).y;assert.equal(alternative.conjunction.joint.unresolved,60000);assert.equal(alternative.conjunction.joint.excluded,0);
 assert.equal(alternative.conjunction.reasonCoverage['symbolic-alternatives-disagree'],60000);
 assert.equal(alternative.conjunction.reasonCoverage['different-symbolic-hypotheses'],undefined);
 const pp=structuredClone(parts);pp[0].meaning.phase=pp[1].meaning.phase='Fire';const p=prepare(b,pp),a={...q,relation:'generates',axes:['structure']},c={...a,occurrence:1};
 const shared=run(p,[a,c]).y;assert.equal(shared.conjunction.joint.supported,60000);assert.equal(shared.records[0].occurrences.length,2);
 const unresolved=run(p,[a,{...c,axes:['mediation']}]).y;assert.equal(unresolved.conjunction.joint.unresolved,60000);assert.equal(unresolved.conjunction.reasonCoverage['direction-evidence-withheld'],60000);assert.equal(unresolved.conjunction.reasonCoverageMayOverlap,true);assert.equal(unresolved.conjunction.reasonCoverage['all-symbolic-hypotheses-supported'],60000);
 const neutral=run(p,[{...a,channel:'sound',occurrence:2}]).y;assert.equal(neutral.conjunction.reasonCoverage['neutral-no-onset'],60000);assert.equal(neutral.conjunction.joint.excluded,60000);
});
test('unknown chart candidate count is not elapsed time or odds',()=>{
 const pp=structuredClone(parts);pp[0].meaning.phase=pp[1].meaning.phase='Fire';const a={...q,relation:'generates',axes:['structure']},c={...a,occurrence:1};
 const {y}=run(prepare({...b,birthTime:''},pp),[a,c]);assert.equal(y.conjunction.unit,'whole-chart-candidate');assert.equal(y.conjunction.elapsedMs,null);assert.equal(y.charts.length,12);assert.ok(y.records.every(r=>r.intervals===null));assert.deepEqual(y.conjunction.joint,{supported:12,excluded:0,unresolved:0});assert.equal(y.conjunction.countsAreProbabilities,false);assert.equal(y.selectedBirthSecond,null);
});
test('independent domain oracle for multiple charts, strength profiles and symbolic occurrence conditions',()=>{
 const births=[b,{...b,birthTime:''},{...b,birthDate:'1994-02-14',birthTime:''},{...b,birthDate:'1994-04-05',birthTime:'09:31'}],related=[p1,p2,q,{...q,axes:['mediation']},{...q,channel:'sound',occurrence:2}];
 let groups=0,rows=0,options=0;const states=['supported','excluded','unresolved'];
 for(const birth of births){const p=prepare(birth,parts);for(const profile of p.profiles)for(let i=0;i<related.length;i++)for(let j=i;j<related.length;j++){
  const qs=i===j?[related[i]]:[related[i],related[j]],{r,y}=run(p,qs,profile),weight=v=>birth.birthTime?v.intervals.reduce((n,t)=>n+t.elapsedMs,0):1;
  const tally=fn=>Object.fromEntries(states.map(s=>[s,r.rows.filter(v=>fn(v)===s).reduce((n,v)=>n+weight(v),0)]));assert.deepEqual(y.conjunction.joint,tally(v=>v.state));
  for(const [i,v] of r.rows.entries()){const z=y.records[i];assert.equal(z.signature,v.signature);assert.deepEqual(z.intervals,v.intervals?.map(t=>({kind:'birth-time',startUtc:t.startUtc,endExclusiveUtc:t.endExclusiveUtc,elapsedMs:t.elapsedMs}))??null);assert.deepEqual(z.allocation,v.sharedAllocation);assert.equal(z.state,v.state);
   for(const [k,o] of v.occurrences.entries()){const a=z.occurrences[k];assert.deepEqual(a.alternatives.map(h=>[h.phase,h.hypotheticalStem,h.state]),o.options.map(h=>[h.phase,h.hypotheticalStem,h.state]));assert.deepEqual(a.sharedSupportingHypotheses,o.options.filter(h=>h.state==='supported').map(h=>h.hypotheticalStem));for(const c of o.individual)assert.equal(a.individual.find(v=>v.index===c.index).state,c.state);options+=o.options.length;}
   rows++;
  }groups++;
 }}
 console.log(JSON.stringify({groups,rows,options}));assert.equal(groups,180);assert.ok(rows>1000&&options>1000);
});
