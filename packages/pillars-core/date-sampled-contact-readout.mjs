// Readout of the same recorded-minute birth model across a checked booking.
// No averaging of mutually exclusive clock alternatives or path groups.
const metrics=['observedLowerMs','possibleUpperMs','longestObservedMs','longestPossibleMs'];
const states=new Set(['observed','excluded','withheld']);
const safe=n=>Number.isSafeInteger(n)&&n>=0;
const interval=v=>v&&safe(v.min)&&safe(v.max)&&v.min<=v.max;
const validMetric=v=>v&&metrics.every(k=>safe(v[k]))&&v.longestObservedMs<=v.observedLowerMs&&v.observedLowerMs<=v.possibleUpperMs&&v.longestObservedMs<=v.longestPossibleMs&&v.longestPossibleMs<=v.possibleUpperMs;
const bounds=rows=>Object.fromEntries(metrics.map(k=>[k,{min:Math.min(...rows.map(r=>r[k])),max:Math.max(...rows.map(r=>r[k]))}]));
function recompute(slices,read){const out={observedLowerMs:0,possibleUpperMs:0,longestObservedMs:0,longestPossibleMs:0};let run=0,possible=0;for(const s of slices){const x=read(s);if(x==='observed'){out.observedLowerMs+=s.elapsedMs;run+=s.elapsedMs;}else run=0;if(x!=='excluded'){out.possibleUpperMs+=s.elapsedMs;possible+=s.elapsedMs;}else possible=0;out.longestObservedMs=Math.max(out.longestObservedMs,run);out.longestPossibleMs=Math.max(out.longestPossibleMs,possible);}return out;}
const invalid=reason=>({status:'withheld',reason,countsAreProbabilities:false,continuousBirthClockInference:'not-asserted'});
function clockSummary(w){
 if(w?.status!=='compared'||!safe(w.elapsedMs)||w.elapsedMs===0||!Array.isArray(w.rows)||!w.rows.length||w.pathGroupCount!==w.rows.length)return null;
 const rows=w.rows,n=rows[0]?.individual?.length;if(!safe(n)||n===0||n>4)return null;
 if(rows.some(r=>typeof r.signature!=='string'||!safe(r.occurrences)||!r.occurrences||r.elapsedMs!==w.elapsedMs||r.individual?.length!==n||![...r.individual,r.joint].every(x=>validMetric(x)&&x.possibleUpperMs<=w.elapsedMs)))return null;
 const signatures=[...new Set(rows.map(r=>r.signature))];
 if(w.candidateCount!==signatures.length||w.sampledOccurrences!==rows.reduce((sum,r)=>sum+r.occurrences,0))return null;
 const individual=Array.from({length:n},(_,i)=>bounds(rows.map(r=>r.individual[i]))),joint=bounds(rows.map(r=>r.joint));
 // Independent data contract: validate all supplied aggregate ranges against rows.
 if(!w.individual||w.individual.length!==n||!w.joint||[...w.individual,w.joint].some(x=>!metrics.every(k=>interval(x[k])))||[...individual,joint].some((x,i)=>metrics.some(k=>{const v=(i<n?w.individual[i]:w.joint)[k];return x[k].min!==v.min||x[k].max!==v.max;})))return null;
 return {rows,signatures,n,elapsedMs:w.elapsedMs};
}
/** Return lightweight UI selectors and summaries, with physical witnesses only
 * for a selected exact path. Group indices are opaque within this result. */
export function dateSampledContactReadout(result,{clockId=null,signature=null,pathIndex=null}={}){
 if(!result||result.countsAreProbabilities!==false||result.continuousBirthClockInference!=='not-asserted'||result.fixedDaeunPathAcrossSlices!=='same-sampled-personal-daeun-path')return invalid('checked-sampled-result-required');
 let options=[],w=result;
 if(result.status==='conditional-clocks'){
  if(result.selected!==null||!Array.isArray(result.alternatives)||new Set(result.alternatives.map(a=>a.id)).size!==result.alternatives.length)return invalid('invalid-clock-alternatives');
  options=result.alternatives.map(a=>{const c=clockSummary(a.window);return {id:a.id,status:a.status,available:Boolean(c),elapsedMs:c?.elapsedMs??null};});
  if(clockId===null){if(signature!==null||pathIndex!==null)return invalid('select-clock-first');return {status:'choose-clock',clocks:options,selectedClock:null,countsAreProbabilities:false,continuousBirthClockInference:'not-asserted'};}
  const i=options.findIndex(a=>a.id===clockId&&a.available);if(i<0)return invalid('unavailable-clock-alternative');w=result.alternatives[i].window;
 }else if(clockId!==null)return invalid('clock-alternative-not-present');
 const c=clockSummary(w);if(!c)return invalid('checked-booking-paths-required');
 const charts=c.signatures.map(sig=>{const rows=c.rows.filter(r=>r.signature===sig);return {signature:sig,pathGroups:rows.length,sampledOccurrences:rows.reduce((n,r)=>n+r.occurrences,0)};});
 if(signature!==null&&!c.signatures.includes(signature))return invalid('chart-not-in-checked-domain');
 const applicable=c.rows.map((r,i)=>({r,i})).filter(({r})=>signature===null||r.signature===signature);
 const selected=pathIndex===null?null:applicable.find(({i})=>i===pathIndex);if(pathIndex!==null&&(!selected||signature===null))return invalid('path-not-in-selected-chart');
 const rows=applicable.map(x=>x.r),paths=signature===null?[]:applicable.map(({r,i})=>({index:i,occurrences:r.occurrences,firstSampleUtc:r.firstSampleUtc,lastSampleUtc:r.lastSampleUtc,endObservation:structuredClone(r.endObservation)}));
 const afterCoveragePathGroups=rows.filter(r=>Array.isArray(r.slices)&&r.slices.some(s=>s.sampledDaeun?.status==='after-coverage')).length;
 const readout={afterCoveragePathGroups,status:'compared',clocks:options,selectedClock:clockId,charts,selectedChart:signature,paths,selectedPath:pathIndex,elapsedMs:c.elapsedMs,candidateCount:new Set(rows.map(r=>r.signature)).size,pathGroupCount:rows.length,sampledOccurrences:rows.reduce((n,r)=>n+r.occurrences,0),individual:Array.from({length:c.n},(_,i)=>bounds(rows.map(r=>r.individual[i]))),joint:bounds(rows.map(r=>r.joint)),countsAreProbabilities:false,continuousBirthClockInference:'not-asserted',actualVoidRemoval:'unresolved'};
 if(selected){const r=selected.r;if(!Array.isArray(r.slices)||!r.slices.length)return invalid('physical-path-records-required');let end=null,elapsed=0;const periods=[];
  for(const s of r.slices){const a=Date.parse(s.startUtc),b=Date.parse(s.endExclusiveUtc);if(!Number.isSafeInteger(a)||!Number.isSafeInteger(b)||b<=a||end!==null&&a!==end||s.elapsedMs!==b-a||!states.has(s.joint)||!Array.isArray(s.individual)||s.individual.length!==c.n||!s.individual.every(v=>states.has(v))||!Array.isArray(s.evidence)||s.evidence.length!==c.n||s.evidence.some((x,i)=>x.state!==s.individual[i]||!Array.isArray(x.witnesses)))return invalid('invalid-physical-path');
   if(s.joint==='observed'&&s.individual.some(x=>x!=='observed')||s.individual.includes('excluded')&&s.joint!=='excluded')return invalid('inconsistent-joint-physical-path');
   periods.push({startUtc:s.startUtc,endExclusiveUtc:s.endExclusiveUtc,elapsedMs:s.elapsedMs,daeun:structuredClone(s.sampledDaeun),individual:[...s.individual],joint:s.joint,evidence:structuredClone(s.evidence)});end=b;elapsed+=s.elapsedMs;
  }
  if(elapsed!==c.elapsedMs)return invalid('incomplete-physical-path');
  const exact=[...Array.from({length:c.n},(_,i)=>recompute(periods,s=>s.individual[i])),recompute(periods,s=>s.joint)],claimed=[...r.individual,r.joint];if(exact.some((x,i)=>metrics.some(k=>x[k]!==claimed[i][k])))return invalid('physical-duration-mismatch');
  readout.selectedPhysicalPath={signature:r.signature,occurrences:r.occurrences,firstSampleUtc:r.firstSampleUtc,lastSampleUtc:r.lastSampleUtc,endObservation:structuredClone(r.endObservation),individual:structuredClone(r.individual),joint:structuredClone(r.joint),periods};
 }
 return readout;
}
