export const CHEONDEOK_PROFILE='kr-cheondeok-typed-month-branch@1';
const targets=new Map([
 ['Ja',['branch','Sa']], ['Chuk',['stem','Gyeong']], ['In',['stem','Jeong']],
 ['Myo',['branch','Sin']], ['Jin',['stem','Im']], ['Sa',['stem','Sin']],
 ['O',['branch','Hae']], ['Mi',['stem','Gap']], ['Sin',['stem','Gye']],
 ['Yu',['branch','In']], ['Sul',['stem','Byeong']], ['Hae',['stem','Eul']],
]);

export function cheondeokFor(monthBranch){
 const rule=targets.get(monthBranch);
 if(!rule)throw Error('Unknown month branch: '+monthBranch);
 const [kind,sign]=rule;
 return {id:'cheondeok',profile:CHEONDEOK_PROFILE,anchor:{position:'month',branch:monthBranch},target:{kind,sign}};
}

export function monthBranchMarkersForChart(pillars){
 return [cheondeokFor(pillars.month.branch)].map(marker=>({
  ...marker,
  byPillar:Object.fromEntries(Object.entries(pillars).map(([position,p])=>{
   if(!p)return [position,null];
   const sign=p[marker.target.kind];
   return [position,{sign,match:sign===marker.target.sign}];
  })),
 }));
}
