import {natalInteractionRulesFor} from './natal-interactions.mjs';
const positions=['year','month','day','hour'];
const maskOf=e=>e.participants.reduce((m,p)=>m|(1<<positions.indexOf(p.position)),0);
const key=e=>e.participants.map(p=>p.position).join('/')+'/'+e.associatedPhase;
export function enumerateStemAllocations(edges){
 let best=-1,assignments=[];
 for(let selection=0;selection<(1<<edges.length);selection++){
  let occupied=0,chosen=[],valid=true;
  for(let i=0;i<edges.length;i++)if(selection&(1<<i)){
   const e=edges[i];
   if(occupied&e.mask){valid=false;break;}
   occupied|=e.mask;chosen.push(e.id);
  }
  if(!valid)continue;
  if(chosen.length>best){best=chosen.length;assignments=[];}
  if(chosen.length===best)assignments.push(chosen);
 }
 return {size:best,assignments};
}
export function stemAllocationGraph(pillars){
 const known=positions.filter(position=>pillars[position]?.stem);
 const unknownPositions=positions.filter(position=>!known.includes(position));
 const events=[];
 for(let i=0;i<known.length;i++)for(let j=i+1;j<known.length;j++){
  const a=known[i],b=known[j],participants=[a,b].map(position=>({position,sign:pillars[position].stem}));
  for(const rule of natalInteractionRulesFor('stem',...participants.map(p=>p.sign)))events.push({...rule,participants,adjacent:positions.indexOf(b)-positions.indexOf(a)===1});
 }
 const detected={events,unknownPositions};
 const clash=detected.events.filter(e=>e.id==='stem-clash');
 const contacts=detected.events.filter(e=>e.id==='stem-combination').map(e=>{
  const mask=maskOf(e);
  return {id:key(e),positions:e.participants.map(p=>p.position),signs:e.participants.map(p=>p.sign),phase:e.associatedPhase,adjacent:e.adjacent,mask,
   coexistingClashes:clash.filter(c=>maskOf(c)&mask).map(c=>({positions:c.participants.map(p=>p.position),signs:c.participants.map(p=>p.sign)}))};
 });
 const direct=enumerateStemAllocations(contacts.filter(e=>e.adjacent)),all=enumerateStemAllocations(contacts);
 const status=(id,assignment)=>assignment.assignments.every(a=>a.includes(id))?'indispensable-in-model':assignment.assignments.some(a=>a.includes(id))?'alternative-in-model':'absent-in-optimal-model';
 const edges=contacts.map(e=>({...e,competesWith:contacts.filter(c=>c.id!==e.id&&(c.mask&e.mask)).map(c=>c.id),
  adjacencyOnly:e.adjacent?status(e.id,direct):'outside-adjacent-only-model',allContacts:status(e.id,all),
  actualEffect:'conditional-unresolved'}));
 return {schema:'kr-natal-stem-allocation-beta@1',complete:detected.unknownPositions.length===0,scope:detected.unknownPositions.length?'visible-stems-only':'complete-four-stems',
   unknownPositions:detected.unknownPositions,edges,direct,all,hasCompetition:edges.some(e=>e.competesWith.length),
   boundary:'Optimal allocation within observed stems only. One-position capacity is a proposed hypothesis, not proof of binding, transformation or clash priority.'};
}

/** Joint feasibility is evaluated within one allocation of one whole chart. */
export function jointStemAllocation(domain,ids,{model='all'}={}){
 if(!['all','direct'].includes(model)||!Array.isArray(ids)||!ids.length||ids.some(id=>typeof id!=='string')||new Set(ids).size!==ids.length)throw Error('Invalid allocation query.');
 const rows=domain.candidates??[{signature:'recorded-birth-chart',graph:domain.baseline}];
 const summary=(required)=>{
  const partitions={possible:[],excluded:[],withheld:[]};
  for(const {signature,graph} of rows){
   const possible=graph[model].assignments.some(a=>required.every(id=>a.includes(id)));
   // A partial observed optimum does not determine the optimum of an unobserved whole chart.
   const bucket=!graph.complete?'withheld':possible?'possible':'excluded';
   partitions[bucket].push(signature);
  }
  return partitions;
 };
 return {model,status:rows.length===0?'withheld':rows.some(r=>!r.graph.complete)?'incomplete':'checked',expected:rows.length,individual:ids.map(id=>({id,...summary([id])})),joint:summary(ids),scope:'Same optimal allocation in the same complete candidate chart; incomplete positions remain withheld.'};
}
