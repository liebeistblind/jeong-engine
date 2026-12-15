export const TIMING_OUTLOOK_PROFILE='jeong-observed-period-outlook@2';

const levels=['daeun','seun','wolun','ilun'];
const slots=['visible','principal'];
const themes=Object.freeze({
 'same-phase':{id:'shared-capacity',label:'Shared capacity and boundaries',opportunity:'Similar skills may make it easier to share the work.',caution:'Check for overlapping responsibilities or competition for the same resource.'},
 'day-generates-target':{id:'output',label:'Making and communicating',opportunity:'Existing knowledge may be easier to put to work or explain.',caution:'Consider whether the work can be sustained before taking on more.'},
 'day-restrains-target':{id:'allocation',label:'Choices about time and resources',opportunity:'A clear priority may help turn available resources into a concrete result.',caution:'Check what the decision would cost and which commitments it would displace.'},
 'target-restrains-day':{id:'constraints',label:'Expectations and limits',opportunity:'A clear rule or deadline may make the next step easier to choose.',caution:'Distinguish useful structure from pressure that exceeds the available capacity.'},
 'target-generates-day':{id:'support',label:'Preparation and support',opportunity:'Advice, tools or preparation may make independent action easier.',caution:'Check whether the support is accessible and whether it creates an unnecessary dependency.'},
});
const horizon={
 daeun:'A longer background to compare across several years.',
 seun:'A theme to watch over the current solar year.',
 wolun:'A nearer-term emphasis within the current solar month.',
 ilun:'A short-lived cue at this selected observation, not a description of the whole day.',
};
const coordination=new Set(['stem-combination','six-harmony','half-combination']);
const adjustment=new Set(['stem-clash','six-clash','six-harm','six-break','mutual-punishment','self-punishment','punishment-pair']);

export function timingCueLane(ruleId){
 return coordination.has(ruleId)?'coordination':adjustment.has(ruleId)?'adjustment':'other';
}

function structuralChecks(positions){
 if(!positions)return null;
 const groups={coordination:[],adjustment:[],other:[]};
 let checked=0,withheld=0;
 for(const [position,axes] of Object.entries(positions))for(const [axis,row] of Object.entries(axes)){
  if(row.status==='ambiguous'||row.status==='unknown'){withheld++;continue;}
  checked++;
  for(const m of row.matches){
   const group=timingCueLane(m.id);
   groups[group].push({position,axis,natal:row.natal,observed:row.observed,id:m.id,label:m.label,category:m.category});
  }
 }
 const locations=new Map();
 for(const lane of ['coordination','adjustment'])for(const {position,axis,natal,observed,id,label} of groups[lane]){
  const key=[position,axis,natal,observed].join(':');
  const location=locations.get(key)??{position,axis,natal,observed,coordination:[],adjustment:[]};
  location[lane].push({id,label});
  locations.set(key,location);
 }
 const overlap=[...locations.values()].filter(row=>row.coordination.length&&row.adjustment.length);
 return {checked,withheld,...groups,overlap,pattern:groups.coordination.length&&groups.adjustment.length?'mixed':
  groups.coordination.length?'coordination-only':groups.adjustment.length?'adjustment-only':checked?'neither-in-checked-signs':'withheld'};
}

export function timingOutlookForLayer(level,layer){
 const base={level,horizon:horizon[level],status:layer.status,pillar:layer.pillar??null,bounds:layer.bounds??null,
  mode:'unavailable',emphases:[],structure:structuralChecks(layer.positions)};
 if(!layer.pillar)return base;
 const trace=layer.roleTrace;
 if(!trace?.dayStem)return {...base,status:trace?.status??'unknown-day-stem'};
 const emphasis=new Map();
 for(const slot of slots){
  const role=trace[slot],meaning=themes[role?.relation];
  if(!meaning)continue;
  const item=emphasis.get(role.relation)??{...meaning,basis:[]};
  item.basis.push({slot,relation:role.relation,role:role.label,roleId:role.id,dayStem:trace.dayStem,observedStem:role.target.stem});
  emphasis.set(role.relation,item);
 }
 return {...base,status:'read-at-observation',mode:emphasis.size>1?'distinct-emphases':emphasis.size===1?
  ([...emphasis.values()][0].basis.length===2?'same-emphasis':'one-available-slot'):'unavailable',emphases:[...emphasis.values()]};
}

function between(first,second){
 if(first.status!=='read-at-observation'||second.status!=='read-at-observation')return [];
 const roleAt=(outlook,slot)=>outlook.emphases.flatMap(e=>e.basis).find(e=>e.slot===slot);
 return slots.flatMap(slot=>{
  const a=roleAt(first,slot),b=roleAt(second,slot);
  if(!a||!b||a.dayStem!==b.dayStem)return [];
  return [{slot,first:a,second:b,pattern:a.roleId===b.roleId?'same-role':a.relation===b.relation?'same-direction-different-role':'different-direction'}];
 });
}

/** Compare the support for each broad theme on two sides of a known solar boundary. */
export function timingOutlookBoundaryFor(roleTransition){
 if(roleTransition?.status!=='compared'){
  return {status:roleTransition?.status??'unavailable',onlyBefore:null,onlyAfter:null,retained:null,withheldSlots:null};
 }
 const sides={before:new Map(),after:new Map()};
 const withheldSlots=[];
 for(const slot of slots){
  const pair=roleTransition.slots[slot];
  if(!pair?.before||!pair?.after){withheldSlots.push(slot);continue;}
  for(const [side,table] of Object.entries(sides)){
   const role=pair[side],theme=themes[role.relation];
   if(!theme)continue;
   const row=table.get(theme.id)??{...theme,basis:[]};
   row.basis.push({slot,role:role.label,roleId:role.id,stem:role.stem});
   table.set(theme.id,row);
  }
 }
 const {before,after}=sides;
 return {status:'compared',onlyBefore:[...before].filter(([id])=>!after.has(id)).map(([,row])=>row),
  onlyAfter:[...after].filter(([id])=>!before.has(id)).map(([,row])=>row),
  retained:[...before].filter(([id])=>after.has(id)).map(([id,row])=>{
   const right=after.get(id);
   const beforeSlots=new Set(row.basis.map(x=>x.slot)),afterSlots=new Set(right.basis.map(x=>x.slot));
   const kept=[],changed=[];
   for(const first of row.basis){
    const second=right.basis.find(x=>x.slot===first.slot);
    if(!second)continue;
    if(first.roleId===second.roleId&&first.stem===second.stem)kept.push(first);
    else changed.push({slot:first.slot,before:first,after:second});
   }
   return {id,label:row.label,before:row.basis,after:right.basis,
    sameSlots:beforeSlots.size===afterSlots.size&&[...beforeSlots].every(slot=>afterSlots.has(slot)),
    basisChange:{kept,changed,removed:row.basis.filter(x=>!afterSlots.has(x.slot)),
     added:right.basis.filter(x=>!beforeSlots.has(x.slot))}};
  }),withheldSlots};
}

/** Horizons can share a theme in one slot while supporting it separately in another. */
function partialSlotThemes(first,second){
 if(first.status!=='read-at-observation'||second.status!=='read-at-observation')return [];
 return first.emphases.flatMap(a=>{
  const b=second.emphases.find(row=>row.id===a.id);
  if(!b||a.basis[0]?.dayStem!==b.basis[0]?.dayStem)return [];
  const inFirst=new Map(a.basis.map(x=>[x.slot,x])),inSecond=new Map(b.basis.map(x=>[x.slot,x]));
  const shared=a.basis.filter(x=>inSecond.has(x.slot)).map(x=>({slot:x.slot,first:x,second:inSecond.get(x.slot)}));
  const firstOnly=a.basis.filter(x=>!inSecond.has(x.slot)),secondOnly=b.basis.filter(x=>!inFirst.has(x.slot));
  return shared.length&&(firstOnly.length||secondOnly.length)?[{id:a.id,label:a.label,shared,firstOnly,secondOnly}]:[];
 });
}

/** Find themes that persist only through a different evidence slot, without combining or scoring them. */
function crossSlotThemes(first,second){
 if(first.status!=='read-at-observation'||second.status!=='read-at-observation')return [];
 return first.emphases.flatMap(a=>{
  const b=second.emphases.find(row=>row.id===a.id);
  if(!b||!a.basis.length||!b.basis.length||
     a.basis.some(x=>b.basis.some(y=>x.slot===y.slot||x.dayStem!==y.dayStem)))return [];
  return [{id:a.id,label:a.label,first:a.basis,second:b.basis}];
 });
}
/** A theme can appear at separated horizons without an unbroken reading between them. */
function returningThemes(at){
 const found=[],last=new Map();
 levels.forEach((level,i)=>{
  for(const theme of at[level].emphases){
   const previous=last.get(theme.id);
   if(previous&&i-previous.i>1){
    const between=levels.slice(previous.i+1,i);
    const anchor=theme.basis[0]?.dayStem;
    const complete=row=>row.status==='read-at-observation'&&
     new Set(row.emphases.flatMap(x=>x.basis.filter(b=>b.dayStem===anchor).map(b=>b.slot))).size===slots.length;
    if(anchor&&previous.theme.basis.every(b=>b.dayStem===anchor)&&between.every(k=>complete(at[k]))){
     found.push({id:theme.id,label:theme.label,firstLevel:levels[previous.i],secondLevel:level,between,
      first:previous.theme.basis,second:theme.basis});
    }
   }
   last.set(theme.id,{i,theme});
  }
 });
 return found;
}

/** Only reuse an identical checked structural rule, natal location and ordered sign pair. */
function dailyStructuralEchoes(at){
 const kinds=['coordination','adjustment'];
 const evidence=row=>kinds.flatMap(lane=>row.structure?.[lane]??[]);
 const familyKey=row=>JSON.stringify([row.position,row.axis,row.natal,row.id]);
 const longer=new Map();
 const horizons=levels.slice(0,-1);
 for(const level of horizons)for(const row of evidence(at[level])){
  const key=familyKey(row),group=longer.get(key)??new Map();
  const atSign=group.get(row.observed)??new Set();
  atSign.add(level);group.set(row.observed,atSign);longer.set(key,group);
 }
 const matches=[],differentPairs=[];
 for(const row of evidence(at.ilun)){
  const group=longer.get(familyKey(row));
  if(!group)continue;
  const exact=group.get(row.observed);
  if(exact)matches.push({...row,levels:[...exact]});
  const alternatives=[...group].filter(([sign])=>sign!==row.observed)
   .map(([observed,levels])=>({observed,levels:[...levels]}));
  if(alternatives.length)differentPairs.push({...row,alternatives});
 }
 return {matches,differentPairs,withheldLevels:horizons.filter(level=>!at[level].structure||at[level].structure.withheld>0),
  dailyWithheld:!at.ilun.structure||at.ilun.structure.withheld>0};
}

/** Pair a daily cue with a different-sign cue only at the same confirmed natal anchor. */
export function structuralContextContrasts(at,natal){
 const lanes=['coordination','adjustment'];
 const horizonLevels=levels.slice(0,-1);
 const location=({position,axis,natal})=>JSON.stringify([position,axis,natal]);
 const opposite={coordination:'adjustment',adjustment:'coordination'};
 const longer=new Map();
 for(const level of horizonLevels)for(const lane of lanes)for(const row of at[level].structure?.[lane]??[]){
  const key=location(row),group=longer.get(key)??new Map();
  const pair=JSON.stringify([lane,row.observed,row.id]);
  const entry=group.get(pair)??{levels:[],lane,observed:row.observed,id:row.id,label:row.label};
  if(!entry.levels.includes(level))entry.levels.push(level);
  group.set(pair,entry);longer.set(key,group);
 }
 const places=new Map();
 for(const lane of lanes)for(const row of at.ilun.structure?.[lane]??[]){
  const key=location(row),matches=[...(longer.get(key)?.values()??[])].filter(other=>
   other.lane===opposite[lane]&&other.observed!==row.observed);
  if(!matches.length)continue;
  const place=places.get(key)??{position:row.position,axis:row.axis,natal:row.natal,contrasts:[]};
  place.contrasts.push({daily:{lane,observed:row.observed,id:row.id,label:row.label},longer:matches});
  places.set(key,place);
 }
 return [...places.values()].map(place=>{
  const dailyLanes=new Set(place.contrasts.map(row=>row.daily.lane));
  const reading=dailyLanes.size>1?'mixed-day':
   dailyLanes.has('adjustment')?'daily-friction-longer-coordination':'daily-coordination-longer-friction';
  const precedent=(natal?.events??[]).filter(row=>row.category==='structural-relation'&&row.kind===place.axis&&
   row.participants.some(p=>p.position===place.position&&p.sign===place.natal)).map(row=>({
    id:row.id,label:row.label,participants:row.participants,
   }));
  return {...place,reading,natalContext:{precedent,uncheckedPositions:natal?.unknownPositions??[]}};
 });
}

/** Compare different longer-period signs only at the same natal sign and position.
 * An annual adjustment does not erase a decade-level link, and a shared
 * period sign is reported as one observed pair, not opposing confirmations.
 */
export function longerStructuralContrasts(at){
 const considered=['daeun','seun','wolun'];
 const pairs=[['daeun','seun'],['daeun','wolun'],['seun','wolun']];
 const coverage=Object.fromEntries(considered.map(level=>[level,
  at[level]?.structure?{status:'checked',checked:at[level].structure.checked,withheld:at[level].structure.withheld}:
   {status:'unavailable',reason:at[level]?.status??'unavailable'},
 ]));
 const lanes=['coordination','adjustment'];
 const atLocation=(view)=>{
  const all=new Map();
  for(const lane of lanes)for(const cue of view?.structure?.[lane]??[]){
   const key=JSON.stringify([cue.position,cue.axis,cue.natal]);
   const list=all.get(key)??[];
   list.push({lane,...cue});all.set(key,list);
  }
  return all;
 };
 const sites=Object.fromEntries(considered.map(level=>[level,atLocation(at[level])]));
 const groups=[];
 for(const [wider,nearer] of pairs){
  if(coverage[wider].status!=='checked'||coverage[nearer].status!=='checked')continue;
  for(const [location,first] of sites[wider]){
   const second=sites[nearer].get(location)??[];
   const contrasts=first.flatMap(a=>second.filter(b=>a.lane!==b.lane&&a.observed!==b.observed)
    .map(b=>({wider:a,nearer:b})));
   if(!contrasts.length)continue;
   const [position,axis,natal]=JSON.parse(location);
   groups.push({wider,nearer,position,axis,natal,contrasts});
  }
 }
 return {coverage,groups};
}

/** Rule-based tendencies for periods containing the observation; reference Daeun is never substituted. */
export function timingOutlookFor(layers,activeDaeun,natal=null){
 const at=Object.fromEntries(levels.map(level=>[level,timingOutlookForLayer(level,level==='daeun'?activeDaeun:layers[level])]));
 return {profile:TIMING_OUTLOOK_PROFILE,at,returningThemes:returningThemes(at),dailyStructuralEchoes:dailyStructuralEchoes(at),structuralContextContrasts:structuralContextContrasts(at,natal),longerStructuralContrasts:longerStructuralContrasts(at),
  comparisons:{decadeToYear:between(at.daeun,at.seun),yearToMonth:between(at.seun,at.wolun),monthToDay:between(at.wolun,at.ilun)},
 crossSlotThemes:{decadeToYear:crossSlotThemes(at.daeun,at.seun),yearToMonth:crossSlotThemes(at.seun,at.wolun),monthToDay:crossSlotThemes(at.wolun,at.ilun)},
 partialSlotThemes:{decadeToYear:partialSlotThemes(at.daeun,at.seun),yearToMonth:partialSlotThemes(at.seun,at.wolun),monthToDay:partialSlotThemes(at.wolun,at.ilun)}};
}
