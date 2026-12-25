// Explain which confirmed timing sources can supply each missing distinct
// branch. Necessity is relative to checked sources; a missing natal condition
// or an unavailable period can prevent a global conclusion.
import {observedBranchAssignments} from './timing-branch-routes.mjs';
import {NATAL_INTERACTION_RULES} from './natal-interactions.mjs';
const positions=['year','month','day','hour'],levels=['daeun','seun','wolun','ilun'];
const checkedBranch=x=>typeof x==='string'&&['Ja','Chuk','In','Myo','Jin','Sa','O','Mi','Sin','Yu','Sul','Hae'].includes(x);
const catalog=NATAL_INTERACTION_RULES.filter(x=>['three-harmony','seasonal-meeting'].includes(x.id));
export function sourceNecessity(signs,natal,available){
 if(!Array.isArray(signs)||signs.length!==3||new Set(signs).size!==3||!signs.every(checkedBranch))return {status:'withheld'};
 if(!natal||!available||!positions.every(p=>natal[p]==null||checkedBranch(natal[p]))||!levels.every(p=>available[p]==null||checkedBranch(available[p])))return {status:'withheld'};
 const natalKnown=new Set(positions.map(p=>natal[p]).filter(checkedBranch));
 const unknownNatal=positions.filter(p=>!checkedBranch(natal[p])),uncheckedLevels=levels.filter(l=>!checkedBranch(available[l]));
 const checked=Object.fromEntries(levels.filter(l=>checkedBranch(available[l])).map(l=>[l,available[l]]));
 const missing=signs.filter(s=>!natalKnown.has(s));
 const routes=observedBranchAssignments(signs,natalKnown,checked);
 const sourceSets=routes.map(route=>route.map(x=>x.level));
 const checkedRequired=!missing.length?[]:sourceSets.length&&!unknownNatal.length?levels.filter(l=>sourceSets.every(r=>r.includes(l))):null;
 const individuallySufficient=sourceSets.filter(r=>r.length===1).map(r=>r[0]);
 const minimumCount=routes.length?Math.min(...sourceSets.map(r=>r.length)):null;
 const missingDespiteAllChecked=missing.filter(s=>!Object.values(checked).includes(s));
 const unknownSlots=unknownNatal.length+uncheckedLevels.length;
 const status=!missing.length?'already-natal':sourceSets.length?unknownNatal.length?'observed-with-unresolved-natal-completion':'timing-completion':!unknownSlots?'checked-absent':missingDespiteAllChecked.length>unknownSlots?'bounded-absent':'withheld';
 return {status,scope:'exact-checked-branch-positions-only',signs:[...signs],unknownNatal,uncheckedLevels,missingSigns:missing,missingDespiteAllChecked,
  suppliers:missing.map(sign=>({sign,levels:levels.filter(l=>checked[l]===sign)})),minimalRoutes:routes,minimumCountAmongChecked:minimumCount,
  requiredAmongChecked:checkedRequired,requiredAcrossAllLevels:!missing.length?[]:checkedRequired!==null&&!uncheckedLevels.length?checkedRequired:null,
  individuallySufficientAmongChecked:!missing.length?[]:unknownNatal.length?null:individuallySufficient,
  transformation:'not-determined'};
}
// Physical source roster, never a nominal candidate. One natal chart and one
// actual queried timing snapshot are required; no clock inference.
export function timingGroupSourceNecessity(timing,requestedGroups=timing?.longFlow?.groupGrounding?.groups??[]){
 const root=timing?.rootExposure?.witnesses;
 if(!root)return {status:'withheld',groups:[]};
 const natal=Object.fromEntries(positions.map(p=>[p,root[p+'/branch']?.branch??null]));
 const available=Object.fromEntries(levels.map(l=>[l,Object.values(root).find(w=>w.source===l&&w.axis==='branch')?.branch??null]));
 // A group exposed through an unresolved whole-chart candidate may have no
 // confirmed natal participant. Still account for its actually checked
 // suppliers while leaving the missing positions and necessity unresolved.
 // Only catalog-identical requests from the existing physical group view
 // extend the default roster; nominal candidate signs never enter natalKnown.
 const requested=new Set((Array.isArray(requestedGroups)?requestedGroups:[]).map(g=>g?.id+'/'+g?.phase+'/'+(Array.isArray(g?.signs)?g.signs.join('/'):'')).filter(Boolean));
 return {status:'checked',groups:catalog.filter(g=>g.signs.some(s=>Object.values(natal).includes(s))||requested.has(g.id+'/'+g.associatedPhase+'/'+g.signs.join('/'))).map(g=>({id:g.id,phase:g.associatedPhase,...sourceNecessity(g.signs,natal,available)}))};
}
