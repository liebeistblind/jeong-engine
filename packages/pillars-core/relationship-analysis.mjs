import {chart,natalBasicsFor,tenGodFor} from './index.mjs';
import {NATAL_INTERACTION_PROFILE,natalInteractionRulesFor} from './natal-interactions.mjs';
import {TEN_GODS_PROFILE} from './ten-gods.mjs';

import {relationshipTemperature} from './relationship-temperature.mjs';

export const RELATIONSHIP_PROFILE='jeong-interpersonal-evidence@1';
const lenses=Object.freeze({
 communication:Object.freeze({label:'Communication',prompt:'Recall one concrete exchange that went differently than intended. What did each person hear, and what wording could you try next time?'}),
 collaboration:Object.freeze({label:'Working together',prompt:'Name one task you share. Where are responsibilities unclear, and what handoff would make that easier for both people?'}),
 care:Object.freeze({label:'Care and boundaries',prompt:'Think of a recent request for help. What support was asked for, and what limit could be stated without guessing what the other person wants?'}),
});

function visiblePart(a,b,kind){
 const left=a[kind]?.[kind]??null,right=b[kind]?.[kind]??null;
 const leftStatus=a[kind+'Status'],rightStatus=b[kind+'Status'];
 const source={left,right,leftStatus,rightStatus};
 if(!left||!right)return {...source,status:'withheld',structural:[],symbolic:[]};
 const structural=[],symbolic=[];
 for(const {id,label,category} of natalInteractionRulesFor(kind,left,right)){
  if(id==='hidden-combination')continue;
  (category==='symbolic-marker'?symbolic:structural).push({id,label});
 }
 return {...source,status:structural.length||symbolic.length?'matched':'no-supported-match',
  structural,symbolic};
}

function dayRoles(a,b){
 const from=a.stem?.stem??null,target=b.stem?.stem??null;
 const role=from&&target?tenGodFor(from,target):null;
 return {status:role?'derived':'withheld',anchor:from,anchorStatus:a.stemStatus,
  target,targetStatus:b.stemStatus,role};
}

function positions(record){
 const {birthDate,birthTime,zone,dayRule,fold,birthLongitude}=record??{};
 return natalBasicsFor(chart({birthDate,birthTime,zone,dayRule,fold,birthLongitude}));
}

/** Compare confirmed visible signs from two charts; reflection prompts never alter the rules. */
export function analyzeRelationship(birthA,birthB,lens='communication'){
 if(!Object.hasOwn(lenses,lens))throw RangeError('Choose a supported relationship context.');
 const a=positions(birthA),b=positions(birthB);
 const dayA=a.find(p=>p.position==='day'),dayB=b.find(p=>p.position==='day');
 const pairs=a.flatMap(first=>b.map(second=>({
  aPosition:first.position,bPosition:second.position,
  stem:visiblePart(first,second,'stem'),branch:visiblePart(first,second,'branch'),
 })));
 return {profile:RELATIONSHIP_PROFILE,profiles:{pairs:NATAL_INTERACTION_PROFILE,roles:TEN_GODS_PROFILE},
  reflection:{id:lens,...lenses[lens]},roles:{aFromB:dayRoles(dayA,dayB),bFromA:dayRoles(dayB,dayA)},temperature:relationshipTemperature(pairs),pairs};
}
