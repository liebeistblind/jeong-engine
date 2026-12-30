// Private P4 unknown-clock chart counterpart. Each whole candidate is
// preserved, no guessed birth hour, period score or chosen decade.
import {preparePatternContactReserve} from './pattern-contact-reserve.mjs';
import {prepareTimingDirectionMatrix} from './timing-direction-matrix.mjs';
import {states,meta,reject,classify,valid,patternPeriodCondition} from './pattern-period-evidence.mjs';
const trusted=new WeakMap(),tally=rows=>Object.fromEntries(states.map(s=>[s,rows.filter(x=>x.state===s).length]));
const key=q=>JSON.stringify([q.from,q.to,q.mode,q.requireReserve,q.externalRoots,q.level,q.slot,q.match,q.relation,[...q.axes].sort()]);
export function prepareUnknownClockPatternTiming(birth,observation,options={}){
 let b,o,opts,natal,timing;try{b=structuredClone(birth);o=structuredClone(observation);opts=structuredClone(options);if(b?.birthTime)return reject('unknown-clock-domain-required');natal=preparePatternContactReserve(b);timing=prepareTimingDirectionMatrix(b,o,opts);}catch{return reject('checked-unknown-clock-and-observation-required');}
 if(natal.status!=='prepared-pattern-contact-reserve'||natal.basis!=='unknown-clock-candidate-grid'||timing.status!=='prepared-timing-direction-matrix')return reject('complete-unknown-clock-pattern-and-period-domain-required');
 const v=natal.overview(),bySig=new Map(v.rows.map(r=>[r.signature,r]));if(bySig.size!==timing.candidateCount)return reject('matched-natal-domain-required');
 const binding={birth:{birthDate:b.birthDate,birthTime:'',zone:b.zone??'Asia/Seoul',dayRule:b.dayRule??'midnight',fold:b.fold??'',birthLongitude:b.birthLongitude??null,daeunSex:b.daeunSex??null},direction:opts.direction??'',observationZone:o.zone??b.zone??'Asia/Seoul',timeMode:timing.timeMode};
 return Object.freeze({status:'prepared-unknown-clock-pattern-timing',candidateCount:bySig.size,observationUtc:timing.observationUtc,...meta,
  query({profile,requirements}={}){
   if(!Array.isArray(requirements)||!requirements.length||requirements.length>3||Array.from(requirements).some(q=>!valid(q))||new Set(requirements.map(key)).size!==requirements.length)return reject('distinct-checked-pattern-period-conditions-required');
   const requested=[...new Map(requirements.flatMap(q=>q.axes.map(axis=>({level:q.level,slot:q.slot,axis}))).map(q=>[JSON.stringify(q),q])).values()];if(requested.length>6)return reject('maximum-six-distinct-period-axis-observations');
   const t=timing.query(requested);if(t.status!=='compared-timing-direction-matrix')return reject(t.reason);
   const rows=t.rows.filter(r=>r.profile===profile);if(rows.length!==bySig.size||new Set(rows.map(r=>r.signature)).size!==rows.length||rows.some(r=>!bySig.has(r.signature)))return reject('matched-same-chart-fixed-profile-required');
   const reserves=requirements.map(q=>natal.query({mode:q.mode,from:q.from,to:q.to,externalRoots:q.externalRoots}));if(reserves.some(x=>x.status!=='checked-pattern-contact-reserve-query'))return reject('checked-pattern-reserve-required');
   let out;try{out=rows.map(r=>{const raw=bySig.get(r.signature),parts=requirements.map((q,i)=>{
    const reserve=reserves[i].rows.find(x=>x.signature===r.signature),ev=q.axes.map(axis=>r.evidence.find(e=>e.level===q.level&&e.slot===q.slot&&e.axis===axis));
    return patternPeriodCondition(raw,reserve,q,ev);
   });return {signature:r.signature,profile,parts,state:classify(parts.map(x=>x.state))};});}catch{return reject('canonical-same-chart-evidence-required');}
   const result={status:'checked-unknown-clock-pattern-timing',profile,observationUtc:timing.observationUtc,requirements,rows:out,joint:tally(out),individual:requirements.map((_,i)=>({condition:i+1,counts:tally(out.map(r=>r.parts[i]))})),...meta};
   const publicResult=structuredClone(result);trusted.set(publicResult,structuredClone({...result,binding}));return publicResult;
  }
 });
}
export function readUnknownClockPatternTimingCell(result,request){
 const r=trusted.get(result);if(!r||!request||Object.keys(request).length!==3||!['signature','profile','state'].every(k=>Object.hasOwn(request,k)))return reject('trusted-canonical-selection-required');
 const row=r.rows.find(x=>x.signature===request.signature&&x.profile===request.profile&&x.state===request.state);return row?structuredClone({status:'checked-unknown-clock-pattern-timing-cell',...row,...meta}):reject('canonical-exact-chart-required');
}
export function compareUnknownClockPatternTimingEndpoints(before,after){
 const a=trusted.get(before),b=trusted.get(after);if(!a||!b||JSON.stringify(a.binding)!==JSON.stringify(b.binding)||a.profile!==b.profile||JSON.stringify(a.requirements)!==JSON.stringify(b.requirements))return reject('trusted-same-birth-and-fixed-requirements-required');
 const bySig=new Map(b.rows.map(r=>[r.signature,r]));if(bySig.size!==a.rows.length||a.rows.some(r=>!bySig.has(r.signature)))return reject('same-whole-chart-domain-required');
 const rows=a.rows.map(r=>{const z=bySig.get(r.signature);return {signature:r.signature,before:r.state,after:z.state,changes:r.parts.map((p,i)=>{const q=z.parts[i];return {beforeState:p.state,afterState:q.state,beforeStem:p.incoming.stem,afterStem:q.incoming.stem,beforeCoverage:p.incoming.coverage,afterCoverage:q.incoming.coverage,beforeRelation:p.incoming.observedRelation,afterRelation:q.incoming.observedRelation,samePattern:JSON.stringify(p.pattern)===JSON.stringify(q.pattern),sameReserve:JSON.stringify(p.reserve)===JSON.stringify(q.reserve)};})};});
 if(rows.some(r=>r.changes.some(c=>!c.samePattern||!c.sameReserve)))return reject('same-natal-pattern-and-allocation-required');
 const byTransition={};for(const r of rows){const key=r.before+'→'+r.after;byTransition[key]=(byTransition[key]??0)+1;}
 return structuredClone({status:'compared-unknown-clock-pattern-timing-endpoints',profile:a.profile,beforeUtc:a.observationUtc,afterUtc:b.observationUtc,requirements:a.requirements,rows,byTransition,...meta});
}

// Query-wide immutable evidence for reasoning about mutually exclusive conditions.
export function readUnknownClockPatternTimingSummary(result,request){
 const r=trusted.get(result),key=q=>JSON.stringify([q.from,q.to,q.mode,q.requireReserve,q.externalRoots,q.level,q.slot,q.match,q.relation,[...q.axes].sort()]);
 if(!r||!request||Object.keys(request).length!==2||!Object.hasOwn(request,'profile')||!Object.hasOwn(request,'requirements')||request.profile!==r.profile||!Array.isArray(request.requirements)||request.requirements.length!==r.requirements.length||Array.from(request.requirements).some((q,i)=>!valid(q)||key(q)!==key(r.requirements[i])))return reject('trusted-complete-timing-query-required');
 return structuredClone({status:'checked-pattern-timing-query-summary',domain:'unknown-clock',profile:r.profile,observationUtc:r.observationUtc,requirements:r.requirements,rows:r.rows,joint:r.joint,individual:r.individual,...meta});
}
