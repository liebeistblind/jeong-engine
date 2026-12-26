// Exact natal physical paths and one consistent symbolic name assignment.
// No name is a natal stem/root; never combine separate candidate charts/channels.
import {namePhaseEvidence,isPreparedNamingStructuralBasis} from './naming-structural-paths.mjs';
import {distinctNamingOccurrenceEvidence} from './naming-distinct-occurrences.mjs';
const phases=['Wood','Fire','Earth','Metal','Water'],bit=p=>1<<phases.indexOf(p);
const withheld=reason=>({status:'withheld',reason});
const identity=(day,mechanism,p,w)=>JSON.stringify([day,mechanism,p.from,p.to,w[p.from].stem,w[p.to].stem,w[p.from].branch,w[p.to].branch]);
const checkedStudies=new WeakSet();
export const isPreparedNamingStructuralConjunction=x=>checkedStudies.has(x);
const positions=['year','month','day','hour'];
function completeChart(n){return Object.fromEntries(positions.map(p=>{const w=n.witnesses;const stem=p==='day'?n.dayStem:w[p+'/stem']?.stem,branch=Object.values(w).find(x=>x.position===p&&x.axis==='hidden')?.branch;return [p,stem+' '+branch];}));}
const freeze=x=>{if(x&&typeof x==='object'&&!Object.isFrozen(x)){Object.values(x).forEach(freeze);Object.freeze(x)}return x;};
export function prepareNamingStructuralConjunction(basis,review,channel='sound'){
 if(!isPreparedNamingStructuralBasis(basis))return withheld('checked-naming-basis-required');
 if(!['sound','meaning'].includes(channel))return withheld('unsupported-channel');
 let ev;try{ev=namePhaseEvidence(review,channel)}catch{return withheld('invalid-name-evidence')}if(!ev||!Array.isArray(ev.masks)||!ev.masks.length||ev.masks.some(m=>!Number.isInteger(m)||m<0||m>31))return withheld('invalid-name-evidence');
 if(!ev.occurrences.some(x=>x.phaseOptions.length))return withheld('no-comparable-symbolic-evidence');
 // With a partial natal chart without a whole candidate basis, never claim
 // a full-chart joint condition can be confirmed.
 let source;
 if(basis?.candidateStatus==='invalid-candidate-domain')return withheld('whole-chart-domain-unavailable');
 if(basis?.candidateStatus==='compared')source=basis.candidates;
 else if(basis?.candidates==null&&basis?.confirmed?.status==='checked-natal-named-role-paths'&&!basis.confirmed.missing.length){const chart=completeChart(basis.confirmed);source=[{key:positions.map(p=>chart[p]).join('|'),chart,natal:basis.confirmed}];}
 else return withheld('whole-chart-domain-unavailable');
 if(!Array.isArray(source)||!source.length||source.length>64||Array.from(source).some(c=>!c||typeof c.key!=='string'||c.natal?.status!=='checked-natal-named-role-paths'||c.natal.missing.length)||new Set(source.map(x=>x.key)).size!==source.length)return withheld('invalid-candidate-domain');
 const cases=source.map(c=>{const n=c.natal,paths=Object.fromEntries(n.mechanisms.flatMap(m=>m.paths.map(p=>{
  const key=identity(n.dayStem,m.id,p,n.witnesses);
  return [key,{required:bit(p.fromPhase)|bit(p.toPhase),from:bit(p.fromPhase),to:bit(p.toPhase)}];
 })));return {basis:c.key,chart:c.chart,dayStem:n.dayStem,paths}});
 const value=freeze({status:'prepared-naming-structural-conjunction',channel,cases,namePhases:ev.masks.slice(),declared:ev.declared,unresolved:ev.unresolved,occurrences:ev.occurrences.map(o=>({index:o.index,mask:o.phaseOptions.reduce((m,p)=>m|bit(p),0),unresolved:o.status==='unresolved'}))});checkedStudies.add(value);return value;
}
const validPhaseMask=x=>Number.isInteger(x)&&x>=0&&x<=31;
export function unionNamingPhaseRequirements(a,b){return validPhaseMask(a)&&validPhaseMask(b)?a|b:null;}
export function jointSymbolicMaskSupported(physical,present,required){return physical===true&&validPhaseMask(present)&&validPhaseMask(required)&&(present&required)===required;}
export function queryNamingStructuralConjunction(index,requirements){
 if(!isPreparedNamingStructuralConjunction(index)||index?.status!=='prepared-naming-structural-conjunction'||!Array.isArray(index.cases)||!index.cases.length||index.cases.length>64||Array.from(index.cases).some(c=>!c||typeof c.basis!=='string'||!c.basis||!c.paths||typeof c.paths!=='object'||Array.isArray(c.paths))||new Set(index.cases.map(c=>c.basis)).size!==index.cases.length||!Array.isArray(index.namePhases)||!index.namePhases.length||index.namePhases.length>32||Array.from(index.namePhases).some(m=>!Number.isInteger(m)||m<0||m>31)||new Set(index.namePhases).size!==index.namePhases.length||!Number.isInteger(index.declared)||index.declared<0||index.declared>31||!Array.isArray(requirements)||requirements.length<2||requirements.length>6)return withheld('invalid-conjunction');
 const n=requirements.length,all=(1<<n)-1,r=Array.from(requirements);
 if(r.some(x=>!x||typeof x.path!=='string'||!['from','to','both'].includes(x.side))||new Set(r.map(x=>x.path+'/'+x.side)).size!==n)return withheld('invalid-requirement');
 if(r.some(x=>!index.cases.some(c=>Object.hasOwn(c.paths,x.path))))return withheld('exact-natal-path-unavailable');
 const rows=[],possible=Array(all+1).fill(false);possible[0]=true;const physical=Array(n).fill(false),symbolic=Array(n).fill(false);
 for(const c of index.cases){
  const masks=r.map(req=>{if(!Object.hasOwn(c.paths,req.path))return null;const p=c.paths[req.path];return p?.[req.side==='both'?'required':req.side];});if(masks.some(m=>m!==null&&(!Number.isInteger(m)||m<0||m>31)))return withheld('invalid-path-mask');
  masks.forEach((m,i)=>{physical[i]||=m!==null;symbolic[i]||=m!==null&&index.namePhases.some(p=>(p&m)===m)});
  const each=masks.map(m=>m!==null&&index.namePhases.some(p=>(p&m)===m));
  const subsetMasks=[0];let physicallyPresent=0;for(let i=0;i<n;i++)if(masks[i]!==null)physicallyPresent|=1<<i;
  for(let s=1;s<=all;s++){const b=s&-s,i=31-Math.clz32(b);subsetMasks[s]=unionNamingPhaseRequirements(subsetMasks[s^b],masks[i]??0);if(index.namePhases.some(p=>jointSymbolicMaskSupported((physicallyPresent&s)===s,p,subsetMasks[s])))possible[s]=true;}
  const physicalAll=physicallyPresent===all,required=subsetMasks[all],accepted=index.namePhases.filter(p=>jointSymbolicMaskSupported(physicalAll,p,required));
  const distinct=distinctNamingOccurrenceEvidence(c.paths,r,index.occurrences);
  if(!distinct)return withheld('invalid-occurrence-domain');
  rows.push({basis:c.basis,dayStem:c.dayStem,physicalAll,individual:each,commonMask:physicalAll?required:null,supporting:accepted,declared:physicalAll&&(index.declared&required)===required,distinct});
 }
 const allPhysical=rows.some(x=>x.physicalAll),sameCandidate=rows.some(x=>x.individual.every(Boolean)),joint=rows.some(x=>x.supporting.length),allExplicit=rows.every(x=>x.supporting.length===index.namePhases.length);
 const minimalConflicts=[];for(let s=1;s<=all;s++)if(!possible[s]){const members=r.flatMap((_,i)=>s&(1<<i)?[i]:[]);if(members.every(i=>possible[s^(1<<i)]))minimalConflicts.push(members);}
 const pairs=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)pairs.push({first:i,second:j,possible:possible[(1<<i)|(1<<j)]});
 const status=joint?(allExplicit?'joint-on-every-chart-and-explicit-hypothesis':'joint-on-some-chart-and-explicit-hypothesis'):!allPhysical?'separate-whole-charts-only':index.unresolved?'symbolic-evidence-unconfirmed':sameCandidate?'same-chart-separate-hypotheses-only':symbolic.every(Boolean)?'different-chart-or-hypothesis-only':'one-or-more-symbolic-conditions-not-observed';
 const distinctConfirmed=rows.filter(x=>x.distinct.status==='distinct-occurrences-supported').length,distinctUpper=rows.filter(x=>['distinct-occurrences-supported','distinct-occurrences-unconfirmed'].includes(x.distinct.status)).length;
 const distinctEvery=rows.filter(x=>x.physicalAll&&x.distinct.explicitRange.minimum===x.distinct.required).length;
 return {status,distinctOccurrenceCoverage:{confirmedCandidates:distinctConfirmed,allExplicitHypothesesCandidates:distinctEvery,possibleCandidatesIncludingUnknown:distinctUpper,assumption:'one-name-occurrence-per-distinct-natal-witness',countsAreProbabilities:false},physicalPossible:physical,symbolicPossible:symbolic,allPhysicalSameChart:allPhysical,sameChartIndividualSymbolicPossible:sameCandidate,jointPossible:joint,pairs,minimalConflicts,rows,nameAddsPhysicalRoot:false,countsAreProbabilities:false,selectedChart:null};
}
