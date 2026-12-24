import {seasonalPhaseState} from './seasonal-phase.mjs';

export const NATAL_SUPPORT_PROFILE='kr-visible-natal-support@1';
const slots=[
 ['year','stem'],['year','branch'],['month','stem'],['hour','stem'],['hour','branch']
];

/** Count only the five specified visible positions; unknown is never a checked negative. */
export function surroundingSupportBounds(states){
 if(!Array.isArray(states)||states.length!==5||states.some(s=>!['supports','not-support','withheld'].includes(s)))return null;
 const minimum=states.filter(s=>s==='supports').length;
 const withheld=states.filter(s=>s==='withheld').length,maximum=minimum+withheld;
 const category=minimum>=2?'multiple':maximum===0?'none':minimum===1&&maximum===1?'one':'unresolved';
 return {minimum,maximum,withheld,category};
}

/** Separate visible month/day support from surrounding support.
 * Rooting, hidden stems, transformation and full strength remain independent. */
export function visibleSupportComponentsFromBasics(rows,{withheldSlots=[]}={}){
 const byPosition=new Map(rows.map(row=>[row.position,row]));
 const anchor=byPosition.get('day')?.stem;
 const unavailable=new Set(withheldSlots);
 const check=(position,axis)=>{
  const part=byPosition.get(position)?.[axis],key=position+'/'+axis;
  const sign=part?.[axis]??null;
  if(!anchor||!part||unavailable.has(key))return {position,axis,sign:unavailable.has(key)?null:sign,state:'withheld',relation:null};
  const state=seasonalPhaseState(part.element,anchor.element);
  if(state===null)return {position,axis,sign,state:'withheld',relation:null};
  const relation=state==='wang'?'same-phase':state==='sang'?'generates-day':null;
  return {position,axis,sign,state:relation?'supports':'not-support',relation};
 };
 const month=check('month','branch'),day=check('day','branch');
 const surrounding=slots.map(([position,axis])=>check(position,axis));
 return {profile:NATAL_SUPPORT_PROFILE,status:anchor?'compared':'anchor-withheld',
  anchor:anchor?{stem:anchor.stem,phase:anchor.element}:null,month,day,surrounding,
  bounds:anchor?surroundingSupportBounds(surrounding.map(x=>x.state)):null};
}
