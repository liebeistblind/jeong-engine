// Private reusable eight-slot priority model. A slot is physical evidence,
// not an interchangeable sign or an asserted metaphysical result.
import {natalInteractionRulesFor} from './natal-interactions.mjs';
const valid=new Set('Ja Chuk In Myo Jin Sa O Mi Sin Yu Sul Hae'.split(' '));
const tiers=[['six-clash'],['three-harmony','seasonal-meeting'],['mutual-punishment','self-punishment','punishment-pair','punishment-trio'],['six-harmony'],['six-harm','six-break']];
const rank=id=>tiers.findIndex(row=>row.includes(id)),zero=()=>[0,0,0,0,0],cmp=(a,b)=>{for(let i=0;i<5;i++)if(a[i]!==b[i])return a[i]-b[i];return 0;};
function detect(branches,positions,groups){
 if(!branches||typeof branches!=='object'||positions.some(p=>branches[p]!=null&&!valid.has(branches[p])))throw TypeError('Invalid physical branch roster');
 const known=positions.map(p=>valid.has(branches[p])),missing=positions.filter((_,i)=>!known[i]),events=[];
 const scopeOf=mask=>(mask&15)&&(mask&240)?'cross':(mask&15)?groups[0]:groups[1];
 const emit=ids=>{
  if(!ids.every(i=>known[i]))return;
  const mask=ids.reduce((m,i)=>m|(1<<i),0),signs=ids.map(i=>branches[positions[i]]);
  for(const rule of natalInteractionRulesFor('branch',...signs)){
   const t=rank(rule.id);
   events.push({id:rule.id+'/'+ids.map((i,k)=>positions[i]+':'+signs[k]).join('/'),rule:rule.id,positions:ids.map(i=>positions[i]),signs,mask,scope:scopeOf(mask),tier:t<0?null:t,phase:rule.associatedPhase});
  }
 };
 for(let i=0;i<8;i++)for(let j=i+1;j<8;j++){emit([i,j]);for(let k=j+1;k<8;k++)emit([i,j,k]);}
 return {events,missing};
}
function allocation(events,baseMask){
 // Each branch slot may be allocated at most once in this explicit model.
 // Count every optimum by DP rather than enumerating potentially large ties.
 const memo=new Map(),byId=new Map(events.map(e=>[e.id,e]));
 function solve(free){
  if(!free)return {vector:zero(),count:1n,example:[]};
  if(memo.has(free))return memo.get(free);
  const slot=free&-free,skip=solve(free^slot);let vector=skip.vector,count=skip.count,example=skip.example;
  for(const e of events)if((e.mask&slot)&&(e.mask&free)===e.mask){
   const next=solve(free^e.mask),v=[...next.vector];v[e.tier]++;
   const c=cmp(v,vector);if(c<0)continue;
   const witness=[e.id,...next.example].sort();
   if(c>0){vector=v;count=next.count;example=witness;}else{count+=next.count;if(witness.join('|')<example.join('|'))example=witness;}
  }
  const r={vector,count,example};memo.set(free,r);return r;
 }
 const all=solve(baseMask);
 function require(ids){
  let used=0,v=zero();
  for(const id of ids){const e=byId.get(id);if(!e||(e.mask&used))return {count:0n,example:null};used|=e.mask;v[e.tier]++;}
  const rest=solve(baseMask^used),combined=v.map((x,i)=>x+rest.vector[i]);
  return cmp(combined,all.vector)===0?{count:rest.count,example:[...ids,...rest.example].sort()}:{count:0n,example:null};
 }
 return {all,require};
}
export function preparePhysicalBranchAllocation(branches,scope='all',{positions,groups,inactive=[]}={}){
 if(!Array.isArray(positions)||positions.length!==8||new Set(positions).size!==8||positions.some(p=>typeof p!=='string'||!/^[A-Za-z][A-Za-z0-9-]*$/u.test(p)))return {status:'withheld',reason:'invalid-slot-roster'};
 if(!Array.isArray(groups)||groups.length!==2||new Set(groups).size!==2||groups.some(g=>typeof g!=='string'||!/^[A-Za-z][A-Za-z0-9-]*$/u.test(g)||['all','cross'].includes(g)))return {status:'withheld',reason:'invalid-group-roster'};
 if(!['all',...groups,'cross'].includes(scope))return {status:'withheld',reason:'invalid-scope'};
 const {events,missing}=detect(branches,positions,groups),scopeMask=scope===groups[0]?15:scope===groups[1]?240:255;
 // Only an explicitly authorized inactive physical position can be removed
 // from the required roster. Missing active evidence must not be treated as
 // physical absence or silently omitted from an allocation.
 if(!Array.isArray(inactive)||inactive.length>8||new Set(inactive).size!==inactive.length||inactive.some(p=>!positions.includes(p)||!missing.includes(p)))return {status:'withheld',reason:'invalid-inactive-period-partition'};
 const activeInactive=inactive.filter(p=>scopeMask&(1<<positions.indexOf(p))),inactiveMask=activeInactive.reduce((n,p)=>n|(1<<positions.indexOf(p)),0),baseMask=scopeMask&~inactiveMask;
 const requiredMissing=missing.filter(p=>baseMask&(1<<positions.indexOf(p)));
 if(requiredMissing.length)return {status:'withheld',reason:'incomplete-physical-roster',scope,missing:requiredMissing,detected:structuredClone(events),...(activeInactive.length?{inactive:[...activeInactive]}:{})};
 const selected=events.filter(e=>e.tier!==null&&(scope==='all'||e.scope===scope));
 const engine=allocation(selected,baseMask),active=new Set(selected.map(e=>e.id));
 return Object.freeze({status:'prepared-physical-branch-priority-hypothesis',scope,...(activeInactive.length?{inactive:Object.freeze([...activeInactive])}:{}),
  overview(){
   const total=engine.all.count;
   return structuredClone({status:'modeled',scope,...(activeInactive.length?{inactive:[...activeInactive]}:{}),priorityVector:engine.all.vector,optimalAllocationCount:total.toString(),example:engine.all.example,
    events:events.map(e=>{
     const r=active.has(e.id)?engine.require([e.id]):{count:0n,example:null};
     return {...e,state:e.tier===null?'outside-ranked-policy':!active.has(e.id)?'outside-scope':r.count===total?'in-every-optimum':r.count?'in-some-optima':'in-no-optimum',optimalAllocationCount:r.count.toString(),example:r.example};
    }),countsAreProbabilities:false,actualEffect:'not-established'});
  },
  query(ids){
   if(!Array.isArray(ids)||!ids.length||ids.length>4||ids.some(x=>typeof x!=='string'||!active.has(x))||new Set(ids).size!==ids.length)return {status:'withheld',reason:'one-to-four-distinct-ranked-scope-events-required'};
   const one=ids.map(id=>{const r=engine.require([id]);return {id,count:r.count.toString(),example:r.example};}),joint=engine.require(ids);
   let conflict=null;if(!joint.count&&one.every(x=>x.count!=='0')){
    for(let n=2;n<=ids.length&&!conflict;n++)for(let bits=1;bits<1<<ids.length;bits++){const subset=ids.filter((_,i)=>bits>>i&1);if(subset.length===n&&!engine.require(subset).count){conflict=subset;break;}}
   }
   return structuredClone({status:'modeled',scope,...(activeInactive.length?{inactive:[...activeInactive]}:{}),optimalAllocationCount:engine.all.count.toString(),individual:one,jointCount:joint.count.toString(),jointExample:joint.example,minimalConflict:conflict,countsAreProbabilities:false,actualEffect:'not-established'});
  }
 });
}
