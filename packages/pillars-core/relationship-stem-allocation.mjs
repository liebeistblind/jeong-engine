import {chart,civilClockAt,natalClockCoverageFor,birthSolarMinuteBoundary} from './index.mjs';
import {natalInteractionRulesFor} from './natal-interactions.mjs';
import {maximumDisjointPhysicalAssignments} from './physical-stem-matching.mjs';
const positions=['year','month','day','hour'],roster=['A','B'].flatMap(person=>positions.map(p=>person+'/'+p)),models=['cross','within','joint'],DAY=86400000,HOUR=3600000;
const signature=p=>positions.map(k=>p[k].pillar).join('|');const trusted=new WeakSet();
const freeze=x=>{if(x&&typeof x==='object'&&!Object.isFrozen(x)){for(const v of Object.values(x))freeze(v);Object.freeze(x);}return x;};
const localKey=(wall,rule)=>[Math.floor((wall+(rule==='late-rat'?HOUR:0))/DAY),Math.floor((wall+HOUR)/(2*HOUR))];
function domain(birth){
 const {birthDate,birthTime,zone,dayRule,fold,birthLongitude}=birth,input={birthDate,birthTime,zone,dayRule,fold,birthLongitude},r=chart(input);
 if(!birthTime)return {status:'checked',charts:natalClockCoverageFor(input).charts};
 const c=r.birthClock,start=Date.parse(c.utc),last=start+59999;if(c.status!=='resolved'||!Number.isSafeInteger(start)||!Number.isSafeInteger(c.pillarWall)||birthSolarMinuteBoundary(c))return {status:'withheld',reason:'recorded-minute-chart-unverified'};
 const end=civilClockAt(last,c.zone);if(end.date!==c.civilDate||end.time.slice(0,5)!==c.civilTime||end.offsetSeconds!==c.utcOffsetSeconds||JSON.stringify(localKey(c.pillarWall,r.dayRule))!==JSON.stringify(localKey(c.pillarWall+59999,r.dayRule)))return {status:'withheld',reason:'recorded-minute-chart-unverified'};
 return {status:'checked',charts:[r.pillars]};
}
// Strict physical ordering preserves the established witness/catalog order.
const slotOrder=new Map(roster.map((slot,i)=>[slot,i]));
const compareContact=(a,b)=>slotOrder.get(a.positions[0])-slotOrder.get(b.positions[0])||slotOrder.get(a.positions[1])-slotOrder.get(b.positions[1]);
const nodesFor=(person,p)=>positions.map(position=>({slot:person+'/'+position,person,stem:p[position].stem}));
function contact(x,y){
 const rule=natalInteractionRulesFor('stem',x.stem,y.stem).find(r=>r.id==='stem-combination');if(!rule)return null;
 return {id:x.slot+'~'+y.slot+'/'+rule.associatedPhase,positions:[x.slot,y.slot],signs:[x.stem,y.stem],phase:rule.associatedPhase,scope:x.person===y.person?x.person:'cross'};
}
function scopedGraph(contacts,maximum){
 return {maximum,contacts:contacts.map(e=>({...e,competesWith:contacts.filter(x=>x.id!==e.id&&x.positions.some(p=>e.positions.includes(p))).map(x=>x.id),status:maximum.assignments.every(a=>a.includes(e.id))?'indispensable-in-model':maximum.assignments.some(a=>a.includes(e.id))?'alternative-in-model':'absent-in-optimal-model'}))};
}
function cachedWithin(cache,person,p){
 const k=person+'/'+signature(p);if(cache.has(k))return cache.get(k);
 const nodes=nodesFor(person,p),contacts=[];
 for(let i=0;i<nodes.length;i++)for(let j=i+1;j<nodes.length;j++){const found=contact(nodes[i],nodes[j]);if(found)contacts.push(found);}
 const maximum=maximumDisjointPhysicalAssignments(nodes.map(x=>x.slot),contacts,roster),result=scopedGraph(contacts,maximum);
 cache.set(k,{raw:contacts,graph:result});return cache.get(k);
}
function graphs(a,b,cache){
 const A=cachedWithin(cache,'A',a),B=cachedWithin(cache,'B',b),contacts=[];
 for(const x of nodesFor('A',a))for(const y of nodesFor('B',b)){const found=contact(x,y);if(found)contacts.push(found);}
 const cross=scopedGraph(contacts,maximumDisjointPhysicalAssignments(roster,contacts,roster));
 // Independent within-person maximum matchings combine exactly: each roster
 // is disjoint, so no within-person matching can compete with the other.
 const withinAssignments=A.graph.maximum.assignments.flatMap(x=>B.graph.maximum.assignments.map(y=>[...x,...y].sort()));
 withinAssignments.sort((x,y)=>x.join('|').localeCompare(y.join('|')));
 const within={maximum:{size:A.graph.maximum.size+B.graph.maximum.size,assignments:withinAssignments},contacts:[...A.graph.contacts,...B.graph.contacts]};
 const jointContacts=[...A.raw,...B.raw,...contacts].sort(compareContact);
 const joint=scopedGraph(jointContacts,maximumDisjointPhysicalAssignments(roster,jointContacts,roster));
 return {cross,within,joint};
}
/** A/B complete physical birth candidate pairs; no assumption about gender,
 * relationship lens, compatibility score, binding or real relationship outcome. */
export function relationshipStemAllocationFor(birthA,birthB){
 const a=domain(birthA),b=domain(birthB);if(a.status!=='checked'||b.status!=='checked')return {status:'withheld',reason:{A:a.reason??null,B:b.reason??null},rows:[]};
 if(!a.charts.length||!b.charts.length||a.charts.length>64||b.charts.length>64)return {status:'withheld',reason:'complete-candidate-domain-required',rows:[]};
 const cache=new Map(),rows=[];for(const x of a.charts)for(const y of b.charts)rows.push({a:signature(x),b:signature(y),...graphs(x,y,cache)});
 const catalog=Object.fromEntries(models.map(model=>[model,[...new Map(rows.flatMap(r=>r[model].contacts).map(e=>[e.id,{id:e.id,positions:e.positions,phase:e.phase,scope:e.scope}])).values()]]));
 const result=freeze({profile:'kr-relationship-stem-allocation-beta@1',status:'checked-model',coverageA:a.charts.length,coverageB:b.charts.length,rows,catalog,scope:'One physical stem per proposed maximum assignment of one A/B whole-chart pair, no selected missing clock or actual outcome.'});trusted.add(result);return result;
}
export function queryRelationshipStemAllocation(view,ids,{model='joint'}={}){
 if(!trusted.has(view))return {status:'withheld',reason:'trusted-view-required',rows:[]};
 if(!models.includes(model)||!Array.isArray(ids)||!ids.length||ids.length>4||new Set(ids).size!==ids.length)throw RangeError('Choose distinct observed contacts');
 if(ids.some(id=>!view.catalog[model].some(e=>e.id===id)))return {status:'withheld',reason:'contact-not-observed-in-model',rows:[]};
 const rows=view.rows.map(r=>{const g=r[model],match=x=>g.maximum.assignments.some(a=>x.every(id=>a.includes(id)));const individual=ids.map(id=>match([id])),joint=match(ids);const separate=ids.filter(id=>view.catalog.joint.find(e=>e.id===id)?.scope==='cross'),internal=ids.filter(id=>!separate.includes(id));const separateJoint=r.cross.maximum.assignments.some(a=>separate.every(id=>a.includes(id)))&&r.within.maximum.assignments.some(a=>internal.every(id=>a.includes(id)));return {a:r.a,b:r.b,individual,joint,separateJoint};});
 return {status:'checked-model',model,ids:[...ids],candidatePairs:rows.length,individual:ids.map((id,i)=>({id,count:rows.filter(r=>r.individual[i]).length})),joint:rows.filter(r=>r.joint).length,separateJoint:rows.filter(r=>r.separateJoint).length,rows};
}
