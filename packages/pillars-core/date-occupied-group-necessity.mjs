import {restoreOccupiedGroupWindow} from './date-occupied-group-collector.mjs';
// Derive exact checked branch routes and necessity over actual
// occupied intervals. Does not alter scheduling, shortlist or physical roots.
const levels=['daeun','seun','wolun','ilun'];
const states=['natal-complete','timing-completion','observed-with-unresolved-natal-completion','withheld','bounded-absent','checked-absent'];
const buckets=['globallyRequiredMs','checkedScopeRequiredMs','alternativeMs','checkedNotUsedMs','unavailableMs','natalCompleteMs','unresolvedMs','groupAbsentMs'];
const unavailable=(reason)=>({status:'withheld',reason,groups:[]});
const id=x=>x.id+'/'+x.phase;
const routeKey=r=>r.map(s=>s.level+'/'+s.sign).sort().join('|');
const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
function sliceCertificate(g,expected){
 if(!g||!states.includes(g.state)||id(g)!==id(expected)||!equal(g.signs,expected.signs)||!Array.isArray(g.natalMembers)
 ||g.natalMembers.some(x=>!x||!Array.isArray(x.positions)||new Set(x.positions).size!==x.positions.length||x.positions.some(p=>!['year','month','day','hour'].includes(p)))||!equal(g.natalMembers.map(x=>x.sign),g.signs)||!Array.isArray(g.unknownNatal)||!Array.isArray(g.unknownLevels)
 ||new Set(g.unknownLevels).size!==g.unknownLevels.length||g.unknownLevels.some(l=>!levels.includes(l))||!Array.isArray(g.routes))return null;
 const missing=g.natalMembers.filter(x=>!x.positions.length).map(x=>x.sign),seen=new Set();
 for(const r of g.routes){
  if(!Array.isArray(r)||!r.length||r.some(x=>!x||typeof x.sign!=='string')||!equal(r.map(x=>x.sign).sort(),missing.slice().sort())||new Set(r.map(x=>x.level)).size!==r.length||r.some(x=>!levels.includes(x.level)||g.unknownLevels.includes(x.level)))return null;
  const k=routeKey(r);if(seen.has(k))return null;seen.add(k);
 }
 if(g.state==='natal-complete'&&(missing.length||g.routes.length))return null;
 if(g.state==='timing-completion'&&(!missing.length||!g.routes.length||g.unknownNatal.length))return null;
 if(g.state==='observed-with-unresolved-natal-completion'&&(!missing.length||!g.routes.length||!g.unknownNatal.length))return null;
 if(['checked-absent','bounded-absent','withheld'].includes(g.state)&&g.routes.length)return null;
 if(g.state!=='timing-completion')return {state:g.state,routeKeys:[...seen].sort(),required:null,used:null,unknownLevels:g.unknownLevels};
 const required=levels.filter(l=>g.routes.every(r=>r.some(x=>x.level===l))),used=levels.filter(l=>g.routes.some(r=>r.some(x=>x.level===l)));
 return {state:g.state,routeKeys:[...seen].sort(),required,used,unknownLevels:g.unknownLevels};
}
function classify(level,x){
 if(x.state==='natal-complete')return 'natalCompleteMs';
 if(['checked-absent','bounded-absent'].includes(x.state))return 'groupAbsentMs';
 if(x.state!=='timing-completion')return 'unresolvedMs';
 if(x.unknownLevels.includes(level))return 'unavailableMs';
 if(x.required.includes(level))return x.unknownLevels.length?'checkedScopeRequiredMs':'globallyRequiredMs';
 return x.used.includes(level)?'alternativeMs':'checkedNotUsedMs';
}
function window(w){
 if(w?.status!=='compared')return unavailable(w?.status??'missing-window');
 if(!Number.isSafeInteger(w.elapsedMs)||w.elapsedMs<=0||!w.slices?.length||!Array.isArray(w.groups)||new Set(w.groups.map(id)).size!==w.groups.length)return unavailable('invalid-window');
 let elapsed=0,cursor=Date.parse(w.slices[0].startUtc);
 const summaries=w.groups.map(g=>({group:g,slices:[],stateMs:Object.fromEntries(states.map(s=>[s,0]))}));
 for(const s of w.slices){
  const start=Date.parse(s.startUtc),end=Date.parse(s.endExclusiveUtc);
  if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start!==cursor||end-start!==s.elapsedMs||!Number.isSafeInteger(s.elapsedMs)||s.elapsedMs<=0||!Array.isArray(s.groups)||s.groups.length!==summaries.length||new Set(s.groups.map(id)).size!==s.groups.length)return unavailable('inconsistent-slice');
  for(const t of summaries){
   const c=sliceCertificate(s.groups.find(g=>id(g)===id(t.group)),t.group);
   if(!c)return unavailable('inconsistent-group-certificate');
   t.slices.push({startUtc:s.startUtc,endExclusiveUtc:s.endExclusiveUtc,elapsedMs:s.elapsedMs,...c});
   t.stateMs[c.state]+=s.elapsedMs;
  }
  elapsed+=s.elapsedMs;cursor=end;
 }
 if(elapsed!==w.elapsedMs||summaries.some(x=>states.some(k=>x.stateMs[k]!==x.group.durations?.[k])))return unavailable('inconsistent-duration');
 return {status:'compared',scope:'checked-branch-route-necessity-not-root-continuity-or-event-prediction',elapsedMs:elapsed,groups:summaries.map(({group,slices})=>{
  const levelDurations=Object.fromEntries(levels.map(l=>[l,Object.fromEntries(buckets.map(k=>[k,0]))]));
  for(const s of slices)for(const l of levels)levelDurations[l][classify(l,s)]+=s.elapsedMs;
  const fullTimingCoverage=slices.every(s=>s.state==='timing-completion');
  const commonRoutes=fullTimingCoverage?slices[0].routeKeys.filter(r=>slices.every(s=>s.routeKeys.includes(r))):null;
  const requiredHandoffs=[];for(let i=1;i<slices.length;i++){
   const a=slices[i-1],b=slices[i];
   if(a.required&&b.required&&!equal(a.required,b.required))requiredHandoffs.push({atUtc:b.startUtc,before:a.required,after:b.required,beforeUncheckedLevels:a.unknownLevels,afterUncheckedLevels:b.unknownLevels});
  }
  return {id:group.id,phase:group.phase,signs:group.signs,timingCompletionThroughout:fullTimingCoverage,
    commonCheckedRoutesThroughout:commonRoutes,unchangedCheckedRouteThroughout:fullTimingCoverage?commonRoutes.length>0:null,
    routeOptionsChangedThroughout:fullTimingCoverage?!slices.every(s=>equal(s.routeKeys,slices[0].routeKeys)):null,
    checkedRequirementChanges:requiredHandoffs,levelDurations};
 })};
}
export function occupiedGroupNecessity(value){
 if(value?.status==='conditional-clocks'){
  if(!Array.isArray(value.alternatives)||value.selected!==null)return unavailable('invalid-conditional-clocks');
  return {status:'conditional-clocks',selected:null,alternatives:value.alternatives.map(a=>({id:a.id,status:a.status,window:a.window?window(a.window):null}))};
 }
 return window(value);
}

// The result is derived lazily from an existing review's shared physical
// record dictionary. No new calendar calculations or repeated clock selection.
export function occupiedGroupNecessityFor(compact,evidence){
 if(!compact||evidence?.scope!=='confirmed-physical-membership-only'||!evidence.records)return unavailable('missing-checked-group-evidence');
 try{return occupiedGroupNecessity(restoreOccupiedGroupWindow(compact,evidence));}
 catch{return unavailable('invalid-checked-group-evidence');}
}
