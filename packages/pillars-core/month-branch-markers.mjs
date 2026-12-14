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

export const WOLDEOK_PROFILE='kr-woldeok-month-group-yang-stem@1';
const woldeokGroups=[
 ['Hae Myo Mi','Gap'], ['In O Sul','Byeong'],
 ['Sa Yu Chuk','Gyeong'], ['Sin Ja Jin','Im'],
];
const woldeokTargets=new Map(woldeokGroups.flatMap(([branches,stem])=>
 branches.split(' ').map(branch=>[branch,stem])));

export function woldeokFor(monthBranch){
 const sign=woldeokTargets.get(monthBranch);
 if(!sign)throw Error('Unknown month branch: '+monthBranch);
 return {id:'woldeok',profile:WOLDEOK_PROFILE,anchor:{position:'month',branch:monthBranch},target:{kind:'stem',sign}};
}

export const CHEONUI_PROFILE='kr-cheonui-previous-month-branch@1';
const branchCycle='Ja Chuk In Myo Jin Sa O Mi Sin Yu Sul Hae'.split(' ');

export function cheonuiFor(monthBranch){
 const index=branchCycle.indexOf(monthBranch);
 if(index<0)throw Error('Unknown month branch: '+monthBranch);
 const sign=branchCycle[(index+branchCycle.length-1)%branchCycle.length];
 return {id:'cheonui',profile:CHEONUI_PROFILE,anchor:{position:'month',branch:monthBranch},target:{kind:'branch',sign}};
}

export const GOCHOSAL_PROFILE='kr-gochosal-contiguous-solar-months@1';
const gochosalGroups=[
 ['In Myo Jin','Sa'], ['Sa O Mi','Sin'], ['Sin Yu Sul','Hae'], ['Hae Ja Chuk','In'],
];
const gochosalTargets=new Map(gochosalGroups.flatMap(([months,target])=>
 months.split(' ').map(month=>[month,target])));
export function gochosalFor(monthBranch){
 const sign=gochosalTargets.get(monthBranch);
 if(!sign)throw Error('Unknown month branch: '+monthBranch);
 return {id:'gochosal',profile:GOCHOSAL_PROFILE,anchor:{position:'month',branch:monthBranch},target:{kind:'branch',sign}};
}

export function monthBranchMarkersForChart(pillars){
 return [cheondeokFor,woldeokFor,cheonuiFor,gochosalFor].map(resolve=>resolve(pillars.month.branch)).map(marker=>({
  ...marker,
  byPillar:Object.fromEntries(Object.entries(pillars).map(([position,p])=>{
   if(!p)return [position,null];
   const sign=p[marker.target.kind];
   return [position,{sign,match:sign===marker.target.sign}];
  })),
 }));
}
