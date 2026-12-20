const levels=['daeun','seun','wolun','ilun'];
const calendar=levels.slice(1);
const sides=['a','b'];
const same=(x,y)=>['axis','aPosition','bPosition','left','right'].every(k=>x[k]===y[k]);

/** A shared calendar level supplies one sign to both people; separately
 * checked personal decades can supply two different signs at the same time.
 * All exact rules on one given sign pair must agree on their source levels. */
export function sharedRelationshipPairSources(pairs,witnesses,scopes){
 const verified=levels.filter(level=>scopes.includes(level));
 const normalize=origins=>verified.filter(level=>origins.includes(level));
 const status=verified.includes('daeun')?'checked-personal-decades':'calendar-only';
 const details=pairs.map(pair=>{
  const checked={};
  for(const side of sides){
   const lanes=['coordination','adjustment'].map(lane=>witnesses[side]?.[lane]?.filter(row=>same(pair,row))??[]);
   if(lanes.some(rows=>!rows.length))return {...pair,status:'origins-unconfirmed'};
   const comparable=lanes.flat();
   if(comparable.some(row=>!Array.isArray(row.periods)||!row.periods.length||
    row.periods.some(level=>!verified.includes(level))))return {...pair,status:'origins-unconfirmed'};
   const first=normalize(comparable[0].periods);
   if(comparable.some(row=>normalize(row.periods).join('/')!==first.join('/')))
    return {...pair,status:'origins-unconfirmed'};
   checked[side]={calendar:calendar.filter(level=>first.includes(level)),personalDecade:first.includes('daeun')};
  }
  const sharedCalendar=checked.a.calendar.filter(level=>checked.b.calendar.includes(level));
  if(pair.left!==pair.right&&sharedCalendar.length)return {...pair,status:'origins-unconfirmed'};
  const bothPersonalDecades=checked.a.personalDecade&&checked.b.personalDecade;
  // This is necessity of an exact pair in the tested source frame, not of
  // the relationship reading. Other coordinates may have independent evidence.
  const decadeDependency=verified.includes('daeun')
   ? sides.filter(side=>checked[side].personalDecade&&!checked[side].calendar.length).join('-')||'neither'
   : null;
  return {...pair,status:'checked',checked,sharedCalendar,bothPersonalDecades,decadeDependency,
   differentCalendarOrigins:checked.a.calendar.length>0&&checked.b.calendar.length>0&&!sharedCalendar.length};
 });
 return {status,details};
}
