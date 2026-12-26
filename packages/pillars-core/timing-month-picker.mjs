import {isPreparedRelationshipRoleWindowPerson} from './relationship-shared-role-window.mjs';
import {isPreparedKnownMinuteBookingWindow} from './date-known-minute-cohorts.mjs';
import {isPreparedTimingConditionalMonthStudy} from './timing-conditional-month-study.mjs';
import {isPreparedTimingKnownMinuteMonthStudy} from './timing-known-minute-month-study.mjs';
// Progressive exact path picker for both checked monthly Timing studies.
// The query uses the original exact path key; a picker never unions branches.
const idOrder=['eating-god-controls-seven-killings','hurting-officer-controls-seven-killings','hurting-officer-resource','direct-officer-resource','seven-killings-resource','eating-god-generates-wealth','hurting-officer-generates-wealth','wealth-generates-authority'];
const endpoint=(position,stem,branch)=>Object.freeze({position,stem,branch});
const signature=x=>JSON.stringify([x.position,x.stem,x.branch]);
const distinct=(list,key)=>[...new Map(list.map(x=>[key(x),x])).values()];
const rejected=reason=>({status:'withheld',reason,referenceDays:[],sources:[],targets:[]});
export function prepareTimingMonthPicker(study){
 if(!(isPreparedTimingConditionalMonthStudy(study)||isPreparedTimingKnownMinuteMonthStudy(study)||isPreparedKnownMinuteBookingWindow(study)||isPreparedRelationshipRoleWindowPerson(study))||!Object.isFrozen(study)||!study.mechanisms)return rejected('actual-study-required');
 const records=[];
 for(const [mechanism,paths] of Object.entries(study.mechanisms)){
  if(!idOrder.includes(mechanism)||!Array.isArray(paths))return rejected('invalid-mechanism');
  for(const p of paths){
   if(!p||typeof p.positions!=='string')return rejected('invalid-path');
   const slot=p.positions.split('>');
   if(slot.length!==2||slot.some(s=>!s)||p.key!==JSON.stringify([p.day,mechanism,p.positions,p.fromStem,p.toStem,p.fromBranch,p.toBranch]))return rejected('noncanonical-path');
   records.push({key:p.key,day:p.day,mechanism,source:endpoint(slot[0],p.fromStem,p.fromBranch),target:endpoint(slot[1],p.toStem,p.toBranch)});
  }
 }
 if(!records.length||new Set(records.map(x=>x.key)).size!==records.length)return rejected('duplicate-or-empty-paths');
 const mechanisms=idOrder.filter(id=>records.some(x=>x.mechanism===id));
 return Object.freeze({status:'prepared-timing-month-picker',mechanisms:Object.freeze(mechanisms),choose({mechanism,day,source}={}){
  if(!mechanisms.includes(mechanism))return rejected('invalid-mechanism');
  const m=records.filter(x=>x.mechanism===mechanism),referenceDays=[...new Set(m.map(x=>x.day))];
  if(day!=null&&!referenceDays.includes(day))return rejected('invalid-reference-day');
  if(day==null)return source==null?{status:'checked',referenceDays,sources:[],targets:[]}:rejected('reference-day-required');
  const d=m.filter(x=>x.day===day),sources=distinct(d.map(x=>x.source),signature);
  if(source==null)return {status:'checked',referenceDays,sources,targets:[]};
  const key=signature(source);if(!sources.some(x=>signature(x)===key))return rejected('invalid-source');
  return {status:'checked',referenceDays,sources,targets:d.filter(x=>signature(x.source)===key).map(x=>({key:x.key,target:x.target}))};
 }});
}
