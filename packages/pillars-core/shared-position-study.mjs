import {natalInteractionRulesFor, NATAL_INTERACTION_PROFILE} from './natal-interactions.mjs';

export const SHARED_POSITION_PROFILE = 'jeong-shared-position-study@1';
const positions = new Set(['year','month','day','hour']);

function positionFor(reading, position) {
 const known = reading?.pillars?.[position];
 if (known) return {position,status:'known',pillar:known};
 const state = reading?.candidateAgreement?.statuses?.[position];
 const agreed = reading?.candidateAgreement?.pillars?.[position];
 if (state==='confirmed'&&agreed) return {position,status:'confirmed-across-candidates',pillar:agreed};
 if(state==='ambiguous'){
  const alternatives=[...new Set((reading.alternatives??[]).map(row=>row[position]).filter(Boolean))];
  return {position,status:'ambiguous',pillar:null,alternatives};
 }
 return {position,status:'unavailable',pillar:null};
}

/** Compare one selected position from each chart, not two whole people. */
export function compareSharedPositions(a, aPosition, b, bPosition) {
 if(!positions.has(aPosition)||!positions.has(bPosition))throw RangeError('Choose a Year, Month, Day or Hour position for each chart.');
 const left = positionFor(a,aPosition), right = positionFor(b,bPosition);
 const source = {profile:SHARED_POSITION_PROFILE, ruleProfile:NATAL_INTERACTION_PROFILE,
  scope:'one named position per chart', left,right};
 const structural = [], symbolic = [];
 if(!left.pillar||!right.pillar) return {...source,status:'withheld',structural,symbolic};
 for(const kind of ['stem','branch']){
  for(const rule of natalInteractionRulesFor(kind,left.pillar[kind],right.pillar[kind])){
   // This study compares visible signs only; hidden-combination evidence belongs to its own layer.
   if(rule.id==='hidden-combination')continue;
   const row = {id:rule.id,label:rule.label,kind,leftSign:left.pillar[kind],rightSign:right.pillar[kind]};
   if(rule.category==='symbolic-marker')symbolic.push(row);
   else structural.push(row);
  }
 }
 return {...source,status:structural.length||symbolic.length?'compared':'no-supported-match',structural,symbolic};
}

/** Compare only equivalent named positions; there is no whole-chart result. */
export function compareParallelPositions(a,b){
 return Object.fromEntries([...positions].map(position=>[position,compareSharedPositions(a,position,b,position)]));
}
