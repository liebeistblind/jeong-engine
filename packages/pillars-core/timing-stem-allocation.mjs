import {natalInteractionRulesFor} from './natal-interactions.mjs';
const natal=['year','month','day','hour'],periods=['daeun','seun','wolun','ilun'],positions=[...natal,...periods];
const stems=new Set(['Gap','Eul','Byeong','Jeong','Mu','Gi','Gyeong','Sin','Im','Gye']);
const models=['natal','cross','all'];
const branchNames=['Ja','Chuk','In','Myo','Jin','Sa','O','Mi','Sin','Yu','Sul','Hae'];
const stemNames=[...stems];
const trusted=new WeakSet();
function freezeTree(value){if(value&&typeof value==='object'&&!Object.isFrozen(value)){for(const x of Object.values(value))freezeTree(x);Object.freeze(value);}return value;}
export const TIMING_STEM_ALLOCATION_PROFILE='kr-timed-stem-allocation-beta@1';
const bit=i=>1<<i;
const idFor=(a,b,phase)=>`${a}/${b}/${phase}`;
const withheld=reason=>({profile:TIMING_STEM_ALLOCATION_PROFILE,status:'withheld',reason,candidates:[]});

/** Physical capacity model. Each accepted contact consumes exactly two slots.
 * All equally maximal allocations are retained, never a selected winner. */
export function maximumPhysicalStemAssignments(nodes,edges){
 if(!Array.isArray(edges)||!Array.isArray(nodes)||nodes.length>8||new Set(nodes).size!==nodes.length||nodes.some(p=>!positions.includes(p)))throw RangeError('Invalid physical positions');
 const idx=new Map(nodes.map((p,i)=>[p,i])),incident=nodes.map(()=>[]),ids=new Set(),pairs=new Set();
 for(const e of edges){
  const [p,q]=e?.positions??[],i=idx.get(p),j=idx.get(q),pair=[i,j].sort((a,b)=>a-b).join('/');
  if(!Array.isArray(e?.positions)||e.positions.length!==2||i===undefined||j===undefined||i===j||typeof e.id!=='string'||ids.has(e.id)||pairs.has(pair))throw RangeError('Invalid physical contact');
  ids.add(e.id);pairs.add(pair);incident[i].push([j,e.id]);incident[j].push([i,e.id]);
 }
 const memo=new Map([[0,{size:0,assignments:[[]]}]]);
 function solve(mask){
  if(memo.has(mask))return memo.get(mask);
  const i=31-Math.clz32(mask&-mask),reduced=mask&~bit(i),skip=solve(reduced);
  let size=skip.size,assignments=skip.assignments.slice();
  for(const [j,id] of incident[i]){
   if(!(reduced&bit(j)))continue;
   const next=solve(reduced&~bit(j)),value=next.size+1;
   if(value<size)continue;
   if(value>size){size=value;assignments=[];}
   assignments.push(...next.assignments.map(row=>[id,...row].sort()));
  }
  assignments.sort((a,b)=>a.join('|').localeCompare(b.join('|')));
  const result={size,assignments};memo.set(mask,result);return result;
 }
 return solve((1<<nodes.length)-1);
}
function graph(known,model){
 const nodes=positions.filter(p=>known[p]&&(model!=='natal'||natal.includes(p)));
 const contacts=[];
 for(let i=0;i<nodes.length;i++)for(let j=i+1;j<nodes.length;j++){
  const a=nodes[i],b=nodes[j],bothNatal=natal.includes(a)&&natal.includes(b),bothPeriod=periods.includes(a)&&periods.includes(b);
  if(model==='cross'&&bothPeriod)continue;
  const rule=natalInteractionRulesFor('stem',known[a],known[b]).find(r=>r.id==='stem-combination');
  if(rule)contacts.push({id:idFor(a,b,rule.associatedPhase),positions:[a,b],signs:[known[a],known[b]],phase:rule.associatedPhase,scope:bothNatal?'natal':bothPeriod?'period':'cross'});
 }
 const maximum=maximumPhysicalStemAssignments(nodes,contacts);
 const includes=(a,e)=>a.includes(e.id);
 return {maximum,contacts:contacts.map(e=>({...e,competesWith:contacts.filter(c=>c.id!==e.id&&c.positions.some(p=>e.positions.includes(p))).map(c=>c.id),
  allocationStatus:maximum.assignments.every(a=>includes(a,e))?'indispensable-in-model':maximum.assignments.some(a=>includes(a,e))?'alternative-in-model':'absent-in-optimal-model'}))};
}
/** A complete physical birth-candidate roster and explicit period partition.
 * Passing an unobserved active period as absent is forbidden; that choice belongs
 * to the verified calendar adapter. The result does not choose any candidate. */
export function prepareTimingStemAllocation({charts,observed,unavailable,inactive=[],observationUtc,timeMode}={}){
 if(!Array.isArray(charts)||!charts.length||charts.length>64)return withheld('whole-candidate-basis-required');
 if(!observed||!Array.isArray(unavailable)||!Array.isArray(inactive)||typeof observationUtc!=='string'||!Number.isFinite(Date.parse(observationUtc))||typeof timeMode!=='string')return withheld('invalid-period-basis');
 const partition=[...Object.keys(observed),...unavailable,...inactive];
 if(partition.length!==periods.length||new Set(partition).size!==periods.length||partition.some(p=>!periods.includes(p))||Object.values(observed).some(s=>!stems.has(s)))return withheld('invalid-period-partition');
 const seen=new Set(),candidates=[];
 for(const c of charts){
  if(natal.some(p=>{const x=c?.[p];return !stems.has(x?.stem)||!branchNames.includes(x?.branch)||x.pillar!==`${x.stem} ${x.branch}`||stemNames.indexOf(x.stem)%2!==branchNames.indexOf(x.branch)%2;}))return withheld('invalid-whole-candidate');
  const signature=natal.map(p=>c[p].pillar).join('|');if(seen.has(signature))return withheld('duplicate-whole-candidate');seen.add(signature);
  const n=Object.fromEntries(natal.map(p=>[p,c[p].stem])),known={...n,...observed};
  candidates.push({signature,known,natal:graph(n,'natal'),cross:graph(known,'cross'),all:graph(known,'all')});
 }
 const catalog=Object.fromEntries(models.map(m=>[m,[...new Map(candidates.flatMap(c=>c[m].contacts).map(e=>[e.id,{id:e.id,positions:e.positions,phase:e.phase,scope:e.scope}])).values()]]));
 const result=freezeTree({profile:TIMING_STEM_ALLOCATION_PROFILE,status:'checked-model',observationUtc,timeMode,observed:{...observed},unavailable:[...unavailable],inactive:[...inactive],candidates,catalog,
  scope:unavailable.length?'checked-stems-only':'all-active-stems-checked',actualEffect:'unestablished'});trusted.add(result);return result;
}
/** One optimal matching of one whole chart. Scope-limited results are explicitly
 * distinct from whole-active-period feasibility; absent period is not unknown. */
export function queryTimingStemAllocation(view,ids,{model='cross'}={}){
 if(!models.includes(model)||!Array.isArray(ids)||ids.length<1||ids.length>4||new Set(ids).size!==ids.length||ids.some(id=>typeof id!=='string'))throw RangeError('Choose distinct contact identifiers');
 if(!trusted.has(view))return {status:'withheld',rows:[]};
 if(ids.some(id=>!view.catalog[model].some(e=>e.id===id)))return {status:'withheld',reason:'unobserved-contact',rows:[]};
 const rows=view.candidates.map(c=>{
  const assignments=c[model].maximum.assignments,possible=wanted=>assignments.some(a=>wanted.every(id=>a.includes(id)));
  const individual=ids.map(id=>possible([id])),joint=possible(ids);
  return {signature:c.signature,individual,joint,whole:model==='natal'||!view.unavailable.length?(joint?'possible':'excluded'):'withheld'};
 });
 return {status:'checked-model',model,ids:[...ids],rows,candidateCount:rows.length,
  checkedIndividual:ids.map((id,i)=>({id,count:rows.filter(row=>row.individual[i]).length})),checkedJoint:rows.filter(row=>row.joint).length,
  whole:{possible:rows.filter(r=>r.whole==='possible').length,excluded:rows.filter(r=>r.whole==='excluded').length,withheld:rows.filter(r=>r.whole==='withheld').length}};
}
