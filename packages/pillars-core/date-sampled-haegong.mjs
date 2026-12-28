// Research: project actual checked booking slices, without selecting a clock
// alternative or evaluating future event success. Unknown physical slots are
// a deliberately relaxed domain, not an inferred natal or time pillar.
import {reviewCandidateDates} from './date-review.mjs';
import {natalClockCoverageFor,daeunSampledOccupiedPaths} from './index.mjs';
import {physicalPeriodWitnesses} from './timing-root-exposure.mjs';
import {NATAL_INTERACTION_RULES} from './natal-interactions.mjs';
import {voidBranchesFor} from './void-branches.mjs';
import {cheoneulFor} from './day-stem-markers.mjs';
const natal=['year','month','day','hour'],levels=['daeun','seun','wolun','ilun'],positions=[...natal,...levels],branches='Ja Chuk In Myo Jin Sa O Mi Sin Yu Sul Hae'.split(' ');
const stems='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' ');
const families={harmony:['six-harmony','three-harmony','seasonal-meeting'],clash:['six-clash'],punishment:['mutual-punishment','self-punishment','punishment-trio']};
const rules=Object.fromEntries(Object.entries(families).map(([f,ids])=>[f,NATAL_INTERACTION_RULES.filter(r=>ids.includes(r.id))]));
const states=['observed','excluded','withheld'],same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),canonical=x=>JSON.stringify(Object.entries(x).sort(([a],[b])=>a.localeCompare(b)));
const timing=p=>levels.includes(p),allowed=(scope,slots)=>scope==='combined'||(scope==='timing')===slots.some(timing);
const qkey=q=>[q.anchor,q.target,q.scope,q.family].join('/');
const valid=q=>q&&['year','day'].includes(q.anchor)&&positions.includes(q.target)&&['natal','timing','combined'].includes(q.scope)&&[...Object.keys(families),'noble'].includes(q.family);
function assignments(slots,domains,signs,original,i=0,used=0,partial={}){
 if(i===slots.length)return [partial];
 const slot=slots[i];return signs.flatMap((s,j)=>!(used>>j&1)&&domains[slot].includes(s)?assignments(slots,domains,signs,original,i+1,used|1<<j,original[slot].length===1?partial:{...partial,[slot]:s}):[]);
}
function compatibleOptions(columns,i=0,chosen={}){
 if(i===columns.length)return true;
 return columns[i].some(x=>Object.keys(x).every(k=>!Object.hasOwn(chosen,k)||chosen[k]===x[k])&&compatibleOptions(columns,i+1,{...chosen,...x}));
}
function evidence(reference,domains,q){
 if(!allowed(q.scope,[q.target])&&q.family==='noble'||q.scope==='natal'&&timing(q.target)||!domains[q.target].length)return {state:'excluded',witnesses:[],options:[]};
 const anchor=reference[q.anchor];if(!anchor.stem||!anchor.branch)return {state:'withheld',witnesses:[],options:[{}]};
 const voidPair=voidBranchesFor(anchor.stem,anchor.branch).branches.map(x=>x.branch),target=domains[q.target].filter(x=>voidPair.includes(x));
 if(!target.length)return {state:'excluded',witnesses:[],options:[]};
 const knownTarget=domains[q.target].length===1,part={...domains,[q.target]:target};
 if(q.family==='noble'){
  const stem=reference.day.stem,n=stem?cheoneulFor(stem).branches:[...new Set(stems.flatMap(x=>cheoneulFor(x).branches))];
  if(!target.some(x=>n.includes(x)))return {state:'excluded',witnesses:[],options:[]};
  if(stem&&knownTarget)return {state:'observed',witnesses:[{id:'cheoneul',positions:[q.target],signs:[target[0]],dayStem:stem}],options:[{}]};
  const options=(stem?[stem]:stems).flatMap(st=>target.filter(br=>cheoneulFor(st).branches.includes(br)).map(br=>({...(!stem?{dayStem:st}:{}),...(!knownTarget?{[q.target]:br}:{})})));
  return {state:'withheld',witnesses:[],options};
 }
 const potential=new Map(),witnesses=[];
 const others=positions.filter(p=>p!==q.target&&domains[p].length);
 function inspect(slots){
  if(!allowed(q.scope,slots))return;
  const known=slots.every(p=>domains[p].length===1);
  for(const rule of rules[q.family])if(rule.signs.length===slots.length){
   const feasible=assignments(slots,part,rule.signs,domains);
   if(!feasible.length)continue;
   if(known)witnesses.push({id:rule.id,positions:slots,signs:slots.map(p=>domains[p][0])});
   else for(const a of feasible)potential.set(canonical(a),a);
  }
 }
 for(let i=0;i<others.length;i++){inspect([q.target,others[i]]);for(let j=i+1;j<others.length;j++)inspect([q.target,others[i],others[j]]);}
 return {state:witnesses.length?'observed':potential.size?'withheld':'excluded',witnesses,options:witnesses.length?[{}]:[...potential.values()]};
}
function duration(slices,read){
 const totals=Object.fromEntries(states.map(k=>[k,0]));let run=0,max=0,possibleRun=0,possibleMax=0;
 for(const s of slices){const state=read(s);totals[state]+=s.elapsedMs;run=state==='observed'?run+s.elapsedMs:0;max=Math.max(max,run);possibleRun=state==='excluded'?0:possibleRun+s.elapsedMs;possibleMax=Math.max(possibleMax,possibleRun);}
 return {durations:totals,observedLowerMs:totals.observed,possibleUpperMs:totals.observed+totals.withheld,longestObservedMs:max,longestPossibleMs:possibleMax};
}
const empty=status=>({status,slices:[],totals:null});
export function prepareDateSampledVoidContacts(birth,options){
 if(!birth||birth.birthTime)return {status:'withheld',reason:'unknown-recorded-birth-clock-required'};
 const direction=['forward','reverse'].includes(birth.daeunDirection)?birth.daeunDirection:['male','female'].includes(birth.daeunSex)?'birth-rule':null;
 if(!direction)return {status:'withheld',reason:'explicit-personal-daeun-direction-required'};
 let coverage;try{coverage=natalClockCoverageFor(birth);}catch{return {status:'withheld',reason:'feasible-natal-chart-domain-required'};}
 const charts=coverage.charts.map(p=>({signature:natal.map(k=>p[k].pillar).join('|'),reference:Object.fromEntries(natal.map(k=>[k,{stem:p[k].stem,branch:p[k].branch}]))}));
 if(!charts.length||charts.length>64||charts.some(c=>natal.some(k=>!c.reference[k].stem||!c.reference[k].branch)))return {status:'withheld',reason:'complete-feasible-natal-chart-domain-required'};
 let review;try{review=reviewCandidateDates(birth,options);}catch{return {status:'withheld',reason:'checked-date-review-required'};}
 const root=review.rootExposureEvidence,dict=review.balanceEvidence;if(!root?.natalWitnesses||!Array.isArray(root.records)||!Array.isArray(dict?.periods))return {status:'withheld',reason:'checked-physical-evidence-required'};
 const baseline=Object.fromEntries(natal.map(p=>[p,{stem:root.natalWitnesses[p+'/stem']?.stem??null,branch:root.natalWitnesses[p+'/branch']?.branch??null}]));
 // Any retained candidate must agree with every confirmed baseline position.
 if(charts.some(c=>natal.some(p=>['stem','branch'].some(a=>baseline[p][a]&&baseline[p][a]!==c.reference[p][a]))))return {status:'withheld',reason:'incompatible-natal-roster'};
 const memo=new Map(),answers=new Map(),pathMemo=new Map(),candidateBySignature=new Map(charts.map(c=>[c.signature,c]));
 function record(slice){
  if(!Number.isSafeInteger(slice.recordRef)||!Array.isArray(slice.originalPeriodRefs)||slice.originalPeriodRefs.length!==4)return null;
  const rec=root.records[slice.recordRef];if(!rec||!same(rec.periodRefs,slice.originalPeriodRefs)||!rec.witnessRefs)return null;
  if(memo.has(slice.recordRef))return memo.get(slice.recordRef);
  const available={},witnesses={};
  for(const [i,l] of levels.entries()){
   const idx=rec.periodRefs[i],at=dict.periods[idx];if(!Number.isSafeInteger(idx)||!at)return null;
   const w=physicalPeriodWitnesses(l,at);
   if(w){Object.assign(witnesses,w);const br=Object.values(w).find(x=>x.axis==='branch')?.branch;if(!br)return null;available[l]=[br];}
   else if(['at-observation','anchor-withheld'].includes(at.status))return null;
   else available[l]=['before-first','before-birth'].includes(at.status)?[]:branches;
  }
  if(canonical(witnesses)!==canonical(rec.witnessRefs))return null;
  memo.set(slice.recordRef,available);return available;
 }
 function window(w,questions,candidate,path){
  const {signature,reference}=candidate;
  if(w?.status!=='compared'||signature!==path.signature||!path.spans?.length)return empty('unconfirmed');
  let cursor=Date.parse(w.startUtc);const end=Date.parse(w.endExclusiveUtc);if(!Number.isSafeInteger(cursor)||!Number.isSafeInteger(end)||end<=cursor||end-cursor!==w.elapsedMs||!w.slices?.length)return empty('unconfirmed');
  const stamp=x=>new Date(x).toISOString(),slices=[];let j=0;
  for(const s of w.slices){
   const a=Date.parse(s.startUtc),b=Date.parse(s.endExclusiveUtc);if(a!==cursor||b<=a||b-a!==s.elapsedMs)return empty('unconfirmed');
   const period=record(s);if(!period)return empty('incompatible-physical-record');
   for(let at=a;at<b;){
    const dw=path.spans[j],ds=Date.parse(dw?.startUtc),de=Date.parse(dw?.endExclusiveUtc);
    if(!Number.isSafeInteger(ds)||!Number.isSafeInteger(de)||ds>at||de<=at||!['active','before-birth','before-first','after-coverage'].includes(dw.status))return empty('incompatible-sampled-daeun-path');
    const active=dw.status==='active',branch=active?dw.pillar?.split(' ')[1]:null;
    if(active&&!branches.includes(branch))return empty('incompatible-sampled-daeun-path');
    // When the baseline has an actual confirmed Daeun, the sampled path must
    // agree; otherwise a contradictory source must not silently overwrite it.
    if(period.daeun.length===0&&active||period.daeun.length===1&&(!active||period.daeun[0]!==branch))return empty('incompatible-confirmed-daeun');
    // Beyond modeled Daeun coverage, retain unresolved branches rather than
    // pretending the position is absent (only the pre-birth/pre-first status is inactive).
    const d={...Object.fromEntries(natal.map(k=>[k,[reference[k].branch]])),...period,daeun:active?[branch]:dw.status==='after-coverage'?branches:[]};
    const checks=questions.map(q=>{const key=signature+'|'+s.recordRef+'|'+(dw.pillar??dw.status)+'|'+qkey(q);if(!answers.has(key))answers.set(key,evidence(reference,d,q));return answers.get(key);});
    const individual=checks.map(x=>x.state),joint=individual.includes('excluded')||!compatibleOptions(checks.map(x=>x.options))?'excluded':individual.includes('withheld')?'withheld':'observed';
    const next=Math.min(b,de);slices.push({startUtc:stamp(at),endExclusiveUtc:stamp(next),elapsedMs:next-at,recordRef:s.recordRef,sampledDaeun:{status:dw.status,pillar:dw.pillar,order:dw.order},individual,joint,evidence:structuredClone(checks.map(({state,witnesses})=>({state,witnesses})))});at=next;if(at===de)j++;
   }
   cursor=b;
  }
  if(cursor!==end||j!==path.spans.length)return empty('unconfirmed');
  return {status:'compared',signature,direction:path.direction,occurrences:path.occurrences,firstSampleUtc:path.firstSampleUtc,lastSampleUtc:path.lastSampleUtc,endObservation:structuredClone(path.endObservation),elapsedMs:w.elapsedMs,individual:questions.map((q,i)=>duration(slices,s=>s.individual[i])),joint:duration(slices,s=>s.joint),slices,actualVoidRemoval:'unresolved'};
 }
 return Object.freeze({status:'prepared-date-sampled-void-evidence',candidateCount:charts.length,rows:review.rows.map((r,i)=>({index:i,date:r.date,status:r.rootExposureWindow?.status??'unconfirmed'})),query(index,questions){
  if(!Number.isSafeInteger(index)||index<0||index>=review.rows.length||!Array.isArray(questions)||!questions.length||questions.length>4||questions.some(q=>!valid(q))||new Set(questions.map(qkey)).size!==questions.length)return {status:'withheld',reason:'valid-row-and-one-to-four-distinct-questions-required'};
  const w=review.rows[index].rootExposureWindow;
  function summarize(w){
   if(w?.status!=='compared')return empty(w?.status??'unconfirmed');
   const key=w.startUtc+'|'+w.endExclusiveUtc;
   if(!pathMemo.has(key)){let paths;try{paths=daeunSampledOccupiedPaths(birth,w.startUtc,w.endExclusiveUtc,direction);}catch{return empty('sampled-paths-unavailable');}pathMemo.set(key,paths);}
   const paths=pathMemo.get(key),roster=paths?.rows;if(paths?.status!=='sampled-recorded-minute-paths'||!roster?.length||roster.reduce((n,r)=>n+r.occurrences,0)!==paths.occurrences||JSON.stringify([...new Set(roster.map(r=>r.signature))].sort())!==JSON.stringify([...candidateBySignature.keys()].sort()))return empty('incompatible-sampled-roster');
   const rows=roster.map(path=>window(w,questions,candidateBySignature.get(path.signature),path));
   if(rows.some(r=>r.status!=='compared'))return {status:'withheld',reason:rows.find(r=>r.status!=='compared').status};
   const metrics=['observedLowerMs','possibleUpperMs','longestObservedMs','longestPossibleMs'];
   const envelope=values=>Object.fromEntries(metrics.map(k=>[k,{min:Math.min(...values.map(v=>v[k])),max:Math.max(...values.map(v=>v[k]))}]));
   return {status:'compared',elapsedMs:w.elapsedMs,candidateCount:charts.length,pathGroupCount:rows.length,sampledOccurrences:paths.occurrences,individual:questions.map((_,i)=>envelope(rows.map(r=>r.individual[i]))),joint:envelope(rows.map(r=>r.joint)),rows};
  }
  const result=w?.status==='conditional-clocks'?{status:'conditional-clocks',selected:null,alternatives:w.alternatives.map(a=>({id:a.id,status:a.status,window:a.status==='calendar-checked'&&a.window?summarize(a.window):null}))}:summarize(w);
  return {...result,actualVoidRemoval:'unresolved',countsAreProbabilities:false,upperBasis:'same-recorded-minute-sampled-paths-remaining-timing-pointwise-relaxed',fixedWholeBirthCandidateAcrossSlices:'same-whole-recorded-minute-natal-candidate',continuousBirthClockInference:'not-asserted',fixedDaeunPathAcrossSlices:'same-sampled-personal-daeun-path'};
 }});
}
