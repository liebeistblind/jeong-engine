export const VOID_BRANCHES_PROFILE='kr-void-branches-dual-anchor@1';

const stems='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' ');
const branches='Ja Chuk In Myo Jin Sa O Mi Sin Yu Sul Hae'.split(' ');
const glyphs=[...'子丑寅卯辰巳午未申酉戌亥'];
const branchAt=i=>({branch:branches[i],character:glyphs[i]});

/** Derive the two branches left after pairing the ten stems in one cycle block. */
export function voidBranchesFor(stem,branch){
 const s=stems.indexOf(stem), b=branches.indexOf(branch);
 if(s<0||b<0||s%2!==b%2)throw Error('Use a valid sexagenary stem–branch pair.');
 const start=(12+b-s)%12;
 return {profile:VOID_BRANCHES_PROFILE,anchor:{stem,...branchAt(b)},
  blockStart:{stem:'Gap',...branchAt(start)},step:s,
  blockPairs:stems.map((stem,i)=>({stem,...branchAt((start+i)%12)})),
  branches:[branchAt((start+10)%12),branchAt((start+11)%12)]};
}

const anchors=['year','day'];

function viewsFor(pillars,targetBranches=Object.fromEntries(Object.entries(pillars).map(([key,target])=>[key,target?.branch??null]))){
 return Object.fromEntries(anchors.flatMap(position=>{
  const p=pillars[position];
  if(!p)return [];
  const result=voidBranchesFor(p.stem,p.branch);
  return [[position,{...result,position,byPillar:compareTargets(result.branches,targetBranches)}]];
 }));
}

function compareTargets(voidPair,targetBranches){
 return Object.fromEntries(Object.entries(targetBranches).map(([key,branch])=>[key,branch?
  {branch,match:voidPair.some(x=>x.branch===branch)}:null]));
}

export function voidBranchesForChart(pillars){
 return {profile:VOID_BRANCHES_PROFILE,views:viewsFor(pillars)};
}

/** A partial chart never promotes a candidate to a known anchor or target. */
export function confirmedVoidBranchesFor(agreement,candidates=[]){
 if(!agreement)return null;
 const targetBranches=Object.fromEntries(Object.entries(agreement.signs).map(([key,sign])=>[key,sign.branch.value]));
 const targetStatus=Object.fromEntries(Object.entries(agreement.signs).map(([key,sign])=>[key,sign.branch.status]));
 const views=viewsFor(agreement.pillars,targetBranches);
 const confirmedBlocks={};
 if(candidates.length>1){
  for(const position of anchors){
   if(views[position])continue;
   const inputs=candidates.map(chart=>chart[position]);
   if(inputs.some(p=>!p))continue;
   const blocks=inputs.map(p=>voidBranchesFor(p.stem,p.branch));
   const {profile,blockStart,blockPairs,branches}=blocks[0];
   if(blocks.every(b=>b.blockStart.branch===blockStart.branch)){
    confirmedBlocks[position]={profile,position,blockStart,blockPairs,branches,byPillar:compareTargets(branches,targetBranches)};
   }
  }
 }
 return {profile:VOID_BRANCHES_PROFILE,views,confirmedBlocks,positionStatus:agreement.statuses,targetStatus};
}
