// Private P4: same observed natal pattern, allocation hypothesis, one birth millisecond and profile
// throughout each occupied booking. No probability, event prediction or rank.
import {reviewCandidateDates} from './date-review.mjs';
import {prepareRecordedMinuteDaeunOccupiedDomain,dayPillarReferenceFor,hiddenStemsFor,solarTimingAtInstant,ilunPillarAtInstant} from './index.mjs';
import {prepareMultiAxisProfileSensitivity} from './multi-axis-profile-sensitivity.mjs';
import {preparePatternContactReserve} from './pattern-contact-reserve.mjs';
import {meta as patternMeta,valid,classify,patternPeriodCondition} from './pattern-period-evidence.mjs';
const levels=['daeun','seun','wolun','ilun'];
const meta={...patternMeta,selectedClock:null,rankingAltered:false};
const reject=reason=>({status:'withheld',reason,...meta});
const key=q=>JSON.stringify([q.from,q.to,q.mode,q.requireReserve,q.externalRoots,q.level,q.slot,q.match,q.relation,[...q.axes].sort()]);
function stem(p,slot){if(!p)return null;const parts=p.split(' ');if(parts.length!==2)return null;const v=dayPillarReferenceFor(...parts);if(!v)return null;return slot==='visible'?v.stem:hiddenStemsFor(v.branch).find(x=>x.role===slot)?.stem??null;}
function evidence(q,sign,pStatus,cell){
 const id=stem(sign,q.slot),coverage=!sign?(q.level==='daeun'&&['before-birth','before-first'].includes(pStatus)?'inactive':'withheld'):id?'checked':'checked-absent';
 const physical=cell.stems.find(x=>x.stem===id);
 return q.axes.map(axis=>({level:q.level,slot:q.slot,axis,stem:id,pillar:sign,coverage,state:coverage==='checked'?physical?.axes[axis]?.state??'withheld':coverage,evidence:coverage==='checked'?physical?.axes[axis]??null:null}));
}
function accumulator(n){return Array.from({length:n},()=>({lowerMs:0,upperMs:0,longestLowerMs:0,longestUpperMs:0,lo:0,hi:0}));}
function update(a,s,ms){
 if(s==='supported'){a.lowerMs+=ms;a.lo+=ms;}else a.lo=0;
 if(s!=='excluded'){a.upperMs+=ms;a.hi+=ms;}else a.hi=0;
 a.longestLowerMs=Math.max(a.longestLowerMs,a.lo);a.longestUpperMs=Math.max(a.longestUpperMs,a.hi);
}
function summary(a){const {lo,hi,...r}=a;return r;}
function aggregate(n){return Array.from({length:n},()=>({minLowerMs:Infinity,maxUpperMs:0,minLongestLowerMs:Infinity,maxLongestUpperMs:0,positiveLowerOffsets:0,possibleUpperOffsets:0}));}
function add(a,b){a.minLowerMs=Math.min(a.minLowerMs,b.lowerMs);a.maxUpperMs=Math.max(a.maxUpperMs,b.upperMs);a.minLongestLowerMs=Math.min(a.minLongestLowerMs,b.longestLowerMs);a.maxLongestUpperMs=Math.max(a.maxLongestUpperMs,b.longestUpperMs);if(b.lowerMs>0)a.positiveLowerOffsets++;if(b.upperMs>0)a.possibleUpperOffsets++;}
export function prepareRecordedMinutePatternBooking(birth,options){
 if(!birth?.birthTime)return reject('explicit-recorded-birth-minute-required');
 try{birth=structuredClone(birth);options=structuredClone(options??{});}catch{return reject('plain-booking-input-required');}
 const direction=['forward','reverse'].includes(birth.daeunDirection)?birth.daeunDirection:['male','female'].includes(birth.daeunSex)?'birth-rule':null;
 if(!direction)return reject('explicit-personal-daeun-direction-required');
 const clock={zone:options?.zone??birth.zone??'Asia/Seoul',dayRule:options?.dayRule??birth.dayRule??'midnight'};
 let review,model,natal;try{review=reviewCandidateDates(birth,options);model=prepareMultiAxisProfileSensitivity(birth,{basis:'recorded-minute'});natal=preparePatternContactReserve(birth);}catch{return reject('checked-calendar-domain-required');}
 if(model.status!=='prepared-multi-axis-profile-matrix'||natal.status!=='prepared-pattern-contact-reserve'||natal.basis!=='recorded-minute')return reject('complete-pattern-and-profile-domain-required');
 const m=model.overview(),byChart=new Map(m.rows.map(x=>[x.signature,x])),records=review.rootExposureEvidence?.records,periods=review.balanceEvidence?.periods;
 const rawByChart=new Map(natal.overview().rows.map(x=>[x.signature,x]));
 if(!records||!periods||!m.rows.length||byChart.size!==m.rows.length||rawByChart.size!==byChart.size||m.rows.some(r=>!rawByChart.has(r.signature)))return reject('checked-calendar-and-profile-domain-required');
 function compare(w,qs,profile,selectedOffset,onOffset=null){
  if(w?.status!=='compared')return reject('checked-occupied-window-required');
  const start=Date.parse(w.startUtc),end=Date.parse(w.endExclusiveUtc);
  const domain=prepareRecordedMinuteDaeunOccupiedDomain(birth,w.startUtc,w.endExclusiveUtc,{direction});
  if(domain.status!=='prepared-recorded-minute-daeun-occupied-domain'||domain.birthElapsedMs!==60000||new Set(domain.natalIntervals.map(n=>n.signature)).size!==byChart.size||domain.natalIntervals.some(n=>!byChart.has(n.signature)))return reject('recorded-minute-domain-disagrees');
  let cursor=start;const base=[];
  for(const s of w.slices??[]){
   const a=Date.parse(s.startUtc),b=Date.parse(s.endExclusiveUtc),r=records[s.recordRef];
   if(a!==cursor||b<=a||b-a!==s.elapsedMs||r?.periodRefs?.length!==4||JSON.stringify(r.periodRefs)!==JSON.stringify(s.originalPeriodRefs))return reject('incompatible-calendar-partition');
   const signs={};for(const [i,l] of levels.entries())if(l!=='daeun'){
    const p=periods[r.periodRefs[i]];if(!p||!['at-observation','anchor-withheld'].includes(p.status)||!stem(p.pillar,'visible'))return reject('unconfirmed-calendar-period');
    signs[l]=p.pillar;
   }
   // The nominal birth chart's role dictionary is not a substitute for
   // independently checked calendar pillars, especially at a split natal minute.
   try{
    for(const t of [a,b-1]){
     const {seun,wolun}=solarTimingAtInstant(t),ilun=ilunPillarAtInstant(t,clock);
     if(seun?.pillar.pillar!==signs.seun||wolun?.pillar.pillar!==signs.wolun||ilun.pillar!==signs.ilun)return reject('calendar-pillar-witness-disagrees');
     if(Date.parse(seun.endExclusiveUtc)<b||Date.parse(wolun.endExclusiveUtc)<b)return reject('unrepresented-solar-boundary');
    }
   }catch{return reject('unconfirmed-calendar-pillar-witness');}
   base.push({a,b,signs});cursor=b;
  }
  if(cursor!==end||end-start!==w.elapsedMs)return reject('incomplete-booking-partition');
  const reservations=qs.map(q=>natal.query({mode:q.mode,from:q.from,to:q.to,externalRoots:q.externalRoots}));
  if(reservations.some(r=>r.status!=='checked-pattern-contact-reserve-query'))return reject('checked-pattern-reserve-required');
  const reserveByChart=reservations.map(r=>new Map(r.rows.map(x=>[x.signature,x])));
  const memo=new Map(),agg=aggregate(qs.length+1),bySignature=new Map(),selected={value:null};let offsets=0;
  // Reuse an accumulator only after the complete checked path agrees in
  // signature, every occupied instant, status and pillar. Adjacent birth
  // milliseconds can have different Daeun cuts; those are never grouped.
  // This memo is scoped to one immutable query/window/profile.
  let previous=null;
  const samePath=(p,old)=>p.signature===old.signature&&p.spans.length===old.spans.length&&p.spans.every((v,i)=>{const x=old.spans[i];return v.startMs===x[0]&&v.endExclusiveMs===x[1]&&v.status===x[2]&&(v.pillar??null)===x[3];});
  const snapshot=p=>p.spans.map(v=>[v.startMs,v.endExclusiveMs,v.status,v.pillar??null]);
  for(let offset=0;offset<60000;offset++){
   const p=domain.pathAt(offset);if(p.status!=='checked-recorded-minute-occupied-path')return reject('unconfirmed-personal-daeun-path');
   const cell=byChart.get(p.signature)?.cells.find(c=>c.profile===profile);if(!cell)return reject('unconfirmed-profile-cell');
   const details=offset===selectedOffset?[]:null;let a;
   if(!details&&previous&&samePath(p,previous)){a=previous.acc;}
   else{
   a=accumulator(qs.length+1);let i=0,j=0,t=start;
   while(t<end){
    const s=base[i],d=p.spans[j];if(!s||!d||s.a>t||d.startMs>t||d.endExclusiveMs<=t||!['active','before-birth','before-first','after-coverage'].includes(d.status))return reject('incomplete-fixed-birth-path');
    const finish=Math.min(s.b,d.endExclusiveMs),ms=finish-t,signs={...s.signs,daeun:d.pillar??null};if(ms<=0)return reject('invalid-intersection');
    const k=JSON.stringify([p.signature,d.status,signs]);let states=memo.get(k);
    if(!states){
     const raw=rawByChart.get(p.signature);
     if(!raw||reserveByChart.some(r=>!r.has(p.signature)))return reject('same-chart-pattern-reserve-required');
     let parts;try{parts=qs.map((q,i)=>patternPeriodCondition(raw,reserveByChart[i].get(p.signature),q,evidence(q,signs[q.level],d.status,cell)));}catch{return reject('canonical-pattern-period-evidence-required');}
     const ss=parts.map(x=>x.state);states={raw:parts,classes:[...ss,classify(ss)]};memo.set(k,states);
    }
    states.classes.forEach((x,z)=>update(a[z],x,ms));
    if(details)details.push({startUtc:new Date(t).toISOString(),endExclusiveUtc:new Date(finish).toISOString(),elapsedMs:ms,daeunStatus:d.status,signs,parts:states.raw,jointState:states.classes.at(-1)});
    t=finish;if(t===s.b)i++;if(t===d.endExclusiveMs)j++;
   }
   if(i!==base.length||j!==p.spans.length)return reject('incomplete-same-birth-path');
   previous={signature:p.signature,spans:snapshot(p),acc:a};
   }
   let sg=bySignature.get(p.signature);if(!sg){sg={offsets:0,conditions:aggregate(qs.length+1)};bySignature.set(p.signature,sg);}
   sg.offsets++;offsets++;a.forEach((x,z)=>{add(agg[z],x);add(sg.conditions[z],x);});
   if(onOffset)onOffset(offset,p.signature,summary(a.at(-1)));
   if(details)selected.value={offsetMs:offset,signature:p.signature,slices:details,individual:a.slice(0,-1).map(summary),joint:summary(a.at(-1))};
  }
  const describe=x=>({individual:x.slice(0,-1).map((r,i)=>({condition:qs[i],...r})),joint:x.at(-1)});
  return {status:'compared-recorded-minute-pattern-booking',elapsedMs:w.elapsedMs,profile,birthOffsets:offsets,conditions:qs,...describe(agg),bySignature:[...bySignature].map(([signature,x])=>({signature,offsets:x.offsets,...describe(x.conditions)})),hypotheticalWitness:selected.value,distinctStateCells:memo.size,...meta};
 }
 const validConditions=qs=>Array.isArray(qs)&&qs.length>0&&qs.length<=3&&Array.from(qs).every(valid)&&new Set(qs.map(key)).size===qs.length;
 const validIndex=i=>Number.isSafeInteger(i)&&i>=0&&i<review.rows.length;
 function getExplicitWindow(index,alternative){
  const row=review.rows[index],w=row.rootExposureWindow;
  if(w?.status==='conditional-clocks'){
   const a=w.alternatives.find(x=>x.id===alternative);
   if(a?.status!=='calendar-checked'||!a.window)return null;
   const pair=row.repeatedWindowPairs?.find(p=>(p.start.occurrence??'fixed')+'-'+(p.end.occurrence??'fixed')===a.id);
   return {window:a.window,durationCheck:pair?.durationCheck??null,alternative:a.id,scheduleFit:row.fit?.status??null};
  }
  if(alternative||w?.status!=='compared')return null;
  const required=review.plan?.minimumMinutes;
  const durationCheck=required===null||required===undefined?null:{requiredMinutes:required,status:w.elapsedMs>=required*60000?'meets-minimum':'below-minimum'};
  return {window:w,durationCheck,alternative:null,scheduleFit:row.fit?.status??null};
 }
 return Object.freeze({status:'prepared-recorded-minute-pattern-booking',profiles:m.profiles.slice(),...meta,query(index,qs,{profile,inspectOffset=null}={}){
  if(!Number.isSafeInteger(index)||index<0||index>=review.rows.length||!Array.isArray(qs)||!qs.length||qs.length>3||Array.from(qs).some(q=>!valid(q))||new Set(qs.map(key)).size!==qs.length||!m.profiles.includes(profile)||inspectOffset!==null&&(!Number.isSafeInteger(inspectOffset)||inspectOffset<0||inspectOffset>=60000))return reject('valid-date-profile-and-distinct-conditions-required');
  const row=review.rows[index],w=row.rootExposureWindow;
  if(w?.status!=='conditional-clocks')return structuredClone(compare(w,qs,profile,inspectOffset));
  return structuredClone({status:'conditional-clocks',alternatives:w.alternatives.map(a=>{
   const pair=row.repeatedWindowPairs?.find(p=>(p.start.occurrence??'fixed')+'-'+(p.end.occurrence??'fixed')===a.id);
   return {id:a.id,status:a.status,elapsedMs:a.elapsedMs??null,durationCheck:pair?.durationCheck??null,window:a.status==='calendar-checked'&&a.window?compare(a.window,qs,profile,inspectOffset):null};
  }),...meta});
 },queryAcross(bookings,{profile}={}){
  if(!Array.isArray(bookings)||bookings.length<2||bookings.length>4||!m.profiles.includes(profile))return reject('two-to-four-explicit-bookings-required');
  const entries=[],keys=new Set();
  for(const b of bookings){
   if(!b||!validIndex(b.index)||!validConditions(b.conditions)||typeof (b.alternative??'')!=='string')return reject('invalid-booking-condition-domain');
   const got=getExplicitWindow(b.index,b.alternative),minimumContinuousMs=b.minimumContinuousMs??0,minimumMs=b.minimumMs;
   if(!got||!Number.isSafeInteger(minimumMs)||minimumMs<1||minimumMs>got.window.elapsedMs||!Number.isSafeInteger(minimumContinuousMs)||minimumContinuousMs<0||minimumContinuousMs>got.window.elapsedMs)return reject('explicit-window-and-valid-duration-threshold-required');
   const k=b.index;if(keys.has(k))return reject('distinct-occupied-bookings-required');
   keys.add(k);entries.push({...got,index:b.index,conditions:b.conditions,minimumMs,minimumContinuousMs});
  }
  const overall=new Uint8Array(60000).fill(2),signatures=new Uint16Array(60000),ids=new Map(m.rows.map((r,i)=>[r.signature,i+1])),individual=[],individualMasks=[];
  const counts=values=>{const r={supported:0,excluded:0,unresolved:0};for(const v of values)r[v===2?'supported':v===1?'unresolved':'excluded']++;return r;};
  for(const [j,e] of entries.entries()){
   const mask=new Uint8Array(60000),seen=new Uint8Array(60000);let consistent=true;
   const z=compare(e.window,e.conditions,profile,null,(offset,s,summary)=>{
    const id=ids.get(s);if(!id||seen[offset]||j&&signatures[offset]!==id)consistent=false;
    seen[offset]=1;signatures[offset]=id;
    mask[offset]=summary.lowerMs>=e.minimumMs&&summary.longestLowerMs>=e.minimumContinuousMs?2:summary.upperMs<e.minimumMs||summary.longestUpperMs<e.minimumContinuousMs?0:1;
    overall[offset]=Math.min(overall[offset],mask[offset]);
   });
   if(z.status!=='compared-recorded-minute-pattern-booking'||!consistent||!seen.every(x=>x===1))return reject('same-fixed-birth-domain-required');
   individual.push({index:e.index,alternative:e.alternative,durationCheck:e.durationCheck,scheduleFit:e.scheduleFit,minimumMs:e.minimumMs,minimumContinuousMs:e.minimumContinuousMs,counts:counts(mask),joint:z.joint});individualMasks.push(mask);
  }
  const cohorts=[];for(let a=0;a<60000;){let b=a+1;while(b<60000&&overall[b]===overall[a]&&signatures[b]===signatures[a])b++;cohorts.push({signature:m.rows[signatures[a]-1].signature,startOffsetMs:a,endOffsetExclusiveMs:b,state:overall[a]===2?'supported':overall[a]===1?'unresolved':'excluded'});a=b;}
  // Refine the existing joint cohorts without repeating an occupied-window
  // calculation or merging the independent booking thresholds. Each row
  // retains the complete individual state vector on the same birth offset.
  const state=v=>v===2?'supported':v===1?'unresolved':'excluded',conditionCohorts=[];
  for(let a=0;a<60000;){let b=a+1;while(b<60000&&overall[b]===overall[a]&&signatures[b]===signatures[a]&&individualMasks.every(v=>v[b]===v[a]))b++;conditionCohorts.push({signature:m.rows[signatures[a]-1].signature,startOffsetMs:a,endOffsetExclusiveMs:b,state:state(overall[a]),individual:individualMasks.map(v=>state(v[a]))});a=b;}
  const bookingCriteria=entries.map(e=>({index:e.index,alternative:e.alternative,conditions:e.conditions,minimumMs:e.minimumMs,minimumContinuousMs:e.minimumContinuousMs}));
  return structuredClone({status:'compared-same-birth-pattern-across-bookings',profile,birthOffsets:60000,individual,joint:counts(overall),cohorts,bookingCriteria,conditionCohorts,...meta});
 }});
}
