import {chart,natalBasicsFor,tenGodFor,hiddenStemsFor,natalClockCoverageFor} from './index.mjs';

export const TRADITIONAL_PARTNER_SYMBOL_PROFILE='jeong-optional-classical-partner-symbol@1';
const familyRelation=new Map([['wealth','day-restrains-target'],['authority','target-restrains-day']]);

/** Show selected historical symbol evidence inside one chart. The caller
 * must select the family; a personal identity or the other chart is not
 * part of this rule. A Day branch is a distinct positional observation. */
export function traditionalPartnerSymbolFor(birth,family=null){
 if(family===null)return null;
 if(!familyRelation.has(family))throw RangeError('Select Wealth or Authority, or leave the historical comparison off.');
 const wanted=familyRelation.get(family);
 const {birthDate,birthTime,zone,dayRule,fold,birthLongitude}=birth??{};
 const positions=natalBasicsFor(chart({birthDate,birthTime,zone,dayRule,fold,birthLongitude}));
 const day=positions.find(x=>x.position==='day');
 const dayStem=day.stem?.stem??null;
 const witness=(sign,anchor,stem)=>{
  if(!sign||!dayStem||!stem)return {status:'unconfirmed',sign:sign??null,role:null};
  const role=tenGodFor(dayStem,stem);
  const matched=role.relation===wanted;
  return {status:matched?'matched':'different-family',sign,role:{id:role.id,label:role.label,stem,branch:anchor}};
 };
 const evidence=positions.map(({position,stem,branch})=>{
  const branchSign=branch?.branch??null;
  const principal=branchSign?hiddenStemsFor(branchSign).find(slot=>slot.role==='principal')?.stem:null;
  return {position,visible:position==='day'?{status:'reference-only',sign:dayStem,role:null}:
   witness(stem?.stem,null,stem?.stem),
   principal:witness(branchSign,branchSign,principal)};
 });
 const available=evidence.flatMap(row=>[row.visible,row.principal]).filter(row=>row.status!=='reference-only');
 return {profile:TRADITIONAL_PARTNER_SYMBOL_PROFILE,family,dayStem,
  dayBranch:{status:day.branchStatus,sign:day.branch?.branch??null},evidence,
  coverage:available.every(row=>row.status==='unconfirmed')?'unresolved':
   available.some(row=>row.status==='unconfirmed')?'partial':'fully-checked'};
}

/** Unconfirmed Hour symbols conditioned on complete modeled birth charts.
 * Never combine a possible Day Stem with an Hour from another candidate. */
export function possibleHourPartnerSymbolsFor(birth,family){
 if(!familyRelation.has(family))throw RangeError('Select Wealth or Authority for the conditional comparison.');
 const {birthDate,birthTime,zone,dayRule,fold,birthLongitude}=birth??{};
 if(birthTime)return null;
 const input={birthDate,zone,dayRule,birthLongitude};
 const baseline=natalBasicsFor(chart({...input,birthTime,fold}));
 const {charts,clockBasis}=natalClockCoverageFor(input);
 const shared={family,clockBasis};
 if(!charts.length)return {...shared,status:'withheld',reason:'no-supported-clock',options:[]};
 if(baseline.some(({position,stem,branch})=>charts.some(option=>
  (stem&&stem.stem!==option[position]?.stem)||(branch&&branch.branch!==option[position]?.branch))))
  return {...shared,status:'withheld',reason:'confirmed-signs-would-change',options:[]};
 const wanted=familyRelation.get(family),options=new Map();
 for(const {day,hour} of charts){
  const key=JSON.stringify([day.stem,hour.pillar]);
  if(options.has(key))continue;
  const principal=hiddenStemsFor(hour.branch).find(slot=>slot.role==='principal')?.stem;
  if(!principal)return {...shared,status:'withheld',reason:'unsupported-hour-roster',options:[]};
  const placements=[['visible',hour.stem],['principal',principal]].map(([slot,stem])=>{
   const role=tenGodFor(day.stem,stem);
   return {slot,stem,roleId:role.id,label:role.label,matched:role.relation===wanted};
  });
  options.set(key,{dayStem:day.stem,hour:hour.pillar,placements});
 }
 return {...shared,status:'conditional',options:[...options.values()]};
}

/** Explicit selections are independent. A choice for A cannot select or
 * apply a symbol to B and vice versa. */
export function traditionalPartnerSymbols(birthA,birthB,{a=null,b=null}={}){
 return {a:traditionalPartnerSymbolFor(birthA,a),b:traditionalPartnerSymbolFor(birthB,b)};
}
