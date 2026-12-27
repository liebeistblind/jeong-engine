// Explicit sensitivity analysis across three hypothetical weighting choices.
// A stable grade is only stable across these profiles, not empirically validated.
const SCALE=420,MAX=2310;
export const STRENGTH_MODELS=Object.freeze([
 {id:'ordered-roots-base',hidden:{principal:3,intermediate:2,carryover:1},visible:{'exact-root':210,'same-phase-root':140,'no-matched-root':35}},
 {id:'principal-emphasis',hidden:{principal:4,intermediate:2,carryover:1},visible:{'exact-root':210,'same-phase-root':105,'no-matched-root':28}},
 {id:'compact-middle-and-early',hidden:{principal:3,intermediate:1,carryover:1},visible:{'exact-root':210,'same-phase-root':168,'no-matched-root':42}},
].map(m=>Object.freeze({...m,hidden:Object.freeze(m.hidden),visible:Object.freeze(m.visible)})));
const sign=role=>['peer','resource'].includes(role)?1:-1;
const grade=n=>5*n>=3*MAX?'sin-wang':5*n>=MAX?'jung-gang':n>=0?'so-gang':5*n>-3*MAX?'so-yak':'sin-yak';
export function modelSensitivity(strength){
 if(!strength.result)return {status:'withheld',results:[],gradeSet:[],sameAcrossTestedModels:null};
 const results=STRENGTH_MODELS.map(m=>{
  let branch=0,stems=0;
  for(const b of strength.branches){
   const total=b.components.reduce((n,h)=>n+m.hidden[h.role],0);
   if(SCALE%total!==0)throw Error('unexpected roster weight');
   branch+=b.components.reduce((n,h)=>n+(h.active?sign(h.relation)*m.hidden[h.role]*SCALE/total:0),0);
  }
  for(const v of strength.stems)if(v.active)stems+=sign(v.relation)*m.visible[v.rootTier];
  const numerator=branch+stems;
  return {id:m.id,branchNumerator:branch,visibleNumerator:stems,numerator,denominator:MAX,grade:grade(numerator),middleBand:5*Math.abs(numerator)<MAX};
 });
 const gradeSet=[...new Set(results.map(x=>x.grade))];
 return {status:'modeled',results,gradeSet,sameAcrossTestedModels:gradeSet.length===1,range:{min:Math.min(...results.map(r=>r.numerator)),max:Math.max(...results.map(r=>r.numerator)),denominator:MAX},scope:'proposed-profile-variation-only'};
}
