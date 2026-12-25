// Interpretation contract: derive scoped conclusions from independent
// physical conditions without treating a branch combination as transformation.
const kinds=['exact-stem-root','same-phase-root','resource-support'];
const state=(hits,unknown)=>hits.length?'observed':unknown?'withheld':'checked-absent';
export function synthesizeRouteConditions(group,route){
 if(!group||!route||!Array.isArray(route.visibleStems)||!route.branchContacts)return {status:'withheld'};
 const complete=route.status==='physical-membership-observed';
 const visible=route.visibleStems.filter(w=>w.stem),unknown=route.visibleStems.filter(w=>!w.stem).map(w=>w.source);
 const aligned=visible.filter(w=>w.relationToGroup==='same-phase');
 const supportive=visible.filter(w=>w.relationToGroup==='generates-group').map(w=>({source:w.source,stem:w.stem}));
 const restraining=visible.filter(w=>w.relationToGroup==='restrains-group').map(w=>({source:w.source,stem:w.stem}));
 const output=visible.filter(w=>w.relationToGroup==='group-generates-stem').map(w=>({source:w.source,stem:w.stem}));
 const controlled=visible.filter(w=>w.relationToGroup==='group-restrains-stem').map(w=>({source:w.source,stem:w.stem}));
 const rootEvidence=Object.fromEntries(kinds.map(kind=>{
  const hits=aligned.flatMap(w=>w.contacts.flatMap(c=>(c.hidden??[]).filter(x=>x.kind===kind).map(x=>({visible:w.source,hidden:x.id,stem:x.stem}))));
  return [kind,{state:state(hits,!complete||unknown.length>0||aligned.some(w=>w.contacts.some(c=>c.hidden===null))),witnesses:hits}];
 }));
 const center=route.branchContacts.centerClashes.map(pair=>route.branchContacts.rows.find(x=>x.pair.join('/')===pair.join('/'))).filter(Boolean);
 const clashUnconfirmed=!complete||route.branchContacts.withheldSources.length>0;
 const alignState=state(aligned,!complete||unknown.length>0);
 const centerState=state(center,clashUnconfirmed);
 // These are separate conditional findings. They are not numerical votes.
 const findings=[
  {id:'structural-membership',state:complete?'observed':'withheld',sources:route.sources},
  {id:'aligned-visible-phase',state:alignState,witnesses:aligned.map(w=>({source:w.source,stem:w.stem})),withheldSources:unknown},
  {id:'aligned-physical-root',...rootEvidence['exact-stem-root']},
  {id:'aligned-same-phase-root',...rootEvidence['same-phase-root']},
  {id:'aligned-generating-resource',...rootEvidence['resource-support']},
  {id:'center-clash',state:centerState,witnesses:center,withheldSources:route.branchContacts.withheldSources},
 ];
 // A verified contrary condition is jointly present even when a positive
 // physical root is present. Absence of a verified root is not a contrary vote.
 const contrast=!complete?'membership-withheld':centerState==='observed'&&rootEvidence['exact-stem-root'].state==='observed'?'aligned-root-and-center-clash':centerState==='observed'?'center-clash-without-confirmed-aligned-exact-root':rootEvidence['exact-stem-root'].state==='observed'&&centerState==='checked-absent'?'aligned-root-no-checked-center-clash':rootEvidence['exact-stem-root'].state==='observed'?'aligned-root-center-clash-unconfirmed':'no-confirmed-aligned-exact-root';
 return {status:'checked-conditions',scope:'selected-physical-route-only',phase:group.phase,contrast,findings,season:{natal:group.natalSeason,current:group.currentSeason},visibleRelations:{supportive,restraining,output,controlled},transformation:'not-determined'};
}
