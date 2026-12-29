// Private P3 research. The phase paths below are structural observations,
// not a determination of 成格/破格/救應, nor an attested 格局 rule.
import {dayPillarReferenceFor,hiddenStemsFor,natalRecordedMinuteDomainFor,natalClockCoverageFor} from './index.mjs';
import {classifyTenGod} from './ten-gods.mjs';
import {monthPatternEvidenceFromPillars,prepareNatalPatternEvidence,REGULAR_PATTERN_CATEGORIES} from './natal-pattern-evidence.mjs';
const positions=['year','month','day','hour'],phases=['Wood','Fire','Earth','Metal','Water'];
const axes=['thermal','moisture','structure'],kinds=['same-phase','incoming-generation','incoming-control','control-of-controller','generation-bridge'];
const safeguards={actualPattern:'not-established',actualUsefulGod:'not-established',patternOutcome:'not-established',evidenceTier:'calculated-structural-paths',traditionalSelectionVerified:false,selectedBirthSecond:null,countsAreProbabilities:false,ranking:null};
const reject=reason=>({status:'withheld',reason,...safeguards});
const step=(a,b)=>(phases.indexOf(b)-phases.indexOf(a)+5)%5;
function witness(position,axis,slot,stem,day,branch=null){
 return {id:position+'/'+axis+'/'+slot,position,axis,slot,stem:stem.stem,element:stem.element,polarity:stem.polarity,branch,tenGod:classifyTenGod(day,stem).id};
}
const refs=(from,to)=>[from.id,to.id];
export function patternPathsFromPillars(input){
 const fact=monthPatternEvidenceFromPillars(input);
 if(fact.status!=='checked-month-pattern-evidence')return reject(fact.reason);
 const chart=Object.fromEntries(positions.map(p=>[p,dayPillarReferenceFor(input[p].stem,input[p].branch)])),day={element:chart.day.stemElement,polarity:chart.day.stemPolarity},witnesses=[];
 for(const p of positions){
  const c=chart[p];
  if(p!=='day')witnesses.push(witness(p,'stem','visible',{stem:c.stem,element:c.stemElement,polarity:c.stemPolarity},day));
  for(const h of hiddenStemsFor(c.branch))witnesses.push(witness(p,'branch',h.role,h,day,c.branch));
 }
 const byId=new Map(witnesses.map(w=>[w.id,w]));
 const candidates=fact.proposal.eligible.map(c=>{
  const target=byId.get('month/branch/'+c.slot);
  if(!target||target.stem!==c.stem)throw Error('candidate not bound to physical month slot');
  // Exact copies of the target stem are corroborating roots/exposures, not
  // independent directional controllers. Preserve them on same-phase paths.
  const others=witnesses.filter(w=>w.id!==target.id),paths=[];
  const add=(kind,ids)=>paths.push({kind,witnessIds:ids,allOuter:ids.slice(0,-1).every(id=>byId.get(id).axis==='stem')});
  for(const x of others){
   const d=step(x.element,target.element);
   if(d===0)add('same-phase',refs(x,target));
   if(d===1)add('incoming-generation',refs(x,target));
   if(d!==2)continue;
   add('incoming-control',refs(x,target));
   for(const mid of others){
    if(mid.id===x.id)continue;
    // Actual distinct occurrence controlling the controller; not an assertion
    // that it neutralizes it. Or a real generation chain around control.
    if(step(mid.element,x.element)===2)add('control-of-controller',[mid.id,x.id,target.id]);
    if(step(x.element,mid.element)===1&&step(mid.element,target.element)===1)add('generation-bridge',[x.id,mid.id,target.id]);
   }
  }
  const coverage=Object.fromEntries(kinds.map(k=>[k,{all:paths.filter(p=>p.kind===k).length,outer:paths.filter(p=>p.kind===k&&p.allOuter).length}]));
  return {...c,targetId:target.id,paths,coverage};
 });
 return {status:'checked-pattern-structural-paths',signature:fact.signature,proposal:fact.proposal,witnesses,candidates,...safeguards};
}
export function preparePatternPaths(input){
 const b=structuredClone(input),matrix=prepareNatalPatternEvidence(b);
 if(matrix.status!=='prepared-natal-pattern-evidence')return reject(matrix.reason);
 let roster;
 try{roster=b.birthTime?natalRecordedMinuteDomainFor(b).rows.map(x=>x.pillars):natalClockCoverageFor(b).charts;}catch{return reject('checked-physical-candidates-required');}
 const bySig=new Map(roster.map(x=>{const r=patternPathsFromPillars(x);return [r.signature,r];})),view=matrix.overview();
 if(bySig.size!==view.rows.length||view.rows.some(r=>bySig.get(r.signature)?.status!=='checked-pattern-structural-paths'))return reject('same-chart-domain-required');
 const rows=view.rows.map(r=>({...bySig.get(r.signature),intervals:r.intervals,cells:r.cells}));
 const result={status:'prepared-pattern-structural-paths',basis:view.basis,...safeguards,
  overview(){return structuredClone({rows,profiles:view.profiles,candidateCount:rows.length,...safeguards});},
  query({category,profile,axisRequirements=[],pathRequirements}={}){
   if(!REGULAR_PATTERN_CATEGORIES.includes(category)||!view.profiles.includes(profile)||!Array.isArray(pathRequirements)||!pathRequirements.length||pathRequirements.length>kinds.length||pathRequirements.some(r=>!r||!kinds.includes(r.kind)||!['all','outer'].includes(r.visibility))||new Set(pathRequirements.map(r=>r.kind)).size!==pathRequirements.length||!Array.isArray(axisRequirements)||axisRequirements.some(a=>!axes.includes(a))||new Set(axisRequirements).size!==axisRequirements.length)return reject('valid-category-fixed-profile-and-distinct-path-requirements-required');
   const out=rows.map(r=>{
    const c=r.candidates.find(x=>x.category===category),cell=r.cells.find(x=>x.profile===profile).candidates.find(x=>x.category===category);
    const paths=pathRequirements.map(q=>({kind:q.kind,visibility:q.visibility,state:c&&c.coverage[q.kind][q.visibility]>0?'confirmed':'checked-absent',witnessPaths:c?.paths.filter(p=>p.kind===q.kind&&(q.visibility==='all'||p.allOuter)).map(p=>p.witnessIds)??[]}));
    const axisStates=axisRequirements.map(a=>cell?.axisStates[a]??'checked-absent');
    const excluded=paths.some(p=>p.state==='checked-absent')||axisStates.some(s=>['opposes','neutral','checked-absent'].includes(s));
    const status=excluded?'excluded':axisStates.every(s=>s==='supports')?'supported':'unresolved';
    return {signature:r.signature,intervals:r.intervals,category:c?.category??null,paths,axisStates,status};
   });
   const counts=Object.fromEntries(['supported','excluded','unresolved'].map(s=>[s,out.filter(x=>x.status===s).length]));
   return structuredClone({status:'checked-same-chart-pattern-path-query',basis:view.basis,category,profile,pathRequirements,axisRequirements,counts,rows:out,...safeguards});
  },
  queryJoint({profile,requirements}={}){
   if(!Array.isArray(requirements)||requirements.length<2||requirements.length>3||requirements.some(x=>!x||!REGULAR_PATTERN_CATEGORIES.includes(x.category))||new Set(requirements.map(x=>x.category)).size!==requirements.length)return reject('two-or-three-distinct-pattern-categories-required');
   const individual=requirements.map(x=>result.query({...x,profile}));
   if(individual.some(x=>x.status!=='checked-same-chart-pattern-path-query'))return reject('valid-fixed-profile-pattern-path-requirements-required');
   const out=rows.map(r=>{
    const parts=individual.map(x=>x.rows.find(v=>v.signature===r.signature));
    const status=parts.some(x=>x.status==='excluded')?'excluded':parts.every(x=>x.status==='supported')?'supported':'unresolved';
    return {signature:r.signature,intervals:r.intervals,parts,status};
   });
   const counts=Object.fromEntries(['supported','excluded','unresolved'].map(s=>[s,out.filter(x=>x.status===s).length]));
   return structuredClone({status:'checked-joint-same-chart-pattern-path-query',basis:view.basis,profile,requirements,individual:individual.map(x=>({category:x.category,counts:x.counts})),counts,rows:out,...safeguards});
  }
 };
 return Object.freeze(result);
}
