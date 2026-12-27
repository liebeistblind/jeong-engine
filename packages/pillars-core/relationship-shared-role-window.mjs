// Compare two whole independently calculated natal rosters at the SAME
// occupied instants, not the intersection of two separate duration totals.
import {dayPillarReferenceFor,hiddenStemsFor,BRANCH_LABELS} from './index.mjs';
import {prepareKnownMinuteMonthlyRoleBasis} from './timing-known-minute-role-basis.mjs';
const reject=reason=>Object.freeze({status:'withheld',reason});
const deepFreeze=x=>{if(x&&typeof x==='object'&&!Object.isFrozen(x)){Object.values(x).forEach(deepFreeze);Object.freeze(x);}return x;};
const checkedLevels=new Set(['seun','wolun','ilun']);
// Only registered paths from the checked roster can reach this query. A
// visible endpoint needs its exact stem; a hidden endpoint needs its exact
// branch (the canonical slot and stem then follow from that branch).
export function matchesKnownRoleEndpoint(pillar,axis,stem,branch){
 if(typeof pillar!=='string')return null;
 const [visible,earth,...rest]=pillar.split(' ');
 if(!visible||!earth||rest.length)return null;
 return axis==='stem'?visible===stem:axis==='branch'?earth===branch:null;
}
function describePath(key){
 const [,,positions,fromStem,toStem,fromBranch,toBranch]=JSON.parse(key);
 const endpoints=positions.split('>').map((id,i)=>{
  const [level,axis,slot]=id.split('/');
  return {level,axis,slot,stem:i?toStem:fromStem,branch:i?toBranch:fromBranch};
 });
 return {key,usesDaeun:endpoints.some(e=>e.level==='daeun'),checkedEndpoints:endpoints.filter(e=>checkedLevels.has(e.level)),daeunEndpoints:endpoints.filter(e=>e.level==='daeun')};
}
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
function activity(slice,path){
 if(slice.keySet.has(path.key))return true;
 if(!path.usesDaeun||['stable','before-first'].includes(slice.daeunStatus))return false;
 // A missing decade cannot make a contradictory *known* endpoint possible.
 // If the known endpoints agree, the missing decade still stays unresolved.
 if(path.checkedEndpoints.some(e=>matchesKnownRoleEndpoint(slice.checked[e.level],e.axis,e.stem,e.branch)===false))return false;
 return null;
}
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
// Every selected path in one person's group has to use the same actual
// decade pillar. Compare the exact visible stem and enclosing hidden branch,
// not the hidden stems themselves: different canonical slots may coexist.
// This is an impossibility check, not a guess at the missing decade.
export function oneLegalDecadePillar(endpoints){
 if(!Array.isArray(endpoints))return false;
 let visible=null,branch=null;
 for(const e of endpoints){
  if(!e)return false;
  if(e.axis==='stem'){
   if(!dayPillarReferenceFor(e.stem,'Ja')&&!dayPillarReferenceFor(e.stem,'Chuk'))return false;
   if(visible!==null&&visible!==e.stem)return false;
   visible=e.stem;
  }else if(e.axis==='branch'){
   if(branch!==null&&branch!==e.branch)return false;
   if(!Object.hasOwn(BRANCH_LABELS,e.branch)||!hiddenStemsFor(e.branch).some(h=>h.role===e.slot&&h.stem===e.stem))return false;
   branch=e.branch;
  }else return false;
 }
 return visible===null||branch===null||Boolean(dayPillarReferenceFor(visible,branch));
}
function groupDuration(r,descriptors,coherent){
 return r.slices.map(s=>({...s,group:coherent?conjunctRoleActivity(descriptors.map(p=>activity(s,p))):false}));
}
function summarizeOne(r,path){
 const descriptor=describePath(path),out=accumulateRelationshipRoleWindow(r.slices.map(s=>({lo:s.lo,hi:s.hi,a:activity(s,descriptor),b:true})));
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
  const [da,db]=[pathA,pathB].map(describePath),pairs=[];let i=0,j=0;
  while(i<x.slices.length&&j<y.slices.length){const a=x.slices[i],b=y.slices[j],lo=Math.max(a.lo,b.lo),hi=Math.min(a.hi,b.hi);if(lo>=hi)return reject('actual-time-alignment-failed');pairs.push({lo,hi,a:activity(a,da),b:activity(b,db)});if(a.hi<=b.hi)i++;if(b.hi<=a.hi)j++;}
  const out=accumulateRelationshipRoleWindow(pairs);if(!out||out.elapsedMs!==x.elapsedMs||i!==x.slices.length||j!==y.slices.length)return reject('incomplete-common-window');
  const clean=({lo,hi,...r})=>r,rows=[out.a,out.b,out.joint].map(clean),bounds=[...rows.map(q=>q.minMs),out.joint.longestMinMs],upper=[...rows.map(q=>q.maxMs),out.joint.longestMaxMs],limits=[minimumA,minimumB,minimumJoint,minimumContinuous];
  const aEnough=rows[0].minMs>=minimumA,bEnough=rows[1].minMs>=minimumB;
  const confirmed=bounds.every((n,k)=>n>=limits[k]),excluded=upper.some((n,k)=>n<limits[k]);
  return {status:confirmed?'confirmed-shared-interval':excluded?aEnough&&bEnough?'individual-durations-but-insufficient-overlap':'duration-condition-excluded':'shared-interval-unconfirmed',confirmed,excluded,individualA:rows[0],individualB:rows[1],shared:rows[2],elapsedMs:out.elapsedMs,birthSecondSelected:false,temperatureAltered:false,countsAreProbabilities:false};
 },
 queryGroups({pathsA,pathsB,minimumA,minimumB,minimumJoint,minimumContinuous=minimumJoint}={}){
  const valid=(paths,r)=>Array.isArray(paths)&&paths.length>=1&&paths.length<=3&&Array.from(paths).every(p=>r.keys.has(p))&&new Set(paths).size===paths.length;
  if(!valid(pathsA,x)||!valid(pathsB,y)||![minimumA,minimumB,minimumJoint,minimumContinuous].every(t=>threshold(t,x.elapsedMs)))return reject('invalid-exact-group-duration-conditions');
  const da=pathsA.map(describePath),db=pathsB.map(describePath),coherentA=oneLegalDecadePillar(da.flatMap(p=>p.daeunEndpoints)),coherentB=oneLegalDecadePillar(db.flatMap(p=>p.daeunEndpoints));
  const aSlices=groupDuration(x,da,coherentA),bSlices=groupDuration(y,db,coherentB),pairs=[];let i=0,j=0;
  while(i<aSlices.length&&j<bSlices.length){const a=aSlices[i],b=bSlices[j],lo=Math.max(a.lo,b.lo),hi=Math.min(a.hi,b.hi);if(lo>=hi)return reject('actual-time-alignment-failed');pairs.push({lo,hi,a:a.group,b:b.group});if(a.hi<=b.hi)i++;if(b.hi<=a.hi)j++;}
  const out=accumulateRelationshipRoleWindow(pairs);
  if(!out||out.elapsedMs!==x.elapsedMs||i!==aSlices.length||j!==bSlices.length)return reject('incomplete-common-window');
  const clean=({lo,hi,...r})=>r,rows=[out.a,out.b,out.joint].map(clean),low=[...rows.map(q=>q.minMs),out.joint.longestMinMs],high=[...rows.map(q=>q.maxMs),out.joint.longestMaxMs],limits=[minimumA,minimumB,minimumJoint,minimumContinuous];
  const confirmed=low.every((n,k)=>n>=limits[k]),excluded=high.some((n,k)=>n<limits[k]),aEnough=rows[0].minMs>=minimumA,bEnough=rows[1].minMs>=minimumB;
  const evidenceA=pathsA.map(p=>summarizeOne(x,p)),evidenceB=pathsB.map(p=>summarizeOne(y,p));
  if([...evidenceA,...evidenceB].includes(null))return reject('incomplete-path-duration');
  return {status:confirmed?'confirmed-shared-interval':excluded?aEnough&&bEnough?'individual-durations-but-insufficient-overlap':'duration-condition-excluded':'shared-interval-unconfirmed',confirmed,excluded,individualA:rows[0],individualB:rows[1],shared:rows[2],pathEvidenceA:evidenceA,pathEvidenceB:evidenceB,...(!coherentA||!coherentB?{conflictingDaeunGroups:[...(!coherentA?['A']:[]),...(!coherentB?['B']:[])]}:{}),elapsedMs:out.elapsedMs,birthSecondSelected:false,temperatureAltered:false,countsAreProbabilities:false};
 }
 });
}
