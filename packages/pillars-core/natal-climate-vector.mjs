import {climateSignMembership} from './natal-climate-observation.mjs';
// Proposed model: a symbolic climate vector, not measured temperature or clinical advice.
// Versioned policy; season weights are an experimental design choice, not an attested numeric rule.
export const CLIMATE_VECTOR_PROFILE = 'jeong-climate-vector-beta@1';
const axisValue = Object.freeze({warm:1,cold:-1,moist:1,dry:-1});
const positions=['year','month','day','hour'];
const fields=['stem','branch'];
const ids=positions.flatMap(p=>fields.map(f=>p+'/'+f));
export const PROPOSED_SEASONAL_WEIGHT=2;
function pair(thermal,moisture,weight=1) {
 return {T:(axisValue[thermal]??0)*weight,M:(axisValue[moisture]??0)*weight};
}
function add(a,b){return {T:a.T+b.T,M:a.M+b.M};}
export function classifyVector(T,M){
 if(!Number.isInteger(T)||!Number.isInteger(M))throw new TypeError('integer symbolic vector required');
 const distance=Math.abs(T)+Math.abs(M);
 return {T,M,distance,band:distance<=6?'mild':distance<=12?'elevated':'extreme'};
}
/** Input is the confirmed natal observation; preserve each distinct physical witness.
 * Withheld signs never become neutral zero or probabilities; report known subtotal only.
 * No inference about effective roots or usable balancing signs yet.
 */
export function proposedClimateVector(observation){
 if(!observation||!Array.isArray(observation.slots))throw new TypeError('natal observations required');
 const map=new Map();
 for(const slot of observation.slots) {
  const id=slot.position+'/'+slot.axis;
  if(!ids.includes(id)||map.has(id))throw new TypeError('invalid/duplicate physical witness');
  if(slot.status!=='checked'&&slot.status!=='withheld')throw new TypeError('invalid witness status');
  if(slot.status==='checked'&&(!slot.sign||![null,'cold','warm'].includes(slot.thermal)||![null,'dry','moist'].includes(slot.moisture)))throw new TypeError('invalid membership');
  map.set(id,slot);
 }
 const contributions=ids.map(id=>{
  const slot=map.get(id);
  return slot?.status==='checked'?{id,sign:slot.sign,status:'checked',vector:pair(slot.thermal,slot.moisture)}
   :{id,sign:null,status:'withheld',vector:null};
 });
 const seasonalWitness=map.get('month/branch');
 const baseline=seasonalWitness?.status==='checked'?{id:'season/month/branch',sourceWitness:'month/branch',sign:seasonalWitness.sign,status:'checked',vector:pair(seasonalWitness.thermal,seasonalWitness.moisture,PROPOSED_SEASONAL_WEIGHT)}
  :{id:'season/month/branch',sourceWitness:'month/branch',sign:null,status:'withheld',vector:null};
 const visibleSubtotal=contributions.reduce((sum,w)=>w.vector?add(sum,w.vector):sum,{T:0,M:0});
 const withheld=contributions.filter(w=>!w.vector).map(w=>w.id);
 const vector=withheld.length||!baseline.vector?null:add(visibleSubtotal,baseline.vector);
 return {profile:CLIMATE_VECTOR_PROFILE,evidenceStatus:'proposed',status:vector?'modeled':'withheld',
  seasonalWeight:PROPOSED_SEASONAL_WEIGHT,baseline,contributions,visibleSubtotal,withheld,
  result:vector?classifyVector(vector.T,vector.M):null,
  reasonTrace:{weightPolicy:'seasonal context is separate from physical sign contributions',reason:vector?null:'incomplete physical chart',effectiveBalancingSign:'not-modeled',empiricalPrediction:'not-established'}};
}

/** Transform a finite, feasible whole-chart recorded-clock coverage into joint vector outcomes. */
export function climateVectorsFromClockCoverage(baseline,coverage){
 const map=new Map();
 for(const window of coverage.hourWindows){
  const p=window.pillars;
  const signature=positions.map(k=>p[k].pillar).join('|');
  if(!map.has(signature)){
   const slots=positions.flatMap(position=>fields.map(axis=>({
    position,axis,sign:p[position][axis],status:'checked',...climateSignMembership(axis,p[position][axis])
   })));
   map.set(signature,{signature,vector:proposedClimateVector({slots}),recordedClockWindows:[]});
  }
  map.get(signature).recordedClockWindows.push({first:window.first,last:window.last,fold:window.fold,offsetSeconds:window.offsetSeconds});
 }
 const candidates=[...map.values()];
 const outcomes=new Map();
 for(const c of candidates){
  const {T,M,distance,band}=c.vector.result;
  const key=`${T}|${M}`;
  if(!outcomes.has(key))outcomes.set(key,{T,M,distance,band,chartSignatures:[]});
  outcomes.get(key).chartSignatures.push(c.signature);
 }
 return {profile:CLIMATE_VECTOR_PROFILE,mode:'possible-recorded-minute-charts',baseline,
  clockBasis:coverage.clockBasis,validClockLabels:coverage.validLabels,clockOccurrences:coverage.occurrences,
  status:candidates.length?'candidate-set':'withheld',candidates,outcomes:[...outcomes.values()],
  reasonTrace:{selection:'none',weighting:'none',scope:'feasible recorded-minute charts, not birth probabilities or continuous unrecorded seconds'}};
}
