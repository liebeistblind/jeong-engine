// A calculated physical pillar has one of the sixty legal stem/branch pairs.
// Independent Day-to-target branch rules are a different domain.
const stemRing='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' ');
const branchRing='Ja Chuk In Myo Jin Sa O Mi Sin Yu Sul Hae'.split(' ');
export function isLegalPhysicalPillar(stem,branch){
 const s=stemRing.indexOf(stem),b=branchRing.indexOf(branch);
 return s>=0&&b>=0&&s%2===b%2;
}
const validPair=p=>!!p&&isLegalPhysicalPillar(p.stem,p.branch);
const invalidKnownPair=p=>p?.stem!=null&&p?.branch!=null&&!validPair(p);
const validSingle=(p,kind)=>!invalidKnownPair(p)&&
 (kind==='stem'?stemRing:branchRing).includes(p?.[kind])?p[kind]:null;
const agreedPair=(signs,position)=>({stem:signs[position].stem.value,branch:signs[position].branch.value});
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
export const HYOSIN_DAY_INDIRECT_PROFILE='kr-hyosin-day-stem-indirect-resource@1';
export const HYOSIN_RESOURCE_COMPARISON='kr-hyosin-own-stem-principal-resource@1';
// Preserve the recorded twelve-entry profile identifier; invalid combinations
// are excluded from the runtime lookup, never silently replaced with others.
const hyosinPairs=new Set(['Byeong In','Jeong Myo','Gyeong Jin','Gyeong Sul','Sin Mi','Sin Chuk','Im Sin','Gye Yu']);
export const YANGCHA_PROFILE='kr-yangcha-day-hour-pairs@1';
export const EUMCHAK_PROFILE='kr-eumchak-all-pillar-pairs@1';
const yangchaPairs=new Set(['Byeong Ja','Byeong O','Im Jin','Im Sul','Mu In','Mu Sin']);
const eumchakPairs=new Set(['Jeong Chuk','Jeong Mi','Sin Myo','Sin Yu','Gye Sa','Gye Hae']);
const dayHourScope=new Set(['day','hour']);
export const GORAN_PROFILE='kr-goran-five-pillar-pairs@1';
const goranPairs=new Set(['Gap In','Eul Sa','Jeong Sa','Mu Sin','Sin Hae']);
export const MYEONGYE_PROFILE='kr-myeongye-twenty-earth-branch-pairs@1';
const earthRoster=[
 ['Gap Byeong Mu Gyeong Im',['Jin','Sul']],
 ['Eul Jeong Gi Sin Gye',['Chuk','Mi']],
];
const myeongyePairs=new Set(earthRoster.flatMap(([stems,branches])=>stems.split(' ').flatMap(stem=>branches.map(branch=>stem+' '+branch))));
const positions=['year','month','day','hour'];

function matchPair(pillar,roster){
 if(!validPair(pillar))return null;
 const {stem,branch}=pillar;
 return {stem,branch,match:roster.has(stem+' '+branch)};
}

function marker(id,profile,pillars,roster,scope=null){
 return {id,profile,byPillar:Object.fromEntries(positions.map(p=>[p,scope&&!scope.has(p)?{status:'out-of-scope'}:matchPair(pillars[p],roster)]))};
}

function compareWrittenSigns(pillars,agreedSigns=null){
 const occurrences=[],unresolved=[];
 for(const position of positions){
  for(const [kind,roster] of [['stem',hyeonchimStems],['branch',hyeonchimBranches]]){
   const raw=agreedSigns?agreedPair(agreedSigns,position):pillars?.[position];
   const sign=validSingle(raw,kind);
   if(!sign)unresolved.push({position,kind});
   else if(roster.has(sign))occurrences.push({position,kind,sign});
  }
 }
 const minimum=2,unknownPositions=[...new Set(unresolved.map(({position})=>position))];
 const match=occurrences.length>=minimum?true:occurrences.length+unresolved.length<minimum?false:null;
 return {profile:HYEONCHIM_SIGN_COMPARISON,occurrences,unknownPositions,minimum,match,
  ...(agreedSigns?{unknownSigns:unresolved}:{})};
}
function hyosinDayView(dayStem,targets,readPrincipal){
 if(!dayStem||!readPrincipal)return null;
 return {profile:HYOSIN_DAY_INDIRECT_PROFILE,anchor:dayStem,
  byPillar:Object.fromEntries(positions.map(p=>[p,targets[p]?readPrincipal(dayStem,targets[p],false):null]))};
}

function hyosinOwnView(pillars,readPrincipal){
 if(!readPrincipal)return null;
 return {profile:HYOSIN_RESOURCE_COMPARISON,
  byPillar:Object.fromEntries(positions.map(p=>[p,validPair(pillars[p])?readPrincipal(pillars[p].stem,pillars[p].branch):null]))};
}

/** Check fixed pairs on a period pillar; retain the wider period-only Yangcha scope. */
export function pillarPairMarkerEvidenceForPeriod(pillar){
 const checks=[
  ['baekho',BAEKHO_PROFILE,baekhoPairs],
  ['yangcha','kr-yangcha-period-pairs@1',yangchaPairs],
  ['eumchak',EUMCHAK_PROFILE,eumchakPairs],
  ['goran',GORAN_PROFILE,goranPairs],
  ['myeongye',MYEONGYE_PROFILE,myeongyePairs],
  ['gwaegang',GWAEGANG_PROFILE,gwaegangPairs],
  ['hyeonchim',HYEONCHIM_PROFILE,hyeonchimPairs],
 ];
 return checks.map(([id,profile,roster])=>({id,profile,evidence:matchPair(pillar,roster)}));
}

export function pillarPairMarkersForChart(pillars,readPrincipal=null){
 if(!pillars)return null;
 const compared=matchPair(pillars.day,gwaegangSix);
 return [
  marker('baekho',BAEKHO_PROFILE,pillars,baekhoPairs),
  marker('yangcha',YANGCHA_PROFILE,pillars,yangchaPairs,dayHourScope),
  marker('eumchak',EUMCHAK_PROFILE,pillars,eumchakPairs),
  marker('goran',GORAN_PROFILE,pillars,goranPairs),
  marker('myeongye',MYEONGYE_PROFILE,pillars,myeongyePairs),
  {...marker('gwaegang',GWAEGANG_PROFILE,pillars,gwaegangPairs),
   dayComparison:compared&&{profile:GWAEGANG_DAY_COMPARISON,...compared}},
  {...marker('hyeonchim',HYEONCHIM_PROFILE,pillars,hyeonchimPairs),signComparison:compareWrittenSigns(pillars)},
  {...marker('hyosin',HYOSIN_PROFILE,pillars,hyosinPairs),
   dayStemView:hyosinDayView(validSingle(pillars.day,'stem'),Object.fromEntries(positions.map(p=>[p,validSingle(pillars[p],'branch')])),readPrincipal),
   principalComparison:hyosinOwnView(pillars,readPrincipal)},
 ];
}

export function confirmedPillarPairMarkersFor(agreement,readPrincipal){
 if(!agreement)return null;
 const branchStatus=Object.fromEntries(positions.map(p=>[p,agreement.signs[p].branch.status]));
 const targets=Object.fromEntries(positions.map(p=>[p,validSingle(agreedPair(agreement.signs,p),'branch')]));
 const markers=pillarPairMarkersForChart(agreement.pillars).map(marker=>marker.id==='hyosin'?{
  ...marker,dayStemView:hyosinDayView(validSingle(agreedPair(agreement.signs,'day'),'stem'),targets,readPrincipal),
  principalComparison:hyosinOwnView(agreement.pillars,readPrincipal),
 }:marker.id==='hyeonchim'?{...marker,signComparison:compareWrittenSigns(null,agreement.signs)}:marker);
 return {markers,positionStatus:agreement.statuses,branchStatus};
}
