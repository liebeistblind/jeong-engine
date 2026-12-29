// Structural model sensitivity only: one actually detected contact, one explicit
// hypothetical omission set, one physical natal chart and one weight profile.
// No assertion of actual injury, transformation, useful god or life outcome.
import {chart,hiddenStemsFor,natalClockCoverageFor,natalRecordedMinuteDomainFor,natalClimateVectorFor,natalRootExposureFor,seasonalPhaseFor} from './index.mjs';
import {rootExposureFromBasics} from './natal-root-exposure.mjs';
import {climateObservationsFromBasics} from './natal-climate-observation.mjs';
import {proposedClimateVector,classifyVector} from './natal-climate-vector.mjs';
import {natalInteractionsForChart} from './natal-interactions.mjs';
import {structuralStrength} from './natal-structural-strength.mjs';
import {modelSensitivity,STRENGTH_MODELS} from './natal-strength-profile-sensitivity.mjs';
const positions=['year','month','day','hour'],rules={'stem-combination':'stem','stem-clash':'stem','six-clash':'branch'};
const meta={actualClimateEffect:'not-established',actualStrengthEffect:'not-established',actualContactEfficacy:'not-established',actualUsefulGod:'not-established',countsAreProbabilities:false,seasonRemainsFixed:true,dayStemRemainsFixed:true};
const withheld=reason=>({status:'withheld',reason,...meta}),sig=p=>positions.map(k=>p[k].pillar).join('|'),same=(a,b)=>a.length===b.length&&new Set(a).size===a.length&&b.every(x=>a.includes(x));
const basics=p=>positions.map(position=>({position,stem:{stem:p[position].stem,element:p[position].stemElement,polarity:p[position].stemPolarity},branch:{branch:p[position].branch,element:p[position].branchElement},hiddenStems:hiddenStemsFor(p[position].branch)}));
function rowFromReading(r,id){
 const root=natalRootExposureFor(r),v=natalClimateVectorFor(r),season=r.seasonalPhase,events=r.natalInteractions?.events??r.confirmedNatalInteractions?.events??[];
 return {id,signature:positions.every(k=>r.pillars?.[k]?.pillar)?sig(r.pillars):null,root,v,season,events};
}
function rowFromChart(p,id){
 const b=basics(p),root=rootExposureFromBasics(b,{hiddenStemsFor}),v=proposedClimateVector(climateObservationsFromBasics(b));
 return {id,signature:sig(p),root,v,season:seasonalPhaseFor(p.day.stem,p.month.branch),events:natalInteractionsForChart(p).events};
}
function scenario(row,rule,parts,omit){
 if(!row.v.result)return {state:'unresolved',reason:'climate-coverage-unresolved'};
 const w=row.root.witnesses,axis=rules[rule],ids=parts.map(p=>p+'/'+axis),excluded=omit.map(p=>p+'/'+axis);
 if(ids.some(id=>!w[id]))return {state:'unresolved',reason:'contact-position-unavailable'};
 const events=row.events.filter(e=>e.id===rule&&e.kind===axis&&same(e.participants.map(p=>p.position+'/'+axis),ids)&&e.participants.every(p=>(w[p.position+'/'+axis].stem??w[p.position+'/'+axis].branch)===p.sign));
 if(!events.length)return {state:'not-detected',reason:'contact-not-detected'};
 const x=calculateOmission(row,excluded);return x.state==='checked-counterfactual'?{...x,rule,participantIds:ids}:x;
}
function calculateOmission(row,excluded){
 const before=row.v.result,items=row.v.contributions.filter(c=>excluded.includes(c.id));if(items.length!==excluded.length)return {state:'unresolved',reason:'contribution-unavailable'};
 const after=classifyVector(before.T-items.reduce((n,r)=>n+r.vector.T,0),before.M-items.reduce((n,r)=>n+r.vector.M,0));
 const rawBefore=structuralStrength({},row.root,row.season),rawAfter=structuralStrength({},row.root,row.season,{excludedStems:excluded.filter(id=>id.endsWith('/stem')),excludedBranches:excluded.filter(id=>id.endsWith('/branch'))});
 const strengthBefore=modelSensitivity(rawBefore),strengthAfter=modelSensitivity(rawAfter);
 if(strengthBefore.status!=='modeled'||strengthAfter.status!=='modeled')return {state:'unresolved',reason:'structural-coverage-unresolved'};
 const profiles=STRENGTH_MODELS.map(m=>{const a=strengthBefore.results.find(x=>x.id===m.id),b=strengthAfter.results.find(x=>x.id===m.id);if(!a||!b)throw Error('missing-fixed-profile');return {profile:m.id,before:a,after:b,deltaNumerator:b.numerator-a.numerator,gradeChanged:a.grade!==b.grade,rootChanges:rawAfter.stems.map(z=>{const a=rawBefore.stems.find(x=>x.witness===z.witness);return {visible:z.witness,before:a.rootTier,after:z.rootTier,beforeExact:[...a.exactRoots],afterExact:[...z.exactRoots],beforeSame:[...a.samePhaseRoots],afterSame:[...z.samePhaseRoots]};}).filter(z=>z.before!==z.after||!same(z.beforeExact,z.afterExact)||!same(z.beforeSame,z.afterSame))};});
 return {state:'checked-counterfactual',omittedIds:excluded,climate:{before,after,delta:{T:after.T-before.T,M:after.M-before.M,distance:after.distance-before.distance},removed:items.map(c=>({id:c.id,sign:c.sign,vector:c.vector})),season:row.v.baseline},strength:{season:rawBefore.season,profiles},...meta};
}
function validCondition({rule,participants,omitted}={}){
 return Object.hasOwn(rules,rule)&&Array.isArray(participants)&&participants.length===2&&new Set(participants).size===2&&participants.every(p=>positions.includes(p))&&Array.isArray(omitted)&&omitted.length>0&&new Set(omitted).size===omitted.length&&omitted.every(p=>participants.includes(p))&&(rule==='six-clash'||!omitted.includes('day'));
}
const conditionKey=x=>x.rule+'/'+[...x.participants].sort().join('|');
function jointScenario(row,conditions){
 const individual=conditions.map(q=>scenario(row,q.rule,q.participants,q.omitted));
 const states=individual.map(x=>x.state);
 if(states.includes('not-detected'))return {state:'not-detected',individualStates:states,reason:'at-least-one-contact-not-detected'};
 if(states.includes('unresolved'))return {state:'unresolved',individualStates:states,reason:'at-least-one-contact-unresolved'};
 const occurrences=individual.flatMap(x=>x.omittedIds),omitted=[...new Set(occurrences)].sort(),x=calculateOmission(row,omitted);
 if(x.state!=='checked-counterfactual')return {...x,individualStates:states};
 const byWitness=omitted.map(id=>({id,conditions:individual.map((r,i)=>r.omittedIds.includes(id)?i+1:null).filter(i=>i!==null)}));
 const sumT=individual.reduce((n,s)=>n+s.climate.delta.T,0),sumM=individual.reduce((n,s)=>n+s.climate.delta.M,0);
 const individualSum=individual.reduce((n,s)=>n+s.climate.delta.distance,0);
 return {...x,individualStates:states,individual:individual.map(s=>({rule:s.rule,participantIds:s.participantIds,omittedIds:s.omittedIds,climateDelta:s.climate.delta,strengthDeltas:s.strength.profiles.map(p=>({profile:p.profile,delta:p.deltaNumerator}))})),
  duplicateOmissionCount:occurrences.length-omitted.length,byWitness,
  comparison:{climateSummedIndividual:{T:sumT,M:sumM,distance:individualSum},climateJointMinusIndividual:{T:x.climate.delta.T-sumT,M:x.climate.delta.M-sumM,distance:x.climate.delta.distance-individualSum},strength:x.strength.profiles.map(p=>{const sum=individual.reduce((n,s)=>n+s.strength.profiles.find(z=>z.profile===p.profile).deltaNumerator,0);return {profile:p.profile,summedIndividual:sum,joint:p.deltaNumerator,nonadditivity:p.deltaNumerator-sum};})}};
}
function summarize(rows){return Object.fromEntries(['checked-counterfactual','not-detected','unresolved'].map(s=>[s,rows.filter(x=>x.state===s).length]));}
export function prepareMultipleNatalContactClimateStrength(input,{basis='standard'}={}){
 let rows;try{
  if(basis==='recorded-minute'){
   const domain=natalRecordedMinuteDomainFor(input);if(domain.status!=='checked-recorded-minute-domain')return withheld('checked-recorded-minute-required');
   const roster=[...new Map(domain.rows.map(r=>[r.signature,r.pillars])).values()];
   rows=roster.map((p,i)=>rowFromChart(p,'chart-'+(i+1)));
  }else if(basis!=='standard')return withheld('supported-chart-basis-required');
  else if(input?.birthTime){rows=[rowFromReading(chart(input),'chart-1')];}
  else {const coverage=natalClockCoverageFor(input,{hourWindows:true});if(!coverage?.charts?.length)return withheld('recorded-minute-chart-domain-unavailable');const roster=new Set(coverage.charts.map(sig));if(roster.size!==coverage.charts.length)return withheld('duplicate-chart-domain');rows=coverage.charts.map((p,i)=>rowFromChart(p,'chart-'+(i+1)));}
 }catch{return withheld('checked-natal-input-required');}
 return Object.freeze({status:'prepared-natal-contact-climate-strength',candidateCount:rows.length,...meta,
  overview(){return structuredClone({status:'checked-contact-chart-basis',rows:rows.map(r=>({chart:r.id,signature:r.signature}))});},
  query(conditions){
   if(!Array.isArray(conditions)||conditions.length<1||conditions.length>3||conditions.some(q=>!q||!validCondition(q))||new Set(conditions.map(conditionKey)).size!==conditions.length)return withheld('distinct-one-to-three-physical-contact-conditions-required');
   const out=rows.map(r=>({chart:r.id,...jointScenario(r,conditions)})),summary=summarize(out);
   const individual=conditions.map(q=>summarize(rows.map(r=>scenario(r,q.rule,q.participants,q.omitted))));
   return structuredClone({status:'compared-multiple-natal-contact-climate-strength',candidateCount:out.length,summary,individual,rows:out,...meta});
  }
 });
}
