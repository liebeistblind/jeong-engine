// Separate chart uncertainty from the explicitly proposed strength profiles.
// A compatible cell must satisfy its full condition set on one chart and
// one weighting profile. No useful-god allocation or ranking is established.
import {prepareMultiAxisDirection as direction} from './multi-axis-direction.mjs';
import {recordedMinutePhysicalModelsFor} from './recorded-minute-direction-basis.mjs';
import {natalStructuralStrengthPossibilitiesFor,STRENGTH_MODELS} from './index.mjs';
const axes=['thermal','moisture','structure','disease-remedy','mediation'],stems='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' '),supportive=new Set(['peer','rival','indirect-resource','direct-resource']);
const statusNames=['joint-support','opposed','unresolved','not-joint'];
const meta={actualUsefulGod:'not-established',historicalRulesVerified:false,countsAreProbabilities:false,scoreOrRank:null};
const rejected=reason=>({status:'withheld',reason,...meta});
const status=states=>states.includes('opposes')?'opposed':states.every(x=>x==='supports')?'joint-support':states.some(x=>x==='withheld'||x==='not-directional')?'unresolved':'not-joint';
function structure(r,role){
 if(!r||!Number.isInteger(r.numerator)||!role)return {state:'withheld',numerator:null,denominator:null};
 return {state:r.middleBand?'not-directional':r.numerator>0?(supportive.has(role)?'opposes':'supports'):(supportive.has(role)?'supports':'opposes'),numerator:r.numerator,denominator:r.denominator,grade:r.grade,middleBand:r.middleBand};
}
function counts(rows){return Object.fromEntries(statusNames.map(s=>[s,rows.filter(r=>r.status===s).length]));}
function summary(rows){const states=[...new Set(rows.map(r=>r.status))];return {state:states.length===1?'stable':'varies',states,counts:counts(rows)};}
export function prepareMultiAxisProfileSensitivity(birth,{basis='standard'}={}){
 const prepared=direction(birth,{basis});if(prepared.status!=='prepared-multi-axis-direction')return rejected(prepared.reason);
 const chartRows=prepared.overview().rows;let candidates;
 if(basis==='recorded-minute'){
  const m=recordedMinutePhysicalModelsFor(birth);if(m.status!=='checked-recorded-minute-physical-models')return rejected(m.reason);candidates=m.rows;
 }else if(basis==='standard'){
  const s=natalStructuralStrengthPossibilitiesFor(birth);candidates=s.candidates??[{signature:chartRows[0].signature,modelSensitivity:s.baseline.modelSensitivity}];
 }else return rejected('supported-chart-basis-required');
 const byChart=new Map(candidates.map(c=>[c.signature,c.modelSensitivity]));
 const profiles=STRENGTH_MODELS.map(x=>x.id);
 if(candidates.length!==chartRows.length||byChart.size!==chartRows.length||chartRows.some(c=>!byChart.has(c.signature)))return rejected('candidate-profile-domains-disagree');
 const roster=[];
 for(const chart of chartRows){
  const model=byChart.get(chart.signature),known=new Map((model?.results??[]).map(r=>[r.id,r]));
  if(known.size!==model?.results?.length||[...known.keys()].some(x=>!profiles.includes(x)))return rejected('invalid-structural-profile-domain');
  const cells=profiles.map(profile=>{
   const physical=known.get(profile);
   return {profile,stems:chart.stems.map(r=>{
    const structural=structure(physical,r.axes.structure.dayRole);
    // Climate evidence and its witnesses do not change when only structure
    // weights change. Other unverified rule axes stay withheld.
    return {stem:r.stem,axes:{...r.axes,structure:{...structural,dayRole:r.axes.structure.dayRole}},visible:r.visible,hidden:r.hidden};
   })};
  });
  roster.push({signature:chart.signature,dayStem:chart.dayStem,cells});
 }
 return Object.freeze({status:'prepared-multi-axis-profile-matrix',candidateCount:roster.length,profileCount:profiles.length,...meta,
  overview(){return structuredClone({status:'checked-multi-axis-profile-matrix',profiles,rows:roster,...meta});},
  query({stem,requirements}={}){
   if(!stems.includes(stem)||!Array.isArray(requirements)||!requirements.length||requirements.length>axes.length||requirements.some(a=>!axes.includes(a))||new Set(requirements).size!==requirements.length)return rejected('distinct-supported-axes-required');
   const rows=roster.map(row=>({signature:row.signature,cells:row.cells.map(c=>{const evidence=c.stems.find(e=>e.stem===stem),states=requirements.map(a=>evidence.axes[a].state);return {profile:c.profile,states,status:status(states)};})}));
   const byChart=rows.map(r=>({signature:r.signature,...summary(r.cells)}));
   const byProfile=profiles.map(profile=>({profile,...summary(rows.map(r=>r.cells.find(c=>c.profile===profile)))}));
   const allProfileJoint=rows.filter(r=>r.cells.every(c=>c.status==='joint-support')).length,anyProfileJoint=rows.filter(r=>r.cells.some(c=>c.status==='joint-support')).length;
   const fixedProfileAllCharts=profiles.filter(p=>rows.every(r=>r.cells.find(c=>c.profile===p).status==='joint-support'));
   return structuredClone({status:'conditional-multi-axis-profile-matrix',stem,requirements,candidateCount:rows.length,profileCount:profiles.length,rows,byChart,byProfile,allProfileJoint,anyProfileJoint,fixedProfileAllCharts,...meta});
  }
 });
}
