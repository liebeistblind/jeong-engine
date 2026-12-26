import {isPreparedNamingStructuralConjunction} from './naming-structural-conjunction.mjs';
// Progressively choose an actual physical path,
// without presenting impossible combinations or selecting a birth chart.
const withheld=reason=>({status:'withheld',reason,mechanisms:[],referenceDays:[],sources:[],targets:[]});
const endpoint=(id,stem,branch)=>({id,stem,branch});
const endpointKey=x=>JSON.stringify([x.id,x.stem,x.branch]);
const unique=(rows,k)=>[...new Map(rows.map(x=>[k(x),x])).values()];
const roles=['eating-god-controls-seven-killings','hurting-officer-controls-seven-killings','hurting-officer-resource','direct-officer-resource','seven-killings-resource','eating-god-generates-wealth','hurting-officer-generates-wealth','wealth-generates-authority'];
function parse(key){
 try{const a=JSON.parse(key);if(!Array.isArray(a)||a.length!==8||!roles.includes(a[1])||[a[0],a[2],a[3],a[4],a[5]].some(x=>typeof x!=='string'||!x)||[a[6],a[7]].some(x=>x!==null&&typeof x!=='string'))return null;
  return {key,day:a[0],mechanism:a[1],from:endpoint(a[2],a[4],a[6]),to:endpoint(a[3],a[5],a[7])};
 }catch{return null}
}
export function prepareNamingStructuralPicker(index){
 if(!isPreparedNamingStructuralConjunction(index)||index?.status!=='prepared-naming-structural-conjunction'||!Array.isArray(index.cases)||!index.cases.length||index.cases.length>64)return withheld('invalid-candidate-domain');
 const rows=new Map();for(const c of Array.from(index.cases)){if(!c||!c.paths||typeof c.paths!=='object'||Array.isArray(c.paths)||typeof c.basis!=='string')return withheld('invalid-candidate-domain');
  for(const key of Object.keys(c.paths)){const p=parse(key);if(!p||p.day!==c.dayStem)return withheld('inconsistent-reference-day');if(!rows.has(key))rows.set(key,{...p,chartCount:0});rows.get(key).chartCount++;}
 }
 const records=[...rows.values()].map(x=>Object.freeze({...x,from:Object.freeze(x.from),to:Object.freeze(x.to)}));const mechanisms=roles.filter(m=>records.some(x=>x.mechanism===m));
 return Object.freeze({status:'prepared-naming-structural-picker',mechanisms:Object.freeze(mechanisms),choose({mechanism,day,from}={}){
  if(!mechanisms.includes(mechanism))return withheld('unknown-mechanism');
  const scoped=records.filter(x=>x.mechanism===mechanism),referenceDays=[...new Set(scoped.map(x=>x.day))];
  if(day!=null&&!referenceDays.includes(day))return withheld('invalid-reference-day');
  const dayRows=day==null?scoped:scoped.filter(x=>x.day===day);
  const sources=unique(dayRows.map(x=>x.from),endpointKey).sort((a,b)=>endpointKey(a).localeCompare(endpointKey(b)));
  if(from==null)return {status:'checked',mechanisms,referenceDays,sources,targets:[]};
  const f=endpointKey(from);if(!sources.some(x=>endpointKey(x)===f))return withheld('invalid-source');
  // Entries remain distinct by Day Stem and their actual source/target signs.
  // Even if the visual target is the same, the exact key is not merged.
  const targets=dayRows.filter(x=>endpointKey(x.from)===f).map(x=>({key:x.key,day:x.day,target:x.to,chartCount:x.chartCount})).sort((a,b)=>a.key.localeCompare(b.key));
  return {status:'checked',mechanisms,referenceDays,sources,targets};
 }});
}
