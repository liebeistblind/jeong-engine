// Compare symbolic name channels to each existing group phase once. Physical
// group conditions remain in the original whole-chart basis without duplication.
import {namingPhaseRelation} from './naming-review.mjs';
const positions=['year','month','day','hour'];
const chartKey=chart=>positions.every(p=>typeof chart?.[p]==='string')?positions.map(p=>chart[p]).join('|'):null;
function symbolicChannels(review){
 const alternatives=new Map((review.sounds.conditional?.onsets??[]).map(x=>[x.index,x.phases]));
 const sound=review.sounds.entries.map((r,index)=>({index,part:r.part,syllable:r.syllable,symbol:r.symbol??null,primaryPhase:r.phase,status:r.status,options:r.phase?[{phase:r.phase,status:'declared-primary'}]:(alternatives.get(index)??[]).map(phase=>({phase,status:'experimental-alternative'}))}));
 const meaning=review.meanings.entries.map((r,index)=>({index,part:r.part,label:r.label??null,primaryPhase:r.phase,status:r.status,options:r.phase?[{phase:r.phase,status:'declared-symbolic-meaning'}]:[]}));
 return {sound,meaning};
}
const comparePhase=(phase,channels)=>Object.fromEntries(Object.entries(channels).map(([k,v])=>[k,v.map(row=>({...row,options:row.options.map(x=>({...x,relationToGroup:namingPhaseRelation(x.phase,phase)}))}))]));
export function compactNameGroupComparison(basis,review){
 if(!basis?.confirmed)return {status:'withheld',confirmed:null,candidates:null};
 const channels=symbolicChannels(review);
 const phases=new Set([basis.confirmed,...(basis.candidates??[]).map(c=>c.basis)].flatMap(b=>b.groups.map(g=>g.phase)));
 return {status:basis.status,confirmed:basis.confirmed,candidates:basis.candidates??null,symbolicByPhase:Object.fromEntries([...phases].map(phase=>[phase,comparePhase(phase,channels)])),scope:'symbolic-name-to-existing-natal-groups-only',nameAddsPhysicalBranch:false,nameAddsPhysicalRoot:false};
}
export function namingGroupCandidateByChart(context,chart){
 const key=chartKey(chart);
 if(!key||context?.status!=='checked'||!Array.isArray(context.candidates))return null;
 const matching=context.candidates.filter(c=>chartKey(c.chart)===key);
 return matching.length===1?matching[0]:null;
}
// Test reconstruction for proving semantic equivalence to the expanded research view.
export function expandNameGroupComparison(compact){
 if(!compact?.confirmed)return {status:'withheld',confirmed:null,candidates:null};
 const view=basis=>({...basis,groups:basis.groups.map(g=>({...g,symbolicRelation:compact.symbolicByPhase[g.phase],nameAddsPhysicalBranch:compact.nameAddsPhysicalBranch,nameAddsPhysicalRoot:compact.nameAddsPhysicalRoot}))});
 return {status:compact.status,confirmed:view(compact.confirmed),candidates:compact.candidates?.map(c=>({chart:c.chart,...view(c.basis)}))??null,scope:compact.scope};
}
