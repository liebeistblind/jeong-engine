// Observed period roots and exposure use independently
// confirmed natal rosters. One physical pair is kept once, with two distinct
// classifications; no element is scored or route promoted.
import {directionalRootKind,directExposureKind} from './natal-root-exposure.mjs';
import {dayPillarReferenceFor,hiddenStemsFor} from './index.mjs';
const levels=['daeun','seun','wolun','ilun'],positions=['year','month','day','hour'];
// Physical evidence is independent of the Day Stem's role assignment. The
// calendar layer may have a checked pillar even when Ten Gods are withheld.
// A confirmed calendar sign must be one of the sixty valid pairs; if a supplied
// roster disagrees with its canonical named slots, reject the layer.
export function physicalPeriodWitnesses(level,view){
 if(!levels.includes(level)||!['at-observation','anchor-withheld'].includes(view?.status)||typeof view.pillar!=='string')return null;
 const parts=view.pillar.split(' ');
 if(parts.length!==2)return null;
 const pair=dayPillarReferenceFor(...parts);
 if(!pair)return null;
 const key=level+'/stem/visible',roster=hiddenStemsFor(pair.branch);
 const physical=[
  [key,{source:level,axis:'stem',slot:'visible',branch:null,stem:pair.stem,phase:pair.stemElement,polarity:pair.stemPolarity}],
  ...roster.map(h=>[level+'/branch/'+h.role,{source:level,axis:'branch',slot:h.role,branch:pair.branch,stem:h.stem,phase:h.element,polarity:h.polarity}])
 ];
 const reify=([id,v])=>[id,{...v,element:v.phase}];
 if(view.status==='anchor-withheld'){
  if(view.witnesses!=null||view.roles!=null)return null;
  return Object.fromEntries(physical.map(reify));
 }
 if(!view.witnesses||Object.keys(view.witnesses).length!==physical.length)return null;
 if(!physical.every(([id,canonical])=>{
  const actual=view.witnesses[id];
  return actual&&Object.entries(canonical).every(([k,v])=>actual[k]===v);
 }))return null;
 return Object.fromEntries(physical.map(([id,v])=>[id,{...view.witnesses[id],...v,element:v.phase}]));
}
export function periodRootExposure(natal,context){
 const witnesses={...natal.witnesses},pairs={},groups=[];
 for(const level of levels){
  const observed=physicalPeriodWitnesses(level,context.at[level]);
  const periodStem=observed?level+'/stem/visible':null;
  const periodRoster=observed?Object.keys(observed).filter(id=>observed[id].axis==='branch'):null;
  if(observed)Object.assign(witnesses,observed);
  for(const position of positions){
   const root=natal.roots.find(p=>p.position===position),hidden=natal.exposures.find(p=>p.position===position);
   const directions=[
    {direction:'period-to-natal',visible:periodStem,hidden:hidden?.roster??null},
    {direction:'natal-to-period',visible:root?.reference??null,hidden:periodRoster}
   ];
   for(const g of directions){
    // Withheld is not an empty list, even if a different pair is observed.
    const ids=g.visible&&g.hidden?g.hidden.map(h=>{
     const id=g.visible+'→'+h,a=witnesses[g.visible],b=witnesses[h];
     pairs[id]={visible:g.visible,hidden:h,rootKind:directionalRootKind(a,b,true),exposureKind:directExposureKind(b,a)};
     return id;
    }):null;
    groups.push({level,position,direction:g.direction,status:ids?'checked':'withheld',pairIds:ids});
   }
  }
 }
 return {witnesses,pairs,groups};
}
const order=['no-match','withheld','exact-stem-root','same-phase-root','resource-support'];
export function comparePeriodRootExposure(before,after){
 // Birth roster must be exactly identical, not another possible birth chart.
 const natal=x=>Object.fromEntries(Object.entries(x.witnesses).filter(([id])=>positions.includes(id.split('/')[0])).sort(([a],[b])=>a.localeCompare(b)));
 if(JSON.stringify(natal(before))!==JSON.stringify(natal(after)))return {status:'incompatible-natal-basis',groups:null};
 const identity=(bundle,p)=>{const a=bundle.witnesses[p.visible],b=bundle.witnesses[p.hidden];return [a.stem,a.position??a.source,a.axis,a.role??a.slot,b.stem,b.position??b.source,b.branch,b.role??b.slot,p.rootKind,p.exposureKind];};
 const groups=before.groups.map(g=>{
  const h=after.groups.find(h=>h.level===g.level&&h.position===g.position&&h.direction===g.direction);
  if(g.status!=='checked'||h?.status!=='checked')return {level:g.level,position:g.position,direction:g.direction,status:'withheld'};
  const actual=(x,group)=>group.pairIds.map(id=>identity(x,x.pairs[id]));
  const old=actual(before,g),next=actual(after,h);
  const kinds=x=>x.map(r=>r[8]).sort((a,b)=>order.indexOf(a)-order.indexOf(b));
  const status=JSON.stringify(old)===JSON.stringify(next)?'same-endpoint-pairs':JSON.stringify(kinds(old))===JSON.stringify(kinds(next))?'same-kinds-different-pairs':'different-endpoint-kinds';
  const beforeIds=new Set(g.pairIds),afterIds=new Set(h.pairIds);
  const pairChanges=[...new Set([...beforeIds,...afterIds])].map(id=>{
   const a=beforeIds.has(id)?before.pairs[id]:null,b=afterIds.has(id)?after.pairs[id]:null;
   // Same slot ID permits a comparison, not an assertion that the physical
   // sign persisted; actual named stem, branch and phase witnesses remain.
   const aIdentity=a?identity(before,a):null,bIdentity=b?identity(after,b):null;
   return {id,before:a?{rootKind:a.rootKind,exposureKind:a.exposureKind,identity:aIdentity}:null,after:b?{rootKind:b.rootKind,exposureKind:b.exposureKind,identity:bIdentity}:null,
    status:!a?'observed-only-after':!b?'observed-only-before':a.rootKind!==b.rootKind||a.exposureKind!==b.exposureKind?'kind-changed':JSON.stringify(aIdentity)!==JSON.stringify(bIdentity)?'same-kind-different-sign':'same-endpoint-pair'};
  });
  return {level:g.level,position:g.position,direction:g.direction,status,oldKinds:kinds(old),newKinds:kinds(next),oldPairIds:g.pairIds,newPairIds:h.pairIds,pairChanges};
 });
 return {status:'compared',groups};
}

// Lossless compact representation for reuse alongside the already available
// physical witness dictionary. No chart merge, count or role score.
export function compactPeriodRootExposure(view){
 const ids=Object.keys(view.witnesses),index=new Map(ids.map((id,i)=>[id,i]));
 const pairIds=Object.keys(view.pairs),pairIndex=new Map(pairIds.map((id,i)=>[id,i]));
 return {ids,pairs:pairIds.map(id=>{const p=view.pairs[id];return [index.get(p.visible),index.get(p.hidden),order.indexOf(p.rootKind)];}),
  groups:view.groups.map(g=>[g.level,g.position,g.direction,g.pairIds?.map(id=>pairIndex.get(id))??null])};
}
// Recover the exact expected physical pairing scope from the *entire*
// witness dictionary. A compact payload may not erase one known hidden stem,
// convert a checked group into a withheld group, or borrow another roster.
function fullPhysicalRoster(witnesses,keys,branch,at,axis){
 if(!branch||!keys.length)return keys.length?false:null;
 const canonical=hiddenStemsFor(branch),expected=canonical.map(h=>at+'/'+(axis==='hidden'?'hidden':'branch')+'/'+h.role);
 if(keys.length!==expected.length||expected.some(id=>!keys.includes(id)))return false;
 if(!canonical.every((h,i)=>{
  const w=witnesses[expected[i]];
  return w?.axis===axis&&w.branch===branch&&w.stem===h.stem&&w.element===h.element&&w.polarity===h.polarity&&(axis==='hidden'?w.position===at&&w.role===h.role:w.source===at&&w.slot===h.role);
 }))return false;
 return expected;
}
function expectedPhysicalGroups(witnesses){
 const keys=Object.keys(witnesses),known=new Set(),natal={},period={};
 const stemIsCanonical=w=>{
  if(!w||w.axis!=='stem')return false;
  const p=dayPillarReferenceFor(w.stem,'Ja')??dayPillarReferenceFor(w.stem,'Chuk');
  return Boolean(p&&w.element===p.stemElement&&w.polarity===p.stemPolarity);
 };
 for(const position of positions){
  const stem=position+'/stem',branch=position+'/branch',v=witnesses[stem],b=witnesses[branch];
  if(v){if(!stemIsCanonical(v)||v.position!==position)return null;known.add(stem);}
  if(b){const canonical=dayPillarReferenceFor('Gap',b.branch)??dayPillarReferenceFor('Eul',b.branch);if(!canonical||b.position!==position||b.axis!=='branch'||b.element!==canonical.branchElement)return null;known.add(branch);}
  const ids=keys.filter(id=>id.startsWith(position+'/hidden/')),roster=fullPhysicalRoster(witnesses,ids,b?.branch,position,'hidden');
  if(roster===false)return null;if(roster)for(const id of roster)known.add(id);
  natal[position]={stem:v?stem:null,roster};
 }
 for(const level of levels){
  const stem=level+'/stem/visible',v=witnesses[stem],ids=keys.filter(id=>id.startsWith(level+'/branch/'));
  if(v){
   if(!stemIsCanonical(v)||v.source!==level||v.slot!=='visible'||!ids.length)return null;
   const branch=witnesses[ids[0]]?.branch,pair=dayPillarReferenceFor(v.stem,branch);if(!pair)return null;
   const roster=fullPhysicalRoster(witnesses,ids,branch,level,'branch');if(!roster)return null;
   known.add(stem);for(const id of roster)known.add(id);period[level]={stem,roster};
  }else{if(ids.length)return null;period[level]={stem:null,roster:null};}
 }
 if(known.size!==keys.length||keys.some(k=>!known.has(k)))return null;
 const pair=(visible,roster)=>visible&&roster?roster.map(id=>visible+'→'+id):null;
 return Object.fromEntries(levels.flatMap(level=>positions.flatMap(position=>[
  [level+'/'+position+'/period-to-natal',pair(period[level].stem,natal[position].roster)],
  [level+'/'+position+'/natal-to-period',pair(natal[position].stem,period[level].roster)]
 ])));
}
export function restorePeriodRootExposure(compact,witnesses){
 if(!compact||!witnesses||!Array.isArray(compact.ids)||!Array.isArray(compact.pairs)||!Array.isArray(compact.groups)||new Set(compact.ids).size!==compact.ids.length||compact.ids.some(id=>!Object.hasOwn(witnesses,id))||compact.ids.length!==Object.keys(witnesses).length)return null;
 const expected=expectedPhysicalGroups(witnesses);if(!expected)return null;
 const pairs={},pairIds=[];
 for(const tuple of compact.pairs){
  if(!Array.isArray(tuple)||tuple.length!==3||!tuple.every(Number.isSafeInteger))return null;
  const [a,b,k]=tuple,visible=compact.ids[a],hidden=compact.ids[b],kind=order[k];
  if(!visible||!hidden||!kind||witnesses[visible].axis!=='stem'||!['branch','hidden'].includes(witnesses[hidden].axis))return null;
  if(directionalRootKind(witnesses[visible],witnesses[hidden],true)!==kind)return null;
  const id=visible+'→'+hidden;if(Object.hasOwn(pairs,id))return null;
  pairs[id]={visible,hidden,rootKind:kind,exposureKind:directExposureKind(witnesses[hidden],witnesses[visible])};pairIds.push(id);
 }
 const groups=[];
 for(const tuple of compact.groups){
  if(!Array.isArray(tuple)||tuple.length!==4)return null;
  const [level,position,direction,offsets]=tuple;
  if(!levels.includes(level)||!positions.includes(position)||!['period-to-natal','natal-to-period'].includes(direction))return null;
  if(offsets!==null&&(!Array.isArray(offsets)||offsets.some(i=>!Number.isSafeInteger(i)||!pairIds[i])))return null;
  const ids=offsets===null?null:offsets.map(i=>pairIds[i]);
  // No group may borrow a different observed period or birth position.
  const wanted=expected[level+'/'+position+'/'+direction];
  if(JSON.stringify(ids)!==JSON.stringify(wanted))return null;
  if(ids?.some(id=>{const p=pairs[id],a=witnesses[p.visible],b=witnesses[p.hidden];return direction==='period-to-natal'?a.source!==level||b.position!==position:a.position!==position||b.source!==level;}))return null;
  groups.push({level,position,direction,status:ids?'checked':'withheld',pairIds:ids});
 }
 if(groups.length!==32||new Set(groups.map(g=>[g.level,g.position,g.direction].join('/'))).size!==32)return null;
 const used=groups.flatMap(g=>g.pairIds??[]);
 if(used.length!==pairIds.length||new Set(used).size!==pairIds.length)return null;
 return {witnesses:Object.fromEntries(compact.ids.map(id=>[id,witnesses[id]])),pairs,groups};
}
