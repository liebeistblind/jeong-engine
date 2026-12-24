import {climateReferenceContextForAxis,compareClimateAxisMembership} from './climate-reference-context.mjs';
export const RELATIONSHIP_CLIMATE_CONTEXT_PROFILE='jeong-directional-natal-climate-context@1';
const axes=['thermal','moisture'];

/** Compare the other person's observed physical signs with this person's own
 * month and visible sign witnesses. This is not a compatibility-temperature
 * contribution, measurement of emotion, or gender-specific judgment. */
function direction(reference,incoming,roles){
 const slots=incoming.slots.map(row=>{
  if(row.status!=='checked')return {position:row.position,axis:row.axis,status:'withheld',sign:null,role:null,axes:null};
  const entry=roles?.[row.position];
  const role=row.axis==='stem'?entry?.role:entry?.principal?.role;
  return {position:row.position,axis:row.axis,status:'checked',sign:row.sign,
   role:role?{basis:row.axis==='stem'?'visible-stem':'principal-hidden-stem',id:role.id,stem:role.target.stem,dayStem:entry.anchor}:null,
   axes:Object.fromEntries(axes.map(k=>[k,climateReferenceContextForAxis(reference,k,row)]))};
 });
 return {referenceMonth:reference.month,checked:slots.filter(row=>row.status==='checked').length,
  withheld:slots.filter(row=>row.status==='withheld').length,slots};
}

export function relationshipClimateContextFor(a,b,rolePositions){
 const monthPair=Object.fromEntries(axes.map(k=>[k,compareClimateAxisMembership(k,
  a.month.status==='checked'?a.month[k]:undefined,b.month.status==='checked'?b.month[k]:undefined)]));
 return {profile:RELATIONSHIP_CLIMATE_CONTEXT_PROFILE,natal:{a:{month:a.month,slots:a.slots},b:{month:b.month,slots:b.slots}},
  monthPair,aFromB:direction(a,b,rolePositions.aFromB),bFromA:direction(b,a,rolePositions.bFromA)};
}
