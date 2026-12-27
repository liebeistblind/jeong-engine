import {resolveTimingPhysicalDomain,isTimingPhysicalDomain} from './timing-physical-domain.mjs';
import {natalInteractionRulesFor} from './natal-interactions.mjs';
import {voidBranchesFor} from './void-branches.mjs';
import {cheoneulFor} from './day-stem-markers.mjs';
const natal=['year','month','day','hour'],periods=['daeun','seun','wolun','ilun'],positions=[...natal,...periods],anchors=['year','day'];
const families={harmony:['six-harmony','three-harmony','seasonal-meeting'],clash:['six-clash'],punishment:['mutual-punishment','self-punishment','punishment-trio']};
const trusted=new WeakSet(),derived=new WeakMap(),freeze=x=>{if(x&&typeof x==='object'&&!Object.isFrozen(x)){for(const v of Object.values(x))freeze(v);Object.freeze(x);}return x;};
const withheld=reason=>({status:'withheld',reason,candidates:[]});
const key=slots=>slots.some(p=>periods.includes(p))?'timing-involved':'natal-only';
const status=(w,u)=>w.length?'observed':u?'withheld':'checked-absent';
function evidence(chart,observed,unavailable,inactive){
 const known={...chart,...observed},roster=positions.filter(p=>known[p]),hits=[];
 const record=ks=>{for(const rule of natalInteractionRulesFor('branch',...ks.map(p=>known[p].branch)))if(Object.values(families).flat().includes(rule.id)||['half-combination','punishment-pair'].includes(rule.id)){
  hits.push({id:rule.id,positions:ks,signs:ks.map(p=>known[p].branch),scope:key(ks)});
 }};
 for(let i=0;i<roster.length;i++)for(let j=i+1;j<roster.length;j++){record([roster[i],roster[j]]);for(let k=j+1;k<roster.length;k++)record([roster[i],roster[j],roster[k]]);}
 const noble=cheoneulFor(chart.day.stem);
 const views=anchors.map(anchor=>{
  const a=chart[anchor],voidPair=voidBranchesFor(a.stem,a.branch).branches.map(x=>x.branch);
  const rows=positions.map(target=>{
   if(inactive.includes(target))return {target,state:'inactive',evidence:null};
   const n=known[target];if(!n)return {target,state:'withheld',evidence:null};
   if(!voidPair.includes(n.branch))return {target,branch:n.branch,state:'checked-non-match',evidence:null};
   const attached=hits.filter(h=>h.positions.includes(target));
   const evidence=Object.fromEntries(Object.entries(families).map(([family,ids])=>{
    const contacts=attached.filter(x=>ids.includes(x.id)),nat=contacts.filter(x=>x.scope==='natal-only'),timed=contacts.filter(x=>x.scope==='timing-involved');
    return [family,{natal:{state:status(nat,false),witnesses:nat},timing:{state:status(timed,unavailable.length>0),witnesses:timed},combined:{state:status(contacts,unavailable.length>0),witnesses:contacts}}];
   }));
   const witnesses=noble.branches.includes(n.branch)?[{rule:'cheoneul',anchor:'day',dayStem:chart.day.stem,target,branch:n.branch,scope:periods.includes(target)?'timing-involved':'natal-only'}]:[];
   evidence.noble={natal:{state:status(witnesses.filter(x=>x.scope==='natal-only'),false),witnesses:witnesses.filter(x=>x.scope==='natal-only')},timing:{state:status(witnesses.filter(x=>x.scope==='timing-involved'),false),witnesses:witnesses.filter(x=>x.scope==='timing-involved')},combined:{state:status(witnesses,false),witnesses}};
   return {target,branch:n.branch,state:'matched',evidence,partial:attached.filter(x=>['half-combination','punishment-pair'].includes(x.id)),actualVoidRemoval:'unresolved'};
  });
  return {anchor,anchorPillar:a.pillar,voidPair,rows};
 });
 return views;
}
export function timingHaegongFor(birth,observation,options={}){
 const resolved=resolveTimingPhysicalDomain(birth,observation,options);if(resolved.status!=='checked')return withheld(resolved.reason);
 return timingHaegongFromPhysicalDomain(resolved);
}
export function timingHaegongFromPhysicalDomain(resolved){
 if(!isTimingPhysicalDomain(resolved))return withheld('trusted-physical-domain-required');
 if(derived.has(resolved))return derived.get(resolved);
 const {charts,observed,unavailable,inactive}=resolved;
 if(!charts.length||charts.length>64)return withheld('complete-birth-domain-required');
 const candidates=charts.map(p=>({signature:natal.map(k=>p[k].pillar).join('|'),views:evidence(p,observed,unavailable,inactive)}));
 const out=freeze({profile:'kr-timed-haegong-evidence-research@1',status:'evidence-only',observationUtc:resolved.observationUtc,timeMode:resolved.timeMode,
  observed:Object.fromEntries(Object.entries(observed).map(([p,v])=>[p,v.pillar])),unavailable,inactive,candidates,actualVoidRemoval:'unresolved',
  scope:'Anchor Year/Day and target physical slot stay distinct. Complete branch relation or noble-marker contact is evidence only; no void removal or life outcome is established.'});
 trusted.add(out);derived.set(resolved,out);return out;
}
export function queryTimingHaegong(view,{anchor,target,scope='combined',required=[]}={}){
 if(!trusted.has(view))return withheld('trusted-domain-required');
 if(!anchors.includes(anchor)||!positions.includes(target)||!['natal','timing','combined'].includes(scope)||!Array.isArray(required)||!required.length||new Set(required).size!==required.length||required.some(k=>!Object.hasOwn(families,k)&&k!=='noble'))throw RangeError('Choose one anchor, physical target, scope and distinct families');
 const rows=view.candidates.map(c=>{
  const row=c.views.find(x=>x.anchor===anchor).rows.find(x=>x.target===target);
  const states=required.map(f=>scope==='natal'&&periods.includes(target)?'checked-absent':row.state==='matched'?row.evidence[f][scope].state:row.state==='withheld'?'withheld':'checked-absent');
  const individual=states.map(s=>s==='checked-absent'?'excluded':s),joint=individual.includes('excluded')?'excluded':individual.includes('withheld')?'withheld':'observed';
  const partial=row.state==='matched'?(row.partial??[]).filter(w=>scope==='combined'||(scope==='natal'&&w.scope==='natal-only')||(scope==='timing'&&w.scope==='timing-involved')):[];
  return {signature:c.signature,individual,joint,witnesses:row.state==='matched'?required.map(f=>row.evidence[f][scope].witnesses):[],partial};
 });
 return {status:'evidence-only',anchor,target,scope,required:[...required],candidateCount:rows.length,individual:required.map((f,i)=>({family:f,observed:rows.filter(r=>r.individual[i]==='observed').length,excluded:rows.filter(r=>r.individual[i]==='excluded').length,withheld:rows.filter(r=>r.individual[i]==='withheld').length})),joint:{observed:rows.filter(r=>r.joint==='observed').length,excluded:rows.filter(r=>r.joint==='excluded').length,withheld:rows.filter(r=>r.joint==='withheld').length},rows,actualVoidRemoval:'unresolved'};
}

/** Collapse the two independent anchor flags by physical target, not by marker
 * count. A target can carry both flags without becoming two positions.
 * This summary is calculated void membership only; no evidence family or
 * hypothesized release changes these flags. */
export function summarizeTimingVoidTargets(view){
 if(!trusted.has(view))return withheld('trusted-domain-required');
 const rows=view.candidates.map(c=>{
  const targets=positions.map(target=>{
   const flags=Object.fromEntries(anchors.map(anchor=>{
    const a=c.views.find(x=>x.anchor===anchor),r=a.rows.find(x=>x.target===target);
    return [anchor,{state:r.state,branch:r.branch??null,voidPair:[...a.voidPair]}];
   }));
   const matchedAnchors=anchors.filter(a=>flags[a].state==='matched');
   const state=matchedAnchors.length?'matched':anchors.some(a=>flags[a].state==='withheld')?'withheld':
    anchors.every(a=>flags[a].state==='inactive')?'inactive':'checked-non-match';
   return {target,state,matchedAnchors,flags};
  });
  return {signature:c.signature,targets,matchedPhysicalTargets:targets.filter(r=>r.state==='matched').length,matchedAnchorFlags:targets.reduce((n,r)=>n+r.matchedAnchors.length,0)};
 });
 const countStates=states=>Object.fromEntries(['matched','checked-non-match','withheld','inactive'].map(s=>[s,states.filter(x=>s===x).length]));
 const allSame=values=>values.every(v=>JSON.stringify(v)===JSON.stringify(values[0]))?values[0]:null;
 const blocks=Object.fromEntries(anchors.map(anchor=>{
  const a=view.candidates.map(c=>c.views.find(x=>x.anchor===anchor)),pair=allSame(a.map(v=>v.voidPair));
  return [anchor,{pillar:allSame(a.map(x=>x.anchorPillar)),voidPair:pair?[...pair]:null,status:pair?'confirmed-block':'conditional-block'}];
 }));
 return {status:'evidence-only',candidateCount:rows.length,anchors:blocks,
  targets:positions.map(target=>{
   const values=rows.map(r=>r.targets.find(x=>x.target===target));
   return {target,physical:countStates(values.map(r=>r.state)),anchors:Object.fromEntries(anchors.map(a=>[a,countStates(values.map(r=>r.flags[a].state))]))};
  }),rows,actualVoidRemoval:'unresolved'};
}
