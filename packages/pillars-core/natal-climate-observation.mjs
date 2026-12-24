// A qualitative chart convention, not a measurement of weather or a climate score.
export const NATAL_CLIMATE_PROFILE='kr-natal-thermal-moisture-membership@1';
const signs={
 stem:new Set(['Gap','Eul','Byeong','Jeong','Mu','Gi','Gyeong','Sin','Im','Gye']),
 branch:new Set(['Ja','Chuk','In','Myo','Jin','Sa','O','Mi','Sin','Yu','Sul','Hae'])
};
const membership={
 stem:{cold:new Set(['Gyeong','Sin','Im','Gye','Gi']),warm:new Set(['Gap','Eul','Byeong','Jeong','Mu']),dry:new Set(['Byeong','Jeong','Mu']),moist:new Set(['Im','Gye','Gi'])},
 branch:{cold:new Set(['Sin','Yu','Hae','Ja','Chuk']),warm:new Set(['In','Myo','Sa','O','Mi']),dry:new Set(['Sa','O','Sul','Mi']),moist:new Set(['Hae','Ja','Chuk','Jin'])}
};
const positions=['year','month','day','hour'];
const axes=['stem','branch'];

/** A checked sign can have no assigned membership on one axis; that is distinct from an unavailable sign. */
export function climateSignMembership(axis,sign){
 if(!Object.hasOwn(signs,axis)||!signs[axis].has(sign))return null;
 const m=membership[axis];
 return {thermal:m.cold.has(sign)?'cold':m.warm.has(sign)?'warm':null,
  moisture:m.dry.has(sign)?'dry':m.moist.has(sign)?'moist':null};
}

/** Keep visible physical slots separate from hidden stems, weight and root evidence.
 * Known month membership is not aggregated into an overall chart temperature. */
export function climateObservationsFromBasics(rows,{withheldSlots=[]}={}){
 const byPosition=new Map(rows.map(row=>[row.position,row]));
 const unavailable=new Set(withheldSlots);
 const slots=positions.flatMap(position=>axes.map(axis=>{
  const candidate=byPosition.get(position)?.[axis]?.[axis];
  const id=position+'/'+axis;
  const evidence=unavailable.has(id)?null:climateSignMembership(axis,candidate);
  return {position,axis,sign:evidence?candidate:null,status:evidence?'checked':'withheld',
   thermal:evidence?.thermal??null,moisture:evidence?.moisture??null};
 }));
 const checked=slots.filter(row=>row.status==='checked');
 const counts={
  thermal:{cold:checked.filter(row=>row.thermal==='cold').length,warm:checked.filter(row=>row.thermal==='warm').length,unclassified:checked.filter(row=>row.thermal===null).length},
  moisture:{dry:checked.filter(row=>row.moisture==='dry').length,moist:checked.filter(row=>row.moisture==='moist').length,unclassified:checked.filter(row=>row.moisture===null).length}
 };
 return {profile:NATAL_CLIMATE_PROFILE,month:slots.find(row=>row.position==='month'&&row.axis==='branch'),
  slots,checked:checked.length,withheld:slots.length-checked.length,counts};
}
