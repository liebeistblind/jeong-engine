// Integrate structural stage evidence and an explicit counterfactual contact
// scenario on an exact whole chart and identical fixed strength profile.
import {prepareStageStrengthEvidence,readStageStrengthClaim} from './stage-strength-joint.mjs';
import {prepareMultipleNatalContactClimateStrength} from './multiple-contact-climate-strength.mjs';
const meta={actualContactEfficacy:'not-established',actualOutcome:'not-established',actualUsefulGod:'not-established',stageContributesToStrengthNumerator:false,seasonContributesToStrengthNumerator:false,countsAreProbabilities:false,chosenBirthChart:false,chosenConvention:false};
const withheld=reason=>({status:'withheld',reason,...meta}),states=['supported','excluded','unresolved'],join=xs=>xs.includes('excluded')?'excluded':xs.every(x=>x==='supported')?'supported':'unresolved';
const allowed={'thermal-direction':['toward-zero','away-from-zero','unchanged-distance'],'moisture-direction':['toward-zero','away-from-zero','unchanged-distance'],'strength-direction':['increase','decrease','unchanged'],'strength-grade':['sin-yak','so-yak','jung-gang','so-gang','sin-wang']};
function valid(q){return q&&typeof q==='object'&&!Array.isArray(q)&&Object.keys(q).length===2&&Object.hasOwn(allowed,q.kind)&&Array.isArray(q.oneOf)&&q.oneOf.length>0&&new Set(q.oneOf).size===q.oneOf.length&&q.oneOf.every(x=>allowed[q.kind].includes(x));}
const key=q=>q.kind+'/'+[...q.oneOf].sort().join('|'),summarize=xs=>Object.fromEntries(states.map(s=>[s,xs.filter(x=>x===s).length]));
const direction=d=>d>0?'increase':d<0?'decrease':'unchanged',distance=(a,b)=>Math.abs(b)<Math.abs(a)?'toward-zero':Math.abs(b)>Math.abs(a)?'away-from-zero':'unchanged-distance';
const checked=new WeakMap();
export function prepareStageContactEvidence(input,{basis='standard'}={}){
 let stages,contacts;try{stages=prepareStageStrengthEvidence(structuredClone(input),{basis});contacts=prepareMultipleNatalContactClimateStrength(structuredClone(input),{basis});}catch{return withheld('checked-natal-required');}
 if(stages.status!=='prepared-stage-strength-evidence'||contacts.status!=='prepared-natal-contact-climate-strength')return withheld('complete-shared-chart-required');
 const sb=stages.overview(),cb=contacts.overview();
 const exact=a=>a.length>0&&a.every(x=>typeof x.signature==='string'&&x.signature.split('|').length===4)&&new Set(a.map(x=>x.signature)).size===a.length&&new Set(a.map(x=>x.chart)).size===a.length;
 if(!exact(sb.rows)||!exact(cb.rows)||sb.rows.length!==cb.rows.length||sb.rows.some(x=>!cb.rows.some(y=>y.signature===x.signature)))return withheld('identical-whole-chart-basis-required');
 const chartBasis=new Map(sb.rows.map(s=>[s.chart,s.signature])),counterpart=new Map(sb.rows.map(s=>[s.chart,cb.rows.find(c=>c.signature===s.signature).chart])),baseline=new Map(sb.baselines.map(x=>[x.id,x]));
 return Object.freeze({status:'prepared-stage-contact-evidence',candidateCount:sb.rows.length,cellCount:sb.baselines.length,...meta,
 overview:()=>structuredClone(sb.rows.map(({chart,signature})=>({chart,signature}))),
 query({stageConditions,physicalContacts,afterConditions}={}){
  if(!Array.isArray(afterConditions)||afterConditions.length<1||afterConditions.length>4||afterConditions.some(q=>!valid(q))||new Set(afterConditions.map(key)).size!==afterConditions.length)return withheld('one-to-four-distinct-after-conditions-required');
  const s=stages.query(stageConditions),c=contacts.query(physicalContacts);
  if(s.status!=='compared-stage-strength-evidence'||c.status!=='compared-multiple-natal-contact-climate-strength')return withheld('checked-stage-and-contact-conditions-required');
  const byContact=new Map(c.rows.map(r=>[r.chart,r]));if(byContact.size!==cb.rows.length||byContact.size!==c.rows.length)return withheld('contact-basis-changed');
  const rows=[];
  for(const sr of s.rows){
   const cr=byContact.get(counterpart.get(sr.chart)),b=baseline.get(sr.id);
   if(!cr||!b||b.chart!==sr.chart||b.stageProfile!==sr.stageProfile||b.strengthProfile!==sr.strengthProfile)return withheld('exact-stage-and-profile-cell-required');
   const claim=readStageStrengthClaim(s,{cell:sr.id,state:sr.state,stageProfile:sr.stageProfile,strengthProfile:sr.strengthProfile});
   if(claim.status!=='checked-canonical-stage-strength-claim')return withheld('canonical-stage-claim-required');
   let values={},source=null,contactState=cr.state==='not-detected'?'excluded':'unresolved';
   if(cr.state==='checked-counterfactual'){
    const p=cr.strength.profiles.find(x=>x.profile===sr.strengthProfile);
    if(!p||b.numerator!==p.before.numerator||b.denominator!==p.before.denominator||b.grade!==p.before.grade||b.season!==cr.strength.season.state)return withheld('same-strength-baseline-required');
    values={'thermal-direction':distance(cr.climate.before.T,cr.climate.after.T),'moisture-direction':distance(cr.climate.before.M,cr.climate.after.M),'strength-direction':direction(p.deltaNumerator),'strength-grade':p.after.grade};contactState='supported';
    source={omittedIds:cr.omittedIds,byWitness:cr.byWitness,climate:cr.climate,season:cr.strength.season,profile:{profile:p.profile,before:p.before,after:p.after,deltaNumerator:p.deltaNumerator,rootChanges:p.rootChanges}};
   }
   const after=afterConditions.map(q=>{const value=values[q.kind]??null;return {kind:q.kind,value,state:value===null?contactState==='excluded'?'excluded':'unresolved':q.oneOf.includes(value)?'supported':'excluded'};});
   rows.push({id:sr.id,chart:sr.chart,signature:chartBasis.get(sr.chart),stageProfile:sr.stageProfile,strengthProfile:sr.strengthProfile,stageState:sr.state,contactState,after,evidence:claim.evidence,contactSource:source,state:join([sr.state,contactState,...after.map(x=>x.state)])});
  }
  // Evaluate each evidence clause and the complete joint proposition over the
  // exact same cells. An unresolved cell never proves a strict conflict.
  const clauses=[...stageConditions.map((_,i)=>({id:'stage-'+(i+1),kind:'stage',index:i})),{id:'contact',kind:'contact',index:0},...afterConditions.map((_,i)=>({id:'after-'+(i+1),kind:'after',index:i}))];
  const statesFor=r=>[...r.evidence.map(e=>e.state),r.contactState,...r.after.map(e=>e.state)];
  const matrix=rows.map(statesFor),totals=summarize(rows.map(r=>r.state)),individual=clauses.map((c,i)=>({id:c.id,counts:summarize(matrix.map(r=>r[i]))}));
  let minimalConflict=null;
  if(!totals.supported&&individual.every(x=>x.counts.supported>0)){
   // A bitmask per actual cell preserves exclusions and avoids repeated
   // candidate construction when seeking the smallest inconsistent subset.
   const masks=matrix.map(r=>r.reduce((a,x,i)=>x==='excluded'?a|(1<<i):a,0));
   for(let n=2;n<=clauses.length&&!minimalConflict;n++)for(let mask=1;mask<(1<<clauses.length);mask++){
    const ids=clauses.map((c,i)=>mask&(1<<i)?c.id:null).filter(Boolean);
    if(ids.length===n&&masks.every(m=>(m&mask)!==0)){minimalConflict=ids;break;}
   }
  }
  const values={status:'compared-stage-contact-evidence',candidateCount:sb.rows.length,cellCount:rows.length,stageConditions,physicalContacts,afterConditions,totals,individual,minimalConflict,rows,...meta};
  const canonical=structuredClone(values),out=structuredClone(canonical);checked.set(out,canonical);return out;
 }
 });
}
export function readStageContactClaim(result,q){
 const r=checked.get(result),reject=()=>({status:'rejected',reason:'trusted-exact-stage-contact-cell-required',...meta});
 if(!r||!q||typeof q!=='object'||Array.isArray(q)||Object.keys(q).length!==4||!['cell','state','stageProfile','strengthProfile'].every(k=>Object.hasOwn(q,k)))return reject();
 const x=r.rows.find(x=>x.id===q.cell&&x.state===q.state&&x.stageProfile===q.stageProfile&&x.strengthProfile===q.strengthProfile);if(!x)return reject();
 return structuredClone({status:'checked-stage-contact-claim',stageConditions:r.stageConditions,physicalContacts:r.physicalContacts,afterConditions:r.afterConditions,...x,...meta});
}
// Read only the canonical comparison summary; edited or copied outputs are
// not accepted as evidence for a localized explanation or model prompt.
export function readStageContactSummary(result){
 const x=checked.get(result);
 if(!x)return {status:'rejected',reason:'trusted-stage-contact-summary-required',...meta};
 return structuredClone({status:'checked-stage-contact-summary',candidateCount:x.candidateCount,cellCount:x.cellCount,totals:x.totals,individual:x.individual,minimalConflict:x.minimalConflict,...meta});
}
