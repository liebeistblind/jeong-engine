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
   factors.push({factor,lane,totals,intervals:intervals.map(({key,...row})=>row)});
  }
 }
 return {profile:READING_ROLE_RECURRENCE_PROFILE,factors};
}
