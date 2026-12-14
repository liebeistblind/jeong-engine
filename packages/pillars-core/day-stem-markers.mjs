import {twelveStageFor,TWELVE_STAGES_PROFILES} from './twelve-stages.mjs';
import {NATAL_INTERACTION_RULES} from './natal-interactions.mjs';
const branchRing='Ja Chuk In Myo Jin Sa O Mi Sin Yu Sul Hae'.split(' ');

export const CHEONEUL_PROFILE='kr-nobleman-day-stem@1';
export const MUNCHANG_PROFILE='kr-literary-day-stem@1';

// Unordered branch membership. No day/night subdivision or strength model.
const targets=new Map([
 ['Gap',['Chuk','Mi']], ['Eul',['Ja','Sin']], ['Byeong',['Hae','Yu']],
 ['Jeong',['Hae','Yu']], ['Mu',['Chuk','Mi']], ['Gi',['Ja','Sin']],
 ['Gyeong',['Chuk','Mi']], ['Sin',['In','O']], ['Im',['Myo','Sa']], ['Gye',['Myo','Sa']],
]);
export function cheoneulFor(stem){
 const branches=targets.get(stem);
 if(!branches)throw Error('Unknown day stem: '+stem);
 return {id:'cheoneul',profile:CHEONEUL_PROFILE,anchor:{position:'day',stem},branches:[...branches]};
}
const literaryTarget=new Map([
 ['Gap','Sa'], ['Eul','O'], ['Byeong','Sin'], ['Jeong','Yu'], ['Mu','Sin'],
 ['Gi','Yu'], ['Gyeong','Hae'], ['Sin','Ja'], ['Im','In'], ['Gye','Myo'],
]);
export function munchangFor(stem){
 const branch=literaryTarget.get(stem);
 if(!branch)throw Error('Unknown day stem: '+stem);
 return {id:'munchang',profile:MUNCHANG_PROFILE,anchor:{position:'day',stem},branches:[branch]};
}
export const HAKDANG_PROFILE='kr-study-hall-day-stem@1';
export function hakdangFor(stem){
 const branch=branchRing.find(b=>twelveStageFor(stem,b,TWELVE_STAGES_PROFILES.fireEarth).id==='growth');
 return {id:'hakdang',profile:HAKDANG_PROFILE,anchor:{position:'day',stem},branches:[branch]};
}

export const MUNGOK_PROFILE='kr-literary-expression-day-stem@1';
export function mungokFor(stem){
 const want=['Gap','Byeong','Mu','Gyeong','Im'].includes(stem)?'growth':'strain';
 const branch=branchRing.find(b=>twelveStageFor(stem,b,TWELVE_STAGES_PROFILES.fireEarth).id===want);
 return {id:'mungok',profile:MUNGOK_PROFILE,anchor:{position:'day',stem},branches:[branch]};
}


export const TAEGUK_PROFILE='kr-taeguk-paired-earth-day-stem@1';
const taegukGroups=[
 ['Gap Eul','Ja O'],
 ['Byeong Jeong','Myo Yu'],
 ['Mu Gi','Jin Sul Chuk Mi'],
 ['Gyeong Sin','In Hae'],
 ['Im Gye','Sa Sin'],
];
const taegukTargets=new Map(taegukGroups.flatMap(([stems,branches])=>
 stems.split(' ').map(stem=>[stem,branches.split(' ')])));
export function taegukFor(stem){
 const branches=taegukTargets.get(stem);
 if(!branches)throw Error('Unknown day stem: '+stem);
 return {id:'taeguk',profile:TAEGUK_PROFILE,anchor:{position:'day',stem},branches:[...branches]};
}

export const GEOLLOK_PROFILE='kr-geollok-fixed-day-stem@1';
const geollokTargets=new Map([
 ['Gap','In'], ['Eul','Myo'], ['Byeong','Sa'], ['Jeong','O'], ['Mu','Sa'],
 ['Gi','O'], ['Gyeong','Sin'], ['Sin','Yu'], ['Im','Hae'], ['Gye','Ja'],
]);
export function geollokFor(stem){
 const branch=geollokTargets.get(stem);
 if(!branch)throw Error('Unknown day stem: '+stem);
 return {id:'geollok',profile:GEOLLOK_PROFILE,anchor:{position:'day',stem},branches:[branch]};
}

export const GEUMYEO_PROFILE='kr-geumyeo-day-stem-forward-two@1';
export function geumyeoFor(stem){
 const [start]=geollokFor(stem).branches;
 const target=branchRing[(branchRing.indexOf(start)+2)%branchRing.length];
 return {id:'geumyeo',profile:GEUMYEO_PROFILE,anchor:{position:'day',stem},branches:[target]};
}

export const HONGYEOM_PROFILE='kr-hongyeom-single-target-day-stem@1';
const hongyeomTargets=new Map([
 ['Gap','O'], ['Eul','O'], ['Byeong','In'], ['Jeong','Mi'], ['Mu','Jin'],
 ['Gi','Jin'], ['Gyeong','Sul'], ['Sin','Yu'], ['Im','Ja'], ['Gye','Sin'],
]);
export function hongyeomFor(stem){
 const branch=hongyeomTargets.get(stem);
 if(!branch)throw Error('Unknown day stem: '+stem);
 return {id:'hongyeom',profile:HONGYEOM_PROFILE,anchor:{position:'day',stem},branches:[branch]};
}

export const YANGIN_PROFILE='kr-yangin-five-yang-day-stem@1';
export const YIN_CAPPING_PROFILE='kr-yangin-yin-capping-comparison@1';
const yangStems=new Set(['Gap','Byeong','Mu','Gyeong','Im']);
export function yanginFor(stem){
 const yang=yangStems.has(stem),stage=yang?'peak':'assuming-a-role';
 const branch=branchRing.find(b=>twelveStageFor(stem,b,TWELVE_STAGES_PROFILES.fireEarth).id===stage);
 return {id:'yangin',profile:yang?YANGIN_PROFILE:YIN_CAPPING_PROFILE,
  scope:yang?'yang-marker':'yin-comparison',anchor:{position:'day',stem},branches:[branch]};
}

export const CHEONJU_PROFILE='kr-cheonju-output-stem-geollok@1';
const outputStemCycle='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' ');

export function cheonjuFor(stem){
 const index=outputStemCycle.indexOf(stem);
 if(index<0)throw Error('Unknown day stem: '+stem);
 // Each adjacent Yang/Yin pair shares a phase; advance to the next phase without changing polarity.
 const outputStem=outputStemCycle[(index+2)%outputStemCycle.length];
 return {id:'cheonju',profile:CHEONJU_PROFILE,anchor:{position:'day',stem},outputStem,branches:geollokFor(outputStem).branches};
}

export const AMROK_PROFILE='kr-amrok-geollok-six-harmony@1';
const harmonyPartner=new Map(NATAL_INTERACTION_RULES.filter(r=>r.id==='six-harmony').flatMap(({signs:[a,b]})=>[[a,b],[b,a]]));

export function amrokFor(stem){
 const [geollokBranch]=geollokFor(stem).branches;
 return {id:'amrok',profile:AMROK_PROFILE,anchor:{position:'day',stem},geollokBranch,branches:[harmonyPartner.get(geollokBranch)]};
}

export const HYEOPROK_PROFILE='kr-hyeoprok-geollok-neighbors@1';

export function hyeoprokFor(stem){
 const [geollokBranch]=geollokFor(stem).branches;
 const index=branchRing.indexOf(geollokBranch);
 const before=branchRing[(index+branchRing.length-1)%branchRing.length];
 const after=branchRing[(index+1)%branchRing.length];
 return {id:'hyeoprok',profile:HYEOPROK_PROFILE,anchor:{position:'day',stem},geollokBranch,
  neighbors:{before,after},branches:[before,after]};
}

export const BIN_PROFILE='kr-bin-opposite-yangin-or-yin-capping@1';
const clashPartner=new Map(NATAL_INTERACTION_RULES.filter(r=>r.id==='six-clash').flatMap(({signs:[a,b]})=>[[a,b],[b,a]]));

export function binFor(stem){
 const reference=yanginFor(stem);
 const [referenceBranch]=reference.branches;
 return {id:'bin',profile:BIN_PROFILE,anchor:reference.anchor,referenceBranch,referenceScope:reference.scope,
  branches:[clashPartner.get(referenceBranch)]};
}

export const GUGIN_PROFILE='kr-gugin-four-back-from-geollok@1';

export function guginFor(stem){
 const [geollokBranch]=geollokFor(stem).branches;
 const target=branchRing[(branchRing.indexOf(geollokBranch)+branchRing.length-4)%branchRing.length];
 return {id:'gugin',profile:GUGIN_PROFILE,anchor:{position:'day',stem},geollokBranch,branches:[target]};
}

export const BOKSEONG_PROFILE='kr-bokseong-day-stem-fixed@1';
const bokseongTargets=new Map([
 ['Gap','In'],['Eul','Chuk'],['Byeong','Ja'],['Jeong','Yu'],['Mu','Sin'],
 ['Gi','Mi'],['Gyeong','O'],['Sin','Sa'],['Im','Jin'],['Gye','Myo'],
]);
export function bokseongFor(stem){
 const target=bokseongTargets.get(stem);
 if(!target)throw Error('Unknown day stem: '+stem);
 return {id:'bokseong',profile:BOKSEONG_PROFILE,anchor:{position:'day',stem},branches:[target]};
}

export const CHEONGWAN_PROFILE='kr-cheongwan-day-stem-fixed@1';
const cheongwanTargets=new Map([
 ['Gap','Mi'],['Eul','Jin'],['Byeong','Sa'],['Jeong','Yu'],['Mu','Sul'],
 ['Gi','Myo'],['Gyeong','Chuk'],['Sin','Sin'],['Im','In'],['Gye','O'],
]);
export function cheongwanFor(stem){
 const target=cheongwanTargets.get(stem);
 if(!target)throw Error('Unknown day stem: '+stem);
 return {id:'cheongwan',profile:CHEONGWAN_PROFILE,anchor:{position:'day',stem},branches:[target]};
}

export const GWAN_GWI_HAKGWAN_PROFILES=Object.freeze({
 fixed:'kr-gwan-gwi-hakgwan-fixed@1',
 readingEarthHae:'kr-gwan-gwi-hakgwan-reading-earth-hae@1',
 readingEarthSin:'kr-gwan-gwi-hakgwan-reading-earth-sin@1',
});
const gwanGwiStems=['Gap','Eul','Byeong','Jeong','Mu','Gi','Gyeong','Sin','Im','Gye'];
const gwanGwiRosters=new Map([
 [GWAN_GWI_HAKGWAN_PROFILES.fixed,['Sa','Sa','Sin','Sin','Hae','Hae','In','In','Sin','Sin']],
 [GWAN_GWI_HAKGWAN_PROFILES.readingEarthHae,['Sa','Sa','Sin','Sin','Hae','Hae','In','In','In','In']],
 [GWAN_GWI_HAKGWAN_PROFILES.readingEarthSin,['Sa','Sa','Sin','Sin','Sin','Sin','In','In','In','In']],
]);
export function gwanGwiHakgwanFor(stem,profile=GWAN_GWI_HAKGWAN_PROFILES.fixed){
 const index=gwanGwiStems.indexOf(stem);
 if(index<0)throw new RangeError('Unknown day stem: '+stem);
 const roster=gwanGwiRosters.get(profile);
 if(!roster)throw new RangeError('Unknown Gwan-gwi Hakgwan profile: '+profile);
 return {id:'gwan-gwi-hakgwan',profile,anchor:{position:'day',stem},branches:[roster[index]]};
}
export const NAKJEONGGWAN_PROFILE='kr-nakjeonggwan-day-stem-fixed@1';
const nakjeonggwanTargets=new Map([
 ['Gap','Sa'],['Eul','Ja'],['Byeong','Sin'],['Jeong','Sul'],['Mu','Myo'],
 ['Gi','Sa'],['Gyeong','Ja'],['Sin','Sin'],['Im','Sul'],['Gye','Myo'],
]);
export function nakjeonggwanFor(stem){
 const target=nakjeonggwanTargets.get(stem);
 if(!target)throw Error('Unknown day stem: '+stem);
 return {id:'nakjeonggwan',profile:NAKJEONGGWAN_PROFILE,anchor:{position:'day',stem},branches:[target]};
}

function markerAtPositions(marker,branches){
 return {...marker,byPillar:Object.fromEntries(Object.entries(branches).map(([position,branch])=>
   [position,branch?{branch,match:marker.branches.includes(branch)}:null]))};
}

function markersFor(dayStem,branches){
 return [cheoneulFor(dayStem),munchangFor(dayStem),hakdangFor(dayStem),mungokFor(dayStem),taegukFor(dayStem),geollokFor(dayStem),geumyeoFor(dayStem),hongyeomFor(dayStem),yanginFor(dayStem),cheonjuFor(dayStem),amrokFor(dayStem),hyeoprokFor(dayStem),binFor(dayStem),guginFor(dayStem),bokseongFor(dayStem),cheongwanFor(dayStem),gwanGwiHakgwanFor(dayStem),nakjeonggwanFor(dayStem)].map(marker=>{
  const result=markerAtPositions(marker,branches);
  if(marker.id==='gwan-gwi-hakgwan'){
   result.comparisons=[GWAN_GWI_HAKGWAN_PROFILES.readingEarthHae,GWAN_GWI_HAKGWAN_PROFILES.readingEarthSin]
    .map(profile=>markerAtPositions(gwanGwiHakgwanFor(dayStem,profile),branches));
  }
  return result;
 });
}

/** Compare one period branch against independently confirmed natal day-stem rules. */
export function dayStemMarkerEvidenceForPeriod(dayStem,branch){
 if(!dayStem)return null;
 return markersFor(dayStem,{period:branch}).map(({byPillar,comparisons,...rule})=>({...rule,evidence:byPillar.period}));
}

export function dayStemMarkersForChart(pillars){
 const branches=Object.fromEntries(Object.entries(pillars).map(([position,pillar])=>[position,pillar?.branch??null]));
 return markersFor(pillars.day.stem,branches);
}

export function confirmedDayStemMarkersFor(agreement){
 const dayStem=agreement?.signs.day.stem.value;
 if(!dayStem)return null;
 const signs=Object.entries(agreement.signs);
 const branches=Object.fromEntries(signs.map(([position,row])=>[position,row.branch.value]));
 const positionStatus=Object.fromEntries(signs.map(([position,row])=>[position,row.branch.status]));
 return {markers:markersFor(dayStem,branches),positionStatus};
}
