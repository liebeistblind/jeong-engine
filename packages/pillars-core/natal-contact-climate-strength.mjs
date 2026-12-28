// Structural model sensitivity only: one actually detected contact, one explicit
// hypothetical omission set, one physical natal chart and one weight profile.
// No assertion of actual injury, transformation, useful god or life outcome.
import {chart,hiddenStemsFor,natalClockCoverageFor,natalClimateVectorFor,natalRootExposureFor,seasonalPhaseFor} from './index.mjs';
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
 return {id,root,v,season,events};
}
function rowFromChart(p,id){
 const b=basics(p),root=rootExposureFromBasics(b,{hiddenStemsFor}),v=proposedClimateVector(climateObservationsFromBasics(b));
 return {id,root,v,season:seasonalPhaseFor(p.day.stem,p.month.branch),events:natalInteractionsForChart(p).events};
}
function scenario(row,rule,parts,omit){
 if(!row.v.result)return {state:'unresolved',reason:'climate-coverage-unresolved'};
 const w=row.root.witnesses,axis=rules[rule],ids=parts.map(p=>p+'/'+axis),excluded=omit.map(p=>p+'/'+axis);
 if(ids.some(id=>!w[id]))return {state:'unresolved',reason:'contact-position-unavailable'};
 const events=row.events.filter(e=>e.id===rule&&e.kind===axis&&same(e.participants.map(p=>p.position+'/'+axis),ids)&&e.participants.every(p=>(w[p.position+'/'+axis].stem??w[p.position+'/'+axis].branch)===p.sign));
 if(!events.length)return {state:'not-detected',reason:'contact-not-detected'};
 const before=row.v.result,items=row.v.contributions.filter(c=>excluded.includes(c.id));if(items.length!==excluded.length)return {state:'unresolved',reason:'contribution-unavailable'};
 const after=classifyVector(before.T-items.reduce((n,r)=>n+r.vector.T,0),before.M-items.reduce((n,r)=>n+r.vector.M,0));
 const rawBefore=structuralStrength({},row.root,row.season),rawAfter=structuralStrength({},row.root,row.season,axis==='stem'?{excludedStems:excluded}:{excludedBranches:excluded});
 const strengthBefore=modelSensitivity(rawBefore),strengthAfter=modelSensitivity(rawAfter);
 if(strengthBefore.status!=='modeled'||strengthAfter.status!=='modeled')return {state:'unresolved',reason:'structural-coverage-unresolved'};
 const profiles=STRENGTH_MODELS.map(m=>{const a=strengthBefore.results.find(x=>x.id===m.id),b=strengthAfter.results.find(x=>x.id===m.id);if(!a||!b)throw Error('missing-fixed-profile');return {profile:m.id,before:a,after:b,deltaNumerator:b.numerator-a.numerator,gradeChanged:a.grade!==b.grade,rootChanges:rawAfter.stems.map(z=>{const a=rawBefore.stems.find(x=>x.witness===z.witness);return {visible:z.witness,before:a.rootTier,after:z.rootTier,beforeExact:[...a.exactRoots],afterExact:[...z.exactRoots],beforeSame:[...a.samePhaseRoots],afterSame:[...z.samePhaseRoots]};}).filter(z=>z.before!==z.after||!same(z.beforeExact,z.afterExact)||!same(z.beforeSame,z.afterSame))};});
 return {state:'checked-counterfactual',rule,participantIds:ids,omittedIds:excluded,climate:{before,after,delta:{T:after.T-before.T,M:after.M-before.M,distance:after.distance-before.distance},removed:items.map(c=>({id:c.id,sign:c.sign,vector:c.vector})),season:row.v.baseline},strength:{season:rawBefore.season,profiles},...meta};
}
export function prepareNatalContactClimateStrength(input){
 let rows;try{
  if(input?.birthTime){rows=[rowFromReading(chart(input),'chart-1')];}
  else {const coverage=natalClockCoverageFor(input,{hourWindows:true});if(!coverage?.charts?.length)return withheld('recorded-minute-chart-domain-unavailable');const roster=new Set(coverage.charts.map(sig));if(roster.size!==coverage.charts.length)return withheld('duplicate-chart-domain');rows=coverage.charts.map((p,i)=>rowFromChart(p,'chart-'+(i+1)));}
 }catch{return withheld('checked-natal-input-required');}
 return Object.freeze({status:'prepared-natal-contact-climate-strength',candidateCount:rows.length,...meta,
  query({rule,participants,omitted}={}){
   if(!Object.hasOwn(rules,rule)||!Array.isArray(participants)||participants.length!==2||new Set(participants).size!==2||participants.some(p=>!positions.includes(p))||!Array.isArray(omitted)||!omitted.length||new Set(omitted).size!==omitted.length||omitted.some(p=>!participants.includes(p))||rule!=='six-clash'&&omitted.includes('day'))return withheld('one-physical-contact-and-valid-omission-required');
   const out=rows.map(r=>({chart:r.id,...scenario(r,rule,participants,omitted)})),summary=Object.fromEntries(['checked-counterfactual','not-detected','unresolved'].map(s=>[s,out.filter(x=>x.state===s).length]));
   return structuredClone({status:'compared-natal-contact-climate-strength',candidateCount:out.length,summary,rows:out,...meta});
  }
 });
}
