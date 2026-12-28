// Private extension to the G4 fixed-profile and whole-chart matrix.
// A requirement asks for support of a stated stem on one stated axis;
// a conjunction never mixes natal candidates or weighting hypotheses.
// Distinct conditions may refer to the same stem; they are not physical
// allocations. Disease-remedy and mediation stay unverified.
import {prepareMultiAxisProfileSensitivity as prepareMatrix} from './multi-axis-profile-sensitivity.mjs';
const axes=['thermal','moisture','structure','disease-remedy','mediation'],stems='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' ');
const states=['supports','opposes','neutral','not-directional','withheld'];
const meta=Object.freeze({actualUsefulGod:'not-established',rankingAltered:false,countsAreProbabilities:false,clinicalPrediction:false});
const reject=reason=>({status:'withheld',reason,...meta});
const state=xs=>xs.some(x=>x==='opposes'||x==='neutral')?'excluded':xs.every(x=>x==='supports')?'supported':'unresolved';
const count=xs=>({supported:xs.filter(x=>x==='supported').length,excluded:xs.filter(x=>x==='excluded').length,unresolved:xs.filter(x=>x==='unresolved').length});
const key=q=>q.stem+'|'+q.axis;
function valid(q){return q&&stems.includes(q.stem)&&axes.includes(q.axis);}
function index(domain){
 if(domain?.status!=='checked-multi-axis-profile-matrix'||!Array.isArray(domain.profiles)||!domain.profiles.length||new Set(domain.profiles).size!==domain.profiles.length||!Array.isArray(domain.rows)||!domain.rows.length||new Set(domain.rows.map(r=>r.signature)).size!==domain.rows.length)return null;
 const cells=[];
 for(const row of domain.rows){
  if(typeof row.signature!=='string'||!Array.isArray(row.cells)||row.cells.length!==domain.profiles.length)return null;
  const byProfile=new Map(row.cells.map(c=>[c.profile,c]));if(byProfile.size!==domain.profiles.length||domain.profiles.some(p=>!byProfile.has(p)))return null;
  for(const profile of domain.profiles){const c=byProfile.get(profile);if(!Array.isArray(c.stems)||c.stems.length!==stems.length)return null;
   const byStem=new Map(c.stems.map(s=>[s.stem,s]));if(byStem.size!==stems.length||stems.some(s=>!byStem.has(s)||axes.some(a=>!states.includes(byStem.get(s).axes?.[a]?.state))))return null;
   cells.push({signature:row.signature,profile,byStem});
  }
 }
 return {cells,profiles:domain.profiles.map(x=>x),signatures:domain.rows.map(r=>r.signature)};
}
export function evaluateMultiStemDirection(domain,conditions){
 if(!Array.isArray(conditions)||!conditions.length||conditions.length>6||conditions.some(q=>!valid(q))||new Set(conditions.map(key)).size!==conditions.length)return reject('distinct-stem-axis-requirements-required');
 const d=index(domain);if(!d)return reject('invalid-fixed-profile-matrix');
 const rows=d.cells.map(c=>{
  const values=conditions.map(q=>{const r=c.byStem.get(q.stem);return {stem:q.stem,axis:q.axis,state:r.axes[q.axis].state,evidence:r.axes[q.axis],visible:r.visible,hidden:r.hidden};});
  return {signature:c.signature,profile:c.profile,states:values.map(x=>x.state),evidence:values,status:state(values.map(x=>x.state))};
 });
 const summary=count(rows.map(r=>r.status));
 const individual=conditions.map((q,i)=>({condition:{...q},...count(rows.map(r=>state([r.states[i]])))}));
 const byChart=d.signatures.map(signature=>({signature,...count(rows.filter(r=>r.signature===signature).map(r=>r.status))}));
 const byProfile=d.profiles.map(profile=>({profile,...count(rows.filter(r=>r.profile===profile).map(r=>r.status))}));
 const possibleCharts=byChart.filter(r=>r.supported+r.unresolved>0).length;const possibleProfiles=byProfile.filter(r=>r.supported+r.unresolved>0).length;
 // A minimal certified exclusion requires all cells to contain checked
 // opposition or neutral evidence. Unverified/non-directional axes may
 // prevent that certification even when no checked support exists.
 const conflicts=[];const all=2**conditions.length-1;
 for(let m=1;m<=all;m++){
  if(conflicts.some(x=>(x.mask&m)===x.mask))continue;
  const selected=conditions.map((_,i)=>i).filter(i=>m&(1<<i));
  if(rows.every(r=>state(selected.map(i=>r.states[i]))==='excluded'))conflicts.push({mask:m,indices:selected.map(i=>i+1)});
 }
 const minimalConflicts=conflicts.map(x=>x.indices);
 const separatelyPossible=individual.every(r=>r.supported+r.unresolved>0),separatelySupported=individual.every(r=>r.supported>0);
 return structuredClone({status:'conditional-multi-stem-direction',conditions,cellCount:rows.length,candidateCount:d.signatures.length,profileCount:d.profiles.length,summary,individual,byChart,byProfile,possibleCharts,possibleProfiles,
  checkedJointCharts:byChart.filter(r=>r.supported>0).length,checkedAllProfilesCharts:byChart.filter(r=>r.supported===d.profiles.length).length,
  fixedProfilesSupportingEveryChart:byProfile.filter(r=>r.supported===d.signatures.length).map(r=>r.profile),fixedProfilesPossibleEveryChart:byProfile.filter(r=>r.excluded===0).map(r=>r.profile),
  separatelyPossible,separatelySupported,certifiedJointExclusion:summary.excluded===rows.length,minimalConflicts,rows,...meta});
}
export function prepareMultiStemDirection(birth){
 const m=prepareMatrix(birth);if(m.status!=='prepared-multi-axis-profile-matrix')return reject(m.reason??'checked-matrix-required');const d=m.overview();
 return Object.freeze({status:'prepared-multi-stem-direction',...meta,query:conditions=>evaluateMultiStemDirection(d,conditions)});
}
