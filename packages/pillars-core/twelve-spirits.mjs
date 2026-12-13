// Korean twelve-branch marker cycle. Rotated to begin at Jisal, the
// opening branch of the anchor's three-harmony group.
export const TWELVE_SPIRITS_PROFILE='kr-branch-markers@1';
const BRANCHES=['Ja','Chuk','In','Myo','Jin','Sa','O','Mi','Sin','Yu','Sul','Hae'];
const GROUPS=[['In','O','Sul'],['Sin','Ja','Jin'],['Sa','Yu','Chuk'],['Hae','Myo','Mi']];
const MARKERS=[
 {"id":"jisal","name":"Jisal","characters":"地殺","lens":"Entering a setting"},
 {"id":"nyeonsal","name":"Nyeonsal","characters":"年殺","lens":"Being seen"},
 {"id":"wolsal","name":"Wolsal","characters":"月殺","lens":"Working with limited visibility"},
 {"id":"mangshinsal","name":"Mangshinsal","characters":"亡身殺","lens":"Facing exposure"},
 {"id":"jangseongsal","name":"Jangseongsal","characters":"將星殺","lens":"Taking responsibility"},
 {"id":"banansal","name":"Banansal","characters":"攀鞍殺","lens":"Settling into a new position"},
 {"id":"yeokmasal","name":"Yeokmasal","characters":"驛馬殺","lens":"Changing settings"},
 {"id":"yukhaesal","name":"Yukhaesal","characters":"六害殺","lens":"Handling friction"},
 {"id":"hwagaesal","name":"Hwagaesal","characters":"華蓋殺","lens":"Distilling what remains"},
 {"id":"geopsal","name":"Geopsal","characters":"劫殺","lens":"Contending over exposure or resources"},
 {"id":"jaesal","name":"Jaesal","characters":"災殺","lens":"Working under constraint"},
 {"id":"cheonsal","name":"Cheonsal","characters":"天殺","lens":"Responding to outside conditions"}
];
export function twelveSpiritFor(anchor,target){
 const group=GROUPS.find(g=>g.includes(anchor));
 const t=BRANCHES.indexOf(target);
 if(!group||t<0)throw RangeError('A known anchor branch and target branch are required.');
 const start=group[0],step=(t-BRANCHES.indexOf(start)+12)%12;
 return {...MARKERS[step],anchor,target,group:[...group],start,step};
}
export function twelveSpiritsForChart(pillars){
 const view=position=>{
  const anchor=pillars[position].branch;
  return {position,anchor,byPillar:Object.fromEntries(Object.entries(pillars).map(([key,p])=>[key,p?twelveSpiritFor(anchor,p.branch):null]))};
 };
 return {profile:TWELVE_SPIRITS_PROFILE,defaultAnchor:'day',views:{day:view('day'),year:view('year')}};
}
