// Private IR boundary: canonical query result is kept separately from its
// mutable presentation copy. An explicitly inspected birth offset is a
// hypothetical witness only, never an inferred birth time.
import {valid as validPatternCondition} from './pattern-period-evidence.mjs';
import {prepareRecordedMinutePatternBooking} from './pattern-recorded-minute-booking.mjs';
const trusted=new WeakMap(),meta={selectedBirthSecond:null,selectedClock:null,countsAreProbabilities:false,actualPattern:'not-established',actualPeriodEffect:'not-established',actualUsefulGod:'not-established',actualContactEffect:'not-established',rankingAltered:false};
const reject=reason=>({status:'withheld',reason,...meta});
export function prepareCanonicalPatternBooking(birth,options){
 let b,o,model;try{b=structuredClone(birth);o=structuredClone(options??{});model=prepareRecordedMinutePatternBooking(b,o);}catch{return reject('checked-booking-source-required');}
 if(model.status!=='prepared-recorded-minute-pattern-booking')return reject(model.reason);
 function retain(r){
  if(!['compared-recorded-minute-pattern-booking','conditional-clocks','compared-same-birth-pattern-across-bookings'].includes(r?.status))return reject(r?.reason??'checked-booking-result-required');
  const out=structuredClone(r);trusted.set(out,structuredClone(r));return out;
 }
 return Object.freeze({status:'prepared-canonical-pattern-booking',profiles:model.profiles.slice(),...meta,
  query(index,conditions,options){try{return retain(model.query(index,structuredClone(conditions),structuredClone(options??{})));}catch{return reject('checked-booking-condition-required');}},
  queryAcross(bookings,options){try{return retain(model.queryAcross(structuredClone(bookings),structuredClone(options??{})));}catch{return reject('checked-booking-condition-required');}}
 });
}
export function readCanonicalPatternBookingWitness(result,request){
 const r=trusted.get(result);
 if(!r||!request||Array.isArray(request)||Object.keys(request).length!==3||!['offsetMs','signature','alternative'].every(k=>Object.hasOwn(request,k)))return reject('trusted-booking-witness-required');
 let row=r;
 if(r.status==='conditional-clocks'){
  if(typeof request.alternative!=='string')return reject('explicit-clock-alternative-required');
  const a=r.alternatives.find(x=>x.id===request.alternative&&x.status==='calendar-checked');row=a?.window;
 }else if(request.alternative!==null)return reject('unexpected-clock-alternative');
 if(row?.status!=='compared-recorded-minute-pattern-booking')return reject('canonical-occupied-window-required');
 const w=row.hypotheticalWitness;
 if(!w||w.offsetMs!==request.offsetMs||w.signature!==request.signature||!Number.isSafeInteger(request.offsetMs)||request.offsetMs<0||request.offsetMs>=60000)return reject('exact-explicit-hypothetical-offset-required');
 return structuredClone({status:'checked-canonical-pattern-booking-witness',profile:row.profile,elapsedMs:row.elapsedMs,requirements:row.conditions,alternative:request.alternative,witness:w,...meta});
}
export function readCanonicalPatternBookingCohort(result,request){
 const r=trusted.get(result);
 if(r?.status!=='compared-same-birth-pattern-across-bookings'||!request||Object.keys(request).length!==4||!['signature','startOffsetMs','endOffsetExclusiveMs','state'].every(k=>Object.hasOwn(request,k)))return reject('canonical-cross-booking-cohort-required');
 const x=r.cohorts.find(c=>c.signature===request.signature&&c.startOffsetMs===request.startOffsetMs&&c.endOffsetExclusiveMs===request.endOffsetExclusiveMs&&c.state===request.state);
 if(!x)return reject('exact-cross-booking-cohort-required');
 return structuredClone({status:'checked-canonical-pattern-booking-cohort',profile:r.profile,cohort:x,individual:r.individual,joint:r.joint,...meta});
}

// Canonical full cross-booking domain with explicit ordered threshold
// requests; ordinary summary objects are not a trusted birth-offset proof.
export function readCanonicalPatternBookingCrossSummary(result,request){
 const r=trusted.get(result);if(r?.status!=='compared-same-birth-pattern-across-bookings'||!request||Object.keys(request).length!==2||request.profile!==r.profile||!Array.isArray(request.bookings)||request.bookings.length!==r.bookingCriteria?.length||!Array.isArray(r.conditionCohorts))return reject('trusted-complete-cross-booking-domain-required');
 const key=q=>JSON.stringify([q.from,q.to,q.mode,q.requireReserve,q.externalRoots,q.level,q.slot,q.match,q.relation,[...q.axes].sort()]);
 const criteria=b=>[b.index,b.alternative||null,b.minimumMs,b.minimumContinuousMs??0,b.conditions.map(key)];
 if(Array.from(request.bookings).some((b,i)=>!b||!Array.isArray(b.conditions)||Array.from(b.conditions).some(q=>!validPatternCondition(q))||JSON.stringify(criteria(b))!==JSON.stringify(criteria(r.bookingCriteria[i]))))return reject('canonical-booking-criteria-required');
 const {profile,birthOffsets,bookingCriteria,individual,joint,cohorts,conditionCohorts}=r;return structuredClone({status:'checked-canonical-pattern-booking-cross-summary',profile,birthOffsets,bookingCriteria,individual,joint,cohorts,conditionCohorts,...meta});
}
