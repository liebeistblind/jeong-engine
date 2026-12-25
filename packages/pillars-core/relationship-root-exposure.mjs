// Directional symbolic correspondence across independent birth charts.
// Another person's hidden stem is not a root in the reference person's own chart.
import {directionalRootKind,directExposureKind} from './natal-root-exposure.mjs';
const positions=['year','month','day','hour'],kinds=['exact-stem-root','same-phase-root','resource-support'];
const evidence=(rows,kind)=>rows.some(g=>g.pairs?.some(p=>p.rootKind===kind))?'observed':rows.some(g=>g.pairs===null)?'withheld':'checked-absent';
export function crossRootCorrespondence(own,counterpart){
 if(!['observed','withheld','checked-absent'].includes(own)||!['observed','withheld','checked-absent'].includes(counterpart))return null;
 return counterpart==='observed'?own==='checked-absent'?'counterpart-only':own==='observed'?'both-separate':'own-unresolved':counterpart==='withheld'?'counterpart-withheld':'no-counterpart-match';
}
function directed(reference,target){
 const groups=positions.map(position=>{
  const root=reference.roots.find(r=>r.position===position),ref=root?.reference??null,visible=reference.witnesses[ref];
  const local=root?.byBranch.map(b=>({position:b.position,pairs:b.hidden?.map(h=>({id:h.id,rootKind:h.kind}))??null}))??[];
  const checks=positions.map(at=>{
   const hidden=target.exposures.find(g=>g.position===at)?.roster??null;
   const pairs=visible&&hidden?hidden.map(id=>{const w=target.witnesses[id];return {id,rootKind:directionalRootKind(visible,w,true),exposureKind:directExposureKind(w,visible)};}):null;
   return {position:at,pairs};
  });
  const state=Object.fromEntries(kinds.map(kind=>[kind,{own:ref?evidence(local,kind):'withheld',counterpart:ref?evidence(checks,kind):'withheld'}]));
  // The counterpart is not merged into or promoted to own natal support.
  const correspondence=Object.fromEntries(kinds.map(kind=>[kind,crossRootCorrespondence(state[kind].own,state[kind].counterpart)]));
  return {position,reference:ref,own:local,counterpart:checks,state,correspondence};
 });
 return {groups};
}
export function crossNatalRootExposure(a,b){
 return {aWitnesses:a.witnesses,bWitnesses:b.witnesses,aFromB:directed(a,b),bFromA:directed(b,a)};
}
