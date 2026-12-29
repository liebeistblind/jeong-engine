// Private G4 bridge from checked climate/strength models to directional
// compatibility. No useful-god selection, global rank, or historical claim.
import {natalClimateVectorPossibilitiesFor,natalStructuralStrengthPossibilitiesFor,tenGodFor} from './index.mjs';
import {climateSignMembership} from './natal-climate-observation.mjs';
import {prepareOuterInnerEvidence} from './outer-inner-evidence.mjs';
import {recordedMinutePhysicalModelsFor} from './recorded-minute-direction-basis.mjs';
const stems='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' '),axes=['thermal','moisture','structure','disease-remedy','mediation'];
const meta={actualUsefulGod:'not-established',historicalRulesVerified:false,countsAreProbabilities:false,scoreOrRank:null};
const reject=reason=>({status:'withheld',reason,...meta});
const units={warm:1,cold:-1,moist:1,dry:-1};
const supportive=new Set(['peer','rival','indirect-resource','direct-resource']);
const direction=(before,delta)=>{if(!Number.isInteger(before))return {state:'withheld',before:null,delta,after:null};
 const after=before+delta;return {before,delta,after,state:Math.abs(after)<Math.abs(before)?'supports':Math.abs(after)>Math.abs(before)?'opposes':'neutral'};};
function structural(value,dayStem,stem){
 const dayRole=tenGodFor(dayStem,stem)?.id;
 if(!dayRole||!value||!Number.isInteger(value.numerator))return {state:'withheld',dayRole:dayRole??null,numerator:null,denominator:null};
 const family=supportive.has(dayRole)?'support-family':'outflow-or-restraint';
 const state=value.middleBand?'not-directional':value.numerator>0?(supportive.has(dayRole)?'opposes':'supports'):(supportive.has(dayRole)?'supports':'opposes');
 return {state,dayRole,family,numerator:value.numerator,denominator:value.denominator,grade:value.grade,middleBand:value.middleBand};
}
const stateNames=['supports','opposes','neutral','not-directional','withheld'];
function stemRow(row,stem){
 const membership=climateSignMembership('stem',stem),climate=row.vector.result;
 const thermal=direction(climate?.T,units[membership.thermal]??0),moisture=direction(climate?.M,units[membership.moisture]??0);
 const structure=structural(row.strength.result,row.outer.dayStem,stem);
 const visible=row.outer.positions.filter(p=>p.visibleStem===stem).map(p=>({id:p.visibleWitness,dayReference:p.dayReference}));
 const hidden=row.outer.positions.flatMap(p=>p.hidden.filter(h=>h.stem===stem).map(h=>({id:h.witness,role:h.role,branch:p.branch})));
 const trial={thermal,moisture,structure,'disease-remedy':{state:'withheld',reason:'no-verified-disease-remedy-rule'},mediation:{state:'withheld',reason:'no-verified-mediation-rule'}};
 const supported=axes.filter(a=>trial[a].state==='supports'),opposed=axes.filter(a=>trial[a].state==='opposes');
 return {stem,visible,hidden,axes:trial,supported,opposed,conflict:supported.length>0&&opposed.length>0};
}
export function prepareMultiAxisDirection(birth,{basis='standard'}={}){
 const o=prepareOuterInnerEvidence(birth,{basis});if(o.status!=='prepared-outer-inner-evidence')return reject(o.reason);
 const outer=o.overview().rows;let c,s;
 if(basis==='recorded-minute'){
  const model=recordedMinutePhysicalModelsFor(birth);if(model.status!=='checked-recorded-minute-physical-models')return reject(model.reason);c=model.rows;s=model.rows;
 }else if(basis==='standard'){
  const climate=natalClimateVectorPossibilitiesFor(birth),strength=natalStructuralStrengthPossibilitiesFor(birth);
  c=climate.candidates??[{signature:outer[0].signature,vector:climate.baseline}];s=strength.candidates??[{signature:outer[0].signature,baseline:strength.baseline.baseline}];
 }else return reject('supported-chart-basis-required');
 const a=new Map(c.map(x=>[x.signature,x.vector])),b=new Map(s.map(x=>[x.signature,x.baseline]));
 if(c.length!==outer.length||s.length!==outer.length||a.size!==outer.length||b.size!==outer.length||outer.some(x=>!a.has(x.signature)||!b.has(x.signature)))return reject('candidate-domains-disagree');
 const rows=outer.map(x=>({signature:x.signature,dayStem:x.dayStem,vector:a.get(x.signature),strength:b.get(x.signature),outer:x}));
 if(rows.some(r=>!r.vector||!r.strength))return reject('candidate-model-evidence-unavailable');
 const evals=rows.map(r=>({signature:r.signature,dayStem:r.dayStem,stems:stems.map(x=>stemRow(r,x))}));
 return Object.freeze({status:'prepared-multi-axis-direction',candidateCount:rows.length,...meta,
  overview(){return structuredClone({status:'checked-multi-axis-direction',candidateCount:rows.length,rows:evals,...meta});},
  query({stem,requirements}={}){
   if(!stems.includes(stem)||!Array.isArray(requirements)||!requirements.length||requirements.length>axes.length||requirements.some(a=>!axes.includes(a))||new Set(requirements).size!==requirements.length)return reject('distinct-supported-axes-required');
   const results=evals.map(row=>{
    const e=row.stems.find(x=>x.stem===stem);const states=requirements.map(a=>e.axes[a].state);
    // Opposition is a checked incompatibility; absent or non-directional
    // evidence may not be treated as a checked negative.
    const status=states.includes('opposes')?'opposed':states.every(x=>x==='supports')?'joint-support':states.some(x=>x==='withheld'||x==='not-directional')?'unresolved':'not-joint';
    return {signature:row.signature,status,states,visible:e.visible,hidden:e.hidden};
   });
   const individual=requirements.map((axis,i)=>({axis,byState:Object.fromEntries(stateNames.map(state=>[state,results.filter(r=>r.states[i]===state).length]))}));
   return structuredClone({status:'conditional-multi-axis-direction',stem,requirements,candidateCount:rows.length,individual,joint:results.filter(r=>r.status==='joint-support').length,opposed:results.filter(r=>r.status==='opposed').length,unresolved:results.filter(r=>r.status==='unresolved').length,notJoint:results.filter(r=>r.status==='not-joint').length,rows:results,...meta});
  }
 });
}
