export const BAEKHO_PROFILE='kr-baekho-seven-pillar-pairs@1';

const baekhoPairs=new Set(['Gap Jin','Eul Mi','Byeong Sul','Jeong Chuk','Mu Jin','Im Sul','Gye Chuk']);
export const GWAEGANG_PROFILE='kr-gwaegang-five-pillar-pairs@1';
export const GWAEGANG_DAY_COMPARISON='kr-gwaegang-six-day-pairs@1';
const gwaegangPairs=new Set(['Gyeong Jin','Gyeong Sul','Im Jin','Im Sul','Mu Sul']);
const gwaegangSix=new Set([...gwaegangPairs,'Mu Jin']);
export const HYEONCHIM_PROFILE='kr-hyeonchim-twenty-four-pillar-pairs@1';
export const HYEONCHIM_SIGN_COMPARISON='kr-hyeonchim-visible-sign-threshold@1';
const hyeonchimPairs=new Set([
 'Gap Ja','Gap In','Gap Jin','Gap O','Gap Sin','Gap Sul',
 'Eul Myo','Byeong O','Byeong Sin','Jeong Myo','Mu O','Mu Sin','Gi Myo',
 'Gyeong O','Gyeong Sin','Sin Myo','Sin Sa','Sin Mi','Sin Yu','Sin Chuk','Sin Hae',
 'Im O','Im Sin','Gye Myo',
]);
const hyeonchimStems=new Set(['Gap','Sin']);
const hyeonchimBranches=new Set(['Myo','O','Mi','Sin']);
export const HYOSIN_PROFILE='kr-hyosin-twelve-fixed-pairs@1';
export const HYOSIN_RESOURCE_COMPARISON='kr-hyosin-own-stem-principal-resource@1';
const hyosinPairs=new Set(['Gap Hae','Eul Ja','Byeong In','Jeong Myo','Mu Sa','Gi O','Gyeong Jin','Gyeong Sul','Sin Mi','Sin Chuk','Im Sin','Gye Yu']);
const positions=['year','month','day','hour'];

function matchPair(pillar,roster){
 if(!pillar)return null;
 const {stem,branch}=pillar;
 return {stem,branch,match:roster.has(stem+' '+branch)};
}

function marker(id,profile,pillars,roster){
 return {id,profile,byPillar:Object.fromEntries(positions.map(p=>[p,matchPair(pillars[p],roster)]))};
}

function compareWrittenSigns(pillars){
 const occurrences=[];
 const unknownPositions=[];
 for(const position of positions){
  const pillar=pillars[position];
  if(!pillar){unknownPositions.push(position);continue;}
  if(hyeonchimStems.has(pillar.stem))occurrences.push({position,kind:'stem',sign:pillar.stem});
  if(hyeonchimBranches.has(pillar.branch))occurrences.push({position,kind:'branch',sign:pillar.branch});
 }
 const minimum=2;
 const match=occurrences.length>=minimum?true:occurrences.length+unknownPositions.length*2<minimum?false:null;
 return {profile:HYEONCHIM_SIGN_COMPARISON,occurrences,unknownPositions,minimum,match};
}

export function pillarPairMarkersForChart(pillars,readPrincipal=null){
 if(!pillars)return null;
 const compared=matchPair(pillars.day,gwaegangSix);
 return [
  marker('baekho',BAEKHO_PROFILE,pillars,baekhoPairs),
  {...marker('gwaegang',GWAEGANG_PROFILE,pillars,gwaegangPairs),
   dayComparison:compared&&{profile:GWAEGANG_DAY_COMPARISON,...compared}},
  {...marker('hyeonchim',HYEONCHIM_PROFILE,pillars,hyeonchimPairs),signComparison:compareWrittenSigns(pillars)},
  {...marker('hyosin',HYOSIN_PROFILE,pillars,hyosinPairs),principalComparison:readPrincipal?{
   profile:HYOSIN_RESOURCE_COMPARISON,
   byPillar:Object.fromEntries(positions.map(p=>[p,pillars[p]?readPrincipal(pillars[p].stem,pillars[p].branch):null])),
  }:null},
 ];
}
