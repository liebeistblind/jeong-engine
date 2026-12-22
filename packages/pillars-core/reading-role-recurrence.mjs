import {compareRecurrenceRootContacts} from './reading-root-contacts.mjs';
import {recurringRootGroupRoutes} from './reading-root-group-recurrence.mjs';

const background=['daeun','seun','wolun'],daily=['ilun'];
export const READING_ROLE_RECURRENCE_PROFILE='jeong-question-role-recurrence@1';

function assessed(span,factor,lane,scales){
 const found=new Map();
 for(const row of span.evidence){
  if(row.id!==factor||row.lane!==lane||!row.role?.id||!row.role?.stem)continue;
  const accepted=row.origins.filter(({level})=>scales.includes(level));
  if(!accepted.length)continue;
  const key=JSON.stringify([row.role.id,row.role.stem]);
  const record=found.get(key)??{roleId:row.role.id,stem:row.role.stem,origins:[]};
  for(const origin of accepted)
   if(!record.origins.some(old=>old.level===origin.level&&old.slot===origin.slot&&old.pillar===origin.pillar))
    record.origins.push(origin);
  found.set(key,record);
 }
 return {found,unchecked:[...new Set(span.unknown.map(row=>row.level))].filter(level=>scales.includes(level))};
}

// Adjacent measured intervals may retain one route while Ilun joins or
// leaves as an alternative. This is not endpoint interpolation or extra time.
export function recurringDailyRootTransitions(intervals){
 const cuts=[];
 const key=(item,group)=>JSON.stringify([item.roleId,item.stem,group.rule.id,group.rule.signs,
  group.anchors,group.natalMembers,item.rootGroups.uncheckedLevels]);
 const list=span=>span.shared.flatMap(item=>item.rootGroups.natalComplete&&
  !item.rootGroups.uncheckedLevels.includes('ilun')?item.rootGroups.groups.map(group=>({item,group,key:key(item,group)})):[]);
 const pathKey=rows=>JSON.stringify(rows.map(({level,sign})=>[level,sign]));
 const daily=rows=>rows.some(({level})=>level==='ilun');
 for(let i=1;i<intervals.length;i++){
  const first=intervals[i-1],second=intervals[i];
  if(first.endExclusiveUtc!==second.startUtc||[first,second].some(w=>!Number.isSafeInteger(w.elapsedMs)||
   w.elapsedMs<=0||Date.parse(w.endExclusiveUtc)-Date.parse(w.startUtc)!==w.elapsedMs))continue;
  const a=list(first),b=list(second);
  for(const x of a){
   const later=b.filter(y=>x.key===y.key);
   if(later.length!==1||a.filter(y=>y.key===x.key).length!==1)continue;
   const y=later[0];
   const adds=x.group.dailySupply==='not-a-source'&&y.group.dailySupply==='alternative';
   const ends=x.group.dailySupply==='alternative'&&y.group.dailySupply==='not-a-source';
   if(!adds&&!ends)continue;
   const retained=(adds?x:y).group.routes,broad=(adds?y:x).group.routes;
   const unchanged=new Set(retained.map(pathKey));
   const withoutDaily=broad.filter(r=>!daily(r));
   const dailyOptions=broad.filter(daily);
   if(!retained.length||retained.some(daily)||!dailyOptions.length||
      unchanged.size!==retained.length||new Set(withoutDaily.map(pathKey)).size!==unchanged.size||
      withoutDaily.some(r=>!unchanged.has(pathKey(r))))continue;
   cuts.push({utc:second.startUtc,kind:adds?'daily-alternative-entered':'daily-alternative-ended',
    roleId:x.item.roleId,stem:x.item.stem,rule:x.group.rule,anchors:x.group.anchors,
    retained,dailyOptions,uncheckedLevels:x.item.rootGroups.uncheckedLevels});
  }
 }
 return cuts;
}

export function readingRoleRecurrence(spans,lens,roster,periodSpans=null){
 const factors=[];
 for(const [lane,table] of [['relevant',lens.leads],['check',lens.checks]]){
  for(const factor of new Set(Object.values(table))){
   const intervals=[];
   const totals={exact:0,'different-roles':0,'different-with-unchecked':0,unresolved:0,'not-both-seen':0};
   for(const [index,span] of spans.entries()){
    const source=periodSpans?.[index];
    const aligned=source?.startUtc===span.startUtc&&source?.endExclusiveUtc===span.endExclusiveUtc&&source?.elapsedMs===span.elapsedMs;
    const checked=aligned?Object.fromEntries([...background,...daily].map(level=>{
     // Joint paths retain the named period on the row. Calendar-only paths
     // keep solar pillars inside the checked pillars object.
     const named=level==='daeun'?source.daeun?.pillar:source[level];
     const grouped=source.pillars?.[level];
     return [level,named&&grouped&&named!==grouped?null:named??grouped??null];
    })):null;
    const longer=assessed(span,factor,lane,background),day=assessed(span,factor,lane,daily);
    const shared=[];
    for(const [key,from] of longer.found){
     const to=day.found.get(key);if(!to)continue;
     const roots=(roster?.positions??[]).flatMap(({position,branch,stems})=>{
      const matches=stems?.filter(r=>r.stem===from.stem).map(r=>r.role);
      return matches?.length?[{position,branch,roles:matches}]:[];
     });
     const rootContacts=compareRecurrenceRootContacts(roots,from.origins,to.origins,checked);
     const rootGroups=recurringRootGroupRoutes(roster,roots,checked);
     shared.push({roleId:from.roleId,stem:from.stem,background:from.origins,daily:to.origins,roots,rootContacts,rootGroups});
    }
    const alternate=[...longer.found].flatMap(([a,from])=>[...day.found]
     .filter(([b])=>a!==b).map(([,to])=>({background:from,daily:to})));
    const unchecked=[...longer.unchecked,...day.unchecked];
    const certainlyAbsent=(!longer.found.size&&!longer.unchecked.length)||(!day.found.size&&!day.unchecked.length);
    const status=shared.length?'exact':alternate.length?(unchecked.length?'different-with-unchecked':'different-roles'):
     certainlyAbsent?'not-both-seen':'unresolved';
    const trace={status,shared,alternate,unchecked};
    const prior=intervals.at(-1),key=JSON.stringify(trace);
    if(prior?.endExclusiveUtc===span.startUtc&&prior.key===key){
     prior.endExclusiveUtc=span.endExclusiveUtc;prior.elapsedMs+=span.elapsedMs;
    }else intervals.push({startUtc:span.startUtc,endExclusiveUtc:span.endExclusiveUtc,elapsedMs:span.elapsedMs,key,...trace});
    totals[status]+=span.elapsedMs;
   }
   const dailyRootTransitions=recurringDailyRootTransitions(intervals);
   factors.push({factor,lane,totals,intervals:intervals.map(({key,...row})=>row),
    ...(dailyRootTransitions.length?{dailyRootTransitions}:{})});
  }
 }
 return {profile:READING_ROLE_RECURRENCE_PROFILE,factors};
}
