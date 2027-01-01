// One explicit rule-inference session for the four independent features.
// Reuse prepared actual chart domains during multiple questions. This
// facade never learns or selects outcomes, any birth second or rankings.
import {prepareRecordedMinutePatternTiming} from './pattern-recorded-minute-timing.mjs';
import {preparePatternNamingDirection} from './pattern-naming-direction.mjs';
import {prepareCanonicalPatternBooking} from './pattern-booking-canonical.mjs';
import {preparePatternRelationshipDirection} from './pattern-relationship-direction.mjs';
import {explainFourFeatureMinute} from './four-feature-explanation.mjs';
import {STRENGTH_MODELS} from './index.mjs';
const meta={schema:'jeong-common-inference-session@1',actualEventEffect:'not-established',predictionAccuracy:'not-established',trainedModel:false,selectedBirthSecond:null,countsAreProbabilities:false,rankingAltered:false,temperatureAltered:false},fail=reason=>({status:'withheld',reason,...meta}),own=(o,keys)=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length===keys.length&&keys.every(k=>Object.hasOwn(o,k));
const yes=(p,status)=>p?.status===status;
// Per-session bounded cache of exact, privately held canonical query
// objects, never shared across people/sessions. Unsupported JS values
// bypass caching rather than aliasing a different request.
function cacheKey(v){
 let nodes=0;const valid=(x,depth=0)=>{if(++nodes>1024||depth>12)return false;if(x===null||typeof x==='boolean'||typeof x==='number'&&Number.isFinite(x))return true;if(typeof x==='string')return x.length<=4096;if(!x||typeof x!=='object')return false;if(Array.isArray(x))return x.length<=64&&Object.keys(x).length===x.length&&Array.from({length:x.length},(_,i)=>Object.hasOwn(x,i)&&valid(x[i],depth+1)).every(Boolean);return Object.getPrototypeOf(x)===Object.prototype&&Object.keys(x).length<=64&&Object.values(x).every(v=>valid(v,depth+1));};
 try{return valid(v)?JSON.stringify(v):null;}catch{return null;}
}
function canonicalCache(size=8){
 const map=new Map();
 return (request,compute)=>{
  const k=cacheKey(request);if(k!==null&&map.has(k)){const v=map.get(k);map.delete(k);map.set(k,v);return v;}
  const result=compute();if(k!==null&&result?.result?.status!=='withheld'){map.set(k,result);if(map.size>size)map.delete(map.keys().next().value);}return result;
 };
}

export function prepareCommonInferenceSession(input){
 try{
  if(!own(input,['birth','counterpart','observation','bookingOptions','nameParts','relationshipOwner','daeunDirection'])||!['A','B'].includes(input.relationshipOwner)||!['','forward','reverse','birth-rule'].includes(input.daeunDirection)||!input.birth?.birthTime)return fail('explicit-complete-common-session-input-required');
  const b=structuredClone(input.birth),other=structuredClone(input.counterpart),observation=structuredClone(input.observation),options=structuredClone(input.bookingOptions),names=structuredClone(input.nameParts),owner=input.relationshipOwner,direction=input.daeunDirection;
  // Use one identical explicit direction policy for recorded Daeun in
  // both Fortune and Date Selection, not separate or inferred defaults.
  if(Object.hasOwn(b,'daeunDirection')&&b.daeunDirection!==direction)return fail('conflicting-daeun-direction-policy');
  if(direction==='birth-rule'&&!['male','female'].includes(b.daeunSex)||direction===''&&['male','female'].includes(b.daeunSex))return fail('explicit-consistent-daeun-birth-rule-required');
  const birth={...b,daeunDirection:direction},timing=prepareRecordedMinutePatternTiming(birth,observation,{direction}),naming=preparePatternNamingDirection(birth,names),booking=prepareCanonicalPatternBooking(birth,options),relationship=owner==='A'?preparePatternRelationshipDirection(birth,other):preparePatternRelationshipDirection(other,birth);
  if(!yes(timing,'prepared-recorded-minute-pattern-timing')||!yes(naming,'prepared-pattern-naming-direction')||!yes(booking,'prepared-canonical-pattern-booking')||!yes(relationship,'prepared-pattern-relationship-direction'))return fail('complete-independent-feature-preparation-required');
  const profiles=STRENGTH_MODELS.map(x=>x.id).filter(p=>naming.profiles.includes(p)&&booking.profiles.includes(p));
  if(!profiles.length)return fail('shared-explicit-strength-profile-required');
  const caches={timing:canonicalCache(),naming:canonicalCache(),booking:canonicalCache(),relationship:canonicalCache()};
  const prepared=Object.freeze({status:'prepared-common-inference-session',...meta,profiles:Object.freeze([...profiles]),relationshipOwner:owner,
   query(request){
    if(!own(request,['profile','timingRequirements','nameRequirements','bookings','relationshipRequirements'])||!profiles.includes(request.profile))return fail('explicit-canonical-common-question-required');
    try{
     const q=structuredClone(request),profile=q.profile,wrap=(engine,requirements)=>{const request={profile,requirements};return {request,result:engine.query(request)};};
     const timed=caches.timing({profile,requirements:q.timingRequirements},()=>wrap(timing,q.timingRequirements)),named=caches.naming({profile,requirements:q.nameRequirements},()=>wrap(naming,q.nameRequirements)),planned=caches.booking({profile,bookings:q.bookings},()=>({request:{profile,bookings:q.bookings},result:booking.queryAcross(q.bookings,{profile})})),related={...caches.relationship({profile,requirements:q.relationshipRequirements},()=>wrap(relationship,q.relationshipRequirements)),owner};
     if([timed,named,planned,related].some(a=>a.result?.status==='withheld'))return fail('one-or-more-feature-questions-withheld');
     const explanation=explainFourFeatureMinute({timing:timed,naming:named,booking:planned,relationship:related});
     if(explanation.status!=='checked-four-feature-explanation')return fail(explanation.reason);
     return structuredClone({status:'checked-common-inference-session-query',...meta,profile,relationshipOwner:owner,explanation});
    }catch{return fail('complete-common-question-required');}
   }});
  return prepared;
 }catch{return fail('complete-common-session-preparation-required');}
}
