export const TIMING_BOUNDARY_TIMELINE_PROFILE='jeong-timing-boundary-timeline@1';
const levels=['daeun','seun','wolun','ilun'];
const sides=['entered','next'];

function scopedRow(input,level,side){
 if(level==='daeun')return input.daeun?.[side]??{status:input.daeun?.status==='compared'?'no-adjacent-decade':input.daeun?.status};
 if(level==='ilun'){
  const nominal=input.ilun?.[side],actual=input.witnessedIlun?.[side];
  // Prefer the verified adjacent change, not a skipped or repeated label
  // or a nominal cutoff beyond an intervening rollback.
  if(actual&&(nominal?.atUtc!==actual.atUtc||actual.clockChange))return actual;
  return nominal;
 }
 return input.solar?.[side]?.[level];
}

function checked(level,row){
 if(!row?.before||!row?.after)return false;
 if(level==='ilun')return row.status==='resolved';
 if(level==='daeun')return true;
 return row.status==='compared';
}

/** Collect confirmed calendar boundaries, not predictions, and group by exact UTC instant only. */
export function timingBoundaryTimeline(input={}){
 const value=Date.parse(input.observationUtc);
 if(!Number.isFinite(value))throw RangeError('A resolved observation instant is required.');
 const groups=new Map(),withheld=[];
 for(const side of sides)for(const level of levels){
  const row=scopedRow(input,level,side),when=Date.parse(row?.atUtc);
  const local=row?.date&&row?.time&&row?.zone?{date:row.date,time:row.time,zone:row.zone}:null;
  const valid=checked(level,row)&&Number.isFinite(when);
  const signOk=side==='entered'?when<=value:when>value;
  if(!valid||!signOk){
   withheld.push({level,side,reason:valid?'outside-observation-side':row?.status??'unavailable',local});
   continue;
  }
  const group=groups.get(when)??{utc:new Date(when).toISOString(),side,events:[]};
  const before=level==='daeun'?row.before.pillar:row.before;
  const after=level==='daeun'?row.after.pillar:row.after;
  group.events.push({level,before,after,local,...(row.clockChange?{clockChange:row.clockChange}:{})});
  groups.set(when,group);
 }
 return {profile:TIMING_BOUNDARY_TIMELINE_PROFILE,observationUtc:new Date(value).toISOString(),
  groups:[...groups.entries()].sort(([a],[b])=>a-b).map(([,group])=>group),withheld};
}
