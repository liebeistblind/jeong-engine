import {crossPairSharedPositions} from './relationship-shared-positions.mjs';

export const RELATIONSHIP_TEMPERATURE_PROFILE='jeong-relationship-temperature@1';
const warmth=new Set(['stem-combination','six-harmony','half-combination']);
const adjustment=new Set(['stem-clash','six-clash','six-harm','six-break','mutual-punishment','self-punishment','punishment-pair']);

/** Localize mixed evidence without changing temperature or making a weighted judgment. */
function mixedLocations(pairs){
 const atSameAxis=[],acrossAxes=[];
 const locate=(axis,row)=>{
  if(row.status==='withheld')return null;
  const warm=row.structural.filter(rule=>warmth.has(rule.id));
  const adjust=row.structural.filter(rule=>adjustment.has(rule.id));
  return {axis,signA:row.left,signB:row.right,warmth:warm,adjustment:adjust};
 };
 let warmSeen=false,adjustSeen=false;
 for(const pair of pairs){
  const aPosition=pair.aPosition,bPosition=pair.bPosition;
  const evidence=['stem','branch'].map(axis=>locate(axis,pair[axis])).filter(Boolean);
  for(const row of evidence){
   if(row.warmth.length)warmSeen=true;
   if(row.adjustment.length)adjustSeen=true;
   if(row.warmth.length&&row.adjustment.length)atSameAxis.push({aPosition,bPosition,...row});
  }
  if(evidence.length===2){
   const [stem,branch]=evidence;
   if((stem.warmth.length&&branch.adjustment.length)||(stem.adjustment.length&&branch.warmth.length)){
    acrossAxes.push({aPosition,bPosition,stem,branch});
   }
  }
 }
 return {status:!warmSeen||!adjustSeen?'no-confirmed-mix':
  atSameAxis.length||acrossAxes.length?'co-located':'different-position-pairs',atSameAxis,acrossAxes};
}

/** A reading aid for the rule pattern, not a measure of affection or relationship prospects. */
export function relationshipTemperature(pairs){
 const groups={warmth:new Map(),adjustment:new Map()};
 let known=0;
 for(const pair of pairs)for(const axis of ['stem','branch']){
  const row=pair[axis];
  if(row.status==='withheld')continue;
  known++;
  for(const {id,label} of row.structural){
   const lane=warmth.has(id)?'warmth':adjustment.has(id)?'adjustment':null;
   if(!lane)continue;
   const key=JSON.stringify([axis,id,...[row.left,row.right].sort()]);
   const entry=groups[lane].get(key)??{axis,id,label,signs:[row.left,row.right].sort(),positions:[]};
   entry.positions.push({a:pair.aPosition,b:pair.bPosition});
   groups[lane].set(key,entry);
  }
 }
 const total=pairs.length*2;
 const cues=Object.fromEntries(Object.entries(groups).map(([lane,map])=>[lane,[...map.values()]]));
 const complete=total>0&&known===total;
 const tone=cues.warmth.length&&cues.adjustment.length?'mixed':
  !complete?'unresolved':cues.warmth.length?'warm-cues':cues.adjustment.length?'adjustment-cues':'quiet';
 const locations=mixedLocations(pairs);
 const crossPairAnchors=locations.status==='different-position-pairs'?crossPairSharedPositions(cues):null;
 return {profile:RELATIONSHIP_TEMPERATURE_PROFILE,tone,complete,known,total,cues,mixedLocations:locations,crossPairAnchors};
}
