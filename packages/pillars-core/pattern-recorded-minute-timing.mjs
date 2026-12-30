// Private P4 bridge: actual incoming-period source, fixed recorded birth minute,
// retained monthly-candidate pair, explicit allocation and direction model.
// No final pattern, useful-god selection, actual contact effect or prediction.
import {preparePatternContactReserve} from './pattern-contact-reserve.mjs';
import {prepareRecordedMinuteTimingDirection,readRecordedMinuteTimingDirectionCell} from './recorded-minute-timing-direction.mjs';
import {intersectRecordedMinuteDirectedSlices} from './recorded-minute-directed-slice-coverage.mjs';
import {states,meta,reject,classify,valid,patternPeriodCondition} from './pattern-period-evidence.mjs';
const trusted=new WeakMap();
function duration(rows){
 const sorted=[...rows].sort((a,b)=>Date.parse(a.startUtc)-Date.parse(b.startUtc));
 const result=Object.fromEntries(states.map(s=>[s,{totalMs:0,longestMs:0}]));
 let prev=null,run=0,last=null;
 for(const row of sorted){
  const a=Date.parse(row.startUtc),b=Date.parse(row.endExclusiveUtc);
  if(!Number.isSafeInteger(a)||!Number.isSafeInteger(b)||a>=b||b-a!==row.elapsedMs||prev!==null&&prev!==a)throw Error('invalid exact birth partition');
  prev=b;run=last===row.state?run+row.elapsedMs:row.elapsedMs;last=row.state;
  result[row.state].totalMs+=row.elapsedMs;result[row.state].longestMs=Math.max(result[row.state].longestMs,run);
 }
 if(Object.values(result).reduce((n,r)=>n+r.totalMs,0)!==60000)throw Error('incomplete recorded minute');
 return result;
}
export function prepareRecordedMinutePatternTiming(birth,observation,options={}){
 let b,o,opts,natal,timing;
 try{b=structuredClone(birth);o=structuredClone(observation);opts=structuredClone(options);natal=preparePatternContactReserve(b);timing=prepareRecordedMinuteTimingDirection(b,o,opts);}catch{return reject('checked-recorded-minute-and-observation-required');}
 if(natal.status!=='prepared-pattern-contact-reserve'||natal.basis!=='recorded-minute'||timing.status!=='prepared-recorded-minute-timing-direction')return reject('complete-recorded-minute-pattern-and-period-domain-required');
 const binding={birth:{birthDate:b.birthDate,birthTime:b.birthTime,zone:b.zone??'Asia/Seoul',dayRule:b.dayRule??'midnight',fold:b.fold??'',birthLongitude:b.birthLongitude??null,daeunSex:b.daeunSex??null},direction:opts.direction??'',observationZone:o.zone??b.zone??'Asia/Seoul',timeMode:timing.timeMode};
 const n=natal.overview(),bySig=new Map(n.rows.map(r=>[r.signature,r]));if(bySig.size!==timing.candidateCount)return reject('matched-natal-domain-required');
 return Object.freeze({status:'prepared-recorded-minute-pattern-timing',candidateCount:timing.candidateCount,sliceCount:timing.sliceCount,observationUtc:timing.observationUtc,...meta,
  query({profile,requirements}={}){
   if(!Array.isArray(requirements)||!requirements.length||requirements.length>3||Array.from(requirements).some(q=>!valid(q))||new Set(requirements.map(q=>JSON.stringify([q.from,q.to,q.mode,q.requireReserve,q.externalRoots,q.level,q.slot,q.match,q.relation,[...q.axes].sort()]))).size!==requirements.length)return reject('distinct-checked-pattern-period-conditions-required');
   // Union the exact actual incoming-source axes; all conditions later use
   // the same canonical recorded-minute slice and fixed weight profile.
   const requested=[...new Map(requirements.flatMap(q=>q.axes.map(axis=>({level:q.level,slot:q.slot,axis}))).map(q=>[JSON.stringify(q),q])).values()];
   if(requested.length>6)return reject('maximum-six-distinct-period-axis-observations');
   const t=timing.query(requested);if(t.status!=='checked-recorded-minute-timing-direction')return reject(t.reason);
   // Coverage shape is independent of the presentation; find canonical state
   // by testing exactly the finite state domain. Readback rejects copy/forgery.
   const reserves=requirements.map(q=>natal.query({mode:q.mode,from:q.from,to:q.to,externalRoots:q.externalRoots}));
   if(reserves.some(r=>r.status!=='checked-pattern-contact-reserve-query'))return reject('checked-pattern-reserve-required');
   const rs=reserves.map(r=>new Map(r.rows.map(x=>[x.signature,x])));
   let rows;
   try{
    rows=t.slices.map(s=>{
     const source=states.map(state=>readRecordedMinuteTimingDirectionCell(t,{sliceId:s.sliceId,signature:s.signature,profile,state})).find(x=>x.status==='checked-recorded-minute-timing-direction-cell');
     const raw=bySig.get(s.signature);if(!source||!raw)throw Error('canonical-fixed-profile-slice-required');
     const parts=requirements.map((q,i)=>{
      const reserve=rs[i].get(s.signature);if(!reserve)throw Error('missing-same-chart-reserve');
      const ev=q.axes.map(axis=>source.evidence.find(e=>e.level===q.level&&e.slot===q.slot&&e.axis===axis));
      return patternPeriodCondition(raw,reserve,q,ev);
     });
     return {sliceId:s.sliceId,signature:s.signature,startUtc:s.startUtc,endExclusiveUtc:s.endExclusiveUtc,elapsedMs:s.elapsedMs,profile,daeun:s.daeun,parts,state:classify(parts.map(p=>p.state))};
    });
    const joint=duration(rows),individual=requirements.map((q,i)=>({condition:i+1,coverage:duration(rows.map(r=>({...r,state:r.parts[i].state})))}));
    const out={status:'checked-recorded-minute-pattern-timing',profile,observationUtc:timing.observationUtc,requirements,rows,joint,individual,...meta};
    const publicResult=structuredClone(out);trusted.set(publicResult,structuredClone({...out,binding}));return publicResult;
   }catch{return reject('canonical-same-slice-evidence-required');}
  }
 });
}
export function readRecordedMinutePatternTimingCell(result,request){
 const r=trusted.get(result);if(!r||!request||Object.keys(request).length!==4||!['sliceId','signature','profile','state'].every(k=>Object.hasOwn(request,k)))return reject('trusted-result-and-canonical-selection-required');
 const {sliceId,signature,profile,state}=request;
 const row=r.rows.find(x=>x.sliceId===sliceId&&x.signature===signature&&x.profile===profile&&x.state===state);
 return row?structuredClone({status:'checked-recorded-minute-pattern-timing-cell',...row,...meta}):reject('canonical-exact-slice-required');
}

export function compareRecordedMinutePatternTimingEndpoints(before,after){
 const a=trusted.get(before),b=trusted.get(after);if(!a||!b||JSON.stringify(a.binding)!==JSON.stringify(b.binding)||a.profile!==b.profile||JSON.stringify(a.requirements)!==JSON.stringify(b.requirements))return reject('trusted-same-birth-and-fixed-requirements-required');
 const x=intersectRecordedMinuteDirectedSlices(a.rows,b.rows,a.rows[0].startUtc,a.rows.at(-1).endExclusiveUtc);if(x.status!=='checked-directed-slice-minute-intersection')return reject(x.reason);
 const rows=x.rows.map(r=>{const m=a.rows.find(x=>x.sliceId===r.beforeSliceId),n=b.rows.find(x=>x.sliceId===r.afterSliceId);return {...r,changes:m.parts.map((p,i)=>{const q=n.parts[i];return {beforeState:p.state,afterState:q.state,beforePeriod:p.incoming.pillar,afterPeriod:q.incoming.pillar,beforeStem:p.incoming.stem,afterStem:q.incoming.stem,beforeCoverage:p.incoming.coverage,afterCoverage:q.incoming.coverage,beforeRelation:p.incoming.observedRelation,afterRelation:q.incoming.observedRelation,beforeDirection:p.direction.axes.map(x=>x.state),afterDirection:q.direction.axes.map(x=>x.state),samePattern:JSON.stringify(p.pattern)===JSON.stringify(q.pattern),sameReserve:JSON.stringify(p.reserve)===JSON.stringify(q.reserve)};})};});
 if(rows.some(r=>r.changes.some(c=>!c.samePattern||!c.sameReserve)))return reject('same-natal-pattern-and-allocation-required');
 return structuredClone({status:'compared-recorded-minute-pattern-timing-endpoints',profile:a.profile,beforeUtc:a.observationUtc,afterUtc:b.observationUtc,requirements:a.requirements,rows,byTransition:x.byTransition,elapsedMs:60000,...meta});
}

// Query-wide immutable evidence for reasoning about mutually exclusive conditions.
export function readRecordedMinutePatternTimingSummary(result,request){
 const r=trusted.get(result),key=q=>JSON.stringify([q.from,q.to,q.mode,q.requireReserve,q.externalRoots,q.level,q.slot,q.match,q.relation,[...q.axes].sort()]);
 if(!r||!request||Object.keys(request).length!==2||!Object.hasOwn(request,'profile')||!Object.hasOwn(request,'requirements')||request.profile!==r.profile||!Array.isArray(request.requirements)||request.requirements.length!==r.requirements.length||Array.from(request.requirements).some((q,i)=>!valid(q)||key(q)!==key(r.requirements[i])))return reject('trusted-complete-timing-query-required');
 return structuredClone({status:'checked-pattern-timing-query-summary',domain:'recorded-minute',profile:r.profile,observationUtc:r.observationUtc,requirements:r.requirements,rows:r.rows,joint:r.joint,individual:r.individual,...meta});
}
