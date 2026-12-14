export const BAEKHO_PROFILE='kr-baekho-seven-pillar-pairs@1';

const baekhoPairs=new Set(['Gap Jin','Eul Mi','Byeong Sul','Jeong Chuk','Mu Jin','Im Sul','Gye Chuk']);
export const GWAEGANG_PROFILE='kr-gwaegang-five-pillar-pairs@1';
export const GWAEGANG_DAY_COMPARISON='kr-gwaegang-six-day-pairs@1';
const gwaegangPairs=new Set(['Gyeong Jin','Gyeong Sul','Im Jin','Im Sul','Mu Sul']);
const gwaegangSix=new Set([...gwaegangPairs,'Mu Jin']);
const positions=['year','month','day','hour'];

function matchPair(pillar,roster){
 if(!pillar)return null;
 const {stem,branch}=pillar;
 return {stem,branch,match:roster.has(stem+' '+branch)};
}

function marker(id,profile,pillars,roster){
 return {id,profile,byPillar:Object.fromEntries(positions.map(p=>[p,matchPair(pillars[p],roster)]))};
}

export function pillarPairMarkersForChart(pillars){
 if(!pillars)return null;
 const compared=matchPair(pillars.day,gwaegangSix);
 return [
  marker('baekho',BAEKHO_PROFILE,pillars,baekhoPairs),
  {...marker('gwaegang',GWAEGANG_PROFILE,pillars,gwaegangPairs),
   dayComparison:compared&&{profile:GWAEGANG_DAY_COMPARISON,...compared}},
 ];
}
