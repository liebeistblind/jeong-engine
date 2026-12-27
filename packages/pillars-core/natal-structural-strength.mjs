// Proposed transparent structural spectrum, not measured force or settled doctrine.
// Seasonal prosperity (旺衰) is returned independently. The ordinal weights are
// an explicit experimental profile, not attributed to a classical source.
export const STRENGTH_PROFILE='jeong-natal-structural-strength-beta@1';
const phases=['Wood','Fire','Earth','Metal','Water'];
const positions=['year','month','day','hour'];
const roleWeights={principal:3,intermediate:2,carryover:1};
const visibleWeights={'exact-root':30,'same-phase-root':20,'no-matched-root':5};
const SCALE=60,MAX=330;
function relation(day,other){
 const a=phases.indexOf(day),b=phases.indexOf(other);if(a<0||b<0)return null;
 const d=(b-a+5)%5;
 return {role:['peer','output','wealth','authority','resource'][d],polarity:[1,-1,-1,-1,1][d]};
}
export function strengthBand(n){
 if(!Number.isInteger(n)||n<-MAX||n>MAX)throw new RangeError('out of model range');
 return {grade:n>=198?'sin-wang':n>=66?'jung-gang':n>=0?'so-gang':n>-198?'so-yak':'sin-yak',middleBand:Math.abs(n)<66};
}
/** Physical branches contribute a normalized unit; non-Day visible stems contribute
 * separately and root tier bounds their visible contribution, never adding roots again. */
export function structuralStrength(reading,rootEvidence,season,{excludedBranches=[],excludedStems=[]}={}){
 const ws=rootEvidence.witnesses,anchor=ws['day/stem'];
 const missing=positions.flatMap(p=>['stem','branch'].map(a=>p+'/'+a)).filter(id=>!ws[id]);
 const rootByStem=new Map(rootEvidence.roots.filter(x=>x.reference).map(x=>[x.reference,x]));
 const rejectedBranches=new Set(excludedBranches),rejectedStems=new Set(excludedStems);
 const branches=positions.flatMap(p=>{
  const branch=ws[p+'/branch'];if(!branch)return [];
  const hidden=Object.entries(ws).filter(([,w])=>w.position===p&&w.axis==='hidden');
  const totalWeight=hidden.reduce((n,[,w])=>n+(roleWeights[w.role]??0),0);
  if(!hidden.length||!totalWeight||SCALE%totalWeight!==0){missing.push(p+'/hidden-roster');return [];}
  const h=hidden.map(([id,w])=>{
   const rel=relation(anchor?.element,w.element);
   const weight=SCALE*roleWeights[w.role]/totalWeight;
   const active=!rejectedBranches.has(p+'/branch');
   return {id,stem:w.stem,phase:w.element,role:w.role,relation:rel?.role??null,weight,contribution:rel?(active?rel.polarity*weight:0):null,active};
  });
  return [{witness:p+'/branch',branch:branch.branch,components:h,totalWeight:SCALE,
   contribution:anchor?h.reduce((n,x)=>n+(x.contribution??0),0):null,active:!rejectedBranches.has(p+'/branch')}];
 });
 const stems=positions.filter(p=>p!=='day').flatMap(p=>{
  const id=p+'/stem',w=ws[id];if(!w)return [];
  const root=rootByStem.get(id),rootRows=(root?.byBranch??[]).filter(b=>b.hidden);
  const allExact=rootRows.flatMap(b=>b.hidden.filter(h=>h.kind==='exact-stem-root').map(h=>({id:h.id,branch:b.branch})));
  const allSame=rootRows.flatMap(b=>b.hidden.filter(h=>h.kind==='same-phase-root').map(h=>({id:h.id,branch:b.branch})));
  const exact=allExact.filter(x=>!rejectedBranches.has(x.branch)),same=allSame.filter(x=>!rejectedBranches.has(x.branch));
  const unknown=root?.byBranch.filter(b=>b.hidden===null).map(b=>b.position+'/branch')??positions.map(p=>p+'/branch');
  const tier=exact.length?'exact-root':same.length?'same-phase-root':unknown.length?'withheld':'no-matched-root';
  // A known exact root already fixes the maximum tier even if other positions are unknown.
  const exactTier=tier==='exact-root'||(!unknown.length&&tier!=='withheld');
  const weight=exactTier?visibleWeights[tier]:null;
  const rel=relation(anchor?.element,w.element),active=!rejectedStems.has(id);
  return [{witness:id,stem:w.stem,phase:w.element,relation:rel?.role??null,rootTier:tier,rootTierResolved:exactTier,weight,
   exactRoots:exact.map(x=>x.id),samePhaseRoots:same.map(x=>x.id),withheldRootBranches:unknown,active,
   contribution:rel&&weight!==null?(active?rel.polarity*weight:0):null}];
 });
 const valid=!!anchor&&missing.length===0&&branches.length===4&&stems.length===3&&stems.every(s=>s.contribution!==null);
 const result=valid?branches.reduce((n,b)=>n+b.contribution,0)+stems.reduce((n,s)=>n+s.contribution,0):null;
 return {profile:STRENGTH_PROFILE,status:valid?'modeled':'withheld',season:{state:season?.status==='compared'?season.state:null,status:season?.status??'withheld',independent:true},
  anchor:anchor?{id:'day/stem',stem:anchor.stem,phase:anchor.element}:null,missing:unique(missing),branches,stems,
  result:result===null?null:{numerator:result,denominator:MAX,...strengthBand(result)},
  reasonTrace:{season:'reported separately, no seasonal grade added to the structural numerator',branch:'normalized once per physical branch: principal 3, middle 2, carryover 1',visible:'separate 30/20/5 units by exact, same-phase or unrooted evidence; Day Stem excluded',weightStatus:'proposed',actualStrength:'not-established',assumptions:{excludedBranches:[...rejectedBranches],excludedStems:[...rejectedStems]}}};
}
const unique=xs=>[...new Set(xs)];
/** Single observed contact hypotheses, no actual damage or transformation. */
export function structuralContactSensitivity(reading,rootEvidence,season){
 const baseline=structuralStrength(reading,rootEvidence,season);
 if(!baseline.result)return {baseline,scenarios:[]};
 const seen=new Set(),scenarios=[];
 for(const e of reading.natalInteractions?.events??reading.confirmedNatalInteractions?.events??[]){
  if(!['stem-combination','stem-clash','six-clash'].includes(e.id))continue;
  const ids=e.participants.map(p=>p.position+'/'+e.kind);
  if(ids.some((id,i)=>{const w=rootEvidence.witnesses[id];return !w||(w.stem??w.branch)!==e.participants[i].sign;}))continue;
  const key=e.id+'/'+[...ids].sort().join('|');if(seen.has(key))continue;seen.add(key);
  const excluded=e.kind==='branch'?{excludedBranches:ids}:{excludedStems:ids.filter(id=>id!=='day/stem')};
  const model=structuralStrength(reading,rootEvidence,season,excluded);
  if(!model.result)continue;
  scenarios.push({id:key,rule:e.id,status:'counterfactual-only',excluded,baseline:baseline.result,after:model.result,
    difference:model.result.numerator-baseline.result.numerator});
 }
 return {baseline,scenarios};
}
