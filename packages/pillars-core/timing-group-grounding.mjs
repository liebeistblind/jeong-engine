// Preserve an observed branch route and its own
// physical support; don't merge alternative period witnesses or possible charts.
import {dayPillarReferenceFor,seasonalPhaseState} from './index.mjs';
import {physicalPeriodWitnesses} from './timing-root-exposure.mjs';
import {directionalRootKind} from './natal-root-exposure.mjs';
import {natalInteractionRulesFor} from './natal-interactions.mjs';
const positions=['year','month','day','hour'],levels=['daeun','seun','wolun','ilun'];
const phases=['Wood','Fire','Earth','Metal','Water'];
export function phaseDirection(from,to){
 const i=phases.indexOf(from),j=phases.indexOf(to);
 return i<0||j<0?'withheld':['same-phase','generates-group','restrains-group','group-restrains-stem','group-generates-stem'][(j-i+5)%5];
}
function periodBasis(timing,level){
 const view=timing.balanceContext.at[level],physical=physicalPeriodWitnesses(level,view);
 if(!physical)return null;
 const pair=dayPillarReferenceFor(...view.pillar.split(' '));
 return {id:level,branch:pair.branch,branchPhase:pair.branchElement,stem:physical[level+'/stem/visible'],
  roster:Object.entries(physical).filter(([id])=>id.includes('/branch/')).map(([id,w])=>({id,...w}))};
}
function natalBasis(physical,pos){
 const b=physical[pos+'/branch'];if(!b)return null;
 const stem=physical[pos+'/stem']??null,roster=Object.entries(physical).filter(([id])=>id.startsWith(pos+'/hidden/')).map(([id,w])=>({id,...w}));
 return {id:pos,branch:b.branch,branchPhase:b.element,stem,roster:roster.length?roster:null};
}
// Each actual pair appears once. Nonselected but confirmed sources may
// provide context, never a missing participant of this particular route.
const orderedSources=[...positions,...levels];
export function routeContactScope(leftKnown,rightKnown,leftSelected,rightSelected){
 if(!leftKnown||!rightKnown||!leftSelected&&!rightSelected)return null;
 return leftSelected&&rightSelected?'both-route-participants':'participant-and-outside-route';
}
export function buildPhysicalBranchPairCatalog(all){
 const known=orderedSources.filter(id=>all[id]),withheld=orderedSources.filter(id=>!all[id]),pairs=[];
 for(let i=0;i<orderedSources.length;i++)for(let j=i+1;j<orderedSources.length;j++){
  const a=orderedSources[i],b=orderedSources[j],x=all[a],y=all[b];if(!x||!y)continue;
  const rules=natalInteractionRulesFor('branch',x.branch,y.branch).map(r=>({id:r.id,category:r.category}));
  if(rules.length)pairs.push({pair:[a,b],signs:[x.branch,y.branch],rules});
 }
 return {known,withheld,pairs};
}
export function branchContactContext(catalog,selected,sources,rule){
 const roleNames=rule.id==='three-harmony'?['growth','king','storage']:['opening','center','turning'];
 const roleBySign=new Map(rule.signs.map((sign,i)=>[sign,roleNames[i]]));
 const roles=new Map(sources.flatMap(s=>[...s.confirmedNatal,...s.checkedPeriods].map(id=>[id,roleBySign.get(s.sign)])));
 const rows=catalog.pairs.flatMap(({pair,signs,rules})=>{
  const [a,b]=pair,scope=routeContactScope(true,true,selected.has(a),selected.has(b));
  if(!scope)return [];
  return [{pair:[...pair],signs:[...signs],scope,roles:[roles.get(a)??null,roles.get(b)??null],rules:rules.map(r=>({...r}))}];
 });
 return {scope:'confirmed-physical-sources-only',checkedSources:[...catalog.known],withheldSources:[...catalog.withheld],
  state:rows.length?'observed':catalog.withheld.length||!selected.size?'withheld':'checked-absent',rows,
  centerClashes:rows.filter(x=>x.roles.includes(roleNames[1])&&x.rules.some(r=>r.id==='six-clash')).map(x=>[...x.pair])};
}
const season=(basis,phase)=>basis?{status:'checked',branch:basis.branch,phase:basis.branchPhase,state:seasonalPhaseState(basis.branchPhase,phase)}:{status:'withheld',branch:null,phase:null,state:null};
export function timingGroupGrounding(timing){
 const routeView=timing.longFlow.observedBranchRoutes,physical=timing.rootExposure.witnesses;
 const eligible=routeView?.status==='checked';
 if(!eligible||!routeView.groups.some(g=>['three-harmony','seasonal-meeting'].includes(g.id)))return {status:eligible?'checked':'withheld',groups:[],unavailableLevels:levels.filter(l=>!physical[l+'/stem/visible']),unknownNatalPositions:positions.filter(p=>!physical[p+'/branch']),clockMode:timing.observation.timeMode};
 const natal=Object.fromEntries(positions.map(p=>[p,natalBasis(physical,p)]));
 const period=Object.fromEntries(levels.map(p=>[p,periodBasis(timing,p)]));
 let pairCatalog=null;
 const groups=routeView.groups.flatMap(group=>{
  if(!['three-harmony','seasonal-meeting'].includes(group.id))return [];
  const rule=natalInteractionRulesFor('branch',...group.signs).find(x=>x.id===group.id);
  if(!rule)return [];
  const phase=rule.associatedPhase;
  const patterns=group.patterns.map(pattern=>{
   const routes=pattern.routes.map(route=>{
    // Only positions physically confirmed in this reading and exact named
    // period slots in THIS route count; candidate-only branches stay withheld.
    const sources=group.signs.map(sign=>{
     const confirmedNatal=positions.filter(p=>natal[p]?.branch===sign);
     const assigned=route.filter(r=>r.sign===sign);
     const checkedPeriods=assigned.filter(r=>period[r.level]?.branch===sign).map(r=>r.level);
     const withheldPeriods=assigned.filter(r=>period[r.level]?.branch!==sign).map(r=>r.level);
     return {sign,confirmedNatal,checkedPeriods,withheldPeriods,status:confirmedNatal.length||checkedPeriods.length?'observed':'withheld'};
    });
    const natalIds=[...new Set(sources.flatMap(s=>s.confirmedNatal))],periodIds=[...new Set(sources.flatMap(s=>s.checkedPeriods))];
    const basis=[...natalIds.map(p=>natal[p]),...periodIds.map(p=>period[p])];
    const roots=basis.map(origin=>{
     const ref=origin.stem;
     return {source:origin.id,stem:ref?.stem??null,relationToGroup:ref?phaseDirection(ref.element,phase):'withheld',
      contacts:basis.map(target=>({target:target.id,branch:target.branch,
       hidden:ref&&target.roster?target.roster.map(w=>({id:w.id,stem:w.stem,kind:directionalRootKind(ref,w,true)})):null}))};
    });
    return {route,sources,status:sources.every(s=>s.status==='observed'&&!s.withheldPeriods.length)?'physical-membership-observed':'physical-basis-withheld',
     visibleStems:roots,branchContacts:branchContactContext(pairCatalog??=buildPhysicalBranchPairCatalog({...natal,...period}),new Set([...natalIds,...periodIds]),sources,rule)};
   });
   return {status:pattern.status,routes};
  });
  return [{id:group.id,signs:group.signs,phase,natalSeason:season(natal.month,phase),currentSeason:season(period.wolun,phase),patterns,transformation:'not-determined'}];
 });
 return {status:'checked',groups,unavailableLevels:levels.filter(l=>!period[l]),unknownNatalPositions:positions.filter(p=>!natal[p]),clockMode:timing.observation.timeMode};
}
