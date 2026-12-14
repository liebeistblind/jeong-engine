export const PARALLEL_ROOT_PROFILE='jeong-parallel-day-root-observation@1';
const positions=['year','month','day','hour'];
const phases=['Wood','Fire','Earth','Metal','Water'];
const identity=row=>[row.stem,row.role,row.relation].join(':');
const rowOf=(chart,position)=>chart?.dayStemRoots?.byPillar?.[position]??{branch:null,status:'unknown',matches:null};

export function compareParallelRoots(a,b){
 const completeCounts=[a,b].every(chart=>chart?.summary?.visibleSigns===8&&
  phases.every(phase=>Number.isInteger(chart.summary.phases?.[phase])));
 const counts=completeCounts?{
  status:phases.every(phase=>a.summary.phases[phase]===b.summary.phases[phase])?'equal':'different',
  a:Object.fromEntries(phases.map(phase=>[phase,a.summary.phases[phase]])),
  b:Object.fromEntries(phases.map(phase=>[phase,b.summary.phases[phase]])),
 }:{status:'withheld',a:null,b:null};
 const rows=Object.fromEntries(positions.map(position=>{
  const left=rowOf(a,position),right=rowOf(b,position);
  if(left.status!=='compared'||right.status!=='compared')return [position,{status:'withheld',left,right,shared:null,onlyA:null,onlyB:null}];
  const ak=new Set(left.matches.map(identity)),bk=new Set(right.matches.map(identity));
  return [position,{status:'compared',left,right,shared:left.matches.filter(row=>bk.has(identity(row))),
   onlyA:left.matches.filter(row=>!bk.has(identity(row))),onlyB:right.matches.filter(row=>!ak.has(identity(row)))}];
 }));
 return {profile:PARALLEL_ROOT_PROFILE,counts,anchors:{a:a?.dayStemRoots?.anchor??null,b:b?.dayStemRoots?.anchor??null},monthContexts:{a:a?.dayStemRoots?.monthContext??null,b:b?.dayStemRoots?.monthContext??null},rows};
}
