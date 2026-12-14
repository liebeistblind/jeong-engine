export const BAEKHO_PROFILE='kr-baekho-seven-pillar-pairs@1';

const baekhoPairs=new Set(['Gap Jin','Eul Mi','Byeong Sul','Jeong Chuk','Mu Jin','Im Sul','Gye Chuk']);
const positions=['year','month','day','hour'];

export function pillarPairMarkersForChart(pillars){
 if(!pillars)return null;
 return [{
  id:'baekho',profile:BAEKHO_PROFILE,
  byPillar:Object.fromEntries(positions.map(position=>{
   const pillar=pillars[position];
   if(!pillar)return [position,null];
   const {stem,branch}=pillar;
   return [position,{stem,branch,match:baekhoPairs.has(stem+' '+branch)}];
  })),
 }];
}
