import {partitionRecordedMinute} from './recorded-minute-boundaries.mjs';
import {observedIlunCutovers} from './civil-ilun-cutovers.mjs';
import {civilWallMilliseconds} from './civil-wall-readout.mjs';
import {DAEUN_ELAPSED_YEAR_MS,modeledDaeunCalendarWindow,exactDaeunElapsedClock,exactDaeunOrderAt} from './daeun-windows.mjs';
import {CHART_ZONE_IDS} from './chart-zones.mjs';
import {dailySignalFor,compareDailySignals,dailyDetailsAcrossClocks} from './daily-signal.mjs';
import {twelveStageFor,TWELVE_STAGES_PROFILES} from './twelve-stages.mjs';
import {twelveSpiritFor} from './twelve-spirits.mjs';
import {gregorianToKoreanLunar} from './korean-lunar.mjs';
import {hiddenStemVisibility} from './hidden-stem-visibility.mjs';
import {dayStemRootEvidence} from './day-stem-roots.mjs';
import {seasonalPhaseState,SEASONAL_PHASE_PROFILE} from './seasonal-phase.mjs';
export {seasonalPhaseState,SEASONAL_PHASE_PROFILE};
import {visibleSupportComponentsFromBasics,NATAL_SUPPORT_PROFILE,surroundingSupportBounds} from './natal-support-components.mjs';
export {NATAL_SUPPORT_PROFILE,surroundingSupportBounds};
import {balanceRoutesFromBasics,NATAL_BALANCE_ROUTE_PROFILE,routeEvidenceState} from './natal-balance-routes.mjs';
export {NATAL_BALANCE_ROUTE_PROFILE,routeEvidenceState};
import {climateObservationsFromBasics,climateSignMembership,NATAL_CLIMATE_PROFILE} from './natal-climate-observation.mjs';
export {climateSignMembership,NATAL_CLIMATE_PROFILE};
import {proposedClimateVector,climateVectorsFromClockCoverage,CLIMATE_VECTOR_PROFILE} from './natal-climate-vector.mjs';
export {CLIMATE_VECTOR_PROFILE};
import {climateSupportEvidence,climateContactSensitivity,remainingClimateSupport,climateSupportFromCoverage,CLIMATE_BALANCE_EVIDENCE_PROFILE,CLIMATE_SENSITIVITY_PROFILE,candidateRootClaim} from './natal-climate-support.mjs';
export {CLIMATE_BALANCE_EVIDENCE_PROFILE,CLIMATE_SENSITIVITY_PROFILE,candidateRootClaim};
import {rootExposureFromBasics,NATAL_ROOT_EXPOSURE_PROFILE} from './natal-root-exposure.mjs';
import {structuralContactSensitivity,STRENGTH_PROFILE} from './natal-structural-strength.mjs';
import {modelSensitivity,STRENGTH_MODELS} from './natal-strength-profile-sensitivity.mjs';
import {strengthUncertaintyMatrix} from './natal-strength-uncertainty.mjs';
export {STRENGTH_PROFILE,STRENGTH_MODELS};

import {natalGroupedInteractionsFromPhysical} from './natal-group-context.mjs';
export {NATAL_ROOT_EXPOSURE_PROFILE};
import {commonNatalPositions} from './natal-confirmation.mjs';
export {koreanLunarToGregorian,gregorianToKoreanLunar,KOREAN_LUNAR_PROFILE} from './korean-lunar.mjs';
import {SearchSunLongitude} from 'astronomy-engine';
import {HIDDEN_STEM_PROFILE,HIDDEN_STEM_ROWS,HIDDEN_STEM_SLOTS} from './hidden-stems.mjs';
export {HIDDEN_STEM_PROFILE};
import {classifyTenGod,TEN_GODS_PROFILE,countTenGodFamilies} from './ten-gods.mjs';
export {TEN_GODS_PROFILE};
import {twelveSpiritsForChart,confirmedBranchMarkersFor} from './twelve-spirits.mjs';
export {twelveSpiritFor,TWELVE_SPIRITS_PROFILE} from './twelve-spirits.mjs';
import {twelveStagesForChart,confirmedTwelveStagesFor} from './twelve-stages.mjs';
export {twelveStageFor,TWELVE_STAGES_PROFILES,TWELVE_STAGE_TERMS} from './twelve-stages.mjs';
import {natalInteractionsForChart,natalInteractionRulesFor} from './natal-interactions.mjs';
import {stemAllocationGraph} from './natal-stem-allocation.mjs';
export {jointStemAllocation} from './natal-stem-allocation.mjs';
export {natalInteractionRulesFor,NATAL_INTERACTION_PROFILE,NATAL_INTERACTION_RULES} from './natal-interactions.mjs';
import {voidBranchesForChart,confirmedVoidBranchesFor} from './void-branches.mjs';
export {voidBranchesFor,VOID_BRANCHES_PROFILE} from './void-branches.mjs';
import {cheonmunForChart,confirmedCheonmunFor} from './cheonmun.mjs';
export {CHEONMUN_PROFILE,CHEONMUN_THRESHOLD_PROFILE} from './cheonmun.mjs';
import {yeokmaForChart} from './yeokma.mjs';
import {geokgakForPillars,geokgakMatch,GEOKGAK_PROFILE} from './geokgak.mjs';
export {GEOKGAK_PROFILE,geokgakMatch};
export {YEOKMA_PROFILE} from './yeokma.mjs';
import {dohwaForChart} from './dohwa.mjs';
export {DOHWA_PROFILE} from './dohwa.mjs';
import {dayStemMarkersForChart,confirmedDayStemMarkersFor,dayStemMarkerEvidenceForPeriod} from './day-stem-markers.mjs';
import {cheonbokFor} from './cheonbok.mjs';
export {cheonbokFor,CHEONBOK_PROFILE} from './cheonbok.mjs';
import {pillarPairMarkersForChart,confirmedPillarPairMarkersFor,pillarPairMarkerEvidenceForPeriod} from './pillar-pair-markers.mjs';
export {BAEKHO_PROFILE,GWAEGANG_PROFILE,GWAEGANG_DAY_COMPARISON,HYEONCHIM_PROFILE,HYEONCHIM_SIGN_COMPARISON,HYOSIN_PROFILE,HYOSIN_RESOURCE_COMPARISON,HYOSIN_DAY_INDIRECT_PROFILE,YANGCHA_PROFILE,EUMCHAK_PROFILE,GORAN_PROFILE,MYEONGYE_PROFILE} from './pillar-pair-markers.mjs';
import {monthBranchMarkersForChart,confirmedMonthBranchMarkersFor,monthBranchMarkerEvidenceForPeriod} from './month-branch-markers.mjs';
export {cheondeokFor,CHEONDEOK_PROFILE,woldeokFor,WOLDEOK_PROFILE,cheonuiFor,CHEONUI_PROFILE,gochosalFor,GOCHOSAL_PROFILE} from './month-branch-markers.mjs';
export {cheoneulFor,CHEONEUL_PROFILE,munchangFor,MUNCHANG_PROFILE,hakdangFor,HAKDANG_PROFILE,mungokFor,MUNGOK_PROFILE,taegukFor,TAEGUK_PROFILE,geollokFor,GEOLLOK_PROFILE,geumyeoFor,GEUMYEO_PROFILE,hongyeomFor,HONGYEOM_PROFILE,yanginFor,YANGIN_PROFILE,YIN_CAPPING_PROFILE,cheonjuFor,CHEONJU_PROFILE,amrokFor,AMROK_PROFILE,hyeoprokFor,HYEOPROK_PROFILE,binFor,BIN_PROFILE,guginFor,GUGIN_PROFILE,bokseongFor,BOKSEONG_PROFILE,cheongwanFor,CHEONGWAN_PROFILE,gwanGwiHakgwanFor,GWAN_GWI_HAKGWAN_PROFILES,nakjeonggwanFor,NAKJEONGGWAN_PROFILE} from './day-stem-markers.mjs';
const DAY=86400000, MIN=60000;
const mod=(a,n)=>(a%n+n)%n;
const STEMS=[['Gap','甲','Wood'],['Eul','乙','Wood'],['Byeong','丙','Fire'],['Jeong','丁','Fire'],['Mu','戊','Earth'],['Gi','己','Earth'],['Gyeong','庚','Metal'],['Sin','辛','Metal'],['Im','壬','Water'],['Gye','癸','Water']];
const BRANCHES=[['Ja','子','Water'],['Chuk','丑','Earth'],['In','寅','Wood'],['Myo','卯','Wood'],['Jin','辰','Earth'],['Sa','巳','Fire'],['O','午','Fire'],['Mi','未','Earth'],['Sin','申','Metal'],['Yu','酉','Metal'],['Sul','戌','Earth'],['Hae','亥','Water']];
const TERMS=['Minor Cold','Start of Spring','Awakening of Insects','Clear and Bright','Start of Summer','Grain in Ear','Minor Heat','Start of Autumn','White Dew','Cold Dew','Start of Winter','Major Snow'];
export const ZONES=CHART_ZONE_IDS;
const SUPPORTED_ZONES=new Set(ZONES);
const wallFormatters=new Map();
function wallFormatter(zone){
 let formatter=wallFormatters.get(zone);
 if(formatter===undefined){
  formatter=new Intl.DateTimeFormat('en-GB',{timeZone:zone,calendar:'gregory',numberingSystem:'latn',hourCycle:'h23',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit'});
  wallFormatters.set(zone,formatter);
 }
 return formatter;
}
const termCache=new Map();
export const CORE_VERSION='0.712.0';
export class ChartInputError extends Error {}
export class CivilClockError extends ChartInputError {
 constructor(code,message){
  super(message);
  this.name='CivilClockError';
  this.code=code;
 }
}
const fail=m=>{throw new ChartInputError(m);};
export function readCivil(date,time='00:00'){
  if(typeof date!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(date)||date<'1901-01-01'||date>'2099-12-31') fail('Use a Gregorian date from 1901 through 2099.');
  if(typeof time!=='string'||!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time)) fail('Use 24-hour time (HH:MM), or leave the birth time blank.');
  const ms=Date.parse(date+'T'+time+':00Z');
  if(!Number.isFinite(ms)||new Date(ms).toISOString().slice(0,10)!==date) fail('This date does not exist.');
  return ms;
}
function parts(ms,zone){
  return civilWallMilliseconds(wallFormatter(zone),ms);
}
/** Display the same instant using a supported local clock without reinterpreting the notation. */
export function civilClockAt(instantMs,zone='Asia/Seoul'){
 if(!Number.isFinite(instantMs)||Math.abs(instantMs)>8.64e15-DAY)fail('Use a valid recorded instant.');
 if(!SUPPORTED_ZONES.has(zone))fail('Select a supported time zone.');
 const second=Math.floor(instantMs/1000)*1000,wall=parts(second,zone);
 const [date,time]=new Date(wall).toISOString().split('T');
 return {date,time:time.slice(0,8),offsetSeconds:(wall-second)/1000};
}

/** Read the Gregorian calendar date in the selected chart zone at a known instant. */
export function civilDateAt(instantMs,zone='Asia/Seoul'){
 if(!Number.isFinite(instantMs)||Math.abs(instantMs)>8.64e15)fail('Use a valid recorded instant.');
 if(!SUPPORTED_ZONES.has(zone))fail('Select a supported time zone.');
 const date=new Date(parts(instantMs,zone)).toISOString().slice(0,10);
 readCivil(date);
 return date;
}
// Resolve a validated civil minute against the selected zone. Exact and
// whole-day callers deliberately share the same timezone calculation.
function resolveCivilOptions(target,zone){
  const offsets=new Set();
  for(let i=-2;i<=2;i++){const t=target+i*DAY; offsets.add(parts(t,zone)-t);}
  return [...offsets].map(o=>target-o).filter(t=>parts(t,zone)===target).sort((a,b)=>a-b);
}
// Keep only a small in-memory set of exact civil-clock lookups. Caller
// changes to the alternatives cannot affect any later comparison.
const CIVIL_CLOCK_CACHE_LIMIT=512;
const civilClockAlternatives=new Map();
export function utcOptions(date,time,zone){
  if(!SUPPORTED_ZONES.has(zone)) fail('Select a supported time zone.');
  const target=readCivil(date,time), key=zone+'|'+target;
  const previous=civilClockAlternatives.get(key);
  if(previous!==undefined){
   civilClockAlternatives.delete(key);
   civilClockAlternatives.set(key,previous);
   return previous.slice();
  }
  const candidates=resolveCivilOptions(target,zone);
  if(civilClockAlternatives.size>=CIVIL_CLOCK_CACHE_LIMIT)
   civilClockAlternatives.delete(civilClockAlternatives.keys().next().value);
  civilClockAlternatives.set(key,candidates);
  return candidates.slice();
}
function instant(date,time,zone,fold=''){
  const options=utcOptions(date,time,zone);
  if(!options.length) throw new CivilClockError('clock-gap','This local clock time did not occur because of a time-zone transition.');
  if(options.length>1&&!['earlier','later'].includes(fold)) throw new CivilClockError('clock-ambiguous','This local time occurred twice. Choose an earlier or later offset.');
  return fold==='later'?options.at(-1):options[0];
}
export function solarTerms(year){
  if(!termCache.has(year)) termCache.set(year,TERMS.map((name,i)=>{
    const value=SearchSunLongitude(mod(285+i*30,360),new Date(Date.UTC(year,i,1)-3*DAY),15);
    if(!value) throw new Error('A solar term could not be resolved.');
    return {name,id:i,cycleYear:i===0?year-1:year,index:mod(i-1,12),at:value.date.getTime()};
  }));
  return termCache.get(year);
}
function around(utc){
  const y=new Date(utc).getUTCFullYear();
  const all=[...solarTerms(y-1),...solarTerms(y),...solarTerms(y+1)];
  return {prev:all.findLast(t=>t.at<=utc),next:all.find(t=>t.at>utc)};
}
const anchor=Date.UTC(2000,0,7); // Jia-Zi (cycle index zero); stated convention.
const dayIndex=(wall,dayRule)=>mod(Math.floor((wall-anchor)/DAY)+(dayRule==='late-rat'&&new Date(wall).getUTCHours()===23?1:0),60);
function pair(stem,branch){
  const [s,sh,p]=STEMS[stem], [b,bh,q]=BRANCHES[branch];
  const polarity=i=>i%2===0?'Yang':'Yin';
  return {pillar:s+' '+b,characters:sh+bh,stem:s,branch:b,stemElement:p,branchElement:q,stemPolarity:polarity(stem),branchPolarity:polarity(branch)};
}
/**
 * Look up one real Day Pillar in the sixty-pair cycle, independently of chart interpretation.
 * Only matching-polarity stem/branch pairs occur; null is not an inferred lower match.
 */
export function dayPillarReferenceFor(stem,branch){
 const s=STEMS.findIndex(([name])=>stem===name),b=BRANCHES.findIndex(([name])=>branch===name);
 if(s<0||b<0||s%2!==b%2)return null;
 // Each possible stem occurs every ten positions; only one of its six branches matches.
 return dayPillarReferenceAt(s+10*mod((s-b)/2,6)+1);
}
/** A one-based cycle position, independent of any person's chart. */
export function dayPillarReferenceAt(ordinal){
 if(!Number.isInteger(ordinal)||ordinal<1||ordinal>60)return null;
 const index=ordinal-1;
 return {id:'day-pair-'+String(ordinal).padStart(2,'0'),ordinal,...pair(index%10,index%12)};
}
function monthPillarForTerm({cycleYear,index}){
 const stem=mod(cycleYear-4,10);
 return pair(mod((stem%5)*2+2+index,10),mod(2+index,12));
}
function pillarsAt(utc,zone,dayRule,includeHour=true,wallOverride,checkedTerm=null){
  const wall=wallOverride??parts(utc,zone), prev=checkedTerm??around(utc).prev, di=dayIndex(wall,dayRule), ds=di%10;
  const ys=mod(prev.cycleYear-4,10), yb=mod(prev.cycleYear-4,12), h=mod(Math.floor((new Date(wall).getUTCHours()+1)/2),12);
  return {year:pair(ys,yb),month:monthPillarForTerm(prev),day:pair(ds,di%12),hour:includeHour?pair(mod((ds%5)*2+h,10),h):null};
}
// A civil day can start after midnight or end before 23:59 on a transition.
function civilDayEdge(date,zone,last=false){
  for(let minute=last?1439:0;minute>=0&&minute<1440;minute+=last?-1:1){
    const clock=[Math.floor(minute/60),minute%60].map(n=>String(n).padStart(2,'0')).join(':');
    const options=utcOptions(date,clock,zone);
    if(options.length)return {utc:last?options.at(-1)+MIN-1:options[0],wall:readCivil(date,clock)};
  }
  fail('This local date did not occur in the selected time zone.');
}
function noTime(date,zone,dayRule){
  const first=civilDayEdge(date,zone),last=civilDayEdge(date,zone,true);
  const start=first.utc,end=last.utc,wall=readCivil(date);
  const samples=[first,last], changes=[];
  const boundary=around(start).next;
  if(boundary.at<=end){
    samples.push({utc:boundary.at,wall:parts(boundary.at,zone)});
    changes.push({kind:'solar-term',name:boundary.name,atUtc:new Date(boundary.at).toISOString(),
      changesPillars:boundary.index===0?['year','month']:['month']});
  }
  if(dayRule==='late-rat'){
    for(const at of utcOptions(date,'23:00',zone)){
      samples.push({utc:at,wall:wall+23*60*MIN});
      // Preserve every feasible sample, but do not report a second
      // transition when a clock rollback already took effect in this day.
      if(dayIndex(parts(at-1,zone),dayRule)!==dayIndex(parts(at,zone),dayRule))
        changes.push({kind:'late-rat',atUtc:new Date(at).toISOString(),changesPillars:['day']});
    }
    // A historical offset change can cross 23:00 backwards (or forwards)
    // without leaving the birth date. A nominal clock label alone misses it.
    for(const event of observedIlunCutovers({zone,dayRule},start,end)){
      if(event.kind!=='clock-change')continue;
      const at=Date.parse(event.utc);
      if(civilDateAt(at-1,zone)!==date||civilDateAt(at,zone)!==date)continue;
      const row={kind:'clock-change',name:event.name,atUtc:event.utc,changesPillars:['day']};
      const duplicate=changes.findIndex(x=>x.kind==='late-rat'&&x.atUtc===event.utc);
      if(duplicate>=0)changes[duplicate]=row;
      else changes.push(row);
    }
  }
  const choices=new Map();
  for(const s of samples.sort((a,b)=>a.utc-b.utc)){
    const p=pillarsAt(s.utc,zone,dayRule,false,s.wall);
    choices.set([p.year.pillar,p.month.pillar,p.day.pillar].join('|'),p);
  }
  const values=[...choices.values()];
  const alternatives=values.length===1?[]:values.map(p=>({year:p.year.pillar,month:p.month.pillar,day:p.day.pillar}));
  return {pillars:values.length===1?values[0]:null,alternatives,candidates:values,clockMinuteEdges:[start,end-(MIN-1)],
    unknownClock:{hasAlternatives:alternatives.length>0,changes:changes.sort((a,b)=>a.atUtc.localeCompare(b.atUtc))}};
}
export const BRANCH_LABELS=Object.freeze(Object.fromEntries(BRANCHES.map(([name,character])=>[name,character])));
export function hiddenStemsFor(branch){
 if(!Object.hasOwn(HIDDEN_STEM_ROWS,branch))throw new ChartInputError('Unknown branch: '+branch);
 return HIDDEN_STEM_ROWS[branch].flatMap((name,i)=>{
  if(name===null)return [];
  const j=STEMS.findIndex(row=>row[0]===name);
  const [stem,character,element]=STEMS[j];
  return [{stem,character,element,polarity:j%2===0?'Yang':'Yin',role:HIDDEN_STEM_SLOTS[i]}];
 });
}
function hiddenLayer(pillars){
 const branches=Object.fromEntries(Object.entries(pillars).map(([k,p])=>[k,p?.branch??null]));
 return {profile:HIDDEN_STEM_PROFILE,branches,byPillar:Object.fromEntries(Object.entries(branches).map(([k,b])=>[k,b?hiddenStemsFor(b):null]))};
}
function hiddenLayerFromConfirmedBranches(agreement){
 if(!agreement)return null;
 const positionStatus=Object.fromEntries(Object.entries(agreement.signs).map(([position,row])=>[position,row.branch.status]));
 const evidence=Object.fromEntries(Object.entries(agreement.signs).map(([position,row])=>
  [position,row.branch.value?{branch:row.branch.value}:null]));
 return {...hiddenLayer(evidence),positionStatus};
}
function stemDetails(name){
 const i=STEMS.findIndex(s=>s[0]===name);
 if(i<0)fail('Unknown stem: '+name);
 const [stem,character,element]=STEMS[i];
 return {stem,character,element,polarity:i%2===0?'Yang':'Yin'};
}
/** Compare the Day Stem phase with the confirmed solar Month Branch phase.
 * This baseline intentionally excludes rooting, exposure, transformation and
 * other natal evidence needed to assess full strength. */
export function seasonalPhaseFor(dayStem,monthBranch){
 const stem=STEMS.find(row=>row[0]===dayStem);
 const branch=BRANCHES.find(row=>row[0]===monthBranch);
 if(!stem||!branch)return {profile:SEASONAL_PHASE_PROFILE,status:'withheld',
  dayStem:stem?stem[0]:null,monthBranch:branch?branch[0]:null,
  dayPhase:stem?stem[2]:null,monthPhase:branch?branch[2]:null,state:null,
  reason:!stem&&!branch?'both-unresolved':!stem?'day-stem-unresolved':'month-branch-unresolved'};
 return {profile:SEASONAL_PHASE_PROFILE,status:'compared',dayStem:stem[0],monthBranch:branch[0],
  dayPhase:stem[2],monthPhase:branch[2],state:seasonalPhaseState(branch[2],stem[2])};
}
export function tenGodFor(dayStem,targetStem){
 return classifyTenGod(stemDetails(dayStem),stemDetails(targetStem));
}
function tenGodLayer(pillars,hiddenStems){
 const anchor=stemDetails(pillars.day.stem);
 const byPillar=Object.fromEntries(Object.entries(pillars).map(([key,p])=>{
  if(!p)return [key,null];
  const hidden=hiddenStems.byPillar[key].map(({stem,role:slot})=>({...classifyTenGod(anchor,stemDetails(stem)),slot}));
  const principalRole=hidden.find(row=>row.slot==='principal');
  return [key,{
   visible:key==='day'?null:classifyTenGod(anchor,stemDetails(p.stem)),
   hidden,
   principal:principalRole?{branch:p.branch,role:principalRole}:null,
  }];
 }));
 return {profile:TEN_GODS_PROFILE,anchor,byPillar,familyCounts:countTenGodFamilies(byPillar)};
}
function tenGodLayerFromConfirmedSigns(agreement,knownHidden){
 const stem=agreement?.signs?.day?.stem?.value;
 if(!stem)return null;
 const anchor=stemDetails(stem);
 const byPillar=Object.fromEntries(Object.entries(agreement.signs).map(([position,{stem,branch}])=>{
  const targetStatus={stem:stem.status,branch:branch.status};
  const visible=position!=='day'&&stem.value?classifyTenGod(anchor,stemDetails(stem.value)):null;
  const hidden=(knownHidden.byPillar[position]??[]).map(({stem,role:slot})=>({...classifyTenGod(anchor,stemDetails(stem)),slot}));
  const principalRole=hidden.find(row=>row.slot==='principal');
  return [position,{visible,hidden,principal:principalRole?{branch:branch.value,role:principalRole}:null,targetStatus}];
 }));
 return {profile:TEN_GODS_PROFILE,anchor,byPillar,familyCounts:null,scope:'confirmed-signs-only'};
}
/** Index confirmed natal marker matches by position, keeping distinct rule scopes separate. */
export function natalMarkerIndexFor(reading){
 if(!reading||(!reading.pillars&&!reading.candidateAgreement))fail('Calculate birth pillars before listing natal markers.');
 const positions=['year','month','day','hour'];
 const byPillar=Object.fromEntries(positions.map(pos=>[pos,[]]));
 const append=(position,marker,section,extra={})=>{
  byPillar[position].push({id:marker.id,profile:marker.profile??null,scope:marker.scope??null,section,...extra});
 };
 const sets=[
  ['day-stem-markers',reading.dayStemMarkers??reading.confirmedDayStemMarkers?.markers],
  ['month-branch-markers',reading.monthBranchMarkers??reading.confirmedMonthBranchMarkers?.markers],
  ['pillar-pair-markers',reading.pillarPairMarkers??reading.confirmedPillarPairMarkers?.markers],
  ['cheonmun-layer',[{id:'cheonmun',...(reading.cheonmun??reading.confirmedCheonmun)}]],
 ];
 for(const [section,markers] of sets){
  for(const marker of markers??[]){
   if(marker.id==='hyosin'){
    // The primary Day-stem comparison can differ from the historical fixed
    // pair roster. The compact display must follow the primary rule only.
    const view=marker.dayStemView;
    for(const position of positions){
     const match=view?.byPillar?.[position];
     if(match?.match===true)append(position,{id:'hyosin',profile:view.profile,scope:'day-stem-principal'},section,{anchor:view.anchor,principalStem:match.stem});
    }
    continue;
   }
   for(const position of positions)if(marker.byPillar?.[position]?.match===true)append(position,marker,section);
  }
 }
 for(const id of ['dohwa','yeokma']){
  const view=reading[id];
  for(const position of positions){
   const reasons=view?.byPillar[position]?.reasons;
   if(reasons?.length)append(position,{id,profile:view.profile},id+'-layer',{reasons:[...reasons]});
  }
 }
 const geokgak=natalGeokgakFor(reading);
 for(const [position,evidence] of Object.entries(geokgak.byPillar))if(evidence.matched===true)append(position,{id:'geokgak',profile:geokgak.profile,scope:'day-branch-forward-two'},'geokgak',{anchorWitness:geokgak.anchorWitness,targetWitness:evidence.targetWitness,anchor:evidence.anchor,target:evidence.target});
 const interactions=reading.natalInteractions??reading.confirmedNatalInteractions;
 for(const event of interactions?.events??[]){
  if(event.category!=='symbolic-marker')continue;
  for(const {position} of event.participants){
   const peers=event.participants.filter(p=>p.position!==position).map(p=>p.position);
   append(position,{id:event.id,profile:interactions.profile},'interactions-layer',{label:event.label,peers});
  }
 }
 const targetStatus=Object.fromEntries(positions.map(p=>[p,(reading.pillars?.[p]??reading.candidateAgreement?.pillars[p])?'confirmed':
  reading.candidateAgreement?.statuses[p]??'unknown']));
 return {byPillar,targetStatus,status:positions.every(p=>targetStatus[p]==='confirmed')?'complete-input':'partial-input'};
}

/** A position-by-position view of the existing natal evidence; never substitute a candidate sign. */
export function natalBasicsFor(reading){
 if(!reading||(!reading.pillars&&!reading.candidateAgreement))fail('Calculate birth pillars before showing natal basics.');
 const pillars=reading.pillars,confirmed=reading.candidateAgreement;
 const roster=(reading.hiddenStems??reading.confirmedHiddenStems)?.byPillar;
 const roles=(reading.tenGods??reading.confirmedTenGods)?.byPillar;
 const stages=(reading.twelveStages??reading.confirmedTwelveStages)?.views;
 const markers=(reading.twelveSpirits??reading.confirmedBranchMarkers)?.views;
 const voids=reading.voidBranches??reading.confirmedVoidBranches;
 const dayStem=pillars?.day?.stem??confirmed?.signs.day.stem.value??null;
 return ['year','month','day','hour'].map(position=>{
  const full=pillars?.[position]??confirmed?.pillars[position]??null;
  const stem=full?.stem??confirmed?.signs[position].stem.value??null;
  const branch=full?.branch??confirmed?.signs[position].branch.value??null;
  const i=BRANCHES.findIndex(r=>r[0]===branch);
  const [name,character,element]=BRANCHES[i]??[];
  return {position,pillar:full,
   stem:stem?stemDetails(stem):null,
   stemStatus:stem?'confirmed':confirmed?.signs[position].stem.status??'unknown',
   branch:branch?{branch:name,character,element,polarity:i%2===0?'Yang':'Yin'}:null,
   branchStatus:branch?'confirmed':confirmed?.signs[position].branch.status??'unknown',
   dayMaster:position==='day'&&Boolean(dayStem),
   visibleRole:roles?.[position]?.visible??null,
   principalRole:roles?.[position]?.principal?.role??null,
   hiddenStems:roster?.[position]??null,
   stages:Object.fromEntries(['fireEarth','waterEarth'].map(key=>[key,stages?.[key]?.byPillar[position]??null])),
   branchMarkers:Object.fromEntries(['year','day'].map(key=>[key,markers?.[key]?.byPillar[position]??null])),
   voidMatches:Object.fromEntries(['year','day'].map(key=>[key,(voids?.views[key]??voids?.confirmedBlocks?.[key])?.byPillar[position]?.match??null])),
  };
 });
}

/** A narrow visible-evidence contract for strength research; not a strength grade.
 * A recorded solar-term minute withholds the affected month/year positions. */
function natalConditionalVisibleSlots(reading){
 const withheldSlots=[];
 if(reading.seasonalPhase?.status==='minute-conditional'){
  const edge=birthSolarMinuteBoundary(reading.birthClock);
  withheldSlots.push('month/stem','month/branch');
  if(!edge||edge.before.year!==edge.after.year)withheldSlots.push('year/stem','year/branch');
 }
 return withheldSlots;
}
export function natalStrengthComponentsFor(reading){
 return visibleSupportComponentsFromBasics(natalBasicsFor(reading),{withheldSlots:natalConditionalVisibleSlots(reading)});
}
/** Alternative elemental mechanisms supported by actual visible/hidden witnesses. No grade or preferred element. */
export function natalBalanceRoutesFor(reading){
 const rows=natalBasicsFor(reading);
 const support=visibleSupportComponentsFromBasics(rows,{withheldSlots:natalConditionalVisibleSlots(reading)});
 return balanceRoutesFromBasics(rows,support);
}
/** Qualitative thermal and moisture membership of confirmed visible natal signs only. */
export function natalClimateObservationsFor(reading){
 return climateObservationsFromBasics(natalBasicsFor(reading),{withheldSlots:natalConditionalVisibleSlots(reading)});
}
/** Proposed two-axis climate computation; no empirical prediction or balancing-sign ruling. */
export function natalClimateVectorFor(reading){return proposedClimateVector(natalClimateObservationsFor(reading));}
/** Directed natal Day-Branch rule. Withhold year/month targets at conditional solar boundaries. */
export function natalGeokgakFor(reading){
 const rows=natalBasicsFor(reading),withheld=natalConditionalVisibleSlots(reading);
 const pillars=Object.fromEntries(rows.map(row=>[row.position,{branch:row.branch?.branch??null}]));
 return geokgakForPillars(pillars,{withheldPositions:rows.filter(row=>withheld.includes(row.position+'/branch')).map(row=>row.position)});
}

/** Possible whole recorded-clock charts only, not birth probabilities. */
export function natalClimateVectorPossibilitiesFor(input){
 const baseline=natalClimateVectorFor(chart(input));
 if(input.birthTime)return {profile:CLIMATE_VECTOR_PROFILE,mode:'recorded-minute',baseline,candidates:null};
 return climateVectorsFromClockCoverage(baseline,natalClockCoverageFor(input,{hourWindows:true}));
}
/** Physical climate-support evidence and explicitly conditional contact sensitivity. */
export function natalClimateSupportFor(reading){
 const vector=natalClimateVectorFor(reading);
 const roots=natalRootExposureFor(reading);
 const support=climateSupportEvidence(vector,roots,reading.natalInteractions?.events??reading.confirmedNatalInteractions?.events,climateSignMembership);
 const sensitivity=climateContactSensitivity(vector,support);
 return {vector,support,sensitivity,remainingSupport:remainingClimateSupport(sensitivity,support)};
}
/** The two axes, roots and contacts share one exact feasible birth chart. */
export function natalClimateSupportPossibilitiesFor(input){
 const reading=chart(input),baseline=natalClimateSupportFor(reading);
 if(input.birthTime)return {mode:'recorded-minute',baseline,candidates:null};
 const coverage=natalClockCoverageFor(input,{hourWindows:true});
 const climate=climateVectorsFromClockCoverage(baseline.vector,coverage);
 return {mode:'possible-recorded-minute-charts',baseline,...climateSupportFromCoverage(climate,coverage,{hiddenStemsFor,stemMembership:climateSignMembership})};
}

/** Physical stem roots and exposure, with conditional natal positions withheld. */
export function natalRootExposureFor(reading){
 return rootExposureFromBasics(natalBasicsFor(reading),{withheldSlots:natalConditionalVisibleSlots(reading),hiddenStemsFor});
}
/** Experimental strength evidence, explicitly separate from seasonal standing. */
export function natalStructuralStrengthFor(reading){
 const measured=structuralContactSensitivity(reading,natalRootExposureFor(reading),reading.seasonalPhase);
 return {...measured,modelSensitivity:modelSensitivity(measured.baseline)};
}
/** Same complete feasible birth charts and separately fixed proposed profiles. */
export function natalStructuralStrengthPossibilitiesFor(input,{activeProfile=STRENGTH_MODELS[0].id}={}){
 const reading=chart(input),baseline=natalStructuralStrengthFor(reading);
 const positions=['year','month','day','hour'];
 const profileIds=STRENGTH_MODELS.map(x=>x.id),known=!!input.birthTime;
 const candidates=known?null:natalClockCoverageFor(input).charts.map(p=>{
  const signature=positions.map(k=>p[k].pillar).join('|');
  const roots=rootExposureFromBasics(positions.map(position=>({position,stem:{stem:p[position].stem,element:p[position].stemElement,polarity:p[position].stemPolarity},
   branch:{branch:p[position].branch,element:p[position].branchElement},hiddenStems:hiddenStemsFor(p[position].branch)})),{hiddenStemsFor});
  const evidence=structuralContactSensitivity({natalInteractions:natalInteractionsForChart(p)},roots,seasonalPhaseFor(p.day.stem,p.month.branch));
  return {signature,...evidence,modelSensitivity:modelSensitivity(evidence.baseline)};
 });
 const considered=candidates??[{signature:'recorded-birth-chart',modelSensitivity:baseline.modelSensitivity}];
 const chartIds=considered.map(c=>c.signature),observations=considered.flatMap(c=>c.modelSensitivity.results.map(r=>({chartId:c.signature,profileId:r.id,grade:r.grade})));
 return {profile:STRENGTH_PROFILE,mode:known?'recorded-minute':'possible-recorded-minute-charts',baseline,candidates,
  axes:strengthUncertaintyMatrix({chartIds,profileIds,observations,activeProfile}),
  scope:'Proposed structural model and explicitly separate clock/weight variation; not a measured strength or forecast.'};
}
/** Observed stem contacts and proposed disjoint allocations, not actual effects. */
export function natalStemAllocationFor(reading){
 const withheld=new Set(natalConditionalVisibleSlots(reading));
 const pillars=Object.fromEntries(natalBasicsFor(reading).filter(row=>row.stem&&!withheld.has(row.position+'/stem')).map(row=>[row.position,{stem:row.stem.stem}]));
 return stemAllocationGraph(pillars);
}
/** Each possible whole chart retains its own physical allocation; do not merge candidates. */
export function natalStemAllocationPossibilitiesFor(input){
 const baseline=natalStemAllocationFor(chart(input));
 if(input.birthTime)return {mode:'recorded-minute',baseline,candidates:null};
 return {mode:'possible-recorded-minute-charts',baseline,candidates:natalClockCoverageFor(input).charts.map(p=>({signature:['year','month','day','hour'].map(k=>p[k].pillar).join('|'),graph:stemAllocationGraph(p)}))};
}
/** Conditional group context from the same confirmed natal physical basis. */
export function natalGroupedInteractionsFor(reading){return natalGroupedInteractionsFromPhysical(natalRootExposureFor(reading));}
function summarize(pillars){
  const list=Object.values(pillars).filter(Boolean);
  const phases=Object.fromEntries(['Wood','Fire','Earth','Metal','Water'].map(x=>[x,0]));
  const polarity={Yin:0,Yang:0};
  for(const p of list){phases[p.stemElement]++;phases[p.branchElement]++;polarity[p.stemPolarity]++;polarity[p.branchPolarity]++;}
  return {visibleSigns:list.length*2,phases,polarity};
}
export const DAEUN_PROFILE='kr-daeun-directed-term-distance@1';
export {DAEUN_ELAPSED_YEAR_DAYS} from './daeun-windows.mjs';
const daeunStartAge=(term,utc)=>Math.abs(term.at-utc)/DAY/3;
function daeunPillarsFrom(month,step){
 const stem=STEMS.findIndex(([name])=>name===month.stem),branch=BRANCHES.findIndex(([name])=>name===month.branch);
 return Array.from({length:10},(_,i)=>pair(mod(stem+step*(i+1),10),mod(branch+step*(i+1),12)));
}
function daeunAgeTrack(sequence,firstAgeYears){
 return sequence.map((pillar,i)=>({order:i+1,pillar,startsAtAgeYears:firstAgeYears===null?null:firstAgeYears+10*i}));
}
function commonDaeunAnchor(candidates){
  const first=candidates[0];
  if(!first||!candidates.every(p=>p.month.pillar===first.month.pillar))return null;
  return {month:first.month,day:candidates.every(p=>p.day.stem===first.day.stem)?first.day:null};
}
function daeunAgeWindow(edges,step){
 if(!edges)return null;
 const [first,last]=edges;
 const at=utc=>step===1?around(utc).next:around(utc).prev;
 const a=at(first),b=at(last);
 // Never combine distances measured to different terms into one range.
 if(a.at!==b.at)return null;
 const distances=edges.map(utc=>daeunStartAge(a,utc));
 return {minYears:Math.min(...distances),maxYears:Math.max(...distances),
  boundary:{name:a.name,utc:new Date(a.at).toISOString()},clockPrecision:'minute'};
}

function daeunLayer(pillars,direction,birthUtc,boundaries,natalPillars=null,clockMinuteEdges=null,fieldAnchors=periodAnchors(pillars)){
  if(!direction)return null;
  const step=direction==='forward'?1:-1;
  if(!pillars)return {profile:DAEUN_PROFILE,direction,status:'chart-unresolved',periods:[]};
  const month=pillars.month;
  const target=boundaries?(step===1?boundaries.next:boundaries.prev):null;
  const distanceDays=target?Math.abs(target.at-birthUtc)/DAY:null;
  const firstAgeYears=target?daeunStartAge(target,birthUtc):null;
  const firstAgeRange=daeunAgeWindow(clockMinuteEdges,step);
  const periods=daeunAgeTrack(daeunPillarsFrom(month,step),firstAgeYears).map(({order,pillar,startsAtAgeYears})=>({
    order,pillar,fields:periodPillarFields(pillar,fieldAnchors),startsAtAgeYears,
    cheonbok:pillars.day?cheonbokFor(pillars.day.stem,pillar.branch):null,
    byPillar:natalPillars?periodRelations(natalPillars,pillar):null,
  }));
  return {profile:DAEUN_PROFILE,direction,status:target?'estimated':'sequence-only',
    monthPillar:month.pillar,dayStemUnavailable:!pillars.day,
    boundary:target?{name:target.name,utc:new Date(target.at).toISOString(),distanceDays}:null,
    firstAgeYears,...(firstAgeRange?{firstAgeRange}:{}),periods};
}

function daeunDirectionFromYear(year,sex){
 return (stemDetails(year.stem).polarity==='Yang')===(sex==='male')?'forward':'reverse';
}

function daeunWithUnknownClock(selection,date,zone,dayRule,direction,agreement,sex=''){
 const anchor=commonDaeunAnchor(selection.candidates);
 const fieldAnchors=agreement?confirmedPeriodAnchors(agreement):periodAnchors(anchor);
 const sharedDirection=anchor&&sex?daeunDirectionFromYear(selection.candidates[0].year,sex):direction;
 const shared=sex&&!anchor
  ?{profile:DAEUN_PROFILE,direction:null,status:'chart-unresolved',periods:[]}
  :daeunLayer(anchor,sharedDirection,null,null,null,selection.clockMinuteEdges,fieldAnchors);
  if(!shared)return shared;
  if(anchor){
   if(!agreement)return shared;
   const positions=Object.fromEntries(Object.entries(agreement.pillars).filter(([,p])=>p));
   return {...shared,positionStatus:agreement.statuses,periods:shared.periods.map(period=>({
    ...period,confirmedByPillar:periodRelations(positions,period.pillar),
   }))};
  }
 const term=selection.unknownClock.changes.find(change=>change.kind==='solar-term');
 if(!term)return shared;
 const boundary=Date.parse(term.atUtc);
 const intervals=[null,null];
 // A cutover can occur during a repeated local hour. Separate actual instants,
 // not local clock labels, and use only minute inputs the calculator accepts.
 for(let minute=0;minute<1440;minute++){
  const time=[Math.floor(minute/60),minute%60].map(n=>String(n).padStart(2,'0')).join(':');
  for(const utc of utcOptions(date,time,zone)){
   const i=utc<boundary?0:1;
   const edges=intervals[i];
   intervals[i]=edges?[Math.min(edges[0],utc),Math.max(edges[1],utc)]:[utc,utc];
  }
 }
 const conditionalSequences=intervals.flatMap((edges,i)=>{
  if(!edges)return [];
  const {month,year}=pillarsAt(edges[0],zone,dayRule,false);
  const localDirection=sex?daeunDirectionFromYear(year,sex):direction;
  const result=daeunLayer({month,day:null},localDirection,null,null,null,edges,fieldAnchors);
  if(!result.firstAgeRange)return [];
  return [{condition:i===0?'before':'on-or-after',monthPillar:result.monthPillar,
   firstClockUtc:new Date(edges[0]).toISOString(),lastClockUtc:new Date(edges[1]).toISOString(),
   firstAgeRange:result.firstAgeRange,periods:result.periods,
   ...(sex?{direction:localDirection,yearStem:year.stem,yearStemPolarity:year.stemPolarity}:{})}];
 });
 const directions=sex?new Set(conditionalSequences.map(row=>row.direction)):null;
 const commonDirection=directions?.size===1?[...directions][0]:shared.direction;
 return conditionalSequences.length?{...shared,direction:commonDirection,cutover:{name:term.name,utc:term.atUtc},conditionalSequences}:shared;
}

const countedDaeunAge=years=>Math.max(1,Math.floor(years));

/** Separate the Korean integer starting number from the modeled elapsed age. */
export function daeunStartingAgeView(daeun){
 const years=daeun?.firstAgeYears, range=daeun?.firstAgeRange;
 if(Number.isFinite(years)&&years>=0)return {kind:'exact',years,countedAge:countedDaeunAge(years)};
 const low=range?.minYears,high=range?.maxYears;
 if(!Number.isFinite(low)||!Number.isFinite(high)||low<0||high<low)return null;
 return {kind:'range',minYears:low,maxYears:high,minCountedAge:countedDaeunAge(low),maxCountedAge:countedDaeunAge(high)};
}

export const DAEUN_COUNTED_YEAR_PROFILE='kr-daeun-counted-year-display@1';

/** Optional Korean counted-age display: these year labels are not exact changeover dates. */
export function daeunCountedYearView(birthDate,daeun){
 const birthYear=new Date(readCivil(birthDate)).getUTCFullYear();
 const profile=DAEUN_COUNTED_YEAR_PROFILE;
 const distance=daeun?.boundary?.distanceDays;
 if(daeun?.profile!==DAEUN_PROFILE||daeun.status!=='estimated'||!Number.isFinite(distance)||distance<0||
    !Array.isArray(daeun.periods)||daeun.periods.length!==10){
  return {profile,status:'entered-birth-clock-required',birthYear,years:[]};
 }
 const firstAge=countedDaeunAge(distance/3);
 const years=daeun.periods.map(({order,pillar})=>{
  const countedAge=firstAge+(order-1)*10;
  const startYear=birthYear+countedAge-1;
  return {order,pillar,countedAge,startYear,endYearInclusive:startYear+9};
 });
 return {profile,status:'available',birthYear,firstCountedAge:firstAge,years};
}

/** Select a Seun cycle using a displayed Daeun year label, not an inferred transition instant. */
export function chartAtDaeunYear(input,daeun,order,year){
 if(!Number.isInteger(order)||!Number.isInteger(year)||year<1901||year>2099){
  fail('Choose a Daeun period and supported Seun year (1901–2099).');
 }
 const selected=daeunCountedYearView(input.birthDate,daeun).years.find(p=>p.order===order);
 if(!selected||year<selected.startYear||year>selected.endYearInclusive){
  fail('Choose a year shown for the selected Daeun period.');
 }
 const nextInput={...input,seunYear:year};
 return {input:nextInput,seun:chart(nextInput).seun};
}

/** Show Forward and Reverse around the same natal month, without choosing either direction. */
export function compareDaeunDirections(birth){
 const allowed={birthDate:birth?.birthDate,birthTime:birth?.birthTime,zone:birth?.zone,
  dayRule:birth?.dayRule,fold:birth?.fold,birthLongitude:birth?.birthLongitude};
 const forward=chart({...allowed,daeunDirection:'forward'}).daeun;
 const reverse=chart({...allowed,daeunDirection:'reverse'}).daeun;
 const periodRow=(layer,period)=>{
  const range=layer.firstAgeRange??null;
  const offset=(period.order-1)*10;
  const startAgeRange=range?{minYears:range.minYears+offset,maxYears:range.maxYears+offset}:null;
  return {pillar:period.pillar,startsAtAgeYears:period.startsAtAgeYears,range,startAgeRange};
 };
 const align=(first,second)=>first.periods.map((period,index)=>({
  order:period.order,
  forward:periodRow(first,period),
  reverse:periodRow(second,second.periods[index]),
 }));
 const birthMonth=forward.monthPillar??null;
 if(birthMonth&&birthMonth===reverse.monthPillar){
  return {profile:DAEUN_PROFILE,status:'shared-anchor',birthMonth,forward,reverse,rows:align(forward,reverse),conditions:[]};
 }
 const conditions=(forward.conditionalSequences??[]).flatMap(first=>{
  const second=reverse.conditionalSequences?.find(row=>row.condition===first.condition&&
   row.monthPillar===first.monthPillar&&row.firstClockUtc===first.firstClockUtc&&row.lastClockUtc===first.lastClockUtc);
  return second?[{condition:first.condition,birthMonth:first.monthPillar,firstClockUtc:first.firstClockUtc,
   lastClockUtc:first.lastClockUtc,forward:first,reverse:second,rows:align(first,second)}]:[];
 });
 const complete=conditions.length>0&&conditions.length===forward.conditionalSequences?.length&&conditions.length===reverse.conditionalSequences?.length;
 return {profile:DAEUN_PROFILE,status:complete?'conditional':'unresolved',birthMonth:null,forward,reverse,rows:[],
  conditions:complete?conditions:[]};
}

function validateDaeunAge(ageYears){
 if(!Number.isFinite(ageYears)||ageYears<0)throw new RangeError('Modeled age must be a finite nonnegative number');
}
function hasExactDaeunAges(layer){
 return layer?.periods?.length>0&&layer.periods.every(period=>Number.isFinite(period.startsAtAgeYears));
}

/** Locate an age in one explicitly supplied Daeun sequence. Intervals are start-inclusive. */
export function daeunPeriodAtAge(layer,ageYears){
 validateDaeunAge(ageYears);
 if(!hasExactDaeunAges(layer))return {status:'birth-time-required',order:null,pillar:null,startAgeYears:null,endAgeYearsExclusive:null};
 const {periods}=layer;
 const first=periods[0].startsAtAgeYears;
 const end=first+10*periods.length;
 if(ageYears<first)return {status:'before-first',order:null,pillar:null,startAgeYears:first,endAgeYearsExclusive:null};
 if(ageYears>=end)return {status:'after-coverage',order:null,pillar:null,startAgeYears:null,endAgeYearsExclusive:end};
 const i=periods.findLastIndex(period=>period.startsAtAgeYears<=ageYears);
 const period=periods[i];
 return {status:'active',order:period.order,pillar:period.pillar,startAgeYears:period.startsAtAgeYears,
  endAgeYearsExclusive:periods[i+1]?.startsAtAgeYears??end};
}

/** Exact physical observation against a checked term and birth instant. A
 * legacy abstract age-only layer retains its existing numeric API. */
export function daeunPeriodAtInstant(layer,birthUtcMs,instantMs,termUtcMs=Date.parse(layer?.boundary?.utc)){
 if(!Number.isSafeInteger(birthUtcMs)||!Number.isSafeInteger(instantMs))return {status:'birth-time-required',order:null,pillar:null,startAgeYears:null,endAgeYearsExclusive:null};
 if(instantMs<birthUtcMs)return {status:'before-birth',order:null,pillar:null};
 if(!hasExactDaeunAges(layer)||!Number.isSafeInteger(termUtcMs))return daeunPeriodAtAge(layer,(instantMs-birthUtcMs)/DAEUN_ELAPSED_YEAR_MS);
 const periods=layer.periods,c=exactDaeunElapsedClock(birthUtcMs,termUtcMs,periods.length);
 const rank=exactDaeunOrderAt(c,instantMs);if(rank===null)return {status:'birth-time-required',order:null,pillar:null,startAgeYears:null,endAgeYearsExclusive:null};
 const first=periods[0].startsAtAgeYears,end=first+10*periods.length;
 if(rank===0)return {status:'before-first',order:null,pillar:null,startAgeYears:first,endAgeYearsExclusive:null};
 if(rank>periods.length)return {status:'after-coverage',order:null,pillar:null,startAgeYears:null,endAgeYearsExclusive:end};
 const period=periods[rank-1];return {status:'active',order:period.order,pillar:period.pillar,startAgeYears:period.startsAtAgeYears,endAgeYearsExclusive:periods[rank]?.startsAtAgeYears??end};
}

/** Compare the modeled age against both exact-clock sequences, without choosing a direction. */
export function daeunPeriodsAtAge(comparison,ageYears){
 validateDaeunAge(ageYears);
 if(comparison?.status!=='shared-anchor'||!['forward','reverse'].every(direction=>hasExactDaeunAges(comparison[direction]))){
  return {ageYears,status:'birth-time-required',forward:null,reverse:null};
 }
 return {ageYears,status:'compared',forward:daeunPeriodAtAge(comparison.forward,ageYears),reverse:daeunPeriodAtAge(comparison.reverse,ageYears)};
}
function unknownDaeunObservation(birth,observationUtc){
 const {birthDate,birthTime='',zone='Asia/Seoul',birthLongitude}=birth??{};
 if(birthTime)return null;
 readCivil(birthDate);
 // Longitude adjusts natal Day and Hour signs, not the birth instant or Daeun sequence.
 parseBirthLongitude(birthLongitude);
 const at=typeof observationUtc==='string'?Date.parse(observationUtc):NaN;
 if(!Number.isFinite(at)||new Date(at).toISOString()!==observationUtc)fail('Use an exact UTC observation instant.');
 return {birthDate,zone,at};
}

function walkDaeunBirthMinutes({birthDate,zone,at},directions,read,secondAt=null,sexRule=''){
 const cache=new Map();
 let solar,occurrences=0;
 for(let minute=0;minute<1440;minute++){
  const time=[Math.floor(minute/60),minute%60].map(n=>String(n).padStart(2,'0')).join(':');
  for(const birthUtc of utcOptions(birthDate,time,zone)){
   // Repeated wall labels may land in distinct solar intervals.
   if(!solar||birthUtc<solar.prev.at||birthUtc>=solar.next.at)solar=around(birthUtc);
   let anchor=cache.get(solar.prev.at);
   if(!anchor){
    const month=monthPillarForTerm(solar.prev);
    const year=sexRule?pair(mod(solar.prev.cycleYear-4,10),mod(solar.prev.cycleYear-4,12)):null;
    const derived=year?daeunDirectionFromYear(year,sexRule):null;
    const choices=derived?[derived]:directions;
    anchor={month:month.pillar,yearStem:year?.stem??null,derived,choices,
     sequences:Object.fromEntries(choices.map(direction=>[direction,daeunPillarsFrom(month,direction==='forward'?1:-1)]))};
    cache.set(solar.prev.at,anchor);
   }
   const values=Object.fromEntries(anchor.choices.map(direction=>{
    const term=direction==='forward'?solar.next:solar.prev;
    const periods=daeunAgeTrack(anchor.sequences[direction],daeunStartAge(term,birthUtc));
    const outcome=instant=>{
     const age=(instant-birthUtc)/DAEUN_ELAPSED_YEAR_MS;
     const modeled=daeunPeriodAtInstant({periods},birthUtc,instant,term.at);
     return {modeled,status:modeled.status,order:modeled.order,pillar:modeled.pillar?.pillar??null};
    };
    const first=outcome(at);
    return [direction,secondAt===null?first:{...first,later:outcome(secondAt)}];
   }));
   read(anchor.month,values,birthUtc,anchor,minute,solar.prev,solar.next);occurrences++;
  }
 }
 return occurrences;
}

/** Enumerate distinct outcomes at one observation; never assign a birth time or exact age. */
export function daeunObservationPossibilities(birth,observationUtc,direction){
 const sexRule=direction==='birth-rule'?birth?.daeunSex:'';
 if(direction==='birth-rule'&&!['male','female'].includes(sexRule))fail('Choose the explicit traditional Daeun rule input.');
 if(!['forward','reverse','birth-rule'].includes(direction))fail('Choose one Daeun direction.');
 const input=unknownDaeunObservation(birth,observationUtc);
 if(!input)return null;
 const rows=new Map();
 const occurrences=walkDaeunBirthMinutes(input,[direction],(month,values,birthUtc,anchor,_minute,prev,next)=>{
  const actualDirection=anchor.derived??direction;
  const {modeled,status,order,pillar}=values[actualDirection];
  const key=[month,actualDirection,status,order,pillar].join('|');
  let row=rows.get(key);
  if(!row){
   row={month,status,order,pillar,windowLimits:null,...(sexRule?{direction:actualDirection}:{})};
   rows.set(key,row);
  }
  const window=modeledDaeunCalendarWindow(modeled,birthUtc,actualDirection==='forward'?next.at:prev.at);
  if(window){
   // Each bound retains both dates of one period from one compatible clock.
   const pair={startUtc:window.startUtc,endExclusiveUtc:window.endExclusiveUtc};
   const limits=row.windowLimits??(row.windowLimits={earliest:pair,latest:pair});
   if(pair.startUtc<limits.earliest.startUtc)limits.earliest=pair;
   if(pair.startUtc>limits.latest.startUtc)limits.latest=pair;
  }
 },null,sexRule);
 const rank=['before-birth','before-first','active','after-coverage'];
 const options=[...rows.values()];
 if(!sexRule)options.sort((a,b)=>rank.indexOf(a.status)-rank.indexOf(b.status)||
  (a.order??0)-(b.order??0)||a.month.localeCompare(b.month));
 return {profile:DAEUN_PROFILE,direction,observationUtc,occurrences,options,
  status:options.length===0?'no-supported-clock':options.length===1?'same-modeled-outcome':'multiple-modeled-outcomes'};
}

/**
 * Research: retain exact whole-chart identity when enumerating recorded civil
 * minute observations. A sampled minute is not a continuous-time proof.
 * Never derive a birth-clock probability from occurrence counts.
 */
export function daeunCandidateObservationPossibilities(birth,observationUtc,direction){
 const sexRule=direction==='birth-rule'?birth?.daeunSex:'';
 if(direction==='birth-rule'&&!['male','female'].includes(sexRule))fail('Choose the explicit traditional Daeun rule input.');
 if(!['forward','reverse','birth-rule'].includes(direction))fail('Choose one Daeun direction.');
 const input=unknownDaeunObservation(birth,observationUtc);
 if(!input)return null;
 const dayRule=birth.dayRule??'midnight';if(!['midnight','late-rat'].includes(dayRule))fail('Use a supported day boundary.');
 const longitude=parseBirthLongitude(birth.birthLongitude),wall=readCivil(input.birthDate),groups=new Map();
 const occurrences=walkDaeunBirthMinutes(input,[direction],(month,values,birthUtc,anchor,minute,term)=>{
  const ref=longitude===null?wall+minute*MIN:birthUtc+Math.round(longitude*240)*1000;
  const p=pillarsAt(birthUtc,input.zone,dayRule,true,ref,term);
  const signature=[p.year.pillar,p.month.pillar,p.day.pillar,p.hour.pillar].join('|');
  if(p.month.pillar!==month)throw Error('Daeun and natal Month disagree');
  const actualDirection=anchor.derived??direction,{status,order,pillar}=values[actualDirection];
  const key=[signature,actualDirection,status,order,pillar].join('|');
  let row=groups.get(key);if(!row){row={signature,month,direction:actualDirection,status,order,pillar,occurrences:0,firstUtc:null,lastUtc:null};groups.set(key,row);}
  const utc=new Date(birthUtc).toISOString();row.occurrences++;if(row.firstUtc===null||utc<row.firstUtc)row.firstUtc=utc;if(row.lastUtc===null||utc>row.lastUtc)row.lastUtc=utc;
 },null,sexRule);
 return {profile:'kr-daeun-whole-chart-recorded-minute-research@1',status:occurrences?'sampled-recorded-minutes':'no-supported-clock',direction,observationUtc,occurrences,options:[...groups.values()],selectedBirthClock:null,countsAreProbabilities:false,continuousBirthSeconds:'unresolved'};
}

/**
 * Experimental exact integer-millisecond Daeun intervals for stable recorded
 * minutes. Same term, historical civil offset and natal pillar at endpoints;
 * reject crossing minutes rather than combining different anchors. The
 * covered domain is recorded-minute intervals only, not all continuous
 * possible birth instants of an arbitrary civil date.
 */
export function daeunStableRecordedMinuteIntervals(birth,observationUtc,direction){
 const sexRule=direction==='birth-rule'?birth?.daeunSex:'';
 if(direction==='birth-rule'&&!['male','female'].includes(sexRule))fail('Choose the explicit traditional Daeun rule input.');
 if(!['forward','reverse','birth-rule'].includes(direction))fail('Choose one Daeun direction.');
 const input=unknownDaeunObservation(birth,observationUtc);
 if(!input)return null;
 const dayRule=birth.dayRule??'midnight';if(!['midnight','late-rat'].includes(dayRule))fail('Use a supported day boundary.');
 const longitude=parseBirthLongitude(birth.birthLongitude),wall=readCivil(input.birthDate),groups=new Map(),sampledGroups=new Map(),withheld=[];
 const rank=r=>r.status==='before-first'?0:r.status==='active'?r.order:r.status==='after-coverage'?11:null;
 const key=r=>[r.status,r.order??null,r.pillar?.pillar??null].join('|');
 let splitCount=0,coveredMs=0,minuteCount=0;
 const occurrences=walkDaeunBirthMinutes(input,[direction],(month,values,start,anchor,minute,prev,next)=>{
  const last=start+MIN-1,ref=longitude===null?wall+minute*MIN:start+Math.round(longitude*240)*1000;
  const signatureOf=(utc,ref)=>{const p=pillarsAt(utc,input.zone,dayRule,true,ref,prev);return [p.year.pillar,p.month.pillar,p.day.pillar,p.hour.pillar].join('|');};
  const signature=signatureOf(start,ref),tail=civilClockAt(last,input.zone),startClock=civilClockAt(start,input.zone);
  const sampleDirection=anchor.derived??direction,nominal=values[sampleDirection],sampleKey=[signature,sampleDirection,nominal.status,nominal.order,nominal.pillar].join('|');
  const sr=sampledGroups.get(sampleKey)??{signature,month,direction:sampleDirection,status:nominal.status,order:nominal.order,pillar:nominal.pillar,occurrences:0,firstUtc:null,lastUtc:null};
  const utc=new Date(start).toISOString();sr.occurrences++;if(sr.firstUtc===null||utc<sr.firstUtc)sr.firstUtc=utc;if(sr.lastUtc===null||utc>sr.lastUtc)sr.lastUtc=utc;sampledGroups.set(sampleKey,sr);

  if(last>=next.at||tail.date!==startClock.date||tail.time.slice(0,5)!==startClock.time.slice(0,5)||tail.offsetSeconds!==startClock.offsetSeconds||signatureOf(last,ref+MIN-1)!==signature){
   withheld.push({signature,firstUtc:new Date(start).toISOString(),reason:'calendar-or-clock-boundary'});return;
  }
  const actualDirection=anchor.derived??direction,term=actualDirection==='forward'?next:prev,sequence=anchor.sequences[actualDirection];
  const outcome=utc=>{
   if(utc>input.at)return {status:'before-birth',order:null,pillar:null};
   return daeunPeriodAtInstant({periods:daeunAgeTrack(sequence,daeunStartAge(term,utc))},utc,input.at,term.at);
  };
  const spans=[];
  const append=(a,b,outcome)=>{if(b>a)spans.push({a,b,outcome});};
  let cursor=start,end=Math.min(last+1,input.at+1);
  while(cursor<end){
   const first=outcome(cursor),final=outcome(end-1),a=rank(first),b=rank(final);
   if(a===null||b===null||(actualDirection==='forward'&&a>b)||(actualDirection==='reverse'&&a<b))throw Error('Modeled Daeun rank is not monotone');
   if(key(first)===key(final)){append(cursor,end,first);cursor=end;continue;}
   let lo=cursor,hi=end-1;
   while(hi-lo>1){const mid=lo+Math.floor((hi-lo)/2);if(key(outcome(mid))===key(first))lo=mid;else hi=mid;}
   append(cursor,hi,first);cursor=hi;
  }
  if(end<last+1)append(Math.max(start,end),last+1,{status:'before-birth',order:null,pillar:null});
  if(spans.reduce((n,s)=>n+s.b-s.a,0)!==MIN)throw Error('Minute coverage mismatch');
  if(key(spans[0].outcome)!==key(values[actualDirection].modeled))throw Error('Nominal recorded-minute result differs');
  const rows=groups.get(signature)??{signature,minuteOccurrences:0,modeledMs:0,periods:new Map()};
  rows.minuteOccurrences++;rows.modeledMs+=MIN;
  for(const {a,b,outcome:r} of spans){
   const k=key(r),row=rows.periods.get(k)??{status:r.status,order:r.order??null,pillar:r.pillar?.pillar??null,modeledMs:0,firstUtc:null,lastUtc:null};
   const firstUtc=new Date(a).toISOString(),lastUtc=new Date(b-1).toISOString();row.modeledMs+=b-a;
   if(row.firstUtc===null||firstUtc<row.firstUtc)row.firstUtc=firstUtc;if(row.lastUtc===null||lastUtc>row.lastUtc)row.lastUtc=lastUtc;rows.periods.set(k,row);
  }
  groups.set(signature,rows);minuteCount++;coveredMs+=MIN;if(spans.length>1)splitCount++;
 },null,sexRule);
 return {profile:'kr-daeun-stable-recorded-minute-intervals-research@1',status:'conditional-modeled-intervals',direction,observationUtc,occurrences,coveredMinutes:minuteCount,coveredMs,splitCount,withheld,
 rows:[...groups.values()].map(r=>({...r,periods:[...r.periods.values()]})),sampledOptions:[...sampledGroups.values()],selectedBirthClock:null,countsAreProbabilities:false,minuteStabilityBasis:'same-checked-endpoints-under-fixed-term-and-offset',continuousDateCoverage:'not-asserted'};
}

/** Model an occupied booking interval for each actual recorded civil-minute
 * sample of the SAME birth chart. Not a continuous birth-second proof.
 * Group identical physical paths but never combine different chart identities.
 */
export function daeunSampledOccupiedPaths(birth,startUtc,endExclusiveUtc,direction){
 const sexRule=direction==='birth-rule'?birth?.daeunSex:'';
 if(direction==='birth-rule'&&!['male','female'].includes(sexRule))fail('Choose the explicit traditional Daeun rule input.');
 if(!['forward','reverse','birth-rule'].includes(direction))fail('Choose one Daeun direction.');
 const input=unknownDaeunObservation(birth,startUtc);if(!input)return null;
 const end=typeof endExclusiveUtc==='string'?Date.parse(endExclusiveUtc):NaN;
 if(!Number.isSafeInteger(end)||new Date(end).toISOString()!==endExclusiveUtc||end<=input.at||end-input.at>2*DAY)fail('Choose an exact occupied interval of up to 48 hours.');
 const rule=birth.dayRule??'midnight';if(!['midnight','late-rat'].includes(rule))fail('Use a supported day boundary.');
 const longitude=parseBirthLongitude(birth.birthLongitude),wall=readCivil(input.birthDate),groups=new Map();
 const rank=r=>r.status==='before-birth'?-1:r.status==='before-first'?0:r.status==='active'?r.order:r.status==='after-coverage'?11:null;
 const key=r=>[r.status,r.order??null,r.pillar?.pillar??null].join('|');
 const stamp=x=>new Date(x).toISOString();
 const occurrences=walkDaeunBirthMinutes(input,[direction],(month,values,birthUtc,anchor,minute,prev,next)=>{
  const ref=longitude===null?wall+minute*MIN:birthUtc+Math.round(longitude*240)*1000,p=pillarsAt(birthUtc,input.zone,rule,true,ref,prev);
  const signature=[p.year.pillar,p.month.pillar,p.day.pillar,p.hour.pillar].join('|');if(p.month.pillar!==month)throw Error('Daeun and natal Month disagree');
  const actualDirection=anchor.derived??direction,term=actualDirection==='forward'?next:prev;
  const layer={periods:daeunAgeTrack(anchor.sequences[actualDirection],daeunStartAge(term,birthUtc))};
  const at=ms=>ms<birthUtc?{status:'before-birth',order:null,pillar:null}:daeunPeriodAtInstant(layer,birthUtc,ms,term.at);
  const spans=[];
  for(let cursor=input.at;cursor<end;){
   const first=at(cursor),last=at(end-1);if(rank(first)===null||rank(last)===null||rank(last)<rank(first))throw Error('Daeun occupied rank not monotone');
   let edge=end;if(key(first)!==key(last)){
    let lo=cursor,hi=end-1;while(hi-lo>1){const mid=lo+Math.floor((hi-lo)/2);if(key(at(mid))===key(first))lo=mid;else hi=mid;}edge=hi;
   }
   if(edge<=cursor||key(at(edge-1))!==key(first))throw Error('Daeun occupied boundary inconsistent');
   spans.push({startUtc:stamp(cursor),endExclusiveUtc:stamp(edge),elapsedMs:edge-cursor,status:first.status,order:first.order??null,pillar:first.pillar?.pillar??null});
   cursor=edge;
  }
  if(spans.reduce((n,s)=>n+s.elapsedMs,0)!==end-input.at||key(at(input.at))!==key(values[actualDirection].modeled))throw Error('Daeun occupied sample coverage mismatch');
  const endResult=at(end),endObservation={status:endResult.status,order:endResult.order??null,pillar:endResult.pillar?.pillar??null};
  const gkey=JSON.stringify([signature,actualDirection,spans,endObservation]),utc=stamp(birthUtc);
  const row=groups.get(gkey)??{signature,direction:actualDirection,spans,endObservation,occurrences:0,firstSampleUtc:null,lastSampleUtc:null};
  row.occurrences++;if(row.firstSampleUtc===null||utc<row.firstSampleUtc)row.firstSampleUtc=utc;if(row.lastSampleUtc===null||utc>row.lastSampleUtc)row.lastSampleUtc=utc;groups.set(gkey,row);
 },null,sexRule);
 return {profile:'kr-daeun-occupied-recorded-minute-paths-research@1',status:occurrences?'sampled-recorded-minute-paths':'no-supported-clock',startUtc,endExclusiveUtc,elapsedMs:end-input.at,direction,occurrences,rows:[...groups.values()],selectedBirthClock:null,countsAreProbabilities:false,continuousBirthSeconds:'unresolved'};
}

/** Pair outcomes only when a single feasible civil birth clock supplies both.
 * The number of sampled occurrences measures coverage, not probability. */
export function compareDaeunObservationPossibilities(birth,firstUtc,laterUtc,direction){
 const sexRule=direction==='birth-rule'?birth?.daeunSex:'';
 if(direction==='birth-rule'&&!['male','female'].includes(sexRule))fail('Choose the explicit traditional Daeun rule input.');
 if(!['forward','reverse','birth-rule'].includes(direction))fail('Choose one Daeun direction.');
 const first=unknownDaeunObservation(birth,firstUtc);
 if(!first)return null;
 const later=unknownDaeunObservation(birth,laterUtc);
 if(first.at>later.at)fail('Choose the earlier observation first.');
 const grouped=new Map(),summarize=({status,order,pillar})=>({status,order,pillar});
 const occurrences=walkDaeunBirthMinutes(first,[direction],(month,values,_birthUtc,anchor)=>{
  const entry=values[anchor.derived??direction];
  const basis=anchor.derived?{yearStem:anchor.yearStem,direction:anchor.derived}:{};
  const row={month,...basis,first:summarize(entry),later:summarize(entry.later)};
  const key=JSON.stringify(row);
  if(!grouped.has(key))grouped.set(key,{...row,occurrences:0});
  grouped.get(key).occurrences++;
 },later.at,sexRule);
 const options=[...grouped.values()];
 return {profile:'kr-daeun-paired-civil-observations@1',direction,firstUtc,laterUtc,occurrences,options,
  status:options.length===0?'no-supported-clock':options.length===1?'same-modeled-outcome':'multiple-modeled-outcomes'};
}

/** Keep both directional results from the same possible birth instant. */
export function compareDaeunDirectionsAtObservation(birth,observationUtc){
 const input=unknownDaeunObservation(birth,observationUtc);
 if(!input)return null;
 const options=new Map();
 walkDaeunBirthMinutes(input,['forward','reverse'],(month,values)=>{
  const sides=Object.fromEntries(Object.entries(values).map(([side,{status,order,pillar}])=>[side,{status,order,pillar}]));
  const row={month,...sides};
  const key=JSON.stringify(row);
  if(!options.has(key))options.set(key,row);
 });
 const possible=[...options.values()];
 return {profile:DAEUN_PROFILE,observationUtc,options:possible,
  status:possible.length===0?'no-supported-clock':possible.length===1?'same-modeled-outcome':'multiple-modeled-outcomes'};
}

export const SEUN_PROFILE='kr-seun-ipchun-year-overlay@1';
function seunLayer(pillars,year){
  if(year===null)return null;
  const annualPillar=pair(mod(year-4,10),mod(year-4,12));
  const starts=solarTerms(year).find(x=>x.index===0&&x.cycleYear===year);
  const ends=solarTerms(year+1).find(x=>x.index===0&&x.cycleYear===year+1);
  const source={profile:SEUN_PROFILE,year,pillar:annualPillar,fields:periodPillarFields(annualPillar,periodAnchors(pillars)),startUtc:new Date(starts.at).toISOString(),
    endExclusiveUtc:new Date(ends.at).toISOString()};
  if(!pillars)return {...source,status:'natal-unresolved',byPillar:null,cheonbok:null};
  return {...source,status:'compared',byPillar:periodRelations(pillars,annualPillar,'annualSign'),
    cheonbok:cheonbokFor(pillars.day.stem,annualPillar.branch)};
}

function periodRelations(pillars,period,signKey='periodSign'){
 return Object.fromEntries(Object.entries(pillars).map(([position,p])=>{
  if(!p)return [position,null];
  const cross=kind=>natalInteractionRulesFor(kind,p[kind],period[kind])
   .filter(rule=>rule.category==='structural-relation'&&rule.id!=='hidden-combination')
   .map(({id,label})=>({id,label,kind,natalSign:p[kind],[signKey]:period[kind]}));
  return [position,{relations:[...cross('stem'),...cross('branch')]}];
 }));
}

export const WOLUN_PROFILE='kr-wolun-ipchun-month-overlay@1';

export function wolunFor(cycleYear,ordinal){
 if(!Number.isInteger(cycleYear)||cycleYear<1901||cycleYear>2099)fail('Use a solar-cycle year from 1901 through 2099.');
 if(!Number.isInteger(ordinal)||ordinal<1||ordinal>12)fail('Choose a solar month from 1 to 12.');
 const order=ordinal-1;
 const boundaries=[...solarTerms(cycleYear),...solarTerms(cycleYear+1)];
 const from=boundaries.find(x=>x.cycleYear===cycleYear&&x.index===order);
 const to=boundaries.find(x=>x.cycleYear===(order===11?cycleYear+1:cycleYear)&&x.index===mod(order+1,12));
 const ys=mod(cycleYear-4,10);
 return {profile:WOLUN_PROFILE,cycleYear,ordinal,pillar:pair(mod((ys%5)*2+2+order,10),mod(2+order,12)),
  startTerm:from.name,endTerm:to.name,startUtc:new Date(from.at).toISOString(),endExclusiveUtc:new Date(to.at).toISOString()};
}

/** List all twelve solar months in one Ipchun-to-Ipchun year. */
export function solarMonthSequenceFor(cycleYear){
 return Array.from({length:12},(_,index)=>wolunFor(cycleYear,index+1));
}

/** Open a month from a displayed annual comparison without changing chart inputs. */
export function chartAtSolarMonth(chartInput,annual,ordinal){
 if(annual?.profile!==SEUN_PROFILE)fail('Choose a Seun solar-cycle year before opening Wolun.');
 const selected=wolunFor(annual.year,ordinal);
 const input={...chartInput,wolunYear:annual.year,wolunOrdinal:ordinal};
 const {wolun}=chart(input);
 if(wolun.startUtc!==selected.startUtc||wolun.pillar.pillar!==selected.pillar.pillar){
  fail('The annual sequence and month observation do not agree.');
 }
 return {input,wolun};
}

/** The Gregorian months touched by a solar month in the selected civil time zone. */
export function civilMonthsForWolun(cycleYear,ordinal,zone='Asia/Seoul'){
 if(!SUPPORTED_ZONES.has(zone))fail('Select a supported time zone.');
 const {startUtc,endExclusiveUtc}=wolunFor(cycleYear,ordinal);
 const start=new Date(parts(Date.parse(startUtc),zone)).toISOString().slice(0,10);
 const last=new Date(parts(Date.parse(endExclusiveUtc)-1,zone)).toISOString().slice(0,10);
 const firstMonth=start.slice(0,7),lastMonth=last.slice(0,7);
 const months=[...new Set([firstMonth,lastMonth])].map(month=>({
  month,available:Number(month.slice(0,4))>=1901&&Number(month.slice(0,4))<=2099,
 }));
 return {startLocalDate:start,lastLocalDate:last,zone,months};
}

function monthlyOverlay(pillars,cycleYear,ordinal){
 if(cycleYear===null)return null;
 const source=wolunFor(cycleYear,ordinal);
 source.fields=periodPillarFields(source.pillar,periodAnchors(pillars));
 if(!pillars)return {...source,status:'natal-unresolved',byPillar:null,cheonbok:null};
 return {...source,status:'compared',byPillar:periodRelations(pillars,source.pillar),
  cheonbok:cheonbokFor(pillars.day.stem,source.pillar.branch)};
}

export const ILUN_PROFILE='kr-ilun-zone-and-day-boundary@1';

export function ilunFor(date,time='',zone='Asia/Seoul',dayRule='midnight',fold=''){
 if(!['midnight','late-rat'].includes(dayRule)||!['','earlier','later'].includes(fold))fail('Use a supported Ilun day boundary and clock option.');
 const reference=time||'12:00';
 const at=instant(date,reference,zone,fold);
 const i=dayIndex(parts(at,zone),dayRule);
 return {profile:ILUN_PROFILE,date,time:reference,timeMode:time?'entered':'local-noon',zone,dayRule,
  observationUtc:new Date(at).toISOString(),pillar:pair(i%10,i%12)};
}
/** Resolve an entered and upcoming local day-rule boundary without assuming a 24-hour day. */
export function ilunClockBoundaries(input){
 const {date,time,zone,dayRule,observationUtc}=ilunFor(input?.date,input?.time,input?.zone,input?.dayRule,input?.fold);
 const label=dayRule==='late-rat'?'23:00':'00:00';
 const wall=readCivil(date);
 const startDay=wall-(dayRule==='late-rat'&&time<label?DAY:0);
 const observation=Date.parse(observationUtc);
 const resolve=(wallDay,side)=>{
  const date=new Date(wallDay).toISOString().slice(0,10);
  const base={date,time:label,zone,dayRule,atUtc:null,before:null,after:null};
  if(date<'1901-01-01'||date>'2099-12-31')return {...base,status:'outside-supported-range'};
  const matches=utcOptions(date,label,zone);
  if(!matches.length)return {...base,status:'clock-gap'};
  if(matches.length!==1)return {...base,status:'clock-repeated'};
  const at=matches[0],earlier=parts(at-1,zone),later=parts(at,zone);
  if(earlier<Date.UTC(1901,0,1)||later>=Date.UTC(2100,0,1))return {...base,status:'outside-supported-range'};
  const before=dayIndex(earlier,dayRule),after=dayIndex(later,dayRule);
  const current=dayIndex(parts(observation,zone),dayRule);
  if(mod(after-before,60)!==1||
   (side==='entered'&&(at>observation||after!==current))||
   (side==='next'&&(at<=observation||before!==current)))return {...base,status:'non-adjacent'};
  return {...base,status:'resolved',atUtc:new Date(at).toISOString(),before:pair(before%10,before%12),after:pair(after%10,after%12)};
 };
 return {entered:resolve(startDay,'entered'),next:resolve(startDay+DAY,'next')};
}

const civilTermCache=new Map();
const MID_TERMS=['Major Cold','Rain Water','Spring Equinox','Grain Rain','Lesser Fullness','Summer Solstice',
 'Major Heat','End of Heat','Autumn Equinox','Frost Descent','Minor Snow','Winter Solstice'];

function civilSolarTerms(year){
 if(!civilTermCache.has(year)){
  const entries=solarTerms(year).flatMap((term,i)=>{
   const mid=SearchSunLongitude(mod(300+i*30,360),new Date(term.at),20);
   if(!mid)throw new Error('A middle solar term could not be resolved.');
   return [{name:term.name,kind:'month-boundary',at:term.at},
    {name:MID_TERMS[i],kind:'middle-term',at:mid.date.getTime()}];
  });
  civilTermCache.set(year,entries);
 }
 return civilTermCache.get(year);
}

function termsByCivilDate(year,month,zone){
 const prefix=String(year)+'-'+String(month).padStart(2,'0')+'-';
 const index=new Map();
 for(const event of [year-1,year,year+1].flatMap(civilSolarTerms)){
  const local=new Date(parts(event.at,zone)).toISOString();
  const date=local.slice(0,10);
  if(!date.startsWith(prefix))continue;
  const records=index.get(date)??[];
  records.push({name:event.name,kind:event.kind,utc:new Date(event.at).toISOString(),localTime:local.slice(11,19),
   utcOffsetSeconds:(Date.parse(local)-Math.floor(event.at/1000)*1000)/1000});
  index.set(date,records);
 }
 return index;
}

export const DAILY_CALENDAR_PROFILE='kr-civil-month-noon-calendar@1';

/** Gregorian month in the chosen civil zone; noon is a day-cell convention, not birth time. */
export function dailyCalendarFor({year,month,zone='Asia/Seoul',dayRule='midnight',natalDayStem=null}={}){
 if(!Number.isInteger(year)||year<1901||year>2099||!Number.isInteger(month)||month<1||month>12){
  fail('Choose a Gregorian calendar month from 1901 through 2099.');
 }
 if(!SUPPORTED_ZONES.has(zone))fail('Select a supported time zone.');
 if(!['midnight','late-rat'].includes(dayRule))fail('Choose a supported day boundary.');
 if(natalDayStem!==null)stemDetails(natalDayStem);
 const count=new Date(Date.UTC(year,month,0)).getUTCDate();
 const terms=termsByCivilDate(year,month,zone);
 const days=Array.from({length:count},(_,i)=>{
  const day=i+1, wall=Date.UTC(year,month-1,day);
  const date=new Date(wall).toISOString().slice(0,10);
  const noonCandidates=utcOptions(date,'12:00',zone);
  const record=noonCandidates.length===1?ilunFor(date,'',zone,dayRule):null;
  let lunar,lunarStatus;
  try{({lunar,status:lunarStatus}=gregorianToKoreanLunar(date));}
  catch{lunar=null;lunarStatus='conversion-unavailable';}
  const principal=record&&natalDayStem?hiddenStemsFor(record.pillar.branch).find(x=>x.role==='principal'):null;
  const tenGods=principal?{stem:tenGodFor(natalDayStem,record.pillar.stem),branchPrincipal:tenGodFor(natalDayStem,principal.stem),principalStem:principal.stem}:null;
  return {date,day,weekday:new Date(wall).getUTCDay(),lunar,lunarStatus,tenGods,
   status:record?'computed':noonCandidates.length?'noon-repeated':'noon-unavailable',
   observationUtc:record?.observationUtc??null,pillar:record?.pillar??null,terms:terms.get(date)??[]};
 });
 return {profile:DAILY_CALENDAR_PROFILE,year,month,zone,dayRule,natalDayStem,referenceTime:'12:00',days};
}

/** Open the recorded chart at a selected calendar cell's explicit local-noon instant. */
function calendarDayInput(chartInput,calendar,day){
 if(calendar?.profile!==DAILY_CALENDAR_PROFILE||calendar.referenceTime!=='12:00'||
    day?.status!=='computed'||!calendar.days.includes(day)){
  fail('Choose a calendar day with a unique local noon.');
 }
 if(chartInput?.zone!==calendar.zone||chartInput?.dayRule!==calendar.dayRule){
  fail('Recalculate the chart in this calendar zone before opening Ilun.');
 }
  return {...chartInput,ilunDate:day.date,ilunTime:'12:00',ilunFold:''};
}

export function chartAtCalendarDay(chartInput,calendar,day){
 const input=calendarDayInput(chartInput,calendar,day);
 const result=chart(input);
 if(result.ilun?.observationUtc!==day.observationUtc){
  fail('The calendar and observation clocks do not agree.');
 }
 return {input,ilun:result.ilun};
}

/** Anchor Seun, Wolun, and Ilun to one selected calendar cell, not three manual dates. */
export function alignedNatalPeriodsForCalendarDay(chartInput,calendar,day){
 const input=calendarDayInput(chartInput,calendar,day);
 const result=alignedNatalPeriods(input);
 if(result.observationUtc!==day.observationUtc)fail('The calendar and observation clocks do not agree.');
 return {...result,input:{...input,seunYear:result.seun.year,wolunYear:result.wolun.cycleYear,wolunOrdinal:result.wolun.ordinal}};
}

/** Resolve solar periods at an exact instant, including milliseconds on either side of a term. */
export function solarTimingAtInstant(at){
 if(!Number.isFinite(at)||Math.abs(at)>8.64e15-DAY)fail('Use a valid observation instant.');
 const {prev}=around(at);
 if(prev.cycleYear<1901||prev.cycleYear>2099)return {seun:null,wolun:null};
 const {year,pillar,startUtc,endExclusiveUtc}=seunLayer(null,prev.cycleYear);
 return {seun:{year,pillar,startUtc,endExclusiveUtc},wolun:wolunFor(prev.cycleYear,prev.index+1)};
}

/** A display caveat for a recorded HH:MM, not a change to the calculated chart. */
export function birthSolarMinuteBoundary(clock){
 if(clock?.status!=='resolved'||!clock.civilTime)return null;
 const start=Date.parse(clock.utc),finish=start+MIN-1;
 if(!Number.isFinite(start))return null;
 const first=solarTimingAtInstant(start),edge=Date.parse(first.wolun?.endExclusiveUtc);
 if(!(edge>start&&edge<=finish))return null;
 const finalClock=civilClockAt(finish,clock.zone);
 if(finalClock.date!==clock.civilDate||finalClock.time.slice(0,5)!==clock.civilTime||
  finalClock.offsetSeconds!==clock.utcOffsetSeconds)return null;
 const after=solarTimingAtInstant(edge);
 if(!after.seun||!after.wolun||Date.parse(after.wolun.startUtc)!==edge)return null;
 return {
  utc:after.wolun.startUtc,
  before:{year:first.seun.pillar.pillar,month:first.wolun.pillar.pillar},
  after:{year:after.seun.pillar.pillar,month:after.wolun.pillar.pillar},
 };
}

/** Locate all three observation periods on one recorded civil clock. */
export function timingAt({date,time='',zone='Asia/Seoul',dayRule='midnight',fold='',allowPartialSolarRange=false}={}){
 const ilun=ilunFor(date,time,zone,dayRule,fold);
 const {seun,wolun}=solarTimingAtInstant(Date.parse(ilun.observationUtc));
 if(!seun&&allowPartialSolarRange!==true)fail('Year and month overlays are unavailable outside solar-cycle years 1901 through 2099.');
 return {observationUtc:ilun.observationUtc,zone,timeMode:ilun.timeMode,seun,wolun,ilun};
}

/** Compare the annual and solar-month periods that contain the selected Ilun clock. */
export function alignedNatalPeriods(input){
 if(!input?.ilunDate)return null;
 const {ilunDate:date,ilunTime:time,zone,dayRule,ilunFold:fold}=input;
 const when=timingAt({date,time,zone,dayRule,fold});
 const {seun,wolun,ilun}=chart({...input,daeunDirection:'',seunYear:when.seun.year,
  wolunYear:when.wolun.cycleYear,wolunOrdinal:when.wolun.ordinal});
 return {observationUtc:when.observationUtc,timeMode:when.timeMode,seun,wolun,ilun};
}

function timingEvidenceDifference(a,b,periodKey){
 const key=row=>JSON.stringify([row.id,row.kind,row.natalSign,row[periodKey]]);
 return Object.fromEntries(['year','month','day','hour'].map(position=>{
  const one=(a.byPillar??a.confirmedByPillar)?.[position];
  const two=(b.byPillar??b.confirmedByPillar)?.[position];
  if(!one||!two)return [position,{status:a.positionStatus?.[position]==='ambiguous'?'withheld':'unknown'}];
  const oneKeys=new Set(one.relations.map(key)),twoKeys=new Set(two.relations.map(key));
  return [position,{status:'compared',
   retained:one.relations.filter(r=>twoKeys.has(key(r))),
   onlyA:one.relations.filter(r=>!twoKeys.has(key(r))),
   onlyB:two.relations.filter(r=>!oneKeys.has(key(r))),
  }];
 }));
}

function observedDayBoundary(ilun){
 const late=ilun.dayRule==='late-rat';
 const day=readCivil(ilun.date);
 const date=new Date(late&&ilun.time<'23:00'?day-DAY:day).toISOString().slice(0,10);
 return {date,time:late?'23:00':'00:00',name:late?'Late Rat':'Local midnight'};
}

/** Locate period starts at the later endpoint, not every transition in between. */
function endpointStarts(a,b){
 if(a.observationUtc===b.observationUtc)return {later:null,starts:[],unresolved:[]};
 const later=a.observationUtc>b.observationUtc?'A':'B';
 const [early,late]=later==='A'?[b,a]:[a,b];
 const starts=new Map(),unresolved=[];
 const within=iso=>iso>early.observationUtc&&iso<=late.observationUtc;
 const add=(level,atUtc,name,kind)=>{
  const entry=starts.get(atUtc)??{atUtc,name,kind,levels:[]};
  entry.levels.push(level);starts.set(atUtc,entry);
 };
 for(const level of ['seun','wolun']){
  const period=late[level];
  if(early[level].startUtc!==period.startUtc&&within(period.startUtc))
   add(level,period.startUtc,period.startTerm??'Start of Spring','solar');
 }
 const earlierDay=observedDayBoundary(early.ilun),day=observedDayBoundary(late.ilun);
 if(earlierDay.date!==day.date){
  // If the local clock skips or repeats the day threshold, do not pick an instant.
  const options=utcOptions(day.date,day.time,late.ilun.zone);
  const iso=options.length===1?new Date(options[0]).toISOString():null;
  if(iso&&within(iso))add('ilun',iso,day.name,'civil');
  else unresolved.push({level:'ilun',clock:day,reason:!options.length?'clock-gap':options.length>1?'clock-ambiguous':'outside-bracket'});
 }
 return {later,starts:[...starts.values()].sort((one,two)=>one.atUtc.localeCompare(two.atUtc)),unresolved};
}
/** Compare checks at two chosen instants; do not infer what happened in between. */
export function compareTimingEndpoints(birth,observationA,observationB){
 const at=({date,time='',fold=''}={})=>alignedNatalPeriods({...birth,ilunDate:date,ilunTime:time,ilunFold:fold});
 if(!observationA?.date||!observationB?.date)fail('Enter both observation dates to compare two charts.');
 const a=at(observationA),b=at(observationB);
 const layers=Object.fromEntries([['seun','annualSign'],['wolun','periodSign'],['ilun','periodSign']].map(([name,key])=>{
  const first=a[name],second=b[name];
  return [name,{a:first.pillar,b:second.pillar,samePillar:first.pillar.pillar===second.pillar.pillar,
   positions:timingEvidenceDifference(first,second,key)}];
 }));
 const dailySignal=compareDailySignals(a.ilun.signal,b.ilun.signal);
 const clockTrace=birth?.birthTime?{clockSensitivity:null,withheldLocationOutcomes:null}:
  dailyDetailsAcrossClocks(natalClockCoverageFor(birth),a.ilun.pillar,b.ilun.pillar,a.ilun.signal.checks,b.ilun.signal.checks,{includeWitnesses:true});
 Object.assign(dailySignal,clockTrace);
 return {a:{utc:a.observationUtc,timeMode:a.timeMode},b:{utc:b.observationUtc,timeMode:b.timeMode},sameInstant:a.observationUtc===b.observationUtc,periodStarts:endpointStarts(a,b),layers,dailySignal};
}

/** Check two independently calculated natal charts against one declared observation clock. */
export function compareChartsAtObservation(birthA,birthB,observation){
 if(!observation?.date)fail('Choose an observation date for both charts.');
 const timing=timingAt(observation);
 function subject(input){
  const reading=chart({birthDate:input?.birthDate,birthTime:input?.birthTime,zone:input?.zone,
   dayRule:input?.dayRule,fold:input?.fold});
  const natal=reading.pillars??reading.candidateAgreement?.pillars??{};
  const positions=['year','month','day','hour'];
  const layers=Object.fromEntries(['seun','wolun','ilun'].map(name=>{
   const observations=periodRelations(natal,timing[name].pillar);
   return [name,Object.fromEntries(positions.map(position=>{
    const match=observations[position];
    const status=match?(match.relations.length?'matched':'no-supported-match'):
     (reading.candidateAgreement?.statuses?.[position]==='ambiguous'?'withheld':'unknown');
    const candidates=status==='withheld'?[...new Set((reading.alternatives??[])
     .map(row=>row[position]).filter(Boolean))]:[];
    const candidateBoundaries=status==='withheld'?(reading.unknownClock?.changes??[])
     .filter(change=>change.changesPillars.includes(position))
     .map(({kind,name,atUtc})=>({kind,label:name??'23:00 day boundary',atUtc,zone:reading.zone})):[];
    return [position,{status,natalPillar:natal[position]??null,relations:match?.relations??[],candidates,candidateBoundaries}];
   }))];
  }));
  return {layers};
 }
 const a=subject(birthA), b=subject(birthB);
 // Match identity includes both visible signs, not merely the rule label.
 const identity=r=>[r.id,r.kind,r.natalSign,r.periodSign].join(':');
 const comparisons=Object.fromEntries(['seun','wolun','ilun'].map(period=>[period,
  Object.fromEntries(Object.entries(a.layers[period]).map(([position,one])=>{
   const two=b.layers[period][position];
   const unresolved=[one.status,two.status].some(s=>s==='withheld'||s==='unknown');
   if(unresolved)return [position,{status:'withheld',aStatus:one.status,bStatus:two.status,
    common:null,onlyA:null,onlyB:null}];
   const aKeys=new Set(one.relations.map(identity)),bKeys=new Set(two.relations.map(identity));
   return [position,{status:'compared',aStatus:one.status,bStatus:two.status,
    common:one.relations.filter(rule=>bKeys.has(identity(rule))),
    onlyA:one.relations.filter(rule=>!bKeys.has(identity(rule))),
    onlyB:two.relations.filter(rule=>!aKeys.has(identity(rule))),
   }];
  }))]));
 return {profile:'jeong-shared-observation@1',timing,a,b,comparisons};
}

export const PERIOD_PILLAR_FIELDS_PROFILE='kr-period-pillar-fields@1';

/** Describe a period pillar relative to the named natal anchors, not its own stems. */
export function periodPillarFields(pillar,{dayStem=null,dayBranch=null,yearBranch=null,monthBranch=null}={}){
 if(!pillar?.stem||!pillar?.branch)fail('A known period pillar is required.');
 const hidden=hiddenStemsFor(pillar.branch);
 const principal=hidden.find(row=>row.role==='principal');
 const natal=dayStem?stemDetails(dayStem):null;
  const periodHyosin=dayStem?hyosinPrincipalFor(dayStem,pillar.branch,false):null;
 const checks={day:{stem:dayStem,branch:dayBranch},year:{branch:yearBranch},period:pillar};
 const movement=Object.fromEntries([['dohwa',dohwaForChart],['yeokma',yeokmaForChart]].map(([id,run])=>{
  const view=run(checks);
  return [id,{profile:view.profile,anchors:view.anchors,targets:view.targets,evidence:view.byPillar.period}];
 }));
  return {profile:PERIOD_PILLAR_FIELDS_PROFILE,anchors:{dayStem,dayBranch,yearBranch},principalStem:principal.stem,
  symbolic:{dayStem:dayStemMarkerEvidenceForPeriod(dayStem,pillar.branch),
      monthBranch:monthBranchMarkerEvidenceForPeriod(monthBranch,pillar),
   movement,
   targetPair:pillarPairMarkerEvidenceForPeriod(pillar),
   cheonmun:cheonmunForChart({period:pillar}).byPillar.period,
   geokgak:{profile:GEOKGAK_PROFILE,anchorWitness:'day/branch',targetWitness:'period/branch',...geokgakMatch(dayBranch,pillar.branch)},
   hyosin:periodHyosin?{anchor:dayStem,principal:periodHyosin.stem,role:periodHyosin.role,match:periodHyosin.match}:null,
  },
  stemTenGod:natal?tenGodFor(dayStem,pillar.stem):null,
  principalTenGod:natal?tenGodFor(dayStem,principal.stem):null,
  hiddenStems:hidden.map(row=>({...row,tenGod:natal?tenGodFor(dayStem,row.stem):null})),
  stages:natal?Object.fromEntries(Object.entries(TWELVE_STAGES_PROFILES).map(([key,profile])=>
   [key,twelveStageFor(dayStem,pillar.branch,profile)])):null,
  branchMarkers:{
   day:dayBranch?twelveSpiritFor(dayBranch,pillar.branch):null,
   year:yearBranch?twelveSpiritFor(yearBranch,pillar.branch):null,
  },
 };
}

function periodAnchors(pillars){
 return {dayStem:pillars?.day?.stem??null,dayBranch:pillars?.day?.branch??null,yearBranch:pillars?.year?.branch??null,monthBranch:pillars?.month?.branch??null};
}

function confirmedPeriodAnchors(agreement){
 const signs=agreement.signs;
 return {dayStem:signs.day.stem.value,dayBranch:signs.day.branch.value,yearBranch:signs.year.branch.value,monthBranch:signs.month.branch.value};
}

/** Locate the day pillar at an exact recorded instant using the selected clock convention. */
export function ilunPillarAtInstant(ms,{zone='Asia/Seoul',dayRule='midnight'}={}){
 if(!['midnight','late-rat'].includes(dayRule))fail('Use a supported day boundary.');
 const {date,time}=civilClockAt(ms,zone);
 const i=dayIndex(Date.parse(date+'T'+time+'Z'),dayRule);
 return pair(i%10,i%12);
}

/** Resolve a deliberate local-noon reading of the civil day at a known instant. */
export function todayIlunAt(instantMs,{zone='Asia/Seoul',dayRule='midnight'}={}){
 const date=civilDateAt(instantMs,zone);
 return ilunFor(date,'',zone,dayRule);
}

function dailyOverlay(pillars,date,time,zone,dayRule,fold,knownSigns=pillars,currentInstant=null){
 let source;
 if(date){
  source=ilunFor(date,time,zone,dayRule,fold);
 }else{
  if(time||fold)fail('Enter an Ilun observation date before setting the time or clock occurrence.');
  if(currentInstant===null)return null;
  const local=civilClockAt(currentInstant,zone);
  if(local.date<'1901-01-01'||local.date>'2099-12-31')return null;
  source={profile:ILUN_PROFILE,date:local.date,time:local.time,timeMode:'current',zone,dayRule,
   observationUtc:new Date(currentInstant).toISOString(),pillar:ilunPillarAtInstant(currentInstant,{zone,dayRule})};
 }
 source.fields=periodPillarFields(source.pillar,periodAnchors(pillars));
 source.signal=dailySignalFor(knownSigns,source.pillar);
 if(!pillars)return {...source,status:'natal-unresolved',byPillar:null,cheonbok:null};
 return {...source,status:'compared',byPillar:periodRelations(pillars,source.pillar),
  cheonbok:cheonbokFor(pillars.day.stem,source.pillar.branch)};
}

export function hyosinPrincipalFor(stem,branch,includeDirect=true){
 const principal=hiddenStemsFor(branch).find(x=>x.role==='principal');
 const role=tenGodFor(stem,principal.stem);
 return {stem:principal.stem,role:role.label,match:role.id==='indirect-resource'||(includeDirect&&role.id==='direct-resource')};
}

export function parseBirthLongitude(value){
 if(value===undefined||value===null||value==='')return null;
 if(!['number','string'].includes(typeof value)||
  (typeof value==='string'&&!/^[+-]?(?:\d+(?:\.\d+)?|\.\d+)$/.test(value.trim())))fail('Enter longitude in decimal degrees, east positive and west negative.');
 const longitude=Number(value);
 if(!Number.isFinite(longitude)||longitude<-180||longitude>180)fail('Longitude must be between -180 and 180 degrees.');
 return longitude;
}

/** A longitude shifts only the birth day/hour reference clock, never its astronomical instant. */
function birthClockTrace(birthDate,birthTime,zone,dayRule,fold,birthUtc,longitude){
 const thresholdLocal=dayRule==='late-rat'?'23:00':'00:00';
  const common={civilDate:birthDate,zone,thresholdLocal,birthLongitude:longitude,
  clockBasis:longitude===null?'civil':birthUtc===null?'unknown-clock':'mean-solar'};
 if(birthUtc===null)return {...common,status:'unknown-time',civilTime:null,utc:null,utcOffsetSeconds:null,
  selectedOccurrence:null,dayPillarDate:null,pillarWall:null,pillarReferenceTime:null,longitudeCorrectionSeconds:null};
 const wall=parts(birthUtc,zone);
  const pillarWall=longitude===null?wall:birthUtc+Math.round(longitude*240)*1000;
 const rollover=dayRule==='late-rat'&&new Date(pillarWall).getUTCHours()===23;
 return {...common,status:'resolved',civilTime:birthTime,utc:new Date(birthUtc).toISOString(),
  utcOffsetSeconds:(wall-birthUtc)/1000,
  selectedOccurrence:fold&&utcOptions(birthDate,birthTime,zone).length>1?fold:null,
    pillarWall,pillarReferenceTime:new Date(pillarWall).toISOString().slice(0,19),
  longitudeCorrectionSeconds:longitude===null?null:(pillarWall-wall)/1000,
  dayPillarDate:new Date(pillarWall+(rollover?DAY:0)).toISOString().slice(0,10)};
}

// Cache only civil-clock mappings, not names, birth timestamps or any
// derived chart. Reuse a few days while switching modes in the calculator;
// each call still recalculates the chart from its boundary and longitude.
const feasibleCivilClockGrids=new Map();
const civilClockGridLimit=4;
function feasibleCivilClockGrid(date,zone,wall){
 if(!SUPPORTED_ZONES.has(zone))fail('Select a supported time zone.');
 const key=zone+'|'+date;
 if(feasibleCivilClockGrids.has(key)){
  const cached=feasibleCivilClockGrids.get(key);
  feasibleCivilClockGrids.delete(key);feasibleCivilClockGrids.set(key,cached);
  return cached;
 }
 const grid=Array.from({length:1440},(_,minute)=>{
  const time=[Math.floor(minute/60),minute%60].map(n=>String(n).padStart(2,'0')).join(':');
  // The caller validated midnight. Keep all 1,440 values only in the grid
  // cache instead of evicting unrelated exact lookups from their own cache.
  return {time,options:resolveCivilOptions(wall+minute*MIN,zone)};
 });
 feasibleCivilClockGrids.set(key,grid);
 if(feasibleCivilClockGrids.size>civilClockGridLimit)feasibleCivilClockGrids.delete(feasibleCivilClockGrids.keys().next().value);
 return grid;
}

/** Complete modeled half-open recorded-minute domain, preserving actual calendar cutovers.
 *  On a clock discontinuity or unspecified fold, withhold rather than extending a civil label.
 *  This is a structural candidate domain, not a probability or selected birth second.
 */
export function natalRecordedMinuteDomainFor(input={}){
 const withheld=reason=>({status:'withheld',reason,selectedBirthSecond:null,countsAreProbabilities:false});
 try{
  const {birthDate,birthTime,zone='Asia/Seoul',dayRule='midnight',fold='',birthLongitude}=input;
  if(!birthTime||!['midnight','late-rat'].includes(dayRule))return withheld('recorded-minute-required');
  const start=instant(birthDate,birthTime,zone,fold),end=start+MIN;
  const clock=birthClockTrace(birthDate,birthTime,zone,dayRule,fold,start,parseBirthLongitude(birthLongitude));
  const first=civilClockAt(start,zone),last=civilClockAt(end-1,zone);
  if(first.date!==birthDate||first.time.slice(0,5)!==birthTime||last.date!==birthDate||last.time.slice(0,5)!==birthTime||first.offsetSeconds!==clock.utcOffsetSeconds||last.offsetSeconds!==first.offsetSeconds)return withheld('recorded-minute-offset-boundary');
  // Terms are ordered by actual astronomical instant. Civil clock walls move
  // at the same rate as UTC only within this already checked offset.
  const term=around(start).next;
  const p=partitionRecordedMinute({start,pillarWall:clock.pillarWall,dayRule,solarEdges:[term.at]});
  if(p.status!=='checked-recorded-minute-partition')return withheld('complete-partition-required');
  const pos=['year','month','day','hour'],signature=ps=>pos.map(k=>ps[k].pillar).join('|'),nominal=pillarsAt(start,zone,dayRule,true,clock.pillarWall);
  const rows=p.rows.map(r=>{
   const at=t=>pillarsAt(t,zone,dayRule,true,clock.pillarWall+t-start);
   const first=at(r.start),last=at(r.endExclusive-1);
   return {...r,signature:signature(first),pillars:first,stable:signature(first)===signature(last)};
  });
  if(rows.some(r=>!r.stable)||rows[0].signature!==signature(nominal))return withheld('natal-partition-endpoint-mismatch');
  return {status:'checked-recorded-minute-domain',clockBasis:clock.clockBasis,fold:clock.selectedOccurrence,dayRule,zone,startUtc:new Date(start).toISOString(),endExclusiveUtc:new Date(end).toISOString(),elapsedMs:MIN,
   rows:rows.map(({start,endExclusive,elapsedMs,startCauses,signature,pillars})=>({startUtc:new Date(start).toISOString(),endExclusiveUtc:new Date(endExclusive).toISOString(),elapsedMs,startCauses,signature,pillars})),
   selectedBirthSecond:null,countsAreProbabilities:false};
 }catch{return withheld('recorded-minute-domain-unavailable');}
}

/** Exact modeled Daeun state at one observed instant over the whole entered
 * birth minute. Split at the actual natal calendar and modeled Daeun edges;
 * an unchanged natal chart is not evidence of an unchanged Daeun period.
 * Neither the birth second nor a reference Daeun is selected.
 */
export function recordedMinuteDaeunObservationDomainFor(birth,observationUtc,{direction=''}={}){
 const withheld=reason=>({status:'withheld',reason,selectedBirthSecond:null,countsAreProbabilities:false});
 try{
  const at=typeof observationUtc==='string'?Date.parse(observationUtc):NaN;
  if(!Number.isSafeInteger(at)||new Date(at).toISOString()!==observationUtc||!['','forward','reverse','birth-rule'].includes(direction))return withheld('checked-observation-and-daeun-policy-required');
  if(direction==='birth-rule'&&!['male','female'].includes(birth?.daeunSex))return withheld('explicit-daeun-birth-rule-input-required');
  const domain=natalRecordedMinuteDomainFor(birth);
  if(domain.status!=='checked-recorded-minute-domain')return withheld(domain.reason);
  const rows=[],stamp=x=>new Date(x).toISOString(),rank=x=>x.status==='before-first'?0:x.status==='active'?x.order:x.status==='after-coverage'?11:null;
  const same=(a,b)=>a.status===b.status&&a.order===b.order&&a.pillar?.pillar===b.pillar?.pillar;
  for(const n of domain.rows){
   const lo=Date.parse(n.startUtc),hi=Date.parse(n.endExclusiveUtc),actualDirection=direction==='birth-rule'?daeunDirectionFromYear(n.pillars.year,birth.daeunSex):direction;
   const append=(a,b,state,termUtc,causes)=>{if(b>a)rows.push({id:'slice-'+(rows.length+1),signature:n.signature,pillars:n.pillars,startUtc:stamp(a),endExclusiveUtc:stamp(b),elapsedMs:b-a,startCauses:causes,direction:actualDirection||null,termUtc,daeun:state});};
   if(!actualDirection){append(lo,hi,{status:'withheld',order:null,pillar:null},null,n.startCauses);continue;}
   const a=around(lo),z=around(hi-1),step=actualDirection==='forward'?1:-1,term=step===1?a.next:a.prev,lastTerm=step===1?z.next:z.prev;
   if(term.at!==lastTerm.at)return withheld('same-checked-term-required');
   const termUtc=stamp(term.at),sequence=daeunPillarsFrom(n.pillars.month,step);
   const outcome=utc=>{if(utc>at)return {status:'before-birth',order:null,pillar:null};const r=daeunPeriodAtInstant({periods:daeunAgeTrack(sequence,daeunStartAge(term,utc))},utc,at,term.at);return {status:r.status,order:r.order,pillar:r.pillar};};
   let cursor=lo,end=Math.max(lo,Math.min(hi,at+1)),causes=n.startCauses;
   while(cursor<end){
    const first=outcome(cursor),last=outcome(end-1),x=rank(first),y=rank(last);
    if(x===null||y===null||(step===1&&x>y)||(step===-1&&x<y))return withheld('checked-monotone-daeun-edges-required');
    let finish=end;
    if(!same(first,last)){let l=cursor,h=end-1;while(h-l>1){const m=l+Math.floor((h-l)/2);if(same(outcome(m),first))l=m;else h=m;}finish=h;}
    if(finish<=cursor||!same(outcome(finish-1),first))return withheld('exact-daeun-interval-required');
    append(cursor,finish,first,termUtc,causes);cursor=finish;causes=['daeun-boundary'];
   }
   if(end<hi)append(end,hi,{status:'before-birth',order:null,pillar:null},termUtc,end===lo?n.startCauses:['before-birth-boundary']);
  }
  let cursor=domain.startUtc;
  for(const r of rows){if(r.startUtc!==cursor||r.elapsedMs<=0)return withheld('complete-daeun-birth-minute-required');cursor=r.endExclusiveUtc;}
  if(cursor!==domain.endExclusiveUtc||rows.reduce((n,r)=>n+r.elapsedMs,0)!==MIN)return withheld('complete-daeun-birth-minute-required');
  return {status:'checked-recorded-minute-daeun-observation-domain',startUtc:domain.startUtc,endExclusiveUtc:domain.endExclusiveUtc,elapsedMs:MIN,observationUtc,direction:direction||null,rows,selectedBirthSecond:null,countsAreProbabilities:false};
 }catch{return withheld('recorded-minute-daeun-domain-unavailable');}
}

/** A complete recorded birth minute and an actual occupied interval. Each
 * path is computed at the same integer birth offset, without choosing that
 * offset as a factual birth time or retaining 60,000 large path objects.
 */
export function prepareRecordedMinuteDaeunOccupiedDomain(birth,startUtc,endExclusiveUtc,{direction=''}={}){
 const meta={selectedBirthSecond:null,countsAreProbabilities:false,referenceDecadeSelected:false},withheld=reason=>({status:'withheld',reason,...meta});
 try{
  const start=typeof startUtc==='string'?Date.parse(startUtc):NaN,end=typeof endExclusiveUtc==='string'?Date.parse(endExclusiveUtc):NaN;
  if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||new Date(start).toISOString()!==startUtc||new Date(end).toISOString()!==endExclusiveUtc||end<=start||end-start>2*DAY||!['','forward','reverse','birth-rule'].includes(direction))return withheld('checked-occupied-window-and-daeun-policy-required');
  if(direction==='birth-rule'&&!['male','female'].includes(birth?.daeunSex))return withheld('explicit-daeun-birth-rule-input-required');
  const domain=natalRecordedMinuteDomainFor(birth);if(domain.status!=='checked-recorded-minute-domain')return withheld(domain.reason);
  const origin=Date.parse(domain.startUtc),natal=domain.rows.map(n=>{
   const lo=Date.parse(n.startUtc),hi=Date.parse(n.endExclusiveUtc),d=direction==='birth-rule'?daeunDirectionFromYear(n.pillars.year,birth.daeunSex):direction;
   if(!d)return {lo,hi,signature:n.signature,d:null,term:null,sequence:null};
   const step=d==='forward'?1:-1,a=around(lo),z=around(hi-1),term=step===1?a.next:a.prev,last=step===1?z.next:z.prev;
   if(term.at!==last.at)throw Error('same checked term required');
   return {lo,hi,signature:n.signature,d,term,sequence:daeunPillarsFrom(n.pillars.month,step)};
  });
  function pathAt(offset){
   if(!Number.isSafeInteger(offset)||offset<0||offset>=MIN)return withheld('integer-birth-offset-in-recorded-minute-required');
   const birthMs=origin+offset,n=natal.find(n=>n.lo<=birthMs&&birthMs<n.hi);if(!n)return withheld('complete-checked-natal-domain-required');
   const clock=n.d?exactDaeunElapsedClock(birthMs,n.term.at,n.sequence.length):null;
   if(n.d&&!clock)return withheld('exact-occupied-daeun-clock-required');
   const spans=[];
   for(let cursor=start;cursor<end;){
    let status='withheld',order=null,pillar=null,finish=end;
    if(clock){
     const rank=exactDaeunOrderAt(clock,cursor);if(rank===null)return withheld('exact-occupied-daeun-clock-required');
     if(rank===-1){status='before-birth';finish=Math.min(end,birthMs);}
     else if(rank===0){status='before-first';finish=Math.min(end,clock.firstStartMs);}
     else if(rank>clock.periodCount){status='after-coverage';}
     else {status='active';order=rank;pillar=n.sequence[rank-1].pillar;finish=Math.min(end,clock.firstStartMs+clock.decadeMs*rank);}
     if(finish<=cursor||exactDaeunOrderAt(clock,finish-1)!==rank)return withheld('exact-occupied-daeun-boundary-required');
    }
    spans.push({startMs:cursor,endExclusiveMs:finish,elapsedMs:finish-cursor,status,order,pillar});cursor=finish;
   }
   return {status:'checked-recorded-minute-occupied-path',signature:n.signature,direction:n.d,termUtc:n.term?new Date(n.term.at).toISOString():null,elapsedMs:end-start,spans,...meta};
  }
  return Object.freeze({status:'prepared-recorded-minute-daeun-occupied-domain',birthStartUtc:domain.startUtc,birthEndExclusiveUtc:domain.endExclusiveUtc,birthElapsedMs:MIN,startUtc,endExclusiveUtc,elapsedMs:end-start,direction:direction||null,natalIntervals:natal.map(n=>Object.freeze({signature:n.signature,startOffsetMs:n.lo-origin,endOffsetExclusiveMs:n.hi-origin,direction:n.d,termUtc:n.term?new Date(n.term.at).toISOString():null})),pathAt,...meta});
 }catch{return withheld('recorded-minute-occupied-domain-unavailable');}
}

/** Enumerate distinct natal charts at every valid recorded-clock minute, not probabilities. */
export function natalClockCoverageFor({birthDate,zone='Asia/Seoul',dayRule='midnight',birthLongitude}={}, {hourWindows=false}={}){
 const wall=readCivil(birthDate);
 if(!['midnight','late-rat'].includes(dayRule))fail('Use a supported day boundary.');
 const longitude=parseBirthLongitude(birthLongitude);
 const charts=new Map();
 const windows=[],lastWindowByClock=new Map();
 let validLabels=0,occurrences=0;
 let termBounds=null;
 for(const [minute,{time,options}] of feasibleCivilClockGrid(birthDate,zone,wall).entries()){
  if(options.length)validLabels++;
  for(const utc of options){
   occurrences++;
   const ref=longitude===null?wall+minute*MIN:utc+Math.round(longitude*240)*1000;
   // A repeated civil clock can move the enumeration backwards in UTC.
   // Check both bounds, and never reuse the old term at its exact finish.
   if(!termBounds||utc<termBounds.prev.at||utc>=termBounds.next.at)termBounds=around(utc);
   const p=pillarsAt(utc,zone,dayRule,true,ref,termBounds.prev);
   const key=[p.year.pillar,p.month.pillar,p.day.pillar,p.hour.pillar].join('|');
   if(!charts.has(key))charts.set(key,p);
   if(hourWindows){
    const fold=options.length===1?null:utc===options[0]?'earlier':'later';
    const offsetSeconds=(wall+minute*MIN-utc)/1000;
    const clockKey=(fold??'ordinary')+':'+offsetSeconds;
    const prior=lastWindowByClock.get(clockKey);
    if(prior&&prior.signature===key&&prior.lastMinute+1===minute){
     prior.lastMinute=minute;prior.last=time;prior.samples++;
    }else{
     const segment={signature:key,pillars:p,first:time,last:time,lastMinute:minute,fold,offsetSeconds,samples:1};
     windows.push(segment);lastWindowByClock.set(clockKey,segment);
    }
   }
  }
 }
 const result={clockBasis:longitude===null?'civil':'mean-solar',validLabels,occurrences,charts:[...charts.values()]};
 if(hourWindows)result.hourWindows=windows.map(({signature,lastMinute,...row})=>row);
 return result;
}

/** Possible recorded civil clock windows, with no selected or ranked Hour Pillar. */
export function birthHourPossibilitiesFor(input){
 const {birthTime,...place}=input??{};
 if(birthTime)throw RangeError('Use the recorded birth time in the calculator instead.');
 const {clockBasis,validLabels,occurrences,hourWindows}=natalClockCoverageFor(place,{hourWindows:true});
 const candidates=new Map();
 for(const row of hourWindows){
  const {hour}=row.pillars;
  const candidate=candidates.get(hour.pillar)??{hour,windows:[]};
  candidate.windows.push(row);
  candidates.set(hour.pillar,candidate);
 }
 const pairs=new Map(),months=new Set(),days=new Set();
 for(const {pillars} of hourWindows){
  const month=pillars.month.pillar,day=pillars.day.pillar;
  months.add(month);days.add(day);pairs.set(month+'|'+day,{month,day});
 }
 // Only surface the compact comparison when separate lists of possibly
 // valid months and days would imply at least one impossible pairing.
 const coupled=months.size>1&&days.size>1&&pairs.size<months.size*days.size;
 return {profile:'jeong-feasible-birth-hour@1',date:place.birthDate,zone:place.zone??'Asia/Seoul',
  clockBasis,validLabels,occurrences,...(coupled?{jointMonthDayPairs:[...pairs.values()]}:{}),candidates:[...candidates.values()].map(candidate=>({
   ...candidate,
   varyingPillars:['year','month','day'].filter(level=>new Set(candidate.windows.map(row=>row.pillars[level].pillar)).size>1),
  }))};
}

/**
 * Compare the Month's principal role and rooting in whole feasible birth charts.
 * The original chart remains unresolved; do not pair separately plausible stems and branches.
 */
export function monthRootClockPossibilitiesFor(input){
 const {birthDate,birthTime='',zone='Asia/Seoul',dayRule='midnight',fold='',birthLongitude}=input??{};
 const baseline=chart({birthDate,birthTime,zone,dayRule,fold,birthLongitude});
 const confirmed=baseline.dayStemRoots.monthContext;
 const base={profile:'kr-month-root-clock-evidence@1',confirmed,options:[]};
 if(birthTime||confirmed?.principalRole)return {...base,status:'confirmed'};
 const {charts,clockBasis}=natalClockCoverageFor({birthDate,zone,dayRule,birthLongitude});
 const positions=['year','month','day','hour'],axes=['stem','branch'];
 const changed=positions.flatMap(position=>axes.filter(axis=>{
  const known=baseline.pillars?.[position]?.[axis]??baseline.candidateAgreement?.signs?.[position]?.[axis]?.value;
  return known&&charts.some(candidate=>candidate[position]?.[axis]!==known);
 }).map(axis=>({position,axis})));
 if(!charts.length||changed.length)return {...base,clockBasis,status:'withheld',reason:charts.length?'confirmed-signs-would-change':'no-supported-clock',changed};
 const groups=new Map();
 for(const candidate of charts){
  const dayStem=stemDetails(candidate.day.stem);
  const root=dayStemRootEvidence(dayStem,hiddenLayer(candidate));
  const month=root.monthContext;
  const key=JSON.stringify([dayStem.stem,month.branch]);
  if(!groups.has(key))groups.set(key,{dayStem,month,matches:root.byPillar.month.matches});
 }
 const options=[...groups.values()];
 const agrees=read=>new Set(options.map(read)).size===1?read(options[0]):null;
 const agreement={
  dayStem:agrees(row=>row.dayStem.stem),
  monthBranch:agrees(row=>row.month.branch),
  principalStem:agrees(row=>row.month.principal.stem),
  principalPhase:agrees(row=>row.month.principal.element),
  principalRole:agrees(row=>row.month.principalRole.id),
  phaseRelation:agrees(row=>row.month.principalRole.relation),
  rooting:agrees(row=>row.month.rosterStatus),
 };
 return {...base,clockBasis,status:'conditional',options,agreement};
}

export function chart(input,{currentInstant=null}={}){
  const {birthDate,birthTime='',zone='Asia/Seoul',dayRule='midnight',fold='',daeunDirection='',daeunSex='',seunYear='',wolunYear='',wolunOrdinal='',ilunDate='',ilunTime='',ilunFold='',birthLongitude}=input??{};
  readCivil(birthDate,birthTime||'00:00');
  if(!['midnight','late-rat'].includes(dayRule)||!['','earlier','later'].includes(fold)) fail('Use a supported day boundary and clock option.');
  if(!['','forward','reverse'].includes(daeunDirection))fail('Choose forward or reverse for Daeun.');
  if(!['','male','female'].includes(daeunSex))fail('Choose Male, Female, or Not specified for the Daeun rule.');
  const automaticDaeunSex=daeunDirection?'':daeunSex;
  if(seunYear!==''&&(!['number','string'].includes(typeof seunYear)||!/^\d{4}$/.test(String(seunYear))||Number(seunYear)<1901||Number(seunYear)>2099))fail('Use an annual cycle year from 1901 through 2099.');
  if(currentInstant!==null&&(!Number.isSafeInteger(currentInstant)||Math.abs(currentInstant)>8.64e15-DAY))
   fail('Use an exact UTC observation instant in milliseconds.');
  const currentSolar=currentInstant!==null&&currentInstant>=Date.UTC(1900,11,30)&&currentInstant<Date.UTC(2100,2,1)
   ?solarTimingAtInstant(currentInstant):null;
  const annualYear=seunYear===''?currentSolar?.seun?.year??null:Number(seunYear);
  if((wolunYear==='')!==(wolunOrdinal===''))fail('Set both the Wolun cycle year and its solar month, or leave both blank.');
  if(wolunYear!==''&&(!/^\d{4}$/.test(String(wolunYear))||!/^([1-9]|1[0-2])$/.test(String(wolunOrdinal))))fail('Choose a four-digit Wolun cycle year and a solar month from 1 to 12.');
  const monthlyYear=wolunYear===''?currentSolar?.wolun?.cycleYear??null:Number(wolunYear);
  const monthlyOrdinal=wolunOrdinal===''?currentSolar?.wolun?.ordinal??null:Number(wolunOrdinal);
  const birthUtc=birthTime?instant(birthDate,birthTime,zone,fold):null;
    const birthClock=birthClockTrace(birthDate,birthTime,zone,dayRule,fold,birthUtc,parseBirthLongitude(birthLongitude));
  const selection=birthTime?{pillars:pillarsAt(birthUtc,zone,dayRule,true,birthClock.pillarWall),alternatives:[]}:noTime(birthDate,zone,dayRule);
  const base={version:CORE_VERSION,calendar:'Gregorian',zone,dayRule,birthClock,alternatives:selection.alternatives,unknownClock:selection.unknownClock??null};
  if(!selection.pillars){
    const candidateAgreement=commonNatalPositions(selection.candidates);
    function partialOverlay(overlay,signKey){
      if(!overlay||!candidateAgreement)return overlay;
      const comparable=Object.fromEntries(Object.entries(candidateAgreement.pillars).filter(([,value])=>value!==null));
      const dayStem=candidateAgreement.signs.day.stem.value;
      return {...overlay,confirmedByPillar:periodRelations(comparable,overlay.pillar,signKey),
        ...(overlay.fields?{fields:periodPillarFields(overlay.pillar,confirmedPeriodAnchors(candidateAgreement))}:{}),
        confirmedCheonbok:dayStem?cheonbokFor(dayStem,overlay.pillar.branch):null,
        positionStatus:candidateAgreement.statuses};
    }
    const confirmedNatalInteractions=candidateAgreement
      ?{...natalInteractionsForChart(candidateAgreement.pillars),positionStatus:candidateAgreement.statuses}:null;
        const confirmedHiddenStems=hiddenLayerFromConfirmedBranches(candidateAgreement);
    const confirmedSigns=candidateAgreement?Object.fromEntries(Object.entries(candidateAgreement.signs)
     .map(([position,signs])=>[position,{stem:signs.stem.value,branch:signs.branch.value}])):null;
    const agreedDayStem=candidateAgreement?.signs.day.stem.value;
    const visible=Object.fromEntries(Object.entries(candidateAgreement?.signs??{}).map(([k,row])=>[k,row.stem]));
    return {...base,candidateAgreement,seasonalPhase:seasonalPhaseFor(agreedDayStem,candidateAgreement?.signs.month.branch.value),confirmedNatalInteractions,confirmedHiddenStems,hiddenStemVisibility:hiddenStemVisibility(confirmedHiddenStems,visible),dayStemRoots:dayStemRootEvidence(agreedDayStem?stemDetails(agreedDayStem):null,confirmedHiddenStems),confirmedTenGods:tenGodLayerFromConfirmedSigns(candidateAgreement,confirmedHiddenStems),confirmedTwelveStages:confirmedTwelveStagesFor(candidateAgreement),confirmedBranchMarkers:confirmedBranchMarkersFor(candidateAgreement),confirmedDayStemMarkers:confirmedDayStemMarkersFor(candidateAgreement),confirmedMonthBranchMarkers:confirmedMonthBranchMarkersFor(candidateAgreement),confirmedVoidBranches:confirmedVoidBranchesFor(candidateAgreement,selection.candidates),confirmedCheonmun:confirmedCheonmunFor(candidateAgreement),confirmedPillarPairMarkers:confirmedPillarPairMarkersFor(candidateAgreement,hyosinPrincipalFor),pillars:null,summary:null,hiddenStems:null,tenGods:null,twelveSpirits:null,twelveStages:null,natalInteractions:null,voidBranches:null,dayStemMarkers:null,dohwa:dohwaForChart(confirmedSigns),yeokma:yeokmaForChart(confirmedSigns),geokgak:geokgakForPillars(confirmedSigns),cheonmun:null,monthBranchMarkers:null,pillarPairMarkers:null,daeun:daeunWithUnknownClock(selection,birthDate,zone,dayRule,daeunDirection,candidateAgreement,automaticDaeunSex),seun:partialOverlay(seunLayer(null,annualYear),'annualSign'),wolun:partialOverlay(monthlyOverlay(null,monthlyYear,monthlyOrdinal)),ilun:partialOverlay(dailyOverlay(null,ilunDate,ilunTime,zone,dayRule,ilunFold,confirmedSigns,currentInstant)),note:'Birth time is unknown and more than one chart is possible.'};
  }
  const c=birthUtc!==null?around(birthUtc):null;
  const hiddenStems=hiddenLayer(selection.pillars);
  const visible=Object.fromEntries(Object.entries(selection.pillars).map(([k,p])=>[k,{value:p?.stem??null}]));
  const seasonal=seasonalPhaseFor(selection.pillars.day.stem,selection.pillars.month.branch);
  const minuteEdge=c?.next.at>birthUtc&&c.next.at<=birthUtc+MIN-1?birthSolarMinuteBoundary(birthClock):null;
  const seasonalPhase=minuteEdge?{...seasonal,status:'minute-conditional',state:null,nominalState:seasonal.state,
   reason:'solar-term-within-recorded-minute',boundaryUtc:minuteEdge.utc}:seasonal;
  return {...base,pillars:selection.pillars,seasonalPhase,summary:summarize(selection.pillars),hiddenStems,hiddenStemVisibility:hiddenStemVisibility(hiddenStems,visible),dayStemRoots:dayStemRootEvidence(stemDetails(selection.pillars.day.stem),hiddenStems),tenGods:tenGodLayer(selection.pillars,hiddenStems),twelveSpirits:twelveSpiritsForChart(selection.pillars),twelveStages:twelveStagesForChart(selection.pillars),natalInteractions:natalInteractionsForChart(selection.pillars),voidBranches:voidBranchesForChart(selection.pillars),dayStemMarkers:dayStemMarkersForChart(selection.pillars),dohwa:dohwaForChart(selection.pillars),yeokma:yeokmaForChart(selection.pillars),geokgak:geokgakForPillars(selection.pillars,{withheldPositions:minuteEdge?['month',...(minuteEdge.before.year!==minuteEdge.after.year?['year']:[])]:[]}),cheonmun:cheonmunForChart(selection.pillars),monthBranchMarkers:monthBranchMarkersForChart(selection.pillars),pillarPairMarkers:pillarPairMarkersForChart(selection.pillars,hyosinPrincipalFor),
    daeun:daeunLayer(selection.pillars,automaticDaeunSex?daeunDirectionFromYear(selection.pillars.year,automaticDaeunSex):daeunDirection,birthUtc,c,selection.pillars,selection.clockMinuteEdges),seun:seunLayer(selection.pillars,annualYear),wolun:monthlyOverlay(selection.pillars,monthlyYear,monthlyOrdinal),ilun:dailyOverlay(selection.pillars,ilunDate,ilunTime,zone,dayRule,ilunFold,selection.pillars,currentInstant),
    solarBoundary:c?{previous:c.prev.name,previousUtc:new Date(c.prev.at).toISOString(),next:c.next.name,nextUtc:new Date(c.next.at).toISOString()}:null,
    note:birthUtc===null?'Birth hour unknown. The hour pillar was withheld.':birthClock.clockBasis==='mean-solar'?'Mean solar time applied to the birth day and hour. Year and month still use the recorded instant.':'Recorded civil clock time. No longitude adjustment applied.'};
}
import {compareParallelPositions} from './shared-position-study.mjs';
export {compareSharedPositions,compareParallelPositions,SHARED_POSITION_PROFILE} from './shared-position-study.mjs';

const pairEvidenceKey = r => [r.kind,r.id,r.leftSign,r.rightSign].join(':');
function differenceForPair(midnight,lateRat) {
 if(midnight.status==='withheld'||lateRat.status==='withheld'){
  return {status:'withheld',midnight,lateRat,samePillars:null,retained:null,midnightOnly:null,lateRatOnly:null};
 }
 const earlyRules=[...midnight.structural,...midnight.symbolic];
 const lateRules=[...lateRat.structural,...lateRat.symbolic];
 const earlyKeys=new Set(earlyRules.map(pairEvidenceKey)), lateKeys=new Set(lateRules.map(pairEvidenceKey));
 const retained=earlyRules.filter(r=>lateKeys.has(pairEvidenceKey(r)));
 const midnightOnly=earlyRules.filter(r=>!lateKeys.has(pairEvidenceKey(r)));
 const lateRatOnly=lateRules.filter(r=>!earlyKeys.has(pairEvidenceKey(r)));
 const samePillars=midnight.left.pillar.pillar===lateRat.left.pillar.pillar &&
  midnight.right.pillar.pillar===lateRat.right.pillar.pillar;
 return {status:!samePillars||midnightOnly.length||lateRatOnly.length?'changed':'unchanged',
  midnight,lateRat,samePillars,retained,midnightOnly,lateRatOnly};
}

/** Compare only two declared day rules for one birth record, holding the other record fixed. */
export function compareDayBoundaryPolicies(a, b, target='A'){
 if(target!=='A'&&target!=='B')throw RangeError('Select Chart A or Chart B.');
 const changed=target==='A'?a:b, fixed=chart(target==='A'?b:a);
 const readings=['midnight','late-rat'].map(dayRule=>chart({...changed,dayRule}));
 const [midnight,lateRat]=readings.map(result=>target==='A'
  ?compareParallelPositions(result,fixed):compareParallelPositions(fixed,result));
 const rows=Object.fromEntries(Object.keys(midnight).map(position=>
  [position,differenceForPair(midnight[position],lateRat[position])]));
 return {profile:'jeong-cross-chart-day-boundary@1',target,rows};
}
export {compareParallelRoots,PARALLEL_ROOT_PROFILE} from './parallel-root-study.mjs';

export {conditionalGroupPatternCoverage} from './timing-conditional-group-coverage.mjs';

export {relationshipNamedRoleRoutes,prepareRelationshipNamedRoleCandidates,queryRelationshipNamedRoleCandidates,queryRelationshipNamedRoleConjunction,relationshipNamedRoleConditionOptions} from './relationship-named-role-routes.mjs';

export {createOccupiedNamedRolePaths} from './date-occupied-named-role-paths.mjs';

export {natalNamedRoleMechanisms} from './natal-named-role-mechanisms.mjs';
export {prepareNamingStructuralPaths,namePhaseEvidence,namingStructuralPathAt} from './naming-structural-paths.mjs';
export {prepareNamingStructuralConjunction,queryNamingStructuralConjunction} from './naming-structural-conjunction.mjs';
export {prepareNamingStructuralPicker} from './naming-structural-picker.mjs';
export {namingChannelAvailability} from './naming-channel-availability.mjs';

export {checkedNamedRoleIntervals,occupiedNamedRolePathsForComparison} from './timing-occupied-named-role-paths.mjs';

export {prepareRelationshipNamedRoleBirthDomain} from './relationship-analysis.mjs';

export {prepareTimingConditionalMonthStudy} from "./timing-conditional-month-study.mjs";
export {prepareTimingKnownMinuteMonthStudy} from './timing-known-minute-month-study.mjs';
export {prepareTimingMonthPicker} from './timing-month-picker.mjs';

export {prepareKnownMinuteBookingCohorts} from './date-known-minute-cohorts.mjs';

export {prepareRelationshipSharedRoleWindow} from './relationship-shared-role-window.mjs';
