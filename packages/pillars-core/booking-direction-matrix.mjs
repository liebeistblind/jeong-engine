// Private P4 hypothesis: time-window direction evidence must retain one
// recorded-minute natal path and one declared weighting profile. It does not
// alter the schedule's threshold status, rank dates, infer birth probabilities,
// or treat a directional hypothesis as an actual favorable event.
import {reviewCandidateDates} from './date-review.mjs';
import {natalClockCoverageFor,daeunSampledOccupiedPaths,dayPillarReferenceFor,hiddenStemsFor} from './index.mjs';
import {physicalPeriodWitnesses} from './timing-root-exposure.mjs';
import {prepareMultiAxisProfileSensitivity} from './multi-axis-profile-sensitivity.mjs';
const positions=['year','month','day','hour'],levels=['daeun','seun','wolun','ilun'],slots=['visible','carryover','intermediate','principal'],axes=['thermal','moisture','structure','disease-remedy','mediation'];
const meta={countsAreProbabilities:false,actualPeriodEffect:'not-established',actualUsefulGod:'not-established',rankingAltered:false,selectedClock:null,continuousBirthSeconds:'not-inferred'};
const reject=reason=>({status:'withheld',reason,...meta}),sig=c=>positions.map(k=>c[k]?.pillar).join('|'),valid=q=>q&&levels.includes(q.level)&&slots.includes(q.slot)&&axes.includes(q.axis),key=q=>[q.level,q.slot,q.axis].join('/');
const canonical=x=>JSON.stringify(Object.entries(x).sort(([a],[b])=>a.localeCompare(b)));
const classify=ss=>ss.some(s=>['opposes','neutral','inactive','checked-absent'].includes(s))?'excluded':ss.every(s=>s==='supports')?'supported':'unresolved';
function periodView(level,pillar,status,slot){
 if(!pillar)return {level,slot,pillar:null,stem:null,coverage:['before-birth','before-first'].includes(status)?'inactive':'withheld'};
 const [s,b,...rest]=pillar.split(' '),p=rest.length?null:dayPillarReferenceFor(s,b);
 if(!p)return {level,slot,pillar,stem:null,coverage:'withheld'};
 const stem=slot==='visible'?p.stem:hiddenStemsFor(p.branch).find(h=>h.role===slot)?.stem;
 return {level,slot,pillar,stem:stem??null,coverage:stem?'checked':'checked-absent'};
}
function evidence(q,pillars,daeunStatus,cell){
 const p=periodView(q.level,pillars[q.level],q.level==='daeun'?daeunStatus:'withheld',q.slot);
 const e=p.coverage==='checked'?cell.stems.find(x=>x.stem===p.stem)?.axes[q.axis]:null;
 return {...p,axis:q.axis,state:p.coverage==='checked'?(e?.state??'withheld'):p.coverage,evidence:e??null};
}
function durations(slices,states){
 let lower=0,upper=0,lowerRun=0,upperRun=0,longestLower=0,longestUpper=0;
 for(let i=0;i<slices.length;i++){const t=slices[i].elapsedMs,s=states[i];if(s==='supported'){lower+=t;lowerRun+=t;}else lowerRun=0;if(s!=='excluded'){upper+=t;upperRun+=t;}else upperRun=0;longestLower=Math.max(longestLower,lowerRun);longestUpper=Math.max(longestUpper,upperRun);}
 return {lowerMs:lower,upperMs:upper,longestLowerMs:longestLower,longestUpperMs:longestUpper};
}
export function prepareBookingDirectionMatrix(birth,options){
 if(!birth||birth.birthTime)return reject('unknown-birth-clock-required');
 const direction=['forward','reverse'].includes(birth.daeunDirection)?birth.daeunDirection:['male','female'].includes(birth.daeunSex)?'birth-rule':null;if(!direction)return reject('explicit-personal-daeun-direction-required');
 let review,coverage,model;try{review=reviewCandidateDates(birth,options);coverage=natalClockCoverageFor(birth);model=prepareMultiAxisProfileSensitivity(birth);}catch{return reject('checked-calendar-domain-required');}
 if(model.status!=='prepared-multi-axis-profile-matrix')return reject(model.reason??'checked-profile-domain-required');
 const chartIds=coverage.charts.map(sig),d=model.overview(),bySig=new Map(d.rows.map(r=>[r.signature,r])),root=review.rootExposureEvidence,periods=review.balanceEvidence?.periods;
 if(!chartIds.length||new Set(chartIds).size!==chartIds.length||bySig.size!==chartIds.length||chartIds.some(s=>!bySig.has(s))||!root?.records||!periods)return reject('exact-chart-domain-disagrees');
 const memo=new Map();
 function normalize(w){
  if(w?.status!=='compared')return reject('checked-occupied-window-required');
  const k=w.startUtc+'|'+w.endExclusiveUtc;if(memo.has(k))return memo.get(k);
  let paths;try{paths=daeunSampledOccupiedPaths(birth,w.startUtc,w.endExclusiveUtc,direction);}catch{return reject('sampled-daeun-path-unavailable');}
  if(paths?.status!=='sampled-recorded-minute-paths'||!paths.rows?.length||paths.rows.reduce((n,r)=>n+r.occurrences,0)!==paths.occurrences||new Set(paths.rows.map(r=>r.signature)).size!==chartIds.length||paths.rows.some(r=>!bySig.has(r.signature)))return reject('incompatible-sampled-roster');
  const begin=Date.parse(w.startUtc),end=Date.parse(w.endExclusiveUtc),base=[];let cursor=begin;
  for(const slice of w.slices??[]){
   const a=Date.parse(slice.startUtc),b=Date.parse(slice.endExclusiveUtc),r=root.records[slice.recordRef];
   if(a!==cursor||b<=a||b-a!==slice.elapsedMs||!r||r.periodRefs?.length!==4||JSON.stringify(r.periodRefs)!==JSON.stringify(slice.originalPeriodRefs))return reject('incompatible-booking-partition');
   const signs={},witnesses={};let daeunStatus=null;
   for(const [i,l] of levels.entries()){
    const v=periods[r.periodRefs[i]];if(!v)return reject('missing-period-record');
    const witness=physicalPeriodWitnesses(l,v);
    if(witness){Object.assign(witnesses,witness);signs[l]=v.pillar;}
    else if(['at-observation','anchor-withheld'].includes(v.status))return reject('unconfirmed-period-witness');
    else if(l==='daeun')daeunStatus=v.status;
   }
   if(canonical(witnesses)!==canonical(r.witnessRefs??{}))return reject('incompatible-physical-witnesses');
   base.push({a,b,signs,daeunStatus});cursor=b;
  }
  if(cursor!==end||end-begin!==w.elapsedMs)return reject('incomplete-booking-partition');
  const rows=[];
  for(const [i,path] of paths.rows.entries()){
   const slices=[];let j=0;
   for(const s of base)for(let at=s.a;at<s.b;){
    const p=path.spans[j],a=Date.parse(p?.startUtc),b=Date.parse(p?.endExclusiveUtc);
    if(!Number.isSafeInteger(a)||!Number.isSafeInteger(b)||a>at||b<=at||!['active','before-birth','before-first','after-coverage'].includes(p.status))return reject('incompatible-personal-daeun-partition');
    const actual=p.status==='active'?p.pillar:null;
    if(p.status==='active'&&(!actual||!dayPillarReferenceFor(...actual.split(' ')))||s.signs.daeun&&s.signs.daeun!==actual||['before-birth','before-first'].includes(s.daeunStatus)&&p.status!==s.daeunStatus)return reject('contradictory-daeun-record');
    const next=Math.min(s.b,b),signs=Object.fromEntries(levels.slice(1).filter(l=>s.signs[l]).map(l=>[l,s.signs[l]]));if(actual)signs.daeun=actual;
    slices.push({startUtc:new Date(at).toISOString(),endExclusiveUtc:new Date(next).toISOString(),elapsedMs:next-at,daeunStatus:p.status,signs});
    at=next;if(at===b)j++;
   }
   if(j!==path.spans.length||slices.reduce((n,x)=>n+x.elapsedMs,0)!==w.elapsedMs)return reject('incomplete-personal-daeun-partition');
   rows.push({path:String(i+1),signature:path.signature,occurrences:path.occurrences,slices});
  }
  const normalized={status:'checked',elapsedMs:w.elapsedMs,rows,occurrences:paths.occurrences};memo.set(k,normalized);return normalized;
 }
 function compare(w,qs){
  const z=normalize(w);if(z.status!=='checked')return z;const rows=[];
  for(const r of z.rows)for(const cell of bySig.get(r.signature).cells){
   const slices=r.slices.map(s=>{const es=qs.map(q=>evidence(q,s.signs,s.daeunStatus,cell));return {...s,evidence:es,state:classify(es.map(e=>e.state))};});
   rows.push({path:r.path,signature:r.signature,occurrences:r.occurrences,profile:cell.profile,slices,joint:durations(slices,slices.map(s=>s.state)),individual:qs.map((q,j)=>({condition:q,...durations(slices,slices.map(s=>classify([s.evidence[j].state])))}))});
  }
  const profiles=d.profiles.map(profile=>{const a=rows.filter(r=>r.profile===profile),minLower=Math.min(...a.map(r=>r.joint.lowerMs)),maxUpper=Math.max(...a.map(r=>r.joint.upperMs)),minLongestLower=Math.min(...a.map(r=>r.joint.longestLowerMs)),maxLongestUpper=Math.max(...a.map(r=>r.joint.longestUpperMs));return {profile,minLowerMs:minLower,maxUpperMs:maxUpper,minLongestLowerMs:minLongestLower,maxLongestUpperMs:maxLongestUpper,possibleSupportOccurrences:a.filter(r=>r.joint.upperMs>0).reduce((n,r)=>n+r.occurrences,0)};});
  return {status:'compared-fixed-booking-direction',elapsedMs:z.elapsedMs,candidateCount:chartIds.length,pathCount:z.rows.length,sampledOccurrences:z.occurrences,profileCount:d.profiles.length,conditions:qs,profiles,rows,...meta};
 }
 return Object.freeze({status:'prepared-booking-direction-matrix',...meta,query(index,qs){
  if(!Number.isSafeInteger(index)||index<0||index>=review.rows.length||!Array.isArray(qs)||!qs.length||qs.length>6||qs.some(q=>!valid(q))||new Set(qs.map(key)).size!==qs.length)return reject('valid-date-and-distinct-conditions-required');
  const row=review.rows[index],w=row.rootExposureWindow;
  if(w?.status!=='conditional-clocks')return structuredClone(compare(w,qs));
  return structuredClone({status:'conditional-clocks',alternatives:w.alternatives.map(a=>{
   const pair=row.repeatedWindowPairs?.find(p=>(p.start.occurrence??'fixed')+'-'+(p.end.occurrence??'fixed')===a.id);
   return {id:a.id,status:a.status,elapsedMs:a.elapsedMs??null,durationCheck:pair?.durationCheck??null,window:a.status==='calendar-checked'&&a.window?compare(a.window,qs):null};
  }),...meta});
 }});
}
