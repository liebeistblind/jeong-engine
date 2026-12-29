// Private P3: hypothetical availability of actual exposed stems under one
// explicitly chosen stem-combination allocation. No binding/transformation
// claim, no adopted priority, no actual loss of root or event prediction.
import {REGULAR_PATTERN_CATEGORIES} from './natal-pattern-evidence.mjs';
import {patternCoexistenceFromPillars,preparePatternCoexistence} from './pattern-coexistence.mjs';
import {patternPathsFromPillars} from './natal-pattern-path-evidence.mjs';
import {natalRecordedMinuteDomainFor,natalClockCoverageFor} from './index.mjs';
import {stemAllocationGraph} from './natal-stem-allocation.mjs';
const meta={actualPattern:'not-established',actualUsefulGod:'not-established',actualContactEffect:'not-established',historicalSelectionVerified:false,countsAreProbabilities:false,ranking:null,selectedBirthSecond:null};
const reject=reason=>({status:'withheld',reason,...meta}),modes=['all','direct'];
const tally=(r,fn)=>r.filter(fn).length;
function inspect(p){
 const raw=patternPathsFromPillars(p),relative=patternCoexistenceFromPillars(p);
 if(raw.status!=='checked-pattern-structural-paths'||relative.status!=='checked-pattern-candidate-coexistence')return null;
 const graph=stemAllocationGraph(p);if(!graph.complete)return null;
 const candidates=raw.candidates.map(c=>{
  const roots=raw.witnesses.filter(w=>w.axis==='branch'&&w.stem===c.stem),otherExact=roots.filter(w=>w.position!=='month'),otherSame=raw.witnesses.filter(w=>w.axis==='branch'&&w.position!=='month'&&w.stem!==c.stem&&w.element===raw.witnesses.find(x=>x.id===c.targetId).element);
  return {category:c.category,stem:c.stem,slot:c.slot,targetId:c.targetId,exposures:c.exactVisible.map(pos=>pos+'/stem/visible'),exactRoots:roots.map(w=>w.id),outsideMonthExact:otherExact.map(w=>w.id),outsideMonthSamePhase:otherSame.map(w=>w.id)};
 });
 const models=Object.fromEntries(modes.map(mode=>{
  const assignments=graph[mode].assignments.map(ids=>{
   const contacts=ids.map(id=>graph.edges.find(x=>x.id===id)),occupied=new Set(contacts.flatMap(x=>x.positions.map(p=>p+'/stem/visible')));
   const roles=candidates.map(c=>({category:c.category,available:c.exposures.filter(x=>!occupied.has(x)),allocated:c.exposures.filter(x=>occupied.has(x))}));
   const paths=relative.pairs.filter(p=>p.relation==='generation').map(p=>{
    const source=roles.find(x=>x.category===p.from),target=roles.find(x=>x.category===p.to);
    const witnesses=p.evidence.filter(w=>source.available.includes(w[0]));
    return {from:p.from,to:p.to,availableGeneratingWitnesses:witnesses,targetAvailable:target.available,state:witnesses.length&&target.available.length?'available-in-hypothesis':'excluded-by-allocation'};
   });
   return {allocation:ids,occupied:[...occupied],roles,paths};
  });
  return [mode,{allocationCount:assignments.length,assignments}];
 }));
 return {signature:raw.signature,proposal:relative.proposal,candidates,pairs:relative.pairs,models,...meta};
}
export function patternContactReserveFromPillars(p){try{const r=inspect(p);return r?{status:'checked-pattern-contact-reserve',...r}:reject('complete-pattern-chart-required');}catch{return reject('checked-pattern-allocation-disagrees');}}
const validCategory=c=>REGULAR_PATTERN_CATEGORIES.includes(c);
export function preparePatternContactReserve(input){
 let b,domain,m;try{b=structuredClone(input);m=preparePatternCoexistence(b);if(m.status!=='prepared-pattern-candidate-coexistence')return reject(m.reason);domain=b.birthTime?natalRecordedMinuteDomainFor(b).rows.map(r=>r.pillars):natalClockCoverageFor(b).charts;}catch{return reject('checked-birth-required');}
 const v=m.overview(),bySig=new Map(domain.map(p=>{const r=patternContactReserveFromPillars(p);return [r.signature,r];}));
 if(bySig.size!==v.rows.length||v.rows.some(x=>bySig.get(x.signature)?.status!=='checked-pattern-contact-reserve'))return reject('complete-fixed-chart-domain-required');
 const rows=v.rows.map(x=>({...bySig.get(x.signature),intervals:x.intervals}));
 return Object.freeze({status:'prepared-pattern-contact-reserve',basis:m.basis,...meta,overview(){return structuredClone({rows,...meta});},
 query({mode,from,to,externalRoots=false}={}){
  if(!modes.includes(mode)||!validCategory(from)||!validCategory(to)||from===to||typeof externalRoots!=='boolean')return reject('distinct-candidate-categories-and-fixed-allocation-model-required');
  const out=rows.map(r=>{
   const a=r.candidates.find(x=>x.category===from),b=r.candidates.find(x=>x.category===to),pair=r.pairs.find(x=>x.from===from&&x.to===to&&x.relation==='generation'),alloc=r.models[mode].assignments;
   const amount=fn=>tally(alloc,fn);
   const source=amount(x=>!!a&&x.roles.find(z=>z.category===from).available.length>0&&(!externalRoots||a.outsideMonthExact.length>0));
   const target=amount(x=>!!b&&x.roles.find(z=>z.category===to).available.length>0&&(!externalRoots||b.outsideMonthExact.length>0));
   const joint=amount(x=>!!pair&&(!externalRoots||!!a.outsideMonthExact.length&&!!b.outsideMonthExact.length)&&x.paths.some(z=>z.from===from&&z.to===to&&z.state==='available-in-hypothesis'));
   const state=joint===0?'none':joint===alloc.length?'all':'some';
   return {signature:r.signature,intervals:r.intervals,allocationCount:alloc.length,source,target,joint,state,observedGeneration:!!pair,sourceOutsideExact:a?.outsideMonthExact??[],targetOutsideExact:b?.outsideMonthExact??[],sourceSamePhaseOutside:a?.outsideMonthSamePhase??[],targetSamePhaseOutside:b?.outsideMonthSamePhase??[]};
  });
  return structuredClone({status:'checked-pattern-contact-reserve-query',mode,from,to,externalRoots,rows:out,counts:Object.fromEntries(['none','some','all'].map(s=>[s,out.filter(x=>x.state===s).length])),...meta});
 }});
}
