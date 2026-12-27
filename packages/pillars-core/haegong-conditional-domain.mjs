import {queryTimingHaegong} from './timing-haegong.mjs';
import {natalInteractionRulesFor} from './natal-interactions.mjs';
import {cheoneulFor} from './day-stem-markers.mjs';

const natal=['year','month','day','hour'],periods=['daeun','seun','wolun','ilun'],positions=[...natal,...periods];
const branches='Ja Chuk In Myo Jin Sa O Mi Sin Yu Sul Hae'.split(' ');
const familyIds={harmony:['six-harmony','three-harmony','seasonal-meeting'],clash:['six-clash'],punishment:['mutual-punishment','self-punishment','punishment-trio']};
const timing=p=>periods.includes(p);
const allowed=(scope,slots)=>scope==='combined'||(scope==='timing')===slots.some(timing);
const sign=p=>p?.split(' ')[1];
const split=sig=>Object.fromEntries(natal.map((p,i)=>[p,sig.split('|')[i]]));
const allFamilies=Object.freeze([...Object.keys(familyIds),'noble']);
const bit=(i)=>1<<i,maskChoices=mask=>branches.filter((_,i)=>mask&bit(i));
const caches=new WeakMap(),fullMask=(1<<branches.length)-1;
/** Cache only internal immutable masks, bound to the trusted view's lifetime.
 * Branch lists returned to callers are fresh; a caller cannot mutate cache. */
function buildMasks(view,anchor,target,scope,missing) {
 const key=[anchor,target,scope].join('|');
 let cache=caches.get(view);
 if(!cache){cache=new Map();caches.set(view,cache);}
 if(cache.has(key))return cache.get(key);
 const masks=view.candidates.map(candidate=>{
  const fixed=split(candidate.signature),voidPair=candidate.views.find(v=>v.anchor===anchor).voidPair;
  const noble=new Set(cheoneulFor(fixed.day.split(' ')[0]).branches);
  const raw={...Object.fromEntries(Object.entries(fixed).map(([p,s])=>[p,sign(s)])),...Object.fromEntries(Object.entries(view.observed).map(([p,s])=>[p,sign(s)]))};
  const support=Object.fromEntries(allFamilies.map(f=>[f,0]));
  for(const [index,branch] of branches.entries()){
   const values={...raw,[missing]:branch};
   if(!voidPair.includes(values[target]))continue;
   const occupied=positions.filter(p=>values[p]&&p!==target),b=bit(index);
   const add=slots=>{
    if(!allowed(scope,slots))return;
    for(const rule of natalInteractionRulesFor('branch',...slots.map(p=>values[p]))){
     for(const [family,ids] of Object.entries(familyIds))if(ids.includes(rule.id))support[family]|=b;
    }
   };
   if(noble.has(values[target])&&allowed(scope,[target]))support.noble|=b;
   for(let i=0;i<occupied.length;i++){
    add([target,occupied[i]]);
    for(let j=i+1;j<occupied.length;j++)add([target,occupied[i],occupied[j]]);
   }
  }
  return Object.freeze(support);
 });
 cache.set(key,Object.freeze(masks));
 return masks;
}
/** A physical hypothetical branch is a constraint, not an inferred Daeun.
 * This enumerates a deliberately relaxed *whole* 12-branch domain for one
 * unavailable period. It cannot narrow the actual birth time, select a real Daeun,
 * or prove that a theoretically possible branch is attainable. */
export function queryHaegongSingleOpenPeriod(view,question){
 const baseline=queryTimingHaegong(view,question);
 if(baseline.status!=='evidence-only')return {status:'withheld',reason:'trusted-evidence-required'};
 if(view.unavailable.length!==1)return {status:'withheld',reason:'exactly-one-unavailable-period-required',baseline};
 const missing=view.unavailable[0];
 if(!periods.includes(missing)||view.inactive.includes(missing))return {status:'withheld',reason:'invalid-open-period'};
 const {anchor,target,scope,required}=baseline;
 const masks=buildMasks(view,anchor,target,scope,missing);
 const rows=baseline.rows.map((r,index)=>{
  const m=masks[index],support=new Map(required.map(f=>[f,maskChoices(m[f])]));
  const joint=maskChoices(required.reduce((mask,f)=>mask&m[f],fullMask));
  const state=(prior,list)=>prior==='observed'?'observed':list.length===0?'excluded-in-relaxed-domain':'unresolved-feasible';
  // Fail closed if a checked result would contradict the relaxed enumeration.
  const check=(prior,list)=>prior==='observed'&&list.length!==12||prior==='excluded'&&list.length!==0;
  if(r.individual.some((x,i)=>check(x,support.get(required[i])))||check(r.joint,joint))throw Error('Observed baseline and conditional domain disagree');
  return {signature:r.signature,individual:required.map((family,i)=>({family,baseline:r.individual[i],state:state(r.individual[i],support.get(family)),hypotheses:support.get(family)})),joint:{baseline:r.joint,state:state(r.joint,joint),hypotheses:joint}};
 });
 const stats=values=>({observed:values.filter(x=>x==='observed').length,excluded:values.filter(x=>x==='excluded-in-relaxed-domain').length,unresolved:values.filter(x=>x==='unresolved-feasible').length});
 return {status:'conditional-evidence-only',profile:'kr-haegong-single-open-period-research@1',anchor,target,scope,required,unavailablePeriod:missing,domainKind:'relaxed-twelve-branches-not-actual-period',rows,
  individual:required.map((family,i)=>({family,...stats(rows.map(r=>r.individual[i].state))})),joint:stats(rows.map(r=>r.joint.state)),actualVoidRemoval:'unresolved'};
}
