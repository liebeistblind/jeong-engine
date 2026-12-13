export const CHEONEUL_PROFILE='kr-nobleman-day-stem@1';

// Unordered branch membership. No day/night subdivision or strength model.
const targets=new Map([
 ['Gap',['Chuk','Mi']], ['Eul',['Ja','Sin']], ['Byeong',['Hae','Yu']],
 ['Jeong',['Hae','Yu']], ['Mu',['Chuk','Mi']], ['Gi',['Ja','Sin']],
 ['Gyeong',['Chuk','Mi']], ['Sin',['In','O']], ['Im',['Myo','Sa']], ['Gye',['Myo','Sa']],
]);
export function cheoneulFor(stem){
 const branches=targets.get(stem);
 if(!branches)throw Error('Unknown day stem: '+stem);
 return {id:'cheoneul',profile:CHEONEUL_PROFILE,anchor:{position:'day',stem},branches:[...branches]};
}
export function dayStemMarkersForChart(pillars){
 const marker=cheoneulFor(pillars.day.stem);
 return [{...marker,byPillar:Object.fromEntries(Object.entries(pillars).map(([position,p])=>
  [position,p?{branch:p.branch,match:marker.branches.includes(p.branch)}:null]))}];
}
