import {extendedIlunCalendarWindow} from './extended-ilun-calendar-window.mjs';
// Conditional Fortune candidate-domain continuity. Same whole civil chart on
// every slice and same UTC interval for a joint result. Daeun never filled.
import {chart,natalClockCoverageFor,natalRootExposureFor,natalBalanceRoutesFor,dayPillarReferenceFor,hiddenStemsFor,tenGodFor} from './index.mjs';
import {comparePersonalTimingObservations} from './timing-analysis.mjs';
import {timingBalanceContextFor} from './timing-balance-routes.mjs';
import {periodRootExposure,physicalPeriodWitnesses} from './timing-root-exposure.mjs';
import {natalNamedRoleMechanisms} from './natal-named-role-mechanisms.mjs';
import {timedNamedRoleRoutes,TIMED_NAMED_ROLE_DEFINITIONS} from './timed-named-role-routes.mjs';
import {summarizeNamedRoleSlices} from './date-occupied-named-role-paths.mjs';
import {mergeCheckedTimingIntervals} from './timing-occupied-named-role-paths.mjs';
const pos=['year','month','day','hour'],levels=['daeun','seun','wolun','ilun'];
const withheld=reason=>({status:'withheld',reason}),key=c=>pos.map(p=>c[p].stem+' '+c[p].branch).join('|');
const identity=(day,id,p)=>JSON.stringify([day,id,p.key,p.fromSign,p.toSign,p.fromBranch,p.toBranch]);
function pillar(sign){const parts=typeof sign==='string'?sign.split(' '):[];return parts.length===2?dayPillarReferenceFor(...parts):null;}
function frames(rows,project){
 if(!Array.isArray(rows)||!rows.length)return null;
 const values=rows.map(x=>({lo:Date.parse(x.startUtc),hi:Date.parse(x.endExclusiveUtc),value:project(x),elapsedMs:x.elapsedMs}));
 if(values.some(x=>x.hi-x.lo!==x.elapsedMs||!x.value))return null;
 return values;
}
function matching(c,root){
 return pos.every(p=>{
  const s=root.witnesses[p+'/stem'],b=root.witnesses[p+'/branch'],v=c[p];
  return !!v&&!!dayPillarReferenceFor(v.stem,v.branch)&&(!s||s.stem===v.stem)&&(!b||b.branch===v.branch);
 });
}
function prepareConditionalOccupiedRoleBasis(birth,first,second,options={}){
 if(!birth||birth.birthTime||birth.birthLongitude!=null&&birth.birthLongitude!=='')return withheld('whole-civil-candidate-domain-required');
 let comparison,root,domain;
 try{
  comparison=comparePersonalTimingObservations(birth,first,second,options);
  root=natalRootExposureFor(chart(birth));domain=natalClockCoverageFor(birth).charts;
 }catch{return withheld('timing-or-candidate-domain-unavailable');}
 const start=Date.parse(comparison.before?.utc),end=Date.parse(comparison.after?.utc);
 if(comparison.before?.timeMode!=='entered'||comparison.after?.timeMode!=='entered'||!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||end<=start)return withheld('exact-ordered-observations-required');
 if(end-start>32*86400000)return withheld('conditional-month-window-too-long');
 if(!Array.isArray(domain)||!domain.length||domain.length>64||new Set(domain.map(key)).size!==domain.length||!domain.every(c=>matching(c,root)))return withheld('incompatible-whole-candidate-domain');
 if(comparison.solarPathBetween?.status!=='checked')return withheld('checked-solar-interval-unavailable');
 const solar=frames(comparison.solarPathBetween.spans,x=>{const seun=pillar(x.pillars.seun),wolun=pillar(x.pillars.wolun);return seun&&wolun?{seun,wolun}:null;});
 let daily=comparison.ilunBetween?.status==='checked'?frames(comparison.ilunBetween.occupied?.segments,x=>pillar(x.pillar)):null;
 if(comparison.ilunBetween?.reason==='span-too-long'&&end-start<=32*86400000){const extra=extendedIlunCalendarWindow({zone:comparison.before.zone,dayRule:comparison.before.dayRule},start,end);if(extra.status!=='checked')return withheld('extended-daily-calendar-not-checked');daily=frames(extra.segments,x=>pillar(x.pillar));if(!daily)return withheld('extended-daily-calendar-inconsistent');}
 if(!solar||comparison.ilunBetween?.status==='checked'&&!daily)return withheld('invalid-checked-interval');
 const pieces=mergeCheckedTimingIntervals(solar,daily,null,start,end);if(!pieces)return withheld('incomplete-checked-interval');
 return {status:'checked-conditional-occupied-basis',comparison,domain,start,end,daily,pieces};
}
export function prepareConditionalOccupiedRolePaths(birth,first,second,options={}){
 const basis=prepareConditionalOccupiedRoleBasis(birth,first,second,options);if(basis.status!=='checked-conditional-occupied-basis')return basis;
 const {comparison,domain,start,end,daily,pieces}=basis;
 const bound=p=>p?{status:'at-observation',pillar:p}:{status:'withheld',pillar:null},cases=[];
 for(const c of domain){
  const full={pillars:c,hiddenStems:{byPillar:Object.fromEntries(pos.map(p=>[p,hiddenStemsFor(c[p].branch)]))}},natal=natalBalanceRoutesFor(full),physical=natalRootExposureFor(full),day=physical.witnesses['day/stem']?.stem;
  if(!day)return withheld('incomplete-whole-candidate');
  const slices=[];
  for(const p of pieces){
   const ctx=timingBalanceContextFor(natal,Object.fromEntries(['seun','wolun','ilun'].map(l=>[l,bound(p.checked[l])])),bound(null));
   const v=timedNamedRoleRoutes({rootExposure:periodRootExposure(physical,ctx),balanceContext:ctx});
   if(v.status!=='observed-timed-named-role-routes'||v.dayStem!==day||v.unknownNatal.length||v.availability.daeun.visible)return withheld('incompatible-candidate-role-trace');
   const views=v.mechanisms.map(m=>{
    const timed=m.pairs.filter(x=>x.scope!=='natal');
    return {id:m.id,paths:timed.map(x=>({identity:identity(day,m.id,x),path:x})),state:timed.length?'observed':v.unknownPeriods.length?'withheld':'checked-absent',natalRouteObserved:m.scopes.natal>0,ownAbsenceCriterion:m.natalCriterion};
   });
   slices.push({startUtc:new Date(p.lo).toISOString(),endExclusiveUtc:new Date(p.hi).toISOString(),elapsedMs:p.hi-p.lo,views});
  }
  cases.push({basis:key(c),dayStem:day,mechanisms:summarizeNamedRoleSlices(slices,end-start),slices});
 }
 const coverage=cases[0].mechanisms.map(m=>{
  const all=cases.map(c=>c.mechanisms.find(x=>x.id===m.id)),every=all.every(x=>x.observedThroughout);
  const common=every?all[0].commonExactPathThroughout.filter(p=>all.every(x=>x.commonExactPathThroughout.includes(p))):null;
  return {id:m.id,observedInSomeWholeCandidate:all.some(x=>x.durations.observed>0),observedThroughoutSomeCandidate:all.some(x=>x.observedThroughout),observedThroughoutEveryCandidate:every,commonExactPathThroughoutEveryCandidate:common,fullyCheckedAbsentEveryCandidate:all.every(x=>x.durations['checked-absent']===end-start)};
 });
 return {status:'conditional-occupied-named-role-paths',startUtc:comparison.before.utc,endExclusiveUtc:comparison.after.utc,elapsedMs:end-start,coverage,cases,periodCoverage:{daeun:0,seun:end-start,wolun:end-start,ilun:daily?end-start:0},selectedBirthClock:null,countsAreProbabilities:false};
}
export function queryConditionalOccupiedRolePaths(index,{first,second,minimumMs}={}){
 if(index?.status!=='conditional-occupied-named-role-paths'||typeof first!=='string'||typeof second!=='string'||first===second||!Number.isSafeInteger(minimumMs)||minimumMs<=0||minimumMs>index.elapsedMs)return withheld('invalid-occupied-path-query');
 const known=k=>index.cases.some(c=>c.mechanisms.some(m=>m.paths.some(p=>p.identity===k)));
 if(!known(first)||!known(second))return withheld('exact-path-unavailable');
 const rows=index.cases.map(c=>{
  let a=0,b=0,joint=0;
  for(const s of c.slices){const keys=new Set(s.views.flatMap(x=>x.paths.map(p=>p.identity)));const f=keys.has(first),g=keys.has(second);if(f)a+=s.elapsedMs;if(g)b+=s.elapsedMs;if(f&&g)joint+=s.elapsedMs;}
  return {basis:c.basis,dayStem:c.dayStem,firstMs:a,secondMs:b,jointMs:joint,firstMeets:a>=minimumMs,secondMeets:b>=minimumMs,jointMeets:joint>=minimumMs};
 });
 const a=rows.some(x=>x.firstMeets),b=rows.some(x=>x.secondMeets),same=rows.some(x=>x.firstMeets&&x.secondMeets),joint=rows.some(x=>x.jointMeets),all=rows.every(x=>x.jointMeets);
 return {status:!a||!b?'one-or-both-duration-conditions-not-observed':!same?'separate-whole-candidates-only':!joint?'same-candidate-separate-time-only':all?'joint-in-every-evaluated-candidate':'jointly-observed-on-same-candidate-and-time',rows,firstPossible:a,secondPossible:b,sameCandidatePossible:same,jointPossible:joint,allCandidatesJoint:all,minimumMs,selectedBirthClock:null,countsAreProbabilities:false};
}

// Query-only index. Each candidate has its own elapsed slice masks; a mask
// is never joined to a different candidate's time or reference Day.
export function prepareConditionalRoleDurationIndex(index){
 if(index?.status!=='conditional-occupied-named-role-paths'||!index.cases.length)return withheld('invalid-occupied-candidate-domain');
 const cases=[];
 for(const c of index.cases){
  const masks=new Map(),durations=[];let cursor=Date.parse(index.startUtc);
  for(const [i,s] of c.slices.entries()){
   const end=Date.parse(s.endExclusiveUtc);if(Date.parse(s.startUtc)!==cursor||end-cursor!==s.elapsedMs||s.elapsedMs<=0)return withheld('invalid-occupied-candidate-slice');
   const ids=s.views.flatMap(v=>v.paths.map(p=>p.identity));if(new Set(ids).size!==ids.length)return withheld('duplicate-physical-path-within-slice');
   for(const id of ids)masks.set(id,(masks.get(id)??0n)|(1n<<BigInt(i)));
   durations.push(s.elapsedMs);cursor=end;
  }
  if(cursor!==Date.parse(index.endExclusiveUtc)||durations.reduce((a,b)=>a+b,0)!==index.elapsedMs)return withheld('incomplete-occupied-candidate-slices');
  cases.push({basis:c.basis,dayStem:c.dayStem,durations,masks:Object.fromEntries([...masks].map(([k,v])=>[k,v.toString(16)]))});
 }
 return {status:'prepared-conditional-role-duration-index',elapsedMs:index.elapsedMs,cases};
}
export function queryConditionalRoleDurationIndex(index,{first,second,minimumMs}={}){
 if(index?.status!=='prepared-conditional-role-duration-index'||typeof first!=='string'||typeof second!=='string'||first===second||!Number.isSafeInteger(minimumMs)||minimumMs<=0||minimumMs>index.elapsedMs)return withheld('invalid-occupied-path-query');
 const known=k=>index.cases.some(c=>Object.hasOwn(c.masks,k));if(!known(first)||!known(second))return withheld('exact-path-unavailable');
 const rows=index.cases.map(c=>{
  const a=BigInt('0x'+(c.masks[first]??'0')),b=BigInt('0x'+(c.masks[second]??'0')),j=a&b;
  const duration=m=>m===0n?0:c.durations.reduce((n,d,i)=>n+((m&(1n<<BigInt(i)))?d:0),0);
  const firstMs=duration(a),secondMs=duration(b),jointMs=duration(j);
  return {basis:c.basis,dayStem:c.dayStem,firstMs,secondMs,jointMs,firstMeets:firstMs>=minimumMs,secondMeets:secondMs>=minimumMs,jointMeets:jointMs>=minimumMs};
 });
 const a=rows.some(x=>x.firstMeets),b=rows.some(x=>x.secondMeets),same=rows.some(x=>x.firstMeets&&x.secondMeets),joint=rows.some(x=>x.jointMeets),all=rows.every(x=>x.jointMeets);
 return {status:!a||!b?'one-or-both-duration-conditions-not-observed':!same?'separate-whole-candidates-only':!joint?'same-candidate-separate-time-only':all?'joint-in-every-evaluated-candidate':'jointly-observed-on-same-candidate-and-time',rows,firstPossible:a,secondPossible:b,sameCandidatePossible:same,jointPossible:joint,allCandidatesJoint:all,minimumMs,selectedBirthClock:null,countsAreProbabilities:false};
}


// The beta month-study query needs exact path masks, not the full root
// report at every occupied slice. Validate the same basis, then keep only
// canonical physical witnesses and candidate-local elapsed bit masks.
export const unionConditionalPathMask=(previous,sliceBit)=>previous|sliceBit;
export function prepareConditionalRoleIndexDirect(birth,first,second,options={}){
 const basis=prepareConditionalOccupiedRoleBasis(birth,first,second,options);if(basis.status!=='checked-conditional-occupied-basis')return basis;
 const {comparison,domain,start,end,daily,pieces}=basis;
 const cases=[],durations=pieces.map(p=>p.hi-p.lo),periodCache=new Map(),roleCache=new Map();
 function byRole(day,stem){const k=day+'/'+stem;if(!roleCache.has(k))roleCache.set(k,tenGodFor(day,stem).id);return roleCache.get(k);}
 function period(day,level,pillar){
  if(!pillar)return [];
  const cacheKey=day+'/'+level+'/'+pillar.pillar;if(periodCache.has(cacheKey))return periodCache.get(cacheKey);
  // The interval basis checked the actual calendar sign. This helper's
  // anchor-withheld mode returns only its canonical physical roster;
  // we assign roles against the separately verified candidate Day Stem.
  const expected=physicalPeriodWitnesses(level,{status:'anchor-withheld',pillar:pillar.pillar});
  if(!expected)return null;
  const roster=Object.entries(expected).filter(([,x])=>x.stem).map(([id,x])=>({id,stem:x.stem,branch:x.branch??null,role:byRole(day,x.stem),period:true}));
  periodCache.set(cacheKey,roster);return roster;
 }
 for(const c of domain){
  const full={pillars:c,hiddenStems:{byPillar:Object.fromEntries(pos.map(p=>[p,hiddenStemsFor(c[p].branch)]))}},physical=natalRootExposureFor(full),natal=natalNamedRoleMechanisms(physical),day=natal.dayStem;
  if(natal.status!=='checked-natal-named-role-paths'||natal.missing.length||!day)return withheld('incomplete-whole-candidate');
  const base=Object.values(natal.witnesses).map(w=>({id:w.id,stem:w.stem,branch:w.branch,role:w.role,period:false}));
  const masks=new Map(),group=(rows,roles)=>rows.filter(x=>roles.includes(x.role));
  for(const [i,p] of pieces.entries()){
   const rosters=['seun','wolun','ilun'].map(level=>period(day,level,p.checked[level]));
   if(rosters.some(x=>x===null))return withheld('invalid-checked-period-roster');
   const roster=[...base,...rosters.flat()],bit=1n<<BigInt(i),seen=new Set();
   for(const [id,from,to] of TIMED_NAMED_ROLE_DEFINITIONS){
    const left=group(roster,from),right=group(roster,to);
    for(const x of left)for(const y of right){
     if(!x.period&&!y.period)continue;
     const k=JSON.stringify([day,id,x.id+'>'+y.id,x.stem,y.stem,x.branch,y.branch]);
     if(seen.has(k))return withheld('duplicate-physical-path-within-slice');
     seen.add(k);masks.set(k,unionConditionalPathMask(masks.get(k)??0n,bit));
    }
   }
  }
  cases.push({basis:key(c),dayStem:day,durations:durations.slice(),masks:Object.fromEntries([...masks].map(([k,v])=>[k,v.toString(16)]))});
 }
 return {status:'prepared-conditional-role-duration-index',elapsedMs:end-start,cases,startUtc:comparison.before.utc,endExclusiveUtc:comparison.after.utc,
  periodCoverage:{daeun:0,seun:end-start,wolun:end-start,ilun:daily?end-start:0},selectedBirthClock:null,countsAreProbabilities:false};
}
