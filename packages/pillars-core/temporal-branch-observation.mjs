// Private calendar adapter for the branch priority model. A selected
// reference decade is never substituted for the actual observed decade.
import {resolveTimingPhysicalDomain,isTimingPhysicalDomain} from './timing-physical-domain.mjs';
import {prepareTemporalBranchAllocation} from './temporal-branch-allocation.mjs';
const pos=['year','month','day','hour','daeun','seun','wolun','ilun'];
const signs=new Set('Ja Chuk In Myo Jin Sa O Mi Sin Yu Sul Hae'.split(' '));
const pair=new Set(['six-clash','mutual-punishment','self-punishment','punishment-pair','six-harmony','six-harm','six-break']);
const trio=new Set(['three-harmony','seasonal-meeting','punishment-trio']);
const validScope=s=>['all','natal','cross','period'].includes(s);
const required=s=>s==='natal'?pos.slice(0,4):s==='period'?pos.slice(4):pos;
const scopeOf=indices=>indices.some(i=>i<4)?indices.some(i=>i>=4)?'cross':'natal':'period';
function validId(id,scope){
 if(typeof id!=='string'||id.length>256)return false;
 const [family,...parts]=id.split('/'),size=pair.has(family)?2:trio.has(family)?3:0;
 if(!size||parts.length!==size)return false;
 const indices=parts.map(x=>pos.indexOf(x.split(':')[0]));
 return indices.every((i,n)=>i>=0&&(!n||i>indices[n-1]))&&parts.every(x=>{const a=x.split(':');return a.length===2&&signs.has(a[1]);})&&(scope==='all'||scopeOf(indices)===scope);
}
const checked=new WeakMap();
const freeze=x=>{if(x&&typeof x==='object'&&!Object.isFrozen(x)){Object.values(x).forEach(freeze);Object.freeze(x);}return x;};
const withheld=(reason,meta={})=>({status:'withheld',reason,...meta,countsAreProbabilities:false,actualEffect:'not-established'});
export function prepareObservedTemporalBranchContext(birth,observation,options={}){
 const basis=resolveTimingPhysicalDomain(birth,observation,options);
 if(basis.status!=='checked')return withheld(basis.reason);
 return prepareObservedTemporalBranchContextFromPhysicalDomain(basis);
}
export function prepareObservedTemporalBranchContextFromPhysicalDomain(basis){
 if(!isTimingPhysicalDomain(basis))return withheld('trusted-physical-domain-required');
 if(checked.has(basis))return checked.get(basis);
 const observed=Object.fromEntries(Object.entries(basis.observed).map(([k,p])=>[k,p.pillar]));
 const branches=Object.fromEntries(Object.entries(basis.observed).map(([k,p])=>[k,p.branch]));
 const signatures=basis.charts.map(p=>pos.slice(0,4).map(k=>p[k]?.pillar).join('|'));
 if(!basis.charts.length||basis.charts.length>64||new Set(signatures).size!==signatures.length||basis.charts.some(p=>pos.slice(0,4).some(k=>!p[k]?.pillar||!signs.has(p[k]?.branch))))return withheld('complete-natal-domain-required');
 const meta=()=>structuredClone({observationUtc:basis.observationUtc,timeMode:basis.timeMode,observed,unavailable:basis.unavailable,inactive:basis.inactive,candidateCount:signatures.length,countsAreProbabilities:false,actualEffect:'not-established'});
 const cache=new Map();
 function rows(scope){
  if(cache.has(scope))return cache.get(scope);
  const missing=required(scope).filter(k=>pos.indexOf(k)>=4&&!branches[k]&&!basis.inactive.includes(k));
  if(missing.length)return {status:'withheld',missing,unavailable:missing.filter(k=>basis.unavailable.includes(k)),inactive:missing.filter(k=>basis.inactive.includes(k))};
  const r=basis.charts.map((p,i)=>{
   const roster={...Object.fromEntries(pos.slice(0,4).map(k=>[k,p[k].branch])),...branches},model=prepareTemporalBranchAllocation(roster,scope,{inactive:basis.inactive});
   if(model.status!=='prepared-temporal-branch-priority-hypothesis')throw Error('physical roster mismatch');
   const overview=model.overview();
   return {signature:signatures[i],roster,model,overview,events:new Map(overview.events.map(e=>[e.id,e]))};
  });
  const value={status:'checked',rows:r};cache.set(scope,value);return value;
 }
 function evaluate(row,ids){
  const available=ids.filter(id=>row.events.has(id));
  const known=available.length?row.model.query(available):null;
  if(known&&known.status!=='modeled')throw Error('exact supported condition failed model validation');
  const individual=ids.map(id=>{
   const x=known?.individual.find(e=>e.id===id),state=row.events.get(id)?.state??'not-detected';
   return {id,state:!x&&id.split('/').slice(1).some(f=>basis.inactive.includes(f.split(':')[0]))?'inactive-position':state,count:x?.count??'0',example:x?.example??null};
  });
  return {signature:row.signature,individual,jointCount:available.length===ids.length?known.jointCount:'0',jointExample:available.length===ids.length?known.jointExample:null,optimalAllocationCount:row.overview.optimalAllocationCount};
 }
 const result=freeze({status:'prepared-temporal-branch-observation',...meta(),
  overview(scope='all'){
   if(!validScope(scope))return withheld('invalid-scope');
   const r=rows(scope);if(r.status!=='checked')return withheld('complete-required-period-roster-unavailable',{scope,...meta(),missing:r.missing});
   const details=r.rows.map(row=>({signature:row.signature,roster:row.roster,...row.overview}));
   const available=[...new Map(details.flatMap(r=>r.events.map(e=>[e.id,e]))).values()];
   const counts=available.map(e=>{
    const states=details.flatMap(r=>r.events.filter(x=>x.id===e.id).map(x=>x.state));
    const count=k=>states.filter(x=>x===k).length;
    return {id:e.id,rule:e.rule,scope:e.scope,positions:e.positions,signs:e.signs,detectedCandidates:states.length,notDetectedCandidates:details.length-states.length,everyOptimumCandidates:count('in-every-optimum'),someOptimumCandidates:count('in-some-optima'),noOptimumCandidates:count('in-no-optimum'),outsideScopeCandidates:count('outside-scope'),unrankedCandidates:count('outside-ranked-policy')};
   });
   return structuredClone({status:'modeled-observation',scope,...meta(),rows:details,counts});
  },
  query(ids,scope='all'){
   if(!validScope(scope)||!Array.isArray(ids)||ids.length<1||ids.length>4||new Set(ids).size!==ids.length||ids.some(id=>!validId(id,scope)))return withheld('one-to-four-distinct-ranked-scope-events-required');
   const r=rows(scope);if(r.status!=='checked')return withheld('complete-required-period-roster-unavailable',{scope,...meta(),missing:r.missing});
   const details=r.rows.map(row=>evaluate(row,ids));
   const individual=ids.map((_,i)=>details.filter(r=>r.individual[i].count!=='0').map(r=>r.signature));
   const joint=details.filter(r=>r.jointCount!=='0').map(r=>r.signature);let minimalConflict=null;
   if(!joint.length&&individual.every(x=>x.length))for(let k=2;k<=ids.length&&!minimalConflict;k++)for(let mask=1;mask<1<<ids.length;mask++){
    const subset=ids.filter((_,i)=>mask>>i&1);
    if(subset.length===k&&!r.rows.some(row=>evaluate(row,subset).jointCount!=='0')){minimalConflict=subset;break;}
   }
   return structuredClone({status:'conditional-modeled-observation',scope,...meta(),rows:details,individual,joint,minimalConflict});
  }
 });checked.set(basis,result);return result;
}
