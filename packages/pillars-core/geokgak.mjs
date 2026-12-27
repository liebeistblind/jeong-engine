// Clean implementation of the owner's preserved rule description:
// Day Branch anchor, target two branches forward; no score or prediction.
export const GEOKGAK_PROFILE='kr-day-branch-geokgak@1';
const branches=['Ja','Chuk','In','Myo','Jin','Sa','O','Mi','Sin','Yu','Sul','Hae'];
export function geokgakTarget(anchor){
 const i=branches.indexOf(anchor);
 return i<0?null:branches[(i+2)%branches.length];
}
export function geokgakMatch(anchor,target){
 const expected=geokgakTarget(anchor);
 if(expected===null||!branches.includes(target))return {status:'withheld',matched:null,anchor:expected?anchor:null,target:branches.includes(target)?target:null,expected};
 return {status:'checked',matched:expected===target,anchor,target,expected};
}
export function geokgakForObservedSlots(slots){
 const position=new Map(slots.filter(s=>s.axis==='branch').map(s=>[s.position,s]));
 const checked=p=>{const x=position.get(p);return x?.status==='checked'?x.sign:null;};
 const anchor=checked('day');
 return {profile:GEOKGAK_PROFILE,anchorWitness:'day/branch',anchor,
  expected:geokgakTarget(anchor),byPillar:Object.fromEntries(['year','month','hour'].map(p=>[p,{targetWitness:p+'/branch',...geokgakMatch(anchor,checked(p))}]))};
}
export function geokgakForPeriod(slots,pillar,periodId){
 const day=slots.find(s=>s.position==='day'&&s.axis==='branch');
 return {profile:GEOKGAK_PROFILE,anchorWitness:'day/branch',targetWitness:periodId+'/branch',...geokgakMatch(day?.status==='checked'?day.sign:null,pillar?.branch)};
}

/** Direct physical observations only; the optional withholding set covers unresolved calendar boundaries. */
export function geokgakForPillars(pillars,{withheldPositions=[]}={}){
 const withheld=new Set(withheldPositions);
 const slots=['year','month','day','hour'].map(position=>({position,axis:'branch',sign:pillars?.[position]?.branch??null,status:!withheld.has(position)&&pillars?.[position]?.branch?'checked':'withheld'}));
 return geokgakForObservedSlots(slots);
}
