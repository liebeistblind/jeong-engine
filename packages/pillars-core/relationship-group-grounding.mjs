// Selected cross-chart branch triplets remain independent.
// A physical hidden stem in the other chart is correspondence, never own root.
import {natalInteractionRulesFor} from './natal-interactions.mjs';
import {seasonalPhaseState} from './seasonal-phase.mjs';
import {phaseDirection} from './timing-group-grounding.mjs';
const directions={aWithB:['a','b'],bWithA:['b','a']},positions=['year','month','day','hour'];
const validPerson=x=>x==='a'||x==='b';
const phaseKind=['exact-stem-root','same-phase-root','resource-support'];
const personView=(v,p)=>v[p+'Witnesses'];
const rootGroup=(v,p,position)=>v[p==='a'?'aFromB':'bFromA'].groups.find(x=>x.position===position);
const rootId=(p,pos)=>p+'/'+pos;
function branchWitness(root,p,position){const w=personView(root,p)?.[position+'/branch'];return w?.branch?w:null;}
function monthContext(root,p,phase){const w=branchWitness(root,p,'month');return w?{status:'checked',sign:w.branch,monthPhase:w.element,state:seasonalPhaseState(w.element,phase)}:{status:'withheld',sign:null,monthPhase:null,state:null};}
function checkedTriplet(root,group,evidence,base,other,rule){
 if(!validPerson(base)||!validPerson(other)||base===other||!Array.isArray(evidence.base)||evidence.base.length!==2||!evidence.other)return null;
 const members=[...evidence.base.map(x=>({...x,person:base})),{...evidence.other,person:other}];
 if(members.some(x=>!positions.includes(x.position)||branchWitness(root,x.person,x.position)?.branch!==x.sign)||new Set(members.map(x=>rootId(x.person,x.position))).size!==3||new Set(members.map(x=>x.sign)).size!==3||!rule.signs.every(sign=>members.some(m=>m.sign===sign)))return null;
 const names=group.id==='three-harmony'?['growth','king','storage']:['opening','center','turning'];const roleMap=new Map(rule.signs.map((s,i)=>[s,names[i]]));
 return members.map(m=>({...m,id:rootId(m.person,m.position),role:roleMap.get(m.sign)}));
}
function groupContacts(members){const contacts=[];for(let i=0;i<members.length;i++)for(let j=i+1;j<members.length;j++){const a=members[i],b=members[j],rules=natalInteractionRulesFor('branch',a.sign,b.sign).map(r=>({id:r.id,category:r.category}));if(rules.length)contacts.push({pair:[a.id,b.id],scope:a.person===b.person?'within-one-chart':'cross-chart',roles:[a.role,b.role],signs:[a.sign,b.sign],rules});}return contacts;}
// Build the physically checked pair catalog only once. For a particular
// triplet, an outside participant is context, not a fourth group member.
function surroundingBasis(root){
 const all=['a','b'].flatMap(person=>positions.map(position=>({id:rootId(person,position),person,position,branch:branchWitness(root,person,position)?.branch??null})));
 const pairs=new Map();for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++){
  const a=all[i],b=all[j];if(!a.branch||!b.branch)continue;
  const rules=natalInteractionRulesFor('branch',a.branch,b.branch).map(r=>({id:r.id,category:r.category}));if(rules.length)pairs.set(JSON.stringify([a.id,b.id].sort()),rules);
 }
 return {all,pairs};
}
function surroundingContacts(basis,members,base,other){
 const selected=new Set(members.map(m=>m.id));
 const order=[base,other].flatMap(person=>positions.map(position=>basis.all.find(x=>x.id===rootId(person,position))));
 const outside=order.filter(m=>!selected.has(m.id)),withheld=outside.filter(m=>!m.branch).map(m=>m.id),rows=[];
 for(const a of members)for(const b of outside){
  if(!b.branch)continue;const rules=basis.pairs.get(JSON.stringify([a.id,b.id].sort()));if(!rules)continue;
  rows.push({selected:a.id,outside:b.id,scope:a.person===b.person?'within-one-chart':'cross-chart',selectedRole:a.role,signs:[a.sign,b.branch],rules:rules.map(r=>({...r}))});
 }
 return {status:rows.length?'observed':withheld.length?'withheld':'checked-absent',scope:'selected-member-and-outside-triplet',withheldOutside:withheld,rows};
}
function support(root,members,phase){return members.map(source=>{
 const g=rootGroup(root,source.person,source.position),visible=g?.reference?personView(root,source.person)[g.reference]:null;
 const contacts=members.map(target=>{
  const relation=target.person===source.person?'own-root':'counterpart-correspondence';
  if(!visible)return {target:target.id,relation,status:'reference-withheld',witnesses:null};
  const rows=relation==='own-root'?g.own:g.counterpart;const selected=rows.find(x=>x.position===target.position);
  if(!selected?.pairs)return {target:target.id,relation,status:'target-withheld',witnesses:null};
  const lookup=personView(root,target.person);
  if(new Set(selected.pairs.map(x=>x.id)).size!==selected.pairs.length||selected.pairs.some(x=>!lookup?.[x.id]))return {target:target.id,relation,status:'target-withheld',witnesses:null};
  const correspondence={'exact-stem-root':'exact-stem-correspondence','same-phase-root':'same-phase-correspondence','resource-support':'resource-support-correspondence'};
  const matched=selected.pairs.filter(x=>phaseKind.includes(x.rootKind)).map(x=>({id:target.person+'/'+x.id,kind:relation==='own-root'?x.rootKind:correspondence[x.rootKind],stem:lookup[x.id].stem}));
  return {target:target.id,relation,status:matched.length?'observed':'checked-absent',witnesses:matched};
 });
 return {source:source.id,stem:visible?.stem??null,role:source.role,relationToGroup:visible?phaseDirection(visible.element,phase):'withheld',contacts};
});}
export function relationshipGroupGrounding(result){
 const root=result.rootExposure,branchGroups=result.branchGroups;
 let surroundings=null;
 const byDirection=Object.fromEntries(Object.entries(directions).map(([name,[base,other]])=>{
  const origin=branchGroups[name];
  const groups=origin.groups.flatMap(group=>{
   if(!['three-harmony','seasonal-meeting'].includes(group.id))return [];
   const rule=natalInteractionRulesFor('branch',...group.signs).find(x=>x.id===group.id);if(!rule)return [];
   const seen=new Set();
   const routes=group.evidence.map(e=>{
    const members=checkedTriplet(root,group,e,base,other,rule);
    if(!members)return {status:'withheld-invalid-triplet',members:null,contacts:null,physicalSupport:null,surroundingContacts:null};
    const key=JSON.stringify(members.map(m=>m.id).sort());
    if(seen.has(key))return {status:'withheld-duplicate-triplet',members:null,contacts:null,physicalSupport:null,surroundingContacts:null};
    seen.add(key);return {status:'observed-triplet',members,contacts:groupContacts(members),physicalSupport:support(root,members,rule.associatedPhase),surroundingContacts:surroundingContacts(surroundings??=surroundingBasis(root),members,base,other)};
   });
   return [{id:group.id,signs:group.signs,phase:rule.associatedPhase,status:group.status,contributedSigns:group.contributedSigns,season:{base:monthContext(root,base,rule.associatedPhase),other:monthContext(root,other,rule.associatedPhase)},routes,transformation:'not-determined'}];
  });
  return [name,{coverage:origin.coverage,unsettled:origin.unsettled,groups}];
 }));
 return {byDirection,scope:'selected-confirmed-cross-chart-triplets-only'};
}
