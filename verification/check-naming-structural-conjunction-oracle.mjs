import assert from 'node:assert/strict';import {performance} from 'node:perf_hooks';
import {namingNatalContext} from '../packages/pillars-core/naming-natal-context.mjs';
import {reviewNamingParts} from '../packages/pillars-core/naming-review.mjs';
import {namingStructuralPathAt} from '../packages/pillars-core/naming-structural-paths.mjs';
import {prepareNamingStructuralConjunction,queryNamingStructuralConjunction} from '../packages/pillars-core/naming-structural-conjunction.mjs';
const phases=['Wood','Fire','Earth','Metal','Water'],toMask=x=>x.reduce((m,p)=>m|1<<phases.indexOf(p),0);
const birthCases=['1994-01-01','1994-01-07','1994-03-18','2000-01-07','1988-07-01'];
const names=[['b','tʃ','h'],['tʃ'],['tʃ','tʃ'],['k','h','tʃ'],['','q','tʃ'],['b','n','s'],['dʒ','b'],['h','b','b']];
const makeName=x=>reviewNamingParts([{kind:'given',onsets:x,meaning:{label:'river',phase:'Water'}},{kind:'family',onsets:[''],meaning:{label:'grove',phase:'Wood'}}]);
let seed=0xc45a;const r=n=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed%n};
const stats={domains:0,charts:0,queries:0,candidateChecks:0,subsetChecks:0,pathChecks:0,statuses:{},examples:{},latencies:[],pairwiseButNotJoint:0};
for(const birthDate of birthCases)for(const dayRule of ['midnight','late-rat']){
 const birth={birthDate,birthTime:'',dayRule,zone:'Asia/Seoul'},n=namingNatalContext(birth),basis=n.structuralBasis;
 for(const onsets of names){const review=makeName(onsets);
  for(const channel of ['sound','meaning']){
   const idx=prepareNamingStructuralConjunction(basis,review,channel);assert.equal(idx.status,'prepared-naming-structural-conjunction');
   const sourceEntries=review[channel==='sound'?'sounds':'meanings'].entries,hyp=new Map((channel==='sound'?review.sounds.conditional?.onsets??[]:[]).map(x=>[x.index,x.phases]));
   let candidates=[[]];for(const [j,e] of sourceEntries.entries()){const options=hyp.get(j)??(e.phase?[e.phase]:[]);if(options.length)candidates=candidates.flatMap(c=>options.map(p=>[...c,p]));}
   const masks=[...new Set(candidates.map(toMask))].sort((a,b)=>a-b);assert.deepEqual(idx.namePhases,masks);
   const models=basis.candidates.map((c,i)=>{const v=namingStructuralPathAt(basis,review,i,channel),paths=new Map();
    for(const m of v.mechanisms)for(const p of m.paths){const a=v.witnesses[p.from],b=v.witnesses[p.to],key=JSON.stringify([v.dayStem,m.id,p.from,p.to,a.stem,b.stem,a.branch,b.branch]);paths.set(key,{from:a.phase,to:b.phase});assert.ok(Object.hasOwn(idx.cases[i].paths,key));stats.pathChecks++;}
    return {basis:c.key,dayStem:v.dayStem,paths};
   });stats.domains++;stats.charts+=models.length;
   const keys=[...new Set(models.flatMap(c=>[...c.paths.keys()]))],supported=keys.filter(k=>models.some(c=>{const p=c.paths.get(k);return p&&candidates.some(a=>a.includes(p.from)&&a.includes(p.to))}));
   function check(req){const started=performance.now(),actual=queryNamingStructuralConjunction(idx,req);stats.latencies.push(performance.now()-started);
    const n=req.length,all=(1<<n)-1,possible=Array(all+1).fill(false);possible[0]=true;
    const rows=models.map(c=>{const ps=req.map(q=>c.paths.get(q.path)),conditions=req.map((q,i)=>ps[i]?q.side==='from'?[ps[i].from]:q.side==='to'?[ps[i].to]:[ps[i].from,ps[i].to]:null);
     const test=(a,scope)=>scope.every(i=>conditions[i]?.every(p=>a.includes(p)));
     for(let s=1;s<=all;s++){const scope=req.flatMap((_,i)=>s&(1<<i)?[i]:[]);possible[s]||=candidates.some(a=>test(a,scope));stats.subsetChecks++;}
     const joint=[...new Set(candidates.filter(a=>test(a,req.map((_,i)=>i))).map(toMask))].sort((a,b)=>a-b),individual=conditions.map((_,i)=>candidates.some(a=>test(a,[i])));
     return {basis:c.basis,physicalAll:ps.every(Boolean),individual,supporting:joint};
    });
    assert.deepEqual(actual.rows.map(x=>({basis:x.basis,physicalAll:x.physicalAll,individual:x.individual,supporting:x.supporting})),rows);assert.equal(actual.jointPossible,possible[all]);
    const tiny=[];for(let s=1;s<=all;s++)if(!possible[s]){const mem=req.flatMap((_,i)=>s&(1<<i)?[i]:[]);if(mem.every(i=>possible[s^(1<<i)]))tiny.push(mem);}
    assert.deepEqual(actual.minimalConflicts,tiny);for(const p of actual.pairs)assert.equal(p.possible,possible[(1<<p.first)|(1<<p.second)]);
    stats.queries++;stats.candidateChecks+=rows.length;stats.statuses[actual.status]=(stats.statuses[actual.status]??0)+1;
    if(!stats.examples[actual.status])stats.examples[actual.status]={birth,onsets,channel,req,conflicts:actual.minimalConflicts};
    if(!actual.jointPossible&&actual.pairs.every(p=>p.possible)){stats.pairwiseButNotJoint++;stats.examples.pairwiseButNotJoint??={birth,onsets,channel,req,conflicts:actual.minimalConflicts};}
   }
   for(let j=0;j<32;j++){const count=2+r(5),pool=j%2&&supported.length>=count?supported:keys,chosen=new Set();while(chosen.size<count)chosen.add(pool[r(pool.length)]);check([...chosen].map(path=>({path,side:j%2?'both':['from','to','both'][r(3)]})));}
  }
 }
}
const lat=stats.latencies.sort((a,b)=>a-b);delete stats.latencies;console.log(JSON.stringify({...stats,queryP95Ms:lat[Math.ceil(lat.length*.95)-1],scope:'Independent fixture oracle: whole actual natal candidate charts and explicit symbolic phase alternatives. No birth-hour selection, name root, preference verdict or predictive accuracy.'},null,2));
