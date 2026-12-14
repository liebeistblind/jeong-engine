export const CHEONMUN_PROFILE='kr-cheonmun-fixed-four-branches@1';
export const CHEONMUN_THRESHOLD_PROFILE='kr-cheonmun-six-branch-two-position@1';
const fixed=new Set(['Myo','Mi','Sul','Hae']);
const teaching=new Set(['Mi','Sul','Myo','Hae','In','Yu']);

export function cheonmunForChart(pillars){
 if(!pillars)return null;
 const byPillar={},occurrences=[],unresolved=[];
 for(const [pos,pillar] of Object.entries(pillars)){
  if(!pillar){byPillar[pos]=null;unresolved.push(pos);continue;}
  const {branch}=pillar;
  byPillar[pos]={branch,match:fixed.has(branch)};
  if(teaching.has(branch))occurrences.push({position:pos,branch});
 }
 return {profile:CHEONMUN_PROFILE,byPillar,comparison:{
  profile:CHEONMUN_THRESHOLD_PROFILE,minimum:2,occurrences,unresolved,
  match:occurrences.length>=2?true:occurrences.length+unresolved.length<2?false:null,
 }};
}

export function confirmedCheonmunFor(agreement){
 if(!agreement)return null;
 const rows=Object.entries(agreement.signs);
 const confirmed=Object.fromEntries(rows.map(([position,{branch}])=>[position,branch.value?{branch:branch.value}:null]));
 const positionStatus=Object.fromEntries(rows.map(([position,{branch}])=>[position,branch.status]));
 return {...cheonmunForChart(confirmed),positionStatus};
}
