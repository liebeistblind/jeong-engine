// Shared inference entry point for actual point-in-time and occupied-window
// mediation. Every domain is recomputed against one exact natal pair and
// declared profile; an occupied booking additionally fixes one clock path.
// Output is a structured traditional rule-model claim, not a prediction.
import {projectCommonMediation,readCommonMediationClaim} from './common-mediation-ir.mjs';
import {projectBookingCommonMediation,readBookingCommonMediationClaim} from './booking-common-mediation-read.mjs';
const shared=['birth','counterpart','parts','namingConditions','relationshipConditions'],modeFields={point:['observation','timingOptions','timingConditions'],booking:['bookingOptions','bookingIndex','clockId','bookingConditions']};
const trust=new WeakMap(),meta={countsAreProbabilities:false,trainingUsed:false,actualOutcome:'not-established',rankingAltered:false};
const reject=reason=>({status:'rejected',reason,...meta}),withheld=reason=>({status:'withheld',reason,...meta});
export function projectMediationReasoningBundle(input){
 if(!input||typeof input!=='object'||!Object.hasOwn(modeFields,input.mode)||Array.isArray(input))return withheld('explicit-point-or-booking-mode-required');
 const mode=input.mode,keys=Object.keys(input);if(!keys.every(k=>k==='mode'||shared.includes(k)||modeFields[mode].includes(k)))return withheld('mixed-or-unsupported-mode-input');
 let p;try{const {mode:_,...args}=structuredClone(input);p=mode==='point'?projectCommonMediation(args):projectBookingCommonMediation(args);}catch{return withheld('checked-domain-required');}
 if(p?.status!==(mode==='point'?'checked-common-mediation-projection':'checked-booking-common-mediation-projection'))return {...withheld(p?.reason??'checked-domain-required'),mode,clockAlternatives:p?.alternatives??[],selectedClock:p?.selectedClock??null};
 const canonical={status:'checked-mediation-reasoning-bundle',kind:'Jeong-mediation-reasoning-ir-v0',mode,projection:p,...meta};
 const out=structuredClone(canonical);trust.set(out,{mode,projection:p});return out;
}
export function readMediationReasoningClaim(bundle,request){
 const t=trust.get(bundle);if(!t||!request||typeof request!=='object'||Object.keys(request).length!==2||!Object.hasOwn(request,'mode')||!Object.hasOwn(request,'claim')||request.mode!==t.mode||!request.claim)return reject('trusted-same-mode-claim-required');
 const x=t.mode==='point'?readCommonMediationClaim(t.projection,request.claim):readBookingCommonMediationClaim(t.projection,request.claim);
 if(x.status!==(t.mode==='point'?'checked-canonical-mediation-claim':'checked-canonical-booking-mediation-claim'))return x;
 return structuredClone({status:'checked-canonical-mediation-reasoning-claim',mode:t.mode,claim:x,...meta});
}
