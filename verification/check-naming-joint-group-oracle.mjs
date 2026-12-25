import assert from 'node:assert/strict';
import {namingNatalContext,namingComparisonToNatal} from '../packages/pillars-core/naming-natal-context.mjs';
import {reviewNamingParts,namingPhaseRelation} from '../packages/pillars-core/naming-review.mjs';
import {jointNameGroupCondition as query} from '../packages/pillars-core/naming-joint-group.mjs';
const phases=['Wood','Fire','Earth','Metal','Water'],relations=['same-phase','forward-generation','reverse-generation','forward-restraint','reverse-restraint'];
const birth=(birthDate,birthTime,dayRule='midnight')=>({birthDate,birthTime,dayRule,zone:'Asia/Seoul'});
const cases=[birth('1994-01-07','00:10'),birth('1994-01-10','20:10'),birth('1994-01-07',''),birth('1994-03-18','','late-rat'),birth('1994-04-05','09:31'),birth('1994-02-04','16:10'),{birthDate:'2024-11-03',birthTime:'01:30',zone:'America/New_York',dayRule:'midnight',fold:'earlier'}];
const names=[['tʃ'],['tʃ','tʃ'],['dʒ','w','tʃ'],['h','tʃ','b'],['tʃ',null],['s',null,'m'],[null],['h']].map((onsets,i)=>reviewNamingParts([{kind:'given',onsets,meaning:{label:['river','forest','metal'][i%3],phase:['Water','Wood','Metal'][i%3]}}]));
let contexts=0,pairs=0,queries=0,completeBoth=0,completeAndPartial=0;const counts={};
for(const input of cases){
 const natal=namingNatalContext(input);
 for(const name of names){
  const view=namingComparisonToNatal(natal,name).groupContext;
  if(view.status!=='checked')continue;
  for(const {chart,basis} of [{chart:null,basis:view.confirmed},...(view.candidates??[])]){
   contexts++;
   for(let i=0;i<basis.groups.length;i++)for(let j=i+1;j<basis.groups.length;j++){
    const a=basis.groups[i],b=basis.groups[j];pairs++;
    if(a.completeness==='observed'&&b.completeness==='observed')completeBoth++;
    if([a.completeness,b.completeness].filter(x=>x==='observed').length===1)completeAndPartial++;
    for(const channel of ['sound','meaning']){
     const rowA=view.symbolicByPhase[a.phase][channel],rowB=view.symbolicByPhase[b.phase][channel];
     let assignments=[[]];for(const row of rowA){const choices=row.options.map(x=>x.phase);assignments=assignments.flatMap(x=>(choices.length?choices:[null]).map(p=>[...x,p]));}
     const present=x=>phases.filter(p=>x.includes(p)),uniqueStates=new Set(assignments.map(x=>present(x).join('/')));
     const unresolved=rowA.some(x=>!x.options.length&&x.status!=='no-consonant-onset');
     const fixed=rowA.map(r=>r.primaryPhase);
     for(const firstRelation of relations)for(const secondRelation of relations){
      const aMatches=x=>x.some((p,k)=>p&&rowA[k].options.some(o=>o.phase===p&&o.relationToGroup===firstRelation));
      const bMatches=x=>x.some((p,k)=>p&&rowB[k].options.some(o=>o.phase===p&&o.relationToGroup===secondRelation));
      const firstPossible=assignments.some(aMatches),secondPossible=assignments.some(bMatches),matching=assignments.filter(x=>aMatches(x)&&bMatches(x));
      const declared=aMatches(fixed)&&bMatches(fixed),all=matching.length===assignments.length;
      const expected=declared?'declared':all?'all-declared-hypotheses':matching.length?'some-declared-hypotheses':unresolved?'unconfirmed':firstPossible&&secondPossible?'separate-only':'not-observed';
      const actual=query(view,{chart,first:a.id+'/'+a.phase,second:b.id+'/'+b.phase,channel,firstRelation,secondRelation});
      assert.equal(actual.status,expected);assert.equal(actual.firstPossible,firstPossible);assert.equal(actual.secondPossible,secondPossible);assert.equal(actual.togetherPossible,matching.length>0);
      assert.deepEqual(new Set(actual.supportingPhaseSets.map(x=>x.join('/'))),new Set(matching.map(x=>present(x).join('/'))));
      assert.equal(actual.distinctPhasePresenceStates,uniqueStates.size);
      assert.equal(actual.firstContext.completeness,a.completeness);assert.equal(actual.secondContext.completeness,b.completeness);
      queries++;counts[expected]=(counts[expected]??0)+1;
     }
    }
   }
  }
 }
}
assert.equal(completeBoth,0);assert.ok(completeAndPartial>0);assert.ok(counts['separate-only']>0);
console.log(JSON.stringify({contexts,pairs,queries,completeBoth,completeAndPartial,counts,independentExplicitAssignmentOracle:true},null,2));
