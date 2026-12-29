// Same whole natal chart, fixed structural weight profile, fixed Twelve-Stage
// convention. Keep stages and seasonal prosperity as separate evidence; no
// stage value is added to the structural strength numerator or life prediction.
import {prepareOuterInnerEvidence} from './outer-inner-evidence.mjs';
import {natalStructuralStrengthPossibilitiesFor,natalRecordedMinuteDomainFor,hiddenStemsFor,seasonalPhaseFor,STRENGTH_MODELS} from './index.mjs';
import {rootExposureFromBasics} from './natal-root-exposure.mjs';
import {structuralStrength} from './natal-structural-strength.mjs';
import {modelSensitivity} from './natal-strength-profile-sensitivity.mjs';
import {twelveStageFor,TWELVE_STAGES_PROFILES,TWELVE_STAGE_TERMS} from './twelve-stages.mjs';
const positions=['year','month','day','hour'],grades=['sin-yak','so-yak','so-gang','jung-gang','sin-wang'],seasons=['wang','sang','sa','su','hyu'],roots=['exact-root','same-phase-root','no-matched-root'],stageIds=TWELVE_STAGE_TERMS.map(x=>x.id);
const meta={stageContributesToStrengthNumerator:false,seasonContributesToStrengthNumerator:false,actualStrength:'not-established',actualOutcome:'not-established',countsAreProbabilities:false,chosenBirthChart:false,stageConventionSelected:false};
const trusted=new WeakMap();
const withheld=reason=>({status:'withheld',reason,...meta}),states=['supported','excluded','unresolved'],join=ss=>ss.includes('excluded')?'excluded':ss.every(s=>s==='supported')?'supported':'unresolved';
const summary=xs=>Object.fromEntries(states.map(s=>[s,xs.filter(v=>v===s).length]));
function valid(q){
 if(!q||typeof q!=='object'||Array.isArray(q)||!Array.isArray(q.oneOf)||!q.oneOf.length||new Set(q.oneOf).size!==q.oneOf.length)return false;
 if(q.kind==='stage')return positions.includes(q.position)&&q.oneOf.every(x=>stageIds.includes(x));
 if(q.kind==='root')return ['year','month','hour'].includes(q.position)&&q.oneOf.every(x=>roots.includes(x));
 return !Object.hasOwn(q,'position')&&(q.kind==='strength'?q.oneOf.every(x=>grades.includes(x)):q.kind==='season'?q.oneOf.every(x=>seasons.includes(x)):false);
}
const key=q=>q.kind+'/'+(q.position??'all')+'/'+[...q.oneOf].sort().join('|');
function evidence(row,condition){
 let value=null,source=null;
 if(condition.kind==='stage'){const x=row.stages.find(x=>x.position===condition.position);value=x?.id??null;source=x?{witness:condition.position+'/branch',stem:x.stem,branch:x.branch,profile:x.profile,step:x.step,stage:x.id}:null;}
 else if(condition.kind==='strength'){value=row.strength?.grade??null;source=row.strength?{profile:row.strength.id,numerator:row.strength.numerator,denominator:row.strength.denominator,middleBand:row.strength.middleBand}:null;}
 else if(condition.kind==='season'){value=row.season??null;source=value?{witness:'month/branch',state:value,independent:true}:null;}
 else {const x=row.roots.find(x=>x.witness===condition.position+'/stem');if(x?.rootTierResolved){value=x.rootTier;source={witness:x.witness,tier:x.rootTier,exact:x.exactRoots,samePhase:x.samePhaseRoots};}}
 return {kind:condition.kind,position:condition.position??null,value,state:value===null?'unresolved':condition.oneOf.includes(value)?'supported':'excluded',source};
}
export function prepareStageStrengthEvidence(birth,{basis='standard'}={}){
 let charts,candidates;
 try{
  if(basis==='recorded-minute'){
   const domain=natalRecordedMinuteDomainFor(birth);
   if(domain.status!=='checked-recorded-minute-domain')return withheld('checked-recorded-minute-required');
   const roster=[...new Map(domain.rows.map(r=>[r.signature,r.pillars])).entries()];
   charts=roster.map(([signature,p])=>({signature,dayStem:p.day.stem,positions:positions.map(position=>({position,branch:p[position].branch}))}));
   candidates=roster.map(([signature,p])=>{const roots=rootExposureFromBasics(positions.map(position=>({position,stem:{stem:p[position].stem,element:p[position].stemElement,polarity:p[position].stemPolarity},branch:{branch:p[position].branch,element:p[position].branchElement},hiddenStems:hiddenStemsFor(p[position].branch)})),{hiddenStemsFor});
    const baseline=structuralStrength({},roots,seasonalPhaseFor(p.day.stem,p.month.branch));return {signature,baseline,modelSensitivity:modelSensitivity(baseline)};});
  }else if(basis==='standard'){
   const outer=prepareOuterInnerEvidence(birth),s=natalStructuralStrengthPossibilitiesFor(birth);
   if(outer.status!=='prepared-outer-inner-evidence')return withheld(outer.reason??'checked-whole-chart-required');
   charts=outer.overview().rows;candidates=s.candidates??[{signature:charts[0].signature,baseline:s.baseline.baseline,modelSensitivity:s.baseline.modelSensitivity}];
  }else return withheld('supported-chart-basis-required');
 }catch{return withheld('checked-natal-input-required');}
 const byChart=new Map(candidates.map(c=>[c.signature,c]));
 if(charts.length!==candidates.length||byChart.size!==charts.length||charts.some(c=>!byChart.has(c.signature)))return withheld('same-chart-basis-required');
 const stageProfiles=Object.values(TWELVE_STAGES_PROFILES),strengthProfiles=STRENGTH_MODELS.map(m=>m.id),cells=[];
 for(const [i,c] of charts.entries()){
  const b=byChart.get(c.signature),chart='chart-'+(i+1);if(!b?.baseline||!b.modelSensitivity)return withheld('checked-structure-required');
  for(const stageProfile of stageProfiles){const stages=c.positions.map(p=>({position:p.position,...twelveStageFor(c.dayStem,p.branch,stageProfile)}));
   for(const strengthProfile of strengthProfiles){const strength=b.modelSensitivity.results.find(m=>m.id===strengthProfile)??null;cells.push({id:chart+'/'+stageProfile+'/'+strengthProfile,chart,stageProfile,strengthProfile,stages,strength,season:b.baseline.season?.state??null,roots:b.baseline.stems});}
  }
 }
 return Object.freeze({status:'prepared-stage-strength-evidence',candidateCount:charts.length,cellCount:cells.length,stageProfiles,strengthProfiles,...meta,
  overview(){return structuredClone({status:'checked-stage-chart-basis',rows:charts.map((c,i)=>({chart:'chart-'+(i+1),signature:c.signature})),baselines:cells.map(c=>({id:c.id,chart:c.chart,stageProfile:c.stageProfile,strengthProfile:c.strengthProfile,numerator:c.strength?.numerator??null,denominator:c.strength?.denominator??null,grade:c.strength?.grade??null,season:c.season}))});},
  query(conditions){
   if(!Array.isArray(conditions)||conditions.length<1||conditions.length>6||conditions.some(q=>!valid(q))||new Set(conditions.map(key)).size!==conditions.length)return withheld('one-to-six-distinct-valid-conditions-required');
   const rows=cells.map(c=>{const ev=conditions.map(q=>evidence(c,q));return {id:c.id,chart:c.chart,stageProfile:c.stageProfile,strengthProfile:c.strengthProfile,state:join(ev.map(x=>x.state)),evidence:ev};});
   const individual=conditions.map((q,i)=>({condition:i+1,counts:summary(rows.map(r=>r.evidence[i].state))}));
   const totals=summary(rows.map(r=>r.state));let minimalConflict=null;
   if(!totals.supported&&individual.every(x=>x.counts.supported>0))for(let n=2;n<=conditions.length&&!minimalConflict;n++)for(let mask=1;mask<(1<<conditions.length);mask++){
    const idx=conditions.map((_,i)=>i).filter(i=>mask>>i&1);if(idx.length===n&&rows.every(r=>idx.some(i=>r.evidence[i].state==='excluded'))){minimalConflict=idx.map(i=>i+1);break;}
   }
   const perStage=strengthProfiles.flatMap(strengthProfile=>stageProfiles.map(stageProfile=>({strengthProfile,stageProfile,counts:summary(rows.filter(r=>r.stageProfile===stageProfile&&r.strengthProfile===strengthProfile).map(r=>r.state))})));
   const chartCounts=Object.fromEntries(['all-supported','some-supported','all-excluded','unresolved'].map(k=>[k,0]));
   for(const chart of [...new Set(rows.map(r=>r.chart))]){const rs=rows.filter(r=>r.chart===chart).map(r=>r.state);chartCounts[rs.every(s=>s==='supported')?'all-supported':rs.includes('supported')?'some-supported':rs.every(s=>s==='excluded')?'all-excluded':'unresolved']++;}
   const canonical=structuredClone({status:'compared-stage-strength-evidence',candidateCount:charts.length,cellCount:rows.length,conditions,individual,totals,perStage,chartCounts,minimalConflict,rows,...meta}),out=structuredClone(canonical);trusted.set(out,canonical);return out;
  }
 });
}

// Model consumers must request an exact cell, including both independent
// profile choices, and cannot introduce a stage or root by editing a result.
export function readStageStrengthClaim(bundle,request){
 const checked=trusted.get(bundle);
 const reject=()=>({status:'rejected',reason:'trusted-exact-stage-strength-claim-required',...meta});
 if(!checked||!request||typeof request!=='object'||Array.isArray(request)||Object.keys(request).length!==4||!['cell','state','stageProfile','strengthProfile'].every(k=>Object.hasOwn(request,k)))return reject();
 const row=checked.rows.find(r=>r.id===request.cell);
 if(!row||row.state!==request.state||row.stageProfile!==request.stageProfile||row.strengthProfile!==request.strengthProfile)return reject();
 return structuredClone({status:'checked-canonical-stage-strength-claim',conditions:checked.conditions,...row,...meta});
}
