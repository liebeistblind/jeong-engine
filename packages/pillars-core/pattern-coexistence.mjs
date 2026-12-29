// Private P3 proposed relative pattern structure. Not an adopted historical
// rule, a universal Gyeokguk ranking, a final useful god, or a prediction.
import {patternPathsFromPillars,preparePatternPaths} from './natal-pattern-path-evidence.mjs';
const phases=['Wood','Fire','Earth','Metal','Water'],axisNames=['thermal','moisture','structure'];
const meta={actualPattern:'not-established',actualUsefulGod:'not-established',patternOutcome:'not-established',historicalSelectionVerified:false,ranking:null,countsAreProbabilities:false,selectedBirthSecond:null};
const reject=reason=>({status:'withheld',reason,...meta});
const delta=(a,b)=>(phases.indexOf(b)-phases.indexOf(a)+5)%5;
function compare(row){
 const byId=new Map(row.witnesses.map(x=>[x.id,x])),pairs=[];
 const candidates=row.candidates;
 function paths(from,to,kind){
  const valid=new Set(from.exactVisible.map(p=>p+'/stem/visible'));
  return to.paths.filter(p=>p.kind===kind&&valid.has(p.witnessIds[0])&&p.witnessIds.at(-1)===to.targetId).map(p=>p.witnessIds);
 }
 for(const [i,a] of candidates.entries())for(const b of candidates.slice(i+1)){
  const x=byId.get(a.targetId),y=byId.get(b.targetId),diff=delta(x.element,y.element);
  let relation,from,to,evidence;
  if(diff===1||diff===2){from=a;to=b;relation=diff===1?'generation':'control';evidence=paths(a,b,diff===1?'incoming-generation':'incoming-control');}
  else if(diff===3||diff===4){from=b;to=a;relation=diff===4?'generation':'control';evidence=paths(b,a,diff===4?'incoming-generation':'incoming-control');}
  else{from=a;to=b;relation='same-phase';evidence=[...paths(a,b,'same-phase'),...paths(b,a,'same-phase')];}
  if(!evidence.length)throw Error('candidate pair missing its exact visible physical witness');
  pairs.push({from:from.category,to:to.category,fromTarget:from.targetId,toTarget:to.targetId,relation,evidence});
 }
 const principal=candidates.find(c=>c.slot==='principal');
 const remaining=principal?candidates.filter(c=>c!==principal):[];
 const directionalPriority=!!principal&&remaining.length>0&&remaining.every(c=>pairs.some(p=>p.from===principal.category&&p.to===c.category&&p.relation==='generation'))&&!pairs.some(p=>p.relation==='control');
 const proposal={policy:'exposed-principal-with-directed-secondary-generation@1',state:candidates.length===0?'no-exact-exposure':candidates.length===1?'single-candidate-not-final':directionalPriority?'proposed-primary-and-secondary':'relative-priority-withheld',
  primary:directionalPriority?principal.category:null,secondary:directionalPriority?remaining.map(c=>c.category):[],retained:candidates.map(c=>c.category),reason:directionalPriority?'visible-principal-generates-each-other-exposed-month-stem-with-no-intercandidate-control':candidates.length<2?'no-relative-priority-needed':'no-narrow-priority-proof'};
 return {signature:row.signature,candidates:candidates.map(c=>({category:c.category,stem:c.stem,targetId:c.targetId,slot:c.slot,exactVisible:c.exactVisible})),pairs,proposal,...meta};
}
export function patternCoexistenceFromPillars(p){
 const raw=patternPathsFromPillars(p);if(raw.status!=='checked-pattern-structural-paths')return reject(raw.reason);
 try{return {status:'checked-pattern-candidate-coexistence',...compare(raw)};}catch{return reject('exact-candidate-physical-evidence-required');}
}
export function preparePatternCoexistence(birth){
 const m=preparePatternPaths(birth);if(m.status!=='prepared-pattern-structural-paths')return reject(m.reason);
 const v=m.overview(),rows=v.rows.map(r=>({...compare(r),intervals:r.intervals,cells:r.cells}));
 return Object.freeze({status:'prepared-pattern-candidate-coexistence',basis:m.basis,...meta,overview(){return structuredClone({rows:rows.map(({cells,...r})=>r),profiles:v.profiles,...meta});},
 atProfile(profile){
  if(!v.profiles.includes(profile))return reject('explicit-existing-strength-profile-required');
  const out=rows.map(row=>{
   const cell=row.cells.find(c=>c.profile===profile);
   const roles=cell.candidates.map(c=>({category:c.category,stem:c.stem,axisStates:c.axisStates,supporting:axisNames.filter(a=>c.axisStates[a]==='supports'),opposing:axisNames.filter(a=>c.axisStates[a]==='opposes'),unresolved:axisNames.filter(a=>['withheld','not-directional'].includes(c.axisStates[a]))}));
   // Keep structural priority separate from axis agreement, including conflict.
   return {signature:row.signature,intervals:row.intervals,proposal:row.proposal,pairs:row.pairs,roles};
  });
  return structuredClone({status:'checked-pattern-coexistence-profile',basis:m.basis,profile,rows:out,...meta});
 }});
}
