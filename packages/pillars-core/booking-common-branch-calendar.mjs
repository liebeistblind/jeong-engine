// Calendar bridge for the P2 booking hypothesis; no invented period values.
import {reviewCandidateDates} from './date-review.mjs';
import {natalClockCoverageFor,daeunSampledOccupiedPaths} from './index.mjs';
import {physicalPeriodWitnesses} from './timing-root-exposure.mjs';
import {compareBookingBranchAllocations} from './booking-common-branch-allocation.mjs';
import {prepareTemporalBranchAllocation} from './temporal-branch-allocation.mjs';
const natal=['year','month','day','hour'],levels=['daeun','seun','wolun','ilun'];
const sig=p=>natal.map(k=>p[k]?.pillar).join('|');
const canonical=x=>JSON.stringify(Object.entries(x).sort(([a],[b])=>a.localeCompare(b)));
const unknown=reason=>({status:'withheld',reason,countsAreProbabilities:false,rankingAltered:false,selectedClock:null});
export function prepareSampledBookingBranchComparison(birth,options){
 if(!birth||birth.birthTime)return unknown('unknown-birth-clock-required');
 const direction=['forward','reverse'].includes(birth.daeunDirection)?birth.daeunDirection:['male','female'].includes(birth.daeunSex)?'birth-rule':null;
 if(!direction)return unknown('explicit-personal-daeun-direction-required');
 let review,coverage;try{review=reviewCandidateDates(birth,options);coverage=natalClockCoverageFor(birth);}catch{return unknown('checked-calendar-domain-required');}
 const charts=new Map(coverage.charts.map(c=>[sig(c),c])),root=review.rootExposureEvidence,periods=review.balanceEvidence?.periods;
 if(!charts.size||charts.size!==coverage.charts.length||!root?.natalWitnesses||!root.records||!periods)return unknown('checked-physical-evidence-required');
 if([...charts.values()].some(c=>natal.some(k=>['stem','branch'].some(axis=>{const w=root.natalWitnesses[k+'/'+axis]?.[axis];return w!=null&&w!==c[k]?.[axis];}))))return unknown('contradictory-natal-candidate');
 const memo=new Map();
 function normalize(w){
  if(w?.status!=='compared')return unknown('checked-occupied-window-required');
  const key=w.startUtc+'|'+w.endExclusiveUtc;if(memo.has(key))return memo.get(key);
  let paths;try{paths=daeunSampledOccupiedPaths(birth,w.startUtc,w.endExclusiveUtc,direction);}catch{return unknown('sampled-daeun-path-unavailable');}
  if(paths?.status!=='sampled-recorded-minute-paths'||!paths.rows?.length||paths.rows.reduce((n,r)=>n+r.occurrences,0)!==paths.occurrences||new Set(paths.rows.map(r=>r.signature)).size!==charts.size||paths.rows.some(r=>!charts.has(r.signature)))return unknown('incompatible-sampled-roster');
  const begin=Date.parse(w.startUtc),end=Date.parse(w.endExclusiveUtc),base=[];let cursor=begin;
  for(const s of w.slices??[]){const a=Date.parse(s.startUtc),b=Date.parse(s.endExclusiveUtc),r=root.records[s.recordRef];if(a!==cursor||b<=a||b-a!==s.elapsedMs||!r||!Array.isArray(r.periodRefs)||r.periodRefs.length!==4||JSON.stringify(r.periodRefs)!==JSON.stringify(s.originalPeriodRefs))return unknown('incompatible-booking-partition');
   const values={},witnesses={};for(const [i,l] of levels.entries()){
    const p=periods[r.periodRefs[i]];if(!p)return unknown('missing-period-record');const v=physicalPeriodWitnesses(l,p);if(v){Object.assign(witnesses,v);const br=Object.values(v).find(x=>x.axis==='branch')?.branch;if(!br)return unknown('missing-period-branch');values[l]=br;}
    else if(['at-observation','anchor-withheld'].includes(p.status))return unknown('unconfirmed-period-witness');
    else if(l==='daeun')values.status=p.status;
   }
   if(canonical(witnesses)!==canonical(r.witnessRefs??{}))return unknown('incompatible-physical-witnesses');base.push({a,b,values});cursor=b;
  }
  if(cursor!==end||end-begin!==w.elapsedMs)return unknown('incomplete-booking-partition');
  const rows=[];for(const [i,p] of paths.rows.entries()){
   const slices=[];let j=0;
   for(const s of base)for(let at=s.a;at<s.b;){const d=p.spans[j],da=Date.parse(d?.startUtc),db=Date.parse(d?.endExclusiveUtc);if(!Number.isSafeInteger(da)||!Number.isSafeInteger(db)||da>at||db<=at||!['active','before-birth','before-first','after-coverage'].includes(d.status))return unknown('incompatible-personal-daeun-partition');
    const actual=d.status==='active'?d.pillar?.split(' ')[1]:null;
    if(d.status==='active'&&!actual||s.values.daeun&&s.values.daeun!==actual||['before-birth','before-first'].includes(s.values.status)&&d.status!==s.values.status)return unknown('contradictory-daeun-record');
    const next=Math.min(s.b,db),roster=Object.fromEntries(levels.slice(1).filter(l=>s.values[l]).map(l=>[l,s.values[l]]));if(actual)roster.daeun=actual;
    slices.push({startUtc:new Date(at).toISOString(),endExclusiveUtc:new Date(next).toISOString(),elapsedMs:next-at,daeunStatus:d.status,periods:roster});at=next;if(at===db)j++;
   }
   if(j!==p.spans.length)return unknown('incomplete-personal-daeun-partition');
   const c=charts.get(p.signature);rows.push({key:String(i),signature:p.signature,occurrences:p.occurrences,natal:Object.fromEntries(natal.map(k=>[k,c[k].branch])),slices});
  }
  const result={status:'checked',startUtc:w.startUtc,endExclusiveUtc:w.endExclusiveUtc,rows};memo.set(key,result);return result;
 }
 function compare(w,ids,scope){const normalized=normalize(w);if(normalized.status!=='checked')return normalized;const r=compareBookingBranchAllocations(normalized,ids,scope);if(r.status!=='compared-fixed-booking-paths')return r;return {...r,rows:r.rows.map((v,i)=>({...v,signature:normalized.rows[i].signature,occurrences:normalized.rows[i].occurrences})),candidateCount:charts.size,sampledOccurrences:normalized.rows.reduce((n,r)=>n+r.occurrences,0),continuousBirthSeconds:'not-inferred'};}
 function catalogue(w,scope){
  if(!['all','natal','cross','period'].includes(scope))return unknown('valid-scope-required');
  const normalized=normalize(w);if(normalized.status!=='checked')return normalized;
  const exact=new Map(),families=new Map(),seen=new Map();let actualRosters=0,relaxedRosters=0,withheldSlices=0;
  const add=(map,id,mode,e)=>{const row=map.get(id)??{id,observedDetected:false,observedOptimal:false,relaxedDetected:false,relaxedOptimal:false};row[mode+'Detected']=true;if(e.state==='in-some-optima'||e.state==='in-every-optimum')row[mode+'Optimal']=true;map.set(id,row);};
  const record=(roster,inactive,mode)=>{
   const key=JSON.stringify([mode,scope,natal.concat(levels).map(p=>roster[p]??null),inactive]);if(seen.has(key))return seen.get(key);
   const model=prepareTemporalBranchAllocation(roster,scope,{inactive});if(model.status!=='prepared-temporal-branch-priority-hypothesis'){seen.set(key,false);return false;}seen.set(key,true);
   if(mode==='observed')actualRosters++;else relaxedRosters++;
   for(const e of model.overview().events.filter(e=>e.tier!==null&&(scope==='all'||e.scope===scope))){
    add(exact,e.id,mode,e);add(families,e.id.split('/').map((p,i)=>i?p.split(':')[0]:p).join('/'),mode,e);
   }return true;
  };
  for(const row of normalized.rows)for(const slice of row.slices){
   const roster={...row.natal,...slice.periods},inactive=['before-birth','before-first'].includes(slice.daeunStatus)?['daeun']:[];
   if(record(roster,inactive,'observed'))continue;
   if(slice.daeunStatus==='after-coverage'&&levels.slice(1).every(p=>roster[p]))for(const branch of 'Ja Chuk In Myo Jin Sa O Mi Sin Yu Sul Hae'.split(' '))record({...roster,daeun:branch},[],'relaxed');
   else withheldSlices++;
  }
  const sorted=m=>[...m.values()].sort((a,b)=>a.id.localeCompare(b.id));
  return {status:'sampled-booking-branch-catalogue',scope,exact:sorted(exact),families:sorted(families),actualRosters,relaxedRosters,withheldSlices,countsAreProbabilities:false,selectedClock:null,rankingAltered:false};
 }
 return Object.freeze({status:'prepared-sampled-booking-branches',catalog(index,scope='all'){
  if(!Number.isSafeInteger(index)||index<0||index>=review.rows.length)return unknown('valid-date-row-required');const w=review.rows[index].rootExposureWindow;
  return w?.status==='conditional-clocks'?{status:'conditional-clocks',selectedClock:null,alternatives:w.alternatives.map(a=>({id:a.id,status:a.status,catalog:a.status==='calendar-checked'&&a.window?catalogue(a.window,scope):null})),rankingAltered:false,countsAreProbabilities:false}:catalogue(w,scope);
 },query(index,ids,scope='all'){
  if(!Number.isSafeInteger(index)||index<0||index>=review.rows.length)return unknown('valid-date-row-required');const w=review.rows[index].rootExposureWindow;
  return w?.status==='conditional-clocks'?{status:'conditional-clocks',selectedClock:null,alternatives:w.alternatives.map(a=>({id:a.id,status:a.status,window:a.status==='calendar-checked'&&a.window?compare(a.window,ids,scope):null})),rankingAltered:false,countsAreProbabilities:false}:compare(w,ids,scope);
 }});
}
