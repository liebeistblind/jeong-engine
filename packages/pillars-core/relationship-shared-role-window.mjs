// Compare two whole independently calculated natal rosters at the SAME
// occupied instants, not the intersection of two separate duration totals.
import {prepareKnownMinuteMonthlyRoleBasis} from './timing-known-minute-role-basis.mjs';
const reject=reason=>Object.freeze({status:'withheld',reason});
const deepFreeze=x=>{if(x&&typeof x==='object'&&!Object.isFrozen(x)){Object.values(x).forEach(deepFreeze);Object.freeze(x);}return x;};
const hasDaeun=key=>JSON.parse(key)[2].split('>').some(x=>x.startsWith('daeun/'));
const persons=new WeakSet();
export const isPreparedRelationshipRoleWindowPerson=x=>persons.has(x);
const threshold=(x,total)=>Number.isSafeInteger(x)&&x>0&&x<=total;
function read(birth,first,second,direction){
 const raw=prepareKnownMinuteMonthlyRoleBasis(birth,first,second,{direction});
 if(raw.status!=='checked-known-minute-month')return raw;
 const keys=new Set(raw.slices.flatMap(s=>s.pathKeys)),mechanisms={};
 for(const key of keys){const [day,mechanism,positions,fromStem,toStem,fromBranch,toBranch]=JSON.parse(key);(mechanisms[mechanism]??=[]).push({key,day,mechanism,positions,fromStem,toStem,fromBranch,toBranch});}
 return {...raw,keys,mechanisms,slices:raw.slices.map(s=>({...s,lo:Date.parse(s.startUtc),hi:Date.parse(s.endExclusiveUtc),keySet:new Set(s.pathKeys)}))};
}
const activity=(slice,key,usesDaeun)=>slice.keySet.has(key)?true:usesDaeun&&!['stable','before-first'].includes(slice.daeunStatus)?null:false;
// Ternary interval evidence. Lower bounds count only verified true slices;
// upper bounds include unresolved slices, NOT a claimed feasible birth time.
export function accumulateRelationshipRoleWindow(slices){
 if(!Array.isArray(slices)||!slices.length)return null;
 const counters=Array.from({length:3},()=>({minMs:0,maxMs:0,longestMinMs:0,longestMaxMs:0,lo:0,hi:0}));
 let cursor=slices[0]?.lo,elapsed=0;
 if(!Number.isSafeInteger(cursor))return null;
 for(const s of slices){
  if(!s||s.lo!==cursor||!Number.isSafeInteger(s.hi)||s.hi<=s.lo||![true,false,null].includes(s.a)||![true,false,null].includes(s.b))return null;
  const ms=s.hi-s.lo,joint=s.a===false||s.b===false?false:s.a===true&&s.b===true?true:null;
  for(const [i,v] of [s.a,s.b,joint].entries()){
   const c=counters[i];if(v===true){c.minMs+=ms;c.lo+=ms;}else c.lo=0;
   if(v!==false){c.maxMs+=ms;c.hi+=ms;}else c.hi=0;
   c.longestMinMs=Math.max(c.longestMinMs,c.lo);c.longestMaxMs=Math.max(c.longestMaxMs,c.hi);
  }
  elapsed+=ms;cursor=s.hi;
 }
 return {elapsedMs:elapsed,a:counters[0],b:counters[1],joint:counters[2]};
}
// A group is a conjunction of actual distinct paths, not a sum of their
// separate durations. A known false path rules out a slice even if another
// path is unresolved. Unknown paths never become confirmed by conjunction.
export function conjunctRoleActivity(values){
 if(!Array.isArray(values)||!values.length||Array.from(values).some(v=>![true,false,null].includes(v)))return undefined;
 return values.includes(false)?false:values.every(v=>v===true)?true:null;
}
function groupDuration(r,paths){
 const daeun=paths.map(hasDaeun);
 return r.slices.map(s=>({...s,group:conjunctRoleActivity(paths.map((p,i)=>activity(s,p,daeun[i])))}));
}
function summarizeOne(r,path){
 const usesDaeun=hasDaeun(path),out=accumulateRelationshipRoleWindow(r.slices.map(s=>({lo:s.lo,hi:s.hi,a:activity(s,path,usesDaeun),b:true})));
 if(!out||out.elapsedMs!==r.elapsedMs)return null;
 const {lo,hi,...bounds}=out.a;
 return {path,...bounds};
}
export function prepareRelationshipSharedRoleWindow(a,b,first,second,{directionA='',directionB=''}={}){
 let x,y;try{x=read(a,first,second,directionA);y=read(b,first,second,directionB);}catch{return reject('unavailable-whole-birth-window');}
 if(x.status!=='checked-known-minute-month'||y.status!=='checked-known-minute-month')return reject('both-recorded-minute-bases-required');
 if(x.startUtc!==y.startUtc||x.endExclusiveUtc!==y.endExclusiveUtc||x.elapsedMs!==y.elapsedMs)return reject('common-actual-interval-required');
 const views=[x,y].map((r,i)=>deepFreeze({id:i?'B':'A',dayStem:r.dayStem,mechanisms:r.mechanisms,periodCoverage:r.coverage,unresolvedDaeunMs:r.unresolvedDaeunMs}));views.forEach(p=>persons.add(p));
 return Object.freeze({status:'prepared-relationship-shared-role-window',startUtc:x.startUtc,endExclusiveUtc:x.endExclusiveUtc,elapsedMs:x.elapsedMs,people:Object.freeze(views),birthSecondSelected:false,temperatureAltered:false,countsAreProbabilities:false,
 query({pathA,pathB,minimumA,minimumB,minimumJoint,minimumContinuous=minimumJoint}={}){
  if(!x.keys.has(pathA)||!y.keys.has(pathB)||![minimumA,minimumB,minimumJoint,minimumContinuous].every(t=>threshold(t,x.elapsedMs)))return reject('invalid-exact-duration-conditions');
  const [da,db]=[pathA,pathB].map(hasDaeun),pairs=[];let i=0,j=0;
  while(i<x.slices.length&&j<y.slices.length){const a=x.slices[i],b=y.slices[j],lo=Math.max(a.lo,b.lo),hi=Math.min(a.hi,b.hi);if(lo>=hi)return reject('actual-time-alignment-failed');pairs.push({lo,hi,a:activity(a,pathA,da),b:activity(b,pathB,db)});if(a.hi<=b.hi)i++;if(b.hi<=a.hi)j++;}
  const out=accumulateRelationshipRoleWindow(pairs);if(!out||out.elapsedMs!==x.elapsedMs||i!==x.slices.length||j!==y.slices.length)return reject('incomplete-common-window');
  const clean=({lo,hi,...r})=>r,rows=[out.a,out.b,out.joint].map(clean),bounds=[...rows.map(q=>q.minMs),out.joint.longestMinMs],upper=[...rows.map(q=>q.maxMs),out.joint.longestMaxMs],limits=[minimumA,minimumB,minimumJoint,minimumContinuous];
  const aEnough=rows[0].minMs>=minimumA,bEnough=rows[1].minMs>=minimumB;
  const confirmed=bounds.every((n,k)=>n>=limits[k]),excluded=upper.some((n,k)=>n<limits[k]);
  return {status:confirmed?'confirmed-shared-interval':excluded?aEnough&&bEnough?'individual-durations-but-insufficient-overlap':'duration-condition-excluded':'shared-interval-unconfirmed',confirmed,excluded,individualA:rows[0],individualB:rows[1],shared:rows[2],elapsedMs:out.elapsedMs,birthSecondSelected:false,temperatureAltered:false,countsAreProbabilities:false};
 },
 queryGroups({pathsA,pathsB,minimumA,minimumB,minimumJoint,minimumContinuous=minimumJoint}={}){
  const valid=(paths,r)=>Array.isArray(paths)&&paths.length>=1&&paths.length<=3&&Array.from(paths).every(p=>r.keys.has(p))&&new Set(paths).size===paths.length;
  if(!valid(pathsA,x)||!valid(pathsB,y)||![minimumA,minimumB,minimumJoint,minimumContinuous].every(t=>threshold(t,x.elapsedMs)))return reject('invalid-exact-group-duration-conditions');
  const aSlices=groupDuration(x,pathsA),bSlices=groupDuration(y,pathsB),pairs=[];let i=0,j=0;
  while(i<aSlices.length&&j<bSlices.length){const a=aSlices[i],b=bSlices[j],lo=Math.max(a.lo,b.lo),hi=Math.min(a.hi,b.hi);if(lo>=hi)return reject('actual-time-alignment-failed');pairs.push({lo,hi,a:a.group,b:b.group});if(a.hi<=b.hi)i++;if(b.hi<=a.hi)j++;}
  const out=accumulateRelationshipRoleWindow(pairs);
  if(!out||out.elapsedMs!==x.elapsedMs||i!==aSlices.length||j!==bSlices.length)return reject('incomplete-common-window');
  const clean=({lo,hi,...r})=>r,rows=[out.a,out.b,out.joint].map(clean),low=[...rows.map(q=>q.minMs),out.joint.longestMinMs],high=[...rows.map(q=>q.maxMs),out.joint.longestMaxMs],limits=[minimumA,minimumB,minimumJoint,minimumContinuous];
  const confirmed=low.every((n,k)=>n>=limits[k]),excluded=high.some((n,k)=>n<limits[k]),aEnough=rows[0].minMs>=minimumA,bEnough=rows[1].minMs>=minimumB;
  const evidenceA=pathsA.map(p=>summarizeOne(x,p)),evidenceB=pathsB.map(p=>summarizeOne(y,p));
  if([...evidenceA,...evidenceB].includes(null))return reject('incomplete-path-duration');
  return {status:confirmed?'confirmed-shared-interval':excluded?aEnough&&bEnough?'individual-durations-but-insufficient-overlap':'duration-condition-excluded':'shared-interval-unconfirmed',confirmed,excluded,individualA:rows[0],individualB:rows[1],shared:rows[2],pathEvidenceA:evidenceA,pathEvidenceB:evidenceB,elapsedMs:out.elapsedMs,birthSecondSelected:false,temperatureAltered:false,countsAreProbabilities:false};
 }
 });
}
