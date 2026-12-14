export const TWELVE_STAGES_PROFILES=Object.freeze({fireEarth:'kr-stage-fire-earth@1',waterEarth:'kr-stage-water-earth@1'});
const branches='Ja Chuk In Myo Jin Sa O Mi Sin Yu Sul Hae'.split(' ');
const anchors=new Map([['Gap',['Hae',1]],['Eul',['O',-1]],['Byeong',['In',1]],['Jeong',['Yu',-1]],['Mu',['In',1]],['Gi',['Yu',-1]],['Gyeong',['Sa',1]],['Sin',['Ja',-1]],['Im',['Sin',1]],['Gye',['Myo',-1]]]);
export const TWELVE_STAGE_TERMS=Object.freeze([
 {
  "id": "growth",
  "label": "Growth",
  "characters": "長生",
  "name": "Jangsaeng"
 },
 {
  "id": "exposure",
  "label": "Exposure",
  "characters": "沐浴",
  "name": "Mogyok"
 },
 {
  "id": "assuming-a-role",
  "label": "Assuming a Role",
  "characters": "冠帶",
  "name": "Gwandae"
 },
 {
  "id": "establishment",
  "label": "Establishment",
  "characters": "建祿",
  "name": "Geollok"
 },
 {
  "id": "peak",
  "label": "Peak",
  "characters": "帝旺",
  "name": "Jewang"
 },
 {
  "id": "easing",
  "label": "Easing",
  "characters": "衰",
  "name": "Soe"
 },
 {
  "id": "strain",
  "label": "Strain",
  "characters": "病",
  "name": "Byeong"
 },
 {
  "id": "closure",
  "label": "Closure",
  "characters": "死",
  "name": "Sa"
 },
 {
  "id": "storage",
  "label": "Storage",
  "characters": "墓",
  "name": "Myo"
 },
 {
  "id": "discontinuity",
  "label": "Discontinuity",
  "characters": "絶",
  "name": "Jeol"
 },
 {
  "id": "formation",
  "label": "Formation",
  "characters": "胎",
  "name": "Tae"
 },
 {
  "id": "nurture",
  "label": "Nurture",
  "characters": "養",
  "name": "Yang"
 }
].map(Object.freeze));

export function twelveStageFor(stem,branch,profile=TWELVE_STAGES_PROFILES.fireEarth){
 if(!Object.values(TWELVE_STAGES_PROFILES).includes(profile))throw Error('Unknown Twelve Stages profile');
 const anchor=anchors.get(stem), target=branches.indexOf(branch);
 if(!anchor)throw Error('Unknown stem: '+stem);
 if(target<0)throw Error('Unknown branch: '+branch);
 const [defaultStart,direction]=anchor;
 const start=profile===TWELVE_STAGES_PROFILES.waterEarth?(stem==='Mu'?'Sin':stem==='Gi'?'Myo':defaultStart):defaultStart;
 const step=(12+direction*(target-branches.indexOf(start)))%12;
 return {...TWELVE_STAGE_TERMS[step],profile,stem,branch,start,direction:direction===1?'forward':'reverse',step};
}
function stagesAcrossBranches(anchor,branchesByPillar){
 const views=Object.fromEntries(Object.entries(TWELVE_STAGES_PROFILES).map(([key,profile])=>[key,{profile,
  byPillar:Object.fromEntries(Object.entries(branchesByPillar).map(([position,branch])=>
   [position,branch?twelveStageFor(anchor,branch,profile):null]))
 }]));
 return {anchor,defaultView:'fireEarth',views};
}

export function twelveStagesForChart(pillars){
 return stagesAcrossBranches(pillars.day.stem,Object.fromEntries(
  Object.entries(pillars).map(([position,p])=>[position,p?.branch??null])));
}

/** This rule only requires the day stem and a known target branch. */
export function confirmedTwelveStagesFor(agreement){
 const anchor=agreement?.signs?.day?.stem;
 if(anchor?.status!=='confirmed')return null;
 const branchesByPillar=Object.fromEntries(Object.entries(agreement.signs)
  .map(([position,row])=>[position,row.branch.value]));
 const positionStatus=Object.fromEntries(Object.entries(agreement.signs)
  .map(([position,row])=>[position,row.branch.status]));
 return {...stagesAcrossBranches(anchor.value,branchesByPillar),positionStatus};
}
