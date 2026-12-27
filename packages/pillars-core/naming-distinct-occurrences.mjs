// An optional symbolic evidence model: a distinct physical natal witness
// must be covered by its own name occurrence. Shared physical witnesses are
// counted once. A single ambiguous occurrence cannot take two phases at once.
const onePhase=m=>Number.isInteger(m)&&[1,2,4,8,16].includes(m);
const validMask=m=>Number.isInteger(m)&&m>=0&&m<=31;
export function maximumNamingOccurrenceMatch(needs,options){
 if(!Array.isArray(needs)||needs.length>12||Array.from(needs).some(m=>!onePhase(m))||!Array.isArray(options)||options.length>144||Array.from(options).some(m=>!validMask(m)))return null;
 const assigned=Array(options.length).fill(-1);
 function augment(i,seen){
  for(let j=0;j<options.length;j++)if((options[j]&needs[i])&&!seen[j]){
   seen[j]=true;
   if(assigned[j]===-1||augment(assigned[j],seen)){assigned[j]=i;return true;}
  }
  return false;
 }
 for(let i=0;i<needs.length;i++)augment(i,Array(options.length).fill(false));
 const pairs=assigned.flatMap((i,j)=>i===-1?[]:[{witness:i,occurrence:j}]).sort((a,b)=>a.witness-b.witness);
 return {matched:pairs.length,pairs};
}
// Each explicit name occurrence takes exactly one phase. The worst matching
// count is the smallest demand outside a phase subset plus the number of
// nonzero occurrence masks forced inside it. Only 32 subsets are necessary.
// A minimizing concrete assignment is also returned for independent checking.
export function namingOccurrenceRange(needs,options){
 const best=maximumNamingOccurrenceMatch(needs,options);
 if(!best)return null;
 let minimum=needs.length,critical=0;
 for(let subset=0;subset<32;subset++){
  const bound=needs.filter(n=>!(n&subset)).length+options.filter(m=>m!==0&&(m&subset)===m).length;
  if(bound<minimum){minimum=bound;critical=subset;}
 }
 const bits=[1,2,4,8,16];
 const minimumAssignment=options.map(m=>bits.find(b=>(m&b)!==0&&!(b&critical))??bits.find(b=>(m&b)!==0)??0);
 const maximumByOccurrence=new Map(best.pairs.map(x=>[x.occurrence,needs[x.witness]]));
 const maximumAssignment=options.map((m,i)=>maximumByOccurrence.get(i)??bits.find(b=>(m&b)!==0)??0);
 return {minimum,maximum:best.matched,minimumAssignment,maximumAssignment};
}
// Five-phase Hall certificate: count the same physical name occurrence
// only once even if its mask intersects more than one required phase.
// Every inclusion-minimal subset with the maximal positive deficiency is
// retained; this is evidence of capacity, not a new rating.
export function namingPhaseBottleneck(needs,options){
 if(!Array.isArray(needs)||needs.length>12||Array.from(needs).some(m=>!onePhase(m))||!Array.isArray(options)||options.length>144||Array.from(options).some(m=>!validMask(m)))return null;
 let deficit=0;const candidates=[];
 for(let phaseMask=1;phaseMask<32;phaseMask++){
  const witnesses=needs.flatMap((m,i)=>m&phaseMask?[i]:[]),occurrences=options.flatMap((m,i)=>m&phaseMask?[i]:[]);
  const missing=witnesses.length-occurrences.length;
  if(missing>0){deficit=Math.max(deficit,missing);candidates.push({phaseMask,witnesses,occurrences,needed:witnesses.length,available:occurrences.length,missing});}
 }
 const max=candidates.filter(x=>x.missing===deficit);
 return {deficit,bottlenecks:max.filter(r=>!max.some(x=>x.phaseMask!==r.phaseMask&&(x.phaseMask&r.phaseMask)===x.phaseMask))};
}
// Requirements are the exact physical endpoints of paths already checked
// on this chart. Deduplicate an overlapping endpoint, not its phase.
export function distinctNamingOccurrenceEvidence(paths,requirements,occurrences){
 if(!Array.isArray(requirements)||requirements.length<2||requirements.length>6||!Array.isArray(occurrences)||occurrences.length>144)return null;
 const endpoints=new Map();
 for(const r of requirements){
  if(!Object.hasOwn(paths,r.path))return {status:'physical-path-absent',required:null,confirmed:null,upper:null,assignment:[]};
  const p=paths[r.path],key=JSON.parse(r.path);
  for(const side of r.side==='both'?['from','to']:[r.side]){
   const i=side==='from'?2:3,stem=i+2,branch=i+4;
   const id=JSON.stringify([key[i],key[stem],key[branch]]),mask=p[side];
   if(!onePhase(mask)||endpoints.has(id)&&endpoints.get(id)!==mask)return null;
   endpoints.set(id,mask);
  }
 }
 const needs=[...endpoints.values()],ids=[...endpoints.keys()];
 const choices=occurrences.map(o=>o.mask),optimistic=occurrences.map(o=>o.unresolved?31:o.mask),range=namingOccurrenceRange(needs,choices),known=maximumNamingOccurrenceMatch(needs,choices),upper=maximumNamingOccurrenceMatch(needs,optimistic);
 if(!known||!upper||!range)return null;
 const physicalCertificate=(options,matching)=>{
  const result=namingPhaseBottleneck(needs,options);
  if(!result||result.deficit!==needs.length-matching)return null;
  return {deficit:result.deficit,bottlenecks:result.bottlenecks.map(({witnesses,occurrences:indices,...g})=>({...g,witnesses:witnesses.map(i=>({id:ids[i],phaseMask:needs[i]})),occurrences:indices.map(i=>({index:occurrences[i].index,phaseMask:options[i],unresolved:occurrences[i].unresolved}))}))};
 };
 const bottlenecks={explicitMaximum:physicalCertificate(choices,known.matched),includingUnresolved:physicalCertificate(optimistic,upper.matched),minimumAssignment:physicalCertificate(range.minimumAssignment,range.minimum)};
 if(Object.values(bottlenecks).some(x=>x===null))return null;
 const status=known.matched===needs.length?'distinct-occurrences-supported':upper.matched===needs.length?'distinct-occurrences-unconfirmed':'insufficient-distinct-occurrences';
 return {status,required:needs.length,confirmed:known.matched,upper:upper.matched,bottlenecks,explicitRange:{minimum:range.minimum,maximum:range.maximum,minimumAssignment:range.minimumAssignment.map((phaseMask,i)=>({occurrence:occurrences[i].index,phaseMask})),maximumAssignment:range.maximumAssignment.map((phaseMask,i)=>({occurrence:occurrences[i].index,phaseMask}))},assignment:known.pairs.map(({witness,occurrence})=>({witness:ids[witness],occurrence:occurrences[occurrence].index,phaseMask:needs[witness]}))};
}
