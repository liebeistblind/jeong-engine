import {chart,natalBasicsFor,tenGodFor,hiddenStemsFor} from './index.mjs';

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

/** Explicit selections are independent. A choice for A cannot select or
 * apply a symbol to B and vice versa. */
export function traditionalPartnerSymbols(birthA,birthB,{a=null,b=null}={}){
 return {a:traditionalPartnerSymbolFor(birthA,a),b:traditionalPartnerSymbolFor(birthB,b)};
}
