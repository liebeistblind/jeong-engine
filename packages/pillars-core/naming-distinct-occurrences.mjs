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
 const choices=occurrences.map(o=>o.mask),known=maximumNamingOccurrenceMatch(needs,choices),upper=maximumNamingOccurrenceMatch(needs,occurrences.map(o=>o.unresolved?31:o.mask));
 if(!known||!upper)return null;
 const status=known.matched===needs.length?'distinct-occurrences-supported':upper.matched===needs.length?'distinct-occurrences-unconfirmed':'insufficient-distinct-occurrences';
 return {status,required:needs.length,confirmed:known.matched,upper:upper.matched,assignment:known.pairs.map(({witness,occurrence})=>({witness:ids[witness],occurrence:occurrences[occurrence].index,phaseMask:needs[witness]}))};
}
