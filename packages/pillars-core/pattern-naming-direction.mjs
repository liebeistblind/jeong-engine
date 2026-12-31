// Private P4: symbolic name occurrence as a hypothesis, not a natal stem.
// Requirements about the same occurrence share a single hypothetical phase
// and polarity; no invented polarity, element change or actual name effect.
import {preparePatternContactReserve} from './pattern-contact-reserve.mjs';
import {prepareNamingDirectionMatrix} from './naming-direction-matrix.mjs';
import {REGULAR_PATTERN_CATEGORIES} from './natal-pattern-evidence.mjs';
import {STRENGTH_MODELS} from './index.mjs';
import {meta as patternMeta,classify} from './pattern-period-evidence.mjs';
const meta={...patternMeta,namePhasesArePhysicalStems:false,polaritySelected:false,actualNameEffect:'not-established',rankingAltered:false};
const reject=reason=>({status:'withheld',reason,...meta});
const axes=['thermal','moisture','structure','disease-remedy','mediation'],relations=['same-phase','generates','controls','controlled-by','generated-by'],stems='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' ');
const phase=s=>{const i=stems.indexOf(s);return i<0?null:Math.floor(i/2);};
const relation=(a,b)=>{const x=phase(a),y=phase(b);return x===null||y===null?null:relations[(y-x+5)%5];};
const key=q=>JSON.stringify([q.from,q.to,q.mode,q.requireReserve,q.externalRoots,q.channel,q.occurrence,q.match,q.relation,[...q.axes].sort()]);
const occurrenceKey=q=>q.channel+'/'+q.occurrence;
const valid=(q,roster)=>q&&Object.keys(q).every(k=>['from','to','mode','requireReserve','externalRoots','channel','occurrence','match','relation','axes'].includes(k))&&REGULAR_PATTERN_CATEGORIES.includes(q.from)&&REGULAR_PATTERN_CATEGORIES.includes(q.to)&&q.from!==q.to&&['all','direct'].includes(q.mode)&&['ignore','any-allocation','all-allocations'].includes(q.requireReserve)&&typeof q.externalRoots==='boolean'&&(!q.externalRoots||q.requireReserve!=='ignore')&&['sound','meaning'].includes(q.channel)&&Number.isSafeInteger(q.occurrence)&&q.occurrence>=0&&q.occurrence<roster[q.channel].length&&['source','target'].includes(q.match)&&relations.includes(q.relation)&&Array.isArray(q.axes)&&q.axes.length>0&&q.axes.length<=axes.length&&Array.from(q.axes).every(a=>axes.includes(a))&&new Set(q.axes).size===q.axes.length;
const allOptions=xs=>xs.length&&xs.every(x=>x==='supported')?'supported':xs.length&&xs.every(x=>x==='excluded')?'excluded':'unresolved';
const direction=xs=>xs.some(x=>['opposes','neutral','checked-absent'].includes(x))?'excluded':xs.every(x=>x==='supports')?'supported':'unresolved';
const trusted=new WeakMap();
function exactBasis(raw,reserve,q){
 const candidate=raw.candidates.find(x=>x.category===(q.match==='source'?q.from:q.to));
 const basis=reserve.observedGeneration&&candidate?'supported':'excluded';
 const capacity=q.requireReserve==='ignore'?'supported':q.requireReserve==='any-allocation'?reserve.joint>0?'supported':'excluded':reserve.joint===reserve.allocationCount?'supported':'excluded';
 return {candidate:candidate??null,basis,capacity,observedGeneration:reserve.observedGeneration,proposal:raw.proposal,reserve:{mode:q.mode,requirement:q.requireReserve,externalRoots:q.externalRoots,joint:reserve.joint,allocationCount:reserve.allocationCount,sourceOutsideExact:reserve.sourceOutsideExact,targetOutsideExact:reserve.targetOutsideExact}};
}
export function preparePatternNamingDirection(birth,parts){
 let b,p,natal,naming;try{b=structuredClone(birth);p=structuredClone(parts);natal=preparePatternContactReserve(b);naming=prepareNamingDirectionMatrix(b,p,{basis:b.birthTime?'recorded-minute':'standard'});}catch{return reject('checked-birth-and-name-required');}
 if(natal.status!=='prepared-pattern-contact-reserve'||naming.status!=='prepared-naming-direction-matrix')return reject('matched-pattern-and-name-domain-required');
 const bySig=new Map(natal.overview().rows.map(r=>[r.signature,r])),profiles=STRENGTH_MODELS.map(x=>x.id),roster=naming.occurrences();
 if(bySig.size!==naming.candidateCount||profiles.length!==naming.profileCount)return reject('complete-same-chart-weight-domain-required');
 return Object.freeze({status:'prepared-pattern-naming-direction',basis:natal.basis,candidateCount:bySig.size,profiles:profiles.slice(),...meta,occurrences:()=>structuredClone(roster),
 query({profile,requirements}={}){
  if(!profiles.includes(profile)||!Array.isArray(requirements)||!requirements.length||requirements.length>4||Array.from(requirements).some(q=>!valid(q,roster))||new Set(requirements.map(key)).size!==requirements.length)return reject('distinct-checked-pattern-name-conditions-required');
  const reserveModes=[...new Set(requirements.filter(q=>q.requireReserve!=='ignore').map(q=>q.mode))];
  if(reserveModes.length>1)return reject('one-fixed-contact-allocation-model-required');
  const observations=[...new Map(requirements.flatMap(q=>q.axes.map(axis=>({channel:q.channel,occurrence:q.occurrence,axis}))).map(q=>[JSON.stringify(q),q])).values()];
  if(observations.length>6)return reject('maximum-six-symbolic-axis-observations');
  const n=naming.query(observations),reserved=requirements.map(q=>natal.query({mode:q.mode,from:q.from,to:q.to,externalRoots:q.externalRoots}));
  if(n.status!=='compared-naming-direction-matrix'||reserved.some(r=>r.status!=='checked-pattern-contact-reserve-query'))return reject('checked-name-and-reserve-required');
  const reserves=reserved.map(r=>new Map(r.rows.map(x=>[x.signature,x]))),selected=n.rows.filter(r=>r.profile===profile);
  if(selected.length!==bySig.size||new Set(selected.map(r=>r.signature)).size!==bySig.size||selected.some(r=>!bySig.has(r.signature)))return reject('canonical-same-chart-profile-required');
  const groups=new Map();requirements.forEach((q,i)=>{const k=occurrenceKey(q),g=groups.get(k)??[];g.push(i);groups.set(k,g);});
  let rows;try{rows=selected.map(row=>{
   const raw=bySig.get(row.signature);
   const basis=requirements.map((q,i)=>exactBasis(raw,reserves[i].get(row.signature),q));
   const requestedReserve=requirements.map((q,i)=>({q,i})).filter(x=>x.q.requireReserve!=='ignore');
   const allocations=reserveModes.length?raw.models[reserveModes[0]].assignments:[],jointAllocations=allocations.filter(a=>requestedReserve.every(({q,i})=>{
    const b=basis[i];
    if(b.capacity!=='supported'||!b.observedGeneration||q.externalRoots&&(!b.reserve.sourceOutsideExact.length||!b.reserve.targetOutsideExact.length))return false;
    return a.paths.some(x=>x.from===q.from&&x.to===q.to&&x.state==='available-in-hypothesis');
   }));
   const sharedAllocation={mode:reserveModes[0]??null,allocationCount:allocations.length,joint:jointAllocations.length,allocationIds:jointAllocations.map(a=>a.allocation),state:requestedReserve.length?jointAllocations.length?'supported':'excluded':'supported'};
   const occurrences=[...groups.values()].map(indices=>{
    const q=requirements[indices[0]],e=row.evidence.find(x=>x.channel===q.channel&&x.occurrence===q.occurrence);
    if(!e)throw Error('missing-exact-name-occurrence');
    const options=e.options.map(o=>{
     const conditions=indices.map(i=>{
      const req=requirements[i],b=basis[i],rel=b.candidate?relation(o.hypotheticalStem,b.candidate.stem):null,ds=req.axes.map(a=>o.directions.find(x=>x.axis===a));
      if(ds.some(x=>!x))throw Error('missing-exact-symbolic-axis');
      const symbolic=rel===req.relation?'supported':'excluded',dir=direction(ds.map(x=>x.state)),state=classify([b.basis,b.capacity,symbolic,dir]);
      return {index:i,observedHypotheticalRelation:rel,requiredRelation:req.relation,axes:ds,state};
     });
     return {phase:o.phase,hypotheticalStem:o.hypotheticalStem,conditions,state:classify(conditions.map(x=>x.state))};
    });
    const fallback=i=>classify([basis[i].basis,basis[i].capacity,e.sourceStatus==='neutral'?'excluded':'unresolved']);
    const individual=indices.map(i=>({index:i,state:options.length?allOptions(options.map(o=>o.conditions.find(x=>x.index===i).state)):fallback(i)}));
    return {channel:q.channel,occurrence:q.occurrence,part:e.part,sourceStatus:e.sourceStatus,conditions:indices,options,individual,state:options.length?allOptions(options.map(o=>o.state)):classify(individual.map(o=>o.state))};
   });
   return {signature:row.signature,profile,intervals:raw.intervals,basis,sharedAllocation,occurrences,state:classify([sharedAllocation.state,...occurrences.map(o=>o.state)])};
  });}catch{return reject('canonical-exact-name-hypotheses-required');}
  const counts=rs=>Object.fromEntries(['supported','excluded','unresolved'].map(s=>[s,rs.filter(r=>r.state===s).length]));
  const summary=rs=>({counts:counts(rs),elapsedMs:natal.basis==='recorded-minute'?Object.fromEntries(['supported','excluded','unresolved'].map(s=>[s,rs.filter(r=>r.state===s).reduce((n,r)=>n+r.intervals.reduce((m,x)=>m+x.elapsedMs,0),0)])):null});
  const individual=requirements.map((q,i)=>({condition:i, ...summary(rows.map(r=>({...r,state:r.occurrences.find(o=>o.conditions.includes(i)).individual.find(o=>o.index===i).state})))}));
  const result={status:'checked-pattern-naming-direction',basis:natal.basis,profile,requirements,rows,joint:summary(rows),individual,...meta};
  const out=structuredClone(result);trusted.set(out,structuredClone(result));return out;
 }});
}
export function readPatternNamingDirectionCell(result,request){
 const r=trusted.get(result);
 if(!r||!request||Object.keys(request).length!==3||!['signature','profile','state'].every(x=>Object.hasOwn(request,x)))return reject('canonical-exact-pattern-name-cell-required');
 const row=r.rows.find(x=>x.signature===request.signature&&x.profile===request.profile&&x.state===request.state);
 return row?structuredClone({status:'checked-pattern-naming-direction-cell',...row,requirements:r.requirements,...meta}):reject('canonical-exact-pattern-name-cell-required');
}

// Whole query must use the ordered, exact symbolic requirements, not a
// caller-selected cell or a modified result. Keep the full candidate domain.
export function readPatternNamingDirectionSummary(result,request){
 const r=trusted.get(result);
 if(!r||!request||Object.keys(request).length!==2||request.profile!==r.profile||!Array.isArray(request.requirements)||request.requirements.length!==r.requirements.length)return reject('canonical-exact-pattern-name-query-required');
 try{
  if(Array.from(request.requirements).some((q,i)=>!q||Object.keys(q).length!==Object.keys(r.requirements[i]).length||Object.keys(q).some(k=>!Object.hasOwn(r.requirements[i],k))||key(q)!==key(r.requirements[i])||JSON.stringify(q.axes)!==JSON.stringify(r.requirements[i].axes)))return reject('canonical-exact-pattern-name-query-required');
 }catch{return reject('canonical-exact-pattern-name-query-required');}
 return structuredClone({...r,status:'checked-pattern-naming-direction-summary'});
}
