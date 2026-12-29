import {natalRecordedMinuteDomainFor,hiddenStemsFor,seasonalPhaseFor} from './index.mjs';
import {climateSignMembership} from './natal-climate-observation.mjs';
import {proposedClimateVector} from './natal-climate-vector.mjs';
import {rootExposureFromBasics} from './natal-root-exposure.mjs';
import {structuralStrength} from './natal-structural-strength.mjs';
import {modelSensitivity} from './natal-strength-profile-sensitivity.mjs';
const positions=['year','month','day','hour'],fields=['stem','branch'];
const meta={selectedBirthSecond:null,countsAreProbabilities:false,actualOutcome:'not-established'},withheld=reason=>({status:'withheld',reason,...meta});
export function recordedMinutePhysicalModelsFor(birth){
 const d=natalRecordedMinuteDomainFor(birth);if(d.status!=='checked-recorded-minute-domain')return withheld(d.reason);
 try{
  const unique=[...new Map(d.rows.map(r=>[r.signature,r.pillars])).entries()];
  const rows=unique.map(([signature,p])=>{
   const slots=positions.flatMap(position=>fields.map(axis=>({position,axis,sign:p[position][axis],status:'checked',...climateSignMembership(axis,p[position][axis])})));
   const vector=proposedClimateVector({slots});
   const roots=rootExposureFromBasics(positions.map(position=>({position,stem:{stem:p[position].stem,element:p[position].stemElement,polarity:p[position].stemPolarity},branch:{branch:p[position].branch,element:p[position].branchElement},hiddenStems:hiddenStemsFor(p[position].branch)})),{hiddenStemsFor});
   const baseline=structuralStrength({},roots,seasonalPhaseFor(p.day.stem,p.month.branch)),models=modelSensitivity(baseline);
   return {signature,vector,baseline,modelSensitivity:models};
  });
  if(rows.some(x=>x.vector.status!=='modeled'||!x.baseline.result||!x.modelSensitivity.results?.length))return withheld('checked-physical-models-required');
  return {status:'checked-recorded-minute-physical-models',...meta,candidateCount:rows.length,rows};
 }catch{return withheld('checked-physical-models-required');}
}
