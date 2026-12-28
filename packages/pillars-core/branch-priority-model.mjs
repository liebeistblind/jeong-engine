// Private structural research, not an empirical life-prediction model.
// A branch position is a physical slot. Retain ordinary detections and compare
// alternative exclusive-slot allocations under the stated priority hypothesis.
import {natalInteractionRulesFor} from './natal-interactions.mjs';
const positions=['year','month','day','hour'];
const valid=new Set('Ja Chuk In Myo Jin Sa O Mi Sin Yu Sul Hae'.split(' '));
const tiers=[
 ['six-clash'],
 ['three-harmony','seasonal-meeting'],
 ['mutual-punishment','self-punishment','punishment-pair','punishment-trio'],
 ['six-harmony'],
 ['six-harm','six-break']
];
const rank=id=>tiers.findIndex(row=>row.includes(id));
const cmp=(a,b)=>{for(let i=0;i<tiers.length;i++)if(a[i]!==b[i])return a[i]-b[i];return 0;};
const overlap=(a,b)=>Boolean(a.mask&b.mask);
function detect(branches){
 if(!branches||typeof branches!=='object'||positions.some(p=>branches[p]!=null&&!valid.has(branches[p])))throw new TypeError('Invalid branch roster');
 const known=positions.filter(p=>valid.has(branches[p]));
 const events=[];
 for(let mask=1;mask<16;mask++){
  const places=positions.filter((_,i)=>mask>>i&1);
  if(places.length<2||places.length>3||!places.every(p=>known.includes(p)))continue;
  const signs=places.map(p=>branches[p]);
  const adjacent=places.every((p,i)=>i===0||positions.indexOf(p)===positions.indexOf(places[i-1])+1);
  for(const rule of natalInteractionRulesFor('branch',...signs)){
   const tier=rank(rule.id),slotKey=rule.id+'/'+places.join('/'),id=rule.id+'/'+places.map((p,i)=>p+':'+signs[i]).join('/');
   events.push({id,slotKey,rule:rule.id,positions:places,signs,mask,adjacent,tier:tier<0?null:tier,phase:rule.associatedPhase});
  }
 }
 return {events,unknownPositions:positions.filter(p=>!known.includes(p))};
}
function allocations(events,mode){
 // Disjoint physical positions only. Preserve *all* optima, not one tie-break.
 const edges=events.filter(e=>e.tier!==null&&(mode==='all'||e.adjacent));
 const memo=new Map();
 function solve(free){
  if(!free)return {vector:[0,0,0,0,0],assignments:[[]]};
  if(memo.has(free))return memo.get(free);
  const slot=free&-free,base=solve(free^slot);
  let best=base.vector,options=base.assignments;
  for(const edge of edges)if((edge.mask&slot)&&(edge.mask&free)===edge.mask){
   const child=solve(free^edge.mask),v=[...child.vector];v[edge.tier]++;
   const c=cmp(v,best);
   const add=child.assignments.map(a=>[edge.id,...a].sort());
   if(c>0){best=v;options=add;}else if(c===0){options=[...options,...add];}
  }
  const result={vector:[...best],assignments:[...new Map(options.map(a=>[JSON.stringify(a),a])).values()]};
  memo.set(free,result);return result;
 }
 const opt=solve(15);
 const selectedIds=new Set(opt.assignments.flat());
 return {...opt,selectedIds};
}
export function branchPriorityModel(branches){
 const {events,unknownPositions}=detect(branches);
 const complete=unknownPositions.length===0;
 function describe(mode){
  if(!complete)return {status:'withheld',priorityVector:null,assignments:null,rows:events.map(e=>({id:e.id,state:'withheld'}))};
  const result=allocations(events,mode),byId=new Map(events.map(e=>[e.id,e]));
  const rows=events.map(e=>{
   const eligible=e.tier!==null&&(mode==='all'||e.adjacent);
   const matching=eligible?result.assignments.filter(a=>a.includes(e.id)):[];
   const rivals=events.filter(c=>c.id!==e.id&&c.tier!==null&&(mode==='all'||c.adjacent)&&overlap(e,c));
   // A higher-tier overlap in every optimum is stronger evidence than merely
   // being absent from the optimum. Keep its alternative physical witnesses.
   const higherOverlaps=eligible?result.assignments.map(a=>a.map(id=>byId.get(id)).filter(c=>c.id!==e.id&&overlap(e,c)&&c.tier<e.tier).map(c=>c.id)):[];
   const higherUnavoidable=higherOverlaps.length>0&&higherOverlaps.every(a=>a.length>0);
   return {id:e.id,state:!eligible?(e.tier===null?'outside-ranked-policy':'outside-adjacent-model'):matching.length===result.assignments.length?'in-every-optimum':matching.length?'in-some-optima':'in-no-optimum',
    matchingAllocations:matching.length,rivalIds:rivals.map(c=>c.id),higherOverlapEveryOptimum:higherUnavoidable,
    higherOverlapAlternatives:[...new Map(higherOverlaps.filter(a=>a.length).map(a=>[JSON.stringify(a),a])).values()]};
  });
  return {status:'modeled',priorityVector:result.vector,assignments:result.assignments,rows};
 }
 return {schema:'kr-branch-priority-exclusivity-research@1',complete,unknownPositions,events,
  direct:describe('direct'),all:describe('all'),
  actualEffect:'not-established',scope:'Lexicographic priority hypothesis; one physical position per allocated relation. Detected relations are not deleted. No automatic transformation, suppression, personality or real-life effect.'};
}
// An exact condition is required to hold within ONE optimum, never by mixing
// distinct possible assignments or different whole birth chart candidates.
export function queryBranchPriority(domain,ids,mode='all'){
 if(!Array.isArray(domain)||!domain.length||!['all','direct'].includes(mode)||!Array.isArray(ids)||!ids.length||ids.length>4||ids.some(i=>typeof i!=='string')||new Set(ids).size!==ids.length)return {status:'withheld',reason:'invalid-domain-or-query'};
 if(domain.some(r=>typeof r.signature!=='string'||!r.graph?.[mode])||new Set(domain.map(r=>r.signature)).size!==domain.length)return {status:'withheld',reason:'invalid-or-duplicate-candidate'};
 const classification=conditions=>{
  const possible=[],excluded=[],withheld=[];
  for(const row of domain){
   const a=row.graph[mode];
   if(a.status!=='modeled')withheld.push(row.signature);
   else if(a.assignments.some(one=>conditions.every(id=>one.includes(id))))possible.push(row.signature);
   else excluded.push(row.signature);
  }
  return {possible,excluded,withheld};
 };
 const individual=ids.map(id=>({id,...classification([id])})),joint=classification(ids);
 let minimalConflict=null;
 if(!joint.possible.length&&!joint.withheld.length&&individual.every(x=>x.possible.length)){
  for(let count=2;count<=ids.length&&!minimalConflict;count++)for(let mask=1;mask<(1<<ids.length);mask++){
   const selection=ids.filter((_,i)=>mask>>i&1);
   if(selection.length===count&&!classification(selection).possible.length){minimalConflict=selection;break;}
  }
 }
 return {status:joint.withheld.length?'incomplete':'checked',individual,joint,minimalConflict,countsAreProbabilities:false};
}
