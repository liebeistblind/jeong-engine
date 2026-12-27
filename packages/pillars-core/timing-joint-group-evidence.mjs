// Joint branch-group evidence; all period sources must be physically checked.
// No candidate is selected and candidate counts are not probabilities.
import {NATAL_INTERACTION_RULES,dayPillarReferenceFor} from './index.mjs';
import {observedBranchAssignments} from './timing-branch-routes.mjs';
import {currentDaeun} from './current-calendar-periods.mjs';
import {dateDaeunMinuteModel} from './date-daeun-window.mjs';
const levels=['daeun','seun','wolun','ilun'],positions=['year','month','day','hour'];
const signs=new Set(['Ja','Chuk','In','Myo','Jin','Sa','O','Mi','Sin','Yu','Sul','Hae']);
const canonical=NATAL_INTERACTION_RULES.filter(r=>['three-harmony','seasonal-meeting'].includes(r.id));
const key=g=>g.id+'/'+g.signs.join('/'),bits=m=>levels.filter((_,i)=>m&(1<<i)),size=m=>bits(m).length;
const checked=new WeakMap(),withheld=reason=>Object.freeze({status:'withheld',reason});
const freeze=x=>{if(x&&typeof x==='object'&&!Object.isFrozen(x)){for(const v of Object.values(x))freeze(v);Object.freeze(x);}return x;};
const minimal=rows=>[...new Set(rows)].filter(x=>!rows.some(y=>y!==x&&(x&y)===y)).sort((a,b)=>a-b);
/** Inclusion-minimal unions of physical timing-level masks. */
export function combineJointGroupRouteMasks(rows){let union=[0];for(const row of rows)union=minimal(union.flatMap(x=>row.map(y=>x|y)));return union;}
const mask=route=>route.reduce((m,v)=>m|1<<levels.indexOf(v.level),0);
const cap=rows=>rows.flat().reduce((x,y)=>x&y,15);
const minSize=xs=>Math.min(...xs.map(size));
/** A nominal recorded-minute decade is a confirmed group source only when
 * both endpoints of the supported same-anchor minute supply that same pillar.
 * Monotone modeled transition boundaries then exclude an internal change. */
export function stableJointGroupDaeun(daeun,clock,observationUtc){
 const at=Date.parse(observationUtc);if(!Number.isSafeInteger(at))return false;
 try{const model=dateDaeunMinuteModel(daeun,clock);if(!model)return false;
  const first=currentDaeun(daeun,clock,at),last=currentDaeun(model.lateDaeun,model.lateClock,at);
  return first.status==='current'&&last.status==='current'&&first.order===last.order&&first.pillar?.pillar===last.pillar?.pillar;
 }catch{return false;}
}
export function prepareJointGroupEvidence(timing,candidates,{excludeDaeun=false}={}){
 if(timing?.natalSolarMinute)return withheld('recorded-minute-chart-unverified');
 const root=timing?.rootExposure?.witnesses,view=timing?.longFlow?.observedBranchRoutes;
 if(!root||view?.status!=='checked'||!view.available||!Array.isArray(view.groups))return withheld('timing-basis-unavailable');
 if(!Array.isArray(candidates)||!candidates.length||candidates.length>64)return withheld('whole-candidate-basis-required');
 const observed={},unavailable=[];
 for(const level of levels){
  const values=[...new Set(Object.values(root).filter(w=>w?.source===level&&w.axis==='branch').map(w=>w.branch))];
  if(values.length>1||values.some(s=>!signs.has(s))||view.available[level]!=null&&!signs.has(view.available[level]))return withheld('invalid-period-roster');
  if(!values.length||(level==='daeun'&&excludeDaeun)){unavailable.push(level);continue;}
  if(values[0]!==view.available[level])return withheld('conflicting-physical-period');
  observed[level]=values[0];
 }
 const known=positions.flatMap(p=>{const w=root[p+'/branch'];return w?[{position:p,sign:w.branch}]:[];});
 if(!known.length||known.some(a=>!signs.has(a.sign)))return withheld('checked-natal-anchor-required');
 const chartKeys=new Set(),candidateSets=[];
 for(const c of candidates){
  if(positions.some(p=>!c?.[p]||dayPillarReferenceFor(c[p].stem,c[p].branch)?.pillar!==c[p].pillar||root[p+'/branch']&&root[p+'/branch'].branch!==c[p].branch||root[p+'/stem']&&root[p+'/stem'].stem!==c[p].stem))return withheld('invalid-whole-candidate');
  const full=positions.map(p=>c[p].pillar).join('|');
  if(chartKeys.has(full))return withheld('duplicate-whole-candidate');chartKeys.add(full);candidateSets.push(new Set(positions.map(p=>c[p].branch)));
 }
 const groups=[];
 for(const g of view.groups){
  if(!['three-harmony','seasonal-meeting'].includes(g?.id))continue;
  if(!Array.isArray(g.signs))return withheld('invalid-group');
  const r=canonical.find(r=>key(r)===key(g));if(!r||groups.some(x=>x.key===key(r)))return withheld('invalid-group');
  const requiredAnchors=known.filter(a=>r.signs.includes(a.sign));
  if(!requiredAnchors.length||!Array.isArray(g.anchors)||g.anchors.length!==requiredAnchors.length||requiredAnchors.some(a=>!g.anchors.some(b=>a.position===b.position&&a.sign===b.sign)))return withheld('unverified-group-anchor');
  const routeMasks=candidateSets.map(s=>minimal(observedBranchAssignments(r.signs,s,observed).map(mask)));
  groups.push({key:key(r),id:r.id,signs:[...r.signs],phase:r.associatedPhase,label:r.label,routeMasks});
 }
 // Include groups already completed in at least one whole candidate, even
 // if the one-group observed-route view omits them because no period is needed.
 for(const r of canonical){
  if(groups.some(g=>g.key===key(r))||!known.some(a=>r.signs.includes(a.sign))||!candidateSets.some(s=>r.signs.every(sign=>s.has(sign))))continue;
  groups.push({key:key(r),id:r.id,signs:[...r.signs],phase:r.associatedPhase,label:r.label,routeMasks:candidateSets.map(s=>minimal(observedBranchAssignments(r.signs,s,observed).map(mask)))});
 }
 const definitions=groups.map(({routeMasks,...g})=>g);const ret=freeze({status:'prepared-joint-group-evidence',checkedLevels:levels.filter(l=>l in observed),unavailableLevels:unavailable,candidateCount:candidateSets.length,groups:definitions,...(excludeDaeun?{unavailableDaeunReason:'recorded-minute-decade-unconfirmed'}:{}),scope:'checked-period-sources-on-the-same-whole-candidate'});
 checked.set(ret,groups);return ret;
}
export function queryJointGroupEvidence(model,keys){
 const groups=checked.get(model);
 if(!groups||!Array.isArray(keys)||keys.length<2||keys.length>4||new Set(keys).size!==keys.length)return withheld('invalid-group-query');
 const chosen=keys.map(k=>groups.find(g=>g.key===k));if(chosen.some(x=>!x))return withheld('unknown-group');
 const individual=chosen.map(g=>{
  const valid=g.routeMasks.filter(x=>x.length);
  return {key:g.key,candidates:valid.length,requiredWhenCovered:valid.length?bits(cap(valid)):null,minimumRange:valid.length?[Math.min(...valid.map(minSize)),Math.max(...valid.map(minSize))]:null};
 });
 const combined=[],originCounts=new Map(),routeCounts=new Map();
 for(let i=0;i<model.candidateCount;i++){
  const rows=chosen.map(g=>g.routeMasks[i]);if(rows.some(r=>!r.length))continue;
  const union=combineJointGroupRouteMasks(rows);
  const individualMinimums=rows.map(minSize),minimum=minSize(union),savings=individualMinimums.reduce((a,b)=>a+b,0)-minimum;
  const origins=individualMinimums.map(n=>n===0?'natal':'timing'),originKey=origins.join('/');
  originCounts.set(originKey,(originCounts.get(originKey)??0)+1);
  for(const u of union)routeCounts.set(u,(routeCounts.get(u)??0)+1);
  combined.push({union,minimum,savings});
 }
 const n=combined.length,required=n?cap(combined.map(c=>c.union)):null;
 const independentlyRequired=individual.every(x=>x.requiredWhenCovered!==null)?individual.reduce((m,x)=>m|x.requiredWhenCovered.reduce((m,l)=>m|(1<<levels.indexOf(l)),0),0):null;
 const status=n===model.candidateCount?'every-candidate-joint':n?'some-candidates-joint':individual.every(x=>x.candidates>0)?'separate-candidates-only':'one-or-more-groups-not-established-with-checked-sources';
 return {status,individual,qualifiedCandidates:n,candidateCount:model.candidateCount,checkedLevels:model.checkedLevels,uncheckedLevels:model.unavailableLevels,requiredWhenJoint:required===null?null:bits(required),additionalRequiredWhenJoint:required===null?null:bits(required&~independentlyRequired),minimumRange:n?[Math.min(...combined.map(x=>x.minimum)),Math.max(...combined.map(x=>x.minimum))]:null,sharedSavingsRange:n?[Math.min(...combined.map(x=>x.savings)),Math.max(...combined.map(x=>x.savings))]:null,sourceSets:[...routeCounts.entries()].sort((a,b)=>a[0]-b[0]).map(([m,candidates])=>({levels:bits(m),candidates})),origins:[...originCounts.entries()].map(([k,candidates])=>({groups:k.split('/'),candidates})),selectedChart:null,countsAreProbabilities:false,transformation:'not-determined'};
}
