import {NATAL_INTERACTION_RULES,natalInteractionsForChart} from './natal-interactions.mjs';
import {hiddenStemsFor,natalRootExposureFor} from './index.mjs';
const positions=['year','month','day','hour'];
// The final member of each existing three-harmony roster identifies the storage
// phase for this research profile. No strength, opening or destruction is inferred.
const storage=new Map(NATAL_INTERACTION_RULES.filter(r=>r.kind==='branch'&&r.id==='three-harmony').map(r=>[r.signs[2],r.associatedPhase]));
const key=e=>[e.kind,e.id,...e.participants.map(x=>x.position+'/'+x.sign)].join('/');
const branchRuleIds=new Set(['six-clash','punishment-pair','punishment-trio','self-punishment','six-break']);
const groupRuleIds=new Set(['three-harmony','seasonal-meeting']);
function fullRootRows(roots,stem,target){
 const all=stem.byBranch.flatMap(b=>(b.hidden??[]).filter(x=>x.kind==='exact-stem-root'||x.kind==='same-phase-root').map(x=>({id:x.id,position:b.position,kind:x.kind,stem:roots.witnesses[x.id].stem,role:roots.witnesses[x.id].role})));
 const there=all.filter(x=>x.position===target),other=all.filter(x=>x.position!==target);
 if(!there.length)return null;
 const select=(rows,k)=>rows.filter(x=>x.kind===k).map(x=>x.id);
 return {stem:stem.reference,exactAtTarget:select(there,'exact-stem-root'),samePhaseAtTarget:select(there,'same-phase-root'),exactOutsideTarget:select(other,'exact-stem-root'),samePhaseOutsideTarget:select(other,'same-phase-root'),unknownPositions:stem.byBranch.filter(b=>b.hidden===null).map(b=>b.position)};
}
export function natalVaultContactEvidence(pillars){
 if(!pillars||typeof pillars!=='object')throw new TypeError('natal pillars required');
 const known=positions.filter(p=>pillars[p]?.stem&&pillars[p]?.branch);
 const partial=Object.fromEntries(known.map(p=>[p,pillars[p]]));
 const unknownPositions=positions.filter(p=>!known.includes(p));
 const events=natalInteractionsForChart(partial).events.filter(e=>e.kind==='branch');
 const reading={pillars:partial,hiddenStems:{byPillar:Object.fromEntries(known.map(p=>[p,hiddenStemsFor(partial[p].branch)]))}};
 const roots=natalRootExposureFor(reading);
 const candidates=[];
 for(const position of known){
  const p=partial[position],phase=storage.get(p.branch);if(!phase)continue;
  const relevant=events.filter(e=>e.participants.some(x=>x.position===position));
  const contacts=relevant.filter(e=>branchRuleIds.has(e.id)).map(e=>({id:key(e),rule:e.id,adjacent:e.adjacent,participants:e.participants.map(x=>({...x}))}));
  const groups=relevant.filter(e=>groupRuleIds.has(e.id)).map(e=>({id:key(e),rule:e.id,phase:e.associatedPhase,adjacent:e.adjacent,participants:e.participants.map(x=>({...x})),sameStoredPhase:e.associatedPhase===phase}));
  const ownHidden=Object.entries(roots.witnesses).filter(([,w])=>w.axis==='hidden'&&w.position===position);
  const stored=ownHidden.filter(([,w])=>w.element===phase).map(([id,w])=>({id,stem:w.stem,role:w.role,element:w.element}));
  const rootDependence=roots.roots.flatMap(r=>{const result=fullRootRows(roots,r,position);return result?[result]:[];});
  const distinctContacts=new Set(contacts.flatMap(c=>c.participants.filter(x=>x.position!==position).map(x=>x.position)));
  const status=contacts.length?groups.length?'contact-and-full-group':'contact-only':groups.length?'full-group-only':unknownPositions.length?'no-checked-contact-open-coverage':'no-checked-contact';
  candidates.push({id:position+'/branch',position,branch:p.branch,storedPhase:phase,stored,contacts,groups,rootDependence,distinctContactPositions:[...distinctContacts],status,coverage:unknownPositions.length?'partial':'complete',actualOpening:'not-established',actualRootDamage:'not-established'});
 }
 return {profile:'jeong-vault-physical-contact-beta@1',unknownPositions,candidates,scope:'physical relation witnesses only',actualOpening:'not-established',actualRootDamage:'not-established'};
}
