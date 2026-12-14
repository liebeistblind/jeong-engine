export const CHEONBOK_PROFILE='kr-cheonbok-natal-day-to-period-branch@1';
const periodBranches=new Set('Ja Chuk In Myo Jin Sa O Mi Sin Yu Sul Hae'.split(' '));
const cheonbokTargets=new Map([
 ['Gap','Yu'],['Eul','Sin'],['Byeong','Ja'],['Jeong','Hae'],['Mu','Myo'],
 ['Gi','In'],['Gyeong','O'],['Sin','Sa'],['Im','O'],['Gye','Sa'],
]);
export function cheonbokFor(dayStem,periodBranch){
 const branch=cheonbokTargets.get(dayStem);
 if(!branch)throw new RangeError('Unknown natal day stem: '+dayStem);
 if(!periodBranches.has(periodBranch))throw new RangeError('Unknown period branch: '+periodBranch);
 return {id:'cheonbok',profile:CHEONBOK_PROFILE,anchor:{position:'day',stem:dayStem},
  targetBranch:branch,periodBranch,match:branch===periodBranch};
}
