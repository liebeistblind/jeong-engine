// Directed Five-Phase mechanisms with physical witnesses; no strength grade, useful-element ranking or predicted outcome.
import {classifyTenGod} from './ten-gods.mjs';
export const NATAL_BALANCE_ROUTE_PROFILE='jeong-natal-conditional-elemental-routes@1';
const positions=['year','month','day','hour'];
const families=new Map([
 ['same-phase','peer'],['day-generates-target','output'],['day-restrains-target','wealth'],['target-restrains-day','authority'],['target-generates-day','resource']
]);
export function balanceRoleFamily(relation){return families.get(relation)??null;}
const definitions=[
 {id:'resource-expression',from:'resource',to:'output',via:'day',relation:'generates-through-day'},
 {id:'wealth-resource',from:'wealth',to:'resource',via:null,relation:'restrains'},
 {id:'peer-expression',from:'peer',to:'output',via:null,relation:'generates'},
 {id:'authority-peer',from:'authority',to:'peer',via:null,relation:'restrains'}
];
const states=['confirmed','checked-absent','withheld'];
export function routeEvidenceState(statesIn){
 if(!Array.isArray(statesIn)||!statesIn.length||statesIn.some(s=>!states.includes(s)))throw TypeError('Expected evidence states');
 return statesIn.includes('checked-absent')?'checked-absent':statesIn.every(s=>s==='confirmed')?'confirmed':'withheld';
}
function witness(anchor,record,position,axis,branch=null){
 const role=classifyTenGod(anchor,record);
 return {position,axis,branch,slot:axis==='stem'?'visible':record.role,stem:record.stem,phase:record.element,polarity:record.polarity,tenGod:role.id,relation:role.relation,family:balanceRoleFamily(role.relation)};
}
const identity=w=>w.position+'/'+w.axis+'/'+w.slot;
function bucket(slots,witnesses,family){
 const witnessIds=slots.flatMap(x=>x.witnessIds??[]).filter(id=>witnesses[id].family===family);
 const withheld=slots.filter(x=>x.state==='withheld').map(({position,axis})=>({position,axis}));
 return {state:witnessIds.length?'confirmed':withheld.length?'withheld':'checked-absent',witnessIds,withheld};
}
export function balanceRoutesFromBasics(rows,support){
 const byPosition=new Map(rows.map(x=>[x.position,x]));
 const anchor=byPosition.get('day')?.stem??null;
 // Reuse the existing conditional mask exactly. A known solar-term-minute
 // still has nominal natalBasics, but withheld branch rosters may not enter.
 const masked=new Map([support.month,support.day,...support.surrounding].map(x=>[x.position+'/'+x.axis,x.state==='withheld']));
 const slots=[],witnesses={};
 const ids=records=>records.map(w=>{const id=identity(w);witnesses[id]=w;return id;});
 for(const position of positions){
  const row=byPosition.get(position);
  if(position!=='day'){
   const ok=Boolean(anchor&&row?.stem&&masked.get(position+'/stem')===false);
   slots.push({position,axis:'stem',state:ok?'checked':'withheld',witnessIds:ok?ids([witness(anchor,row.stem,position,'stem')]):null});
  }
  const ok=Boolean(anchor&&row?.branch&&Array.isArray(row.hiddenStems)&&masked.get(position+'/branch')===false);
  slots.push({position,axis:'branch',state:ok?'checked':'withheld',witnessIds:ok?ids(row.hiddenStems.map(x=>witness(anchor,x,position,'branch',row.branch.branch))):null});
 }
 const visible=slots.filter(s=>s.axis==='stem'),hidden=slots.filter(s=>s.axis==='branch');
 const roles=Object.fromEntries([...families.values()].map(f=>[f,{
  ...bucket(slots,witnesses,f),visible:bucket(visible,witnesses,f),hidden:bucket(hidden,witnesses,f)
 }]));
 const roots=roles.peer.hidden.witnessIds.map(id=>({id,relation:witnesses[id].stem===anchor?.stem?'same-stem':'same-phase'}));
 const routes=definitions.map(def=>{
  const from=roles[def.from],to=roles[def.to];
  // The pair references one observed chart, never different possible charts.
  // Families identify the direction; exact phase and polarity stay in witnesses.
  return {id:def.id,fromFamily:def.from,toFamily:def.to,via:def.via,relation:def.relation,
   state:anchor?routeEvidenceState([from.state,to.state]):'withheld',
   conditions:[{family:def.from,state:from.state},{family:def.to,state:to.state}],
   pairs:from.witnessIds.flatMap(a=>to.witnessIds.map(b=>[a,b]))};
 });
 return {profile:NATAL_BALANCE_ROUTE_PROFILE,anchor:anchor?{stem:anchor.stem,phase:anchor.element}:null,support,witnesses,slots,roles,roots,routes};
}
