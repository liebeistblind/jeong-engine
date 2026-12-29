// Private P3: exact pattern-path contributor + directional agreement.
// Does not decide 格局, 成格/破格/救應, actual useful god or empirical outcome.
import {preparePatternPaths} from './natal-pattern-path-evidence.mjs';
import {prepareUsefulAxisAgreement} from './useful-axis-agreement.mjs';
import {REGULAR_PATTERN_CATEGORIES} from './natal-pattern-evidence.mjs';
const kinds=['same-phase','incoming-generation','incoming-control','control-of-controller','generation-bridge'];
const axes=['thermal','moisture','structure','disease-remedy','mediation'];
const profiles=['ordered-roots-base','principal-emphasis','compact-middle-and-early'];
const chainKinds=['control-of-controller','generation-bridge'],positions=['year','month','day','hour'];
const meta={actualPattern:'not-established',patternOutcome:'not-established',actualUsefulGod:'not-established',traditionalSelectionVerified:false,countsAreProbabilities:false,selectedBirthSecond:null,ranking:null};
const reject=reason=>({status:'withheld',reason,...meta});
const or=states=>states.includes('supported')?'supported':states.includes('unresolved')?'unresolved':'excluded';
const and=states=>states.includes('excluded')?'excluded':states.every(s=>s==='supported')?'supported':'unresolved';
const tally=rows=>Object.fromEntries(['supported','excluded','unresolved'].map(s=>[s,rows.filter(x=>x.state===s).length]));
const axisState=v=>v==='supported'?'supported':v==='unresolved'?'unresolved':'excluded';
const physicalId=w=>w.axis==='stem'?w.position+'/stem':w.position+'/hidden/'+w.slot;
function valid(q){
 return q&&REGULAR_PATTERN_CATEGORIES.includes(q.category)&&kinds.includes(q.kind)&&['all','outer'].includes(q.visibility)&&['source','intermediate'].includes(q.contributor)&&(q.contributor==='source'||chainKinds.includes(q.kind))&&
 Array.isArray(q.axes)&&q.axes.length>=2&&q.axes.length<=axes.length&&Array.from(q.axes).every(a=>axes.includes(a))&&new Set(q.axes).size===q.axes.length&&
 (q.position===undefined||positions.includes(q.position))&&(q.channel===undefined||['visible','hidden'].includes(q.channel));
}
function exactAxisWitness(record,w){
 const id=physicalId(w);
 return w.axis==='stem'?record.visible.some(a=>a.id===id&&!a.dayReference):record.hidden.some(a=>a.id===id&&a.role===w.slot&&a.branch===w.branch);
}
const conditionKey=q=>JSON.stringify([q.category,q.kind,q.visibility,q.contributor,[...q.axes].sort(),q.position??null,q.channel??null]);
export function preparePatternUsefulReasoning(input){
 let b,p,u;try{b=structuredClone(input);p=preparePatternPaths(b);u=prepareUsefulAxisAgreement(b);}catch{return reject('checked-birth-required');}
 if(p.status!=='prepared-pattern-structural-paths'||u.status!=='prepared-useful-axis-agreement')return reject('checked-pattern-and-axis-domains-required');
 const v=p.overview(),rows=v.rows;
 if(JSON.stringify(v.profiles)!==JSON.stringify(profiles)||!rows.length||new Set(rows.map(r=>r.signature)).size!==rows.length)return reject('complete-checked-domain-required');
 const basis=p.basis;
 function condition(row,q,cell){
  const candidate=row.candidates.find(c=>c.category===q.category);
  if(!candidate)return {category:q.category,targetId:null,paths:[],state:'excluded',reason:'candidate-checked-absent'};
  const w=new Map(row.witnesses.map(x=>[x.id,x])),direction=new Map(cell.rows.map(x=>[x.stem,x]));
  const paths=[];
  for(const path of candidate.paths){
   if(path.kind!==q.kind||(q.visibility==='outer'&&!path.allOuter))continue;
   const contributor=w.get(path.witnessIds[q.contributor==='source'?0:1]);
   if(!contributor||contributor.id===candidate.targetId)throw Error('invalid-contributor');
   if(q.position&&contributor.position!==q.position)continue;
   if(q.channel&&(q.channel==='visible')!==(contributor.axis==='stem'))continue;
   const evidence=direction.get(contributor.stem);
   if(!evidence||!exactAxisWitness(evidence,contributor))throw Error('exact-path-axis-witness-disagrees');
   const state=axisState(evidence.state),reason=state==='supported'?'all-requested-axes-support-this-contributor':state==='unresolved'?'axis-direction-unresolved':'checked-axis-non-support';
   paths.push({id:path.kind+'/'+path.witnessIds.join('>'),witnessIds:path.witnessIds,contributor:contributor.id,axisWitnessId:physicalId(contributor),stem:contributor.stem,axisStates:q.axes.map((a,i)=>({axis:a,state:evidence.states[i]})),state,reason});
  }
  const state=or(paths.map(x=>x.state));
  return {category:q.category,targetId:candidate.targetId,paths,state,reason:paths.length?'physical-contributor-and-axis-conditions':'requested-physical-path-checked-absent'};
 }
 function compareRow(row,requirements,axisCells,shared){
  const parts=requirements.map((q,i)=>condition(row,q,axisCells[i].get(row.signature)));
  const independentState=and(parts.map(x=>x.state));
  // A contributor is a physical position/slot, NOT merely a stem label.
  const candidates=parts[0].paths.map(p=>p.contributor).filter((x,i,a)=>a.indexOf(x)===i);
  const sharedContributors=candidates.flatMap(id=>{
   const pathSets=parts.map(p=>p.paths.filter(x=>x.contributor===id));
   if(pathSets.some(a=>!a.length))return [];
   return [{id,pathIds:pathSets.map(a=>a.map(x=>x.id)),state:and(pathSets.map(a=>or(a.map(x=>x.state))))}];
  });
  const state=shared?or(sharedContributors.map(x=>x.state)):independentState;
  const reason=parts.some(p=>p.reason==='candidate-checked-absent')?'candidate-checked-absent':shared&&!sharedContributors.length?'no-common-physical-contributor':shared&&independentState==='supported'&&state!=='supported'?'independent-paths-not-joint-on-same-contributor':state==='supported'?'conditions-on-one-retained-chart-and-profile':state==='unresolved'?'known-path-with-unresolved-axis':'checked-condition-exclusion';
  return {signature:row.signature,intervals:row.intervals,state,reason,independentState,parts,sharedContributors:shared?sharedContributors:[]};
 }
 return Object.freeze({status:'prepared-pattern-useful-reasoning',basis,...meta,
 overview(){return structuredClone({basis,profiles,rows:rows.map(r=>({signature:r.signature,intervals:r.intervals,roster:r.witnesses.filter(w=>w.position==='month'&&w.axis==='branch').map(w=>({stem:w.stem,branch:w.branch,slot:w.slot,tenGod:w.tenGod,exactVisible:r.witnesses.filter(x=>x.axis==='stem'&&x.stem===w.stem).map(x=>x.position),policy:r.proposal.policies.find(p=>p.slot===w.slot&&p.stem===w.stem)?.state})),eligible:r.candidates.map(c=>({category:c.category,stem:c.stem,slot:c.slot,targetId:c.targetId}))})),...meta});},
 query({profile,requirements,sharedContributor=false}={}){
  if(!profiles.includes(profile)||!Array.isArray(requirements)||!requirements.length||requirements.length>3||Array.from(requirements).some(q=>!valid(q))||new Set(requirements.map(conditionKey)).size!==requirements.length||typeof sharedContributor!=='boolean'||sharedContributor&&requirements.length<2)return reject('valid-fixed-profile-distinct-path-axis-conditions-required');
  const axisCells=[];
  for(const q of requirements){
   const model=u.query({profile,axes:q.axes});
   if(model.status!=='checked-useful-axis-agreement'||model.basis!==basis||model.rows.length!==rows.length||new Set(model.rows.map(x=>x.signature)).size!==rows.length)return reject('same-chart-axis-domain-required');
   const by=new Map(model.rows.map(x=>[x.signature,x]));
   if(rows.some(r=>!by.has(r.signature)))return reject('same-chart-axis-domain-required');
   axisCells.push(by);
  }
  let out;try{out=rows.map(row=>compareRow(row,requirements,axisCells,sharedContributor));}catch{return reject('exact-physical-axis-witness-binding-failed');}
  const independent=requirements.map((q,i)=>({condition:i+1,counts:tally(out.map(r=>r.parts[i]))}));
  return structuredClone({status:'checked-pattern-useful-reasoning',basis,profile,requirements,sharedContributor,independent,counts:tally(out),rows:out,...meta});
 }});
}
