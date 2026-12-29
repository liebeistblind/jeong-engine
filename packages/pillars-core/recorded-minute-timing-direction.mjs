// Observe actual period stems at a chosen date/time under every exact natal
// and Daeun birth-minute slice. The same chart may cross a Daeun boundary.
// These are proposed structural directions, not predictions.
import {recordedMinuteDaeunObservationDomainFor,hiddenStemsFor,timingAt,STRENGTH_MODELS} from './index.mjs';
import {prepareMultiAxisProfileSensitivity} from './multi-axis-profile-sensitivity.mjs';
import {summarizeRecordedMinuteDirectedSlices,intersectRecordedMinuteDirectedSlices} from './recorded-minute-directed-slice-coverage.mjs';
const levels=['daeun','seun','wolun','ilun'],slots=['visible','carryover','intermediate','principal'],axes=['thermal','moisture','structure','disease-remedy','mediation'],states=['supported','excluded','unresolved'];
const meta={selectedBirthSecond:null,countsAreProbabilities:false,actualPeriodEffect:'not-established',actualUsefulGod:'not-established',rankingAltered:false,profileAggregation:'none',referenceDecadeSelected:false};
const fail=reason=>({status:'withheld',reason,...meta}),trusted=new WeakMap();
const key=q=>[q.level,q.slot,q.axis].join('/'),valid=q=>q&&levels.includes(q.level)&&slots.includes(q.slot)&&axes.includes(q.axis);
const classify=ss=>ss.some(s=>['opposes','neutral','inactive','checked-absent'].includes(s))?'excluded':ss.every(s=>s==='supports')?'supported':'unresolved';
function period(slice,observed,level,slot){
 const p=level==='daeun'?slice.daeun.pillar:observed[level]?.pillar;
 if(!p)return {level,slot,stem:null,pillar:null,coverage:level==='daeun'&&['before-birth','before-first'].includes(slice.daeun.status)?'inactive':'withheld'};
 if(slot==='visible')return {level,slot,stem:p.stem,pillar:p.pillar,coverage:'checked'};
 const hidden=hiddenStemsFor(p.branch).find(h=>h.role===slot);return {level,slot,stem:hidden?.stem??null,pillar:p.pillar,coverage:hidden?'checked':'checked-absent'};
}
export function prepareRecordedMinuteTimingDirection(birth,observation,{direction='',order=null}={}){
 if(order!==null)return fail('reference-decade-not-permitted');
 try{
  const observed=timingAt({date:observation.date,time:observation.time??'',zone:observation.zone||birth.zone||'Asia/Seoul',dayRule:birth.dayRule??'midnight',fold:observation.fold??'',allowPartialSolarRange:true});
  const domain=recordedMinuteDaeunObservationDomainFor(birth,observed.observationUtc,{direction});if(domain.status!=='checked-recorded-minute-daeun-observation-domain')return fail(domain.reason);
  const model=prepareMultiAxisProfileSensitivity(birth,{basis:'recorded-minute'});if(model.status!=='prepared-multi-axis-profile-matrix')return fail(model.reason);
  const d=model.overview(),bySig=new Map(d.rows.map(r=>[r.signature,r])),signatures=[...new Set(domain.rows.map(x=>x.signature))],profiles=STRENGTH_MODELS.map(x=>x.id);
  if(d.rows.length!==signatures.length||bySig.size!==signatures.length||signatures.some(x=>!bySig.has(x))||JSON.stringify(d.profiles)!==JSON.stringify(profiles))return fail('exact-same-chart-weight-domain-required');
  const binding={birth:{birthDate:birth.birthDate,birthTime:birth.birthTime,zone:birth.zone??'Asia/Seoul',dayRule:birth.dayRule??'midnight',fold:birth.fold??'',birthLongitude:birth.birthLongitude??null,daeunSex:birth.daeunSex??null},direction,observationZone:observed.zone,timeMode:observed.timeMode};
  const cells=domain.rows.flatMap(slice=>bySig.get(slice.signature).cells.map(cell=>({slice,cell})));
  const measure=rows=>summarizeRecordedMinuteDirectedSlices(domain,rows.map(r=>({sliceId:r.sliceId,profile:r.profile,state:r.state})),profiles);
  return Object.freeze({status:'prepared-recorded-minute-timing-direction',candidateCount:signatures.length,sliceCount:domain.rows.length,profileCount:profiles.length,observationUtc:observed.observationUtc,timeMode:observed.timeMode,...meta,
   query(conditions){
    if(!Array.isArray(conditions)||!conditions.length||conditions.length>6||conditions.some(q=>!valid(q))||new Set(conditions.map(key)).size!==conditions.length)return fail('distinct-period-slot-axis-required');
    const rows=cells.map(({slice,cell})=>{const evidence=conditions.map(q=>{const p=period(slice,observed,q.level,q.slot);if(p.coverage!=='checked')return {...p,axis:q.axis,state:p.coverage,evidence:null};const physical=cell.stems.find(x=>x.stem===p.stem),e=physical?.axes[q.axis];return {...p,axis:q.axis,state:e?.state??'withheld',evidence:e??null,visible:physical?.visible??[],hidden:physical?.hidden??[]};});
      return {sliceId:slice.id,signature:slice.signature,startUtc:slice.startUtc,endExclusiveUtc:slice.endExclusiveUtc,elapsedMs:slice.elapsedMs,direction:slice.direction,termUtc:slice.termUtc,daeun:slice.daeun,profile:cell.profile,state:classify(evidence.map(e=>e.state)),evidence};});
    const coverage=measure(rows);if(coverage.status!=='checked-directed-slice-minute-coverage')return fail(coverage.reason);
    const individual=conditions.map((condition,i)=>({condition,coverage:measure(rows.map(r=>({...r,state:classify([r.evidence[i].state])})))}));
    if(individual.some(x=>x.coverage.status!=='checked-directed-slice-minute-coverage'))return fail('complete-individual-slice-domain-required');
    const value={status:'checked-recorded-minute-timing-direction',observationUtc:observed.observationUtc,timeMode:observed.timeMode,conditions,candidateCount:signatures.length,sliceCount:domain.rows.length,profileCount:profiles.length,slices:domain.rows.map(x=>({sliceId:x.id,signature:x.signature,startUtc:x.startUtc,endExclusiveUtc:x.endExclusiveUtc,elapsedMs:x.elapsedMs,direction:x.direction,termUtc:x.termUtc,daeun:{status:x.daeun.status,order:x.daeun.order,pillar:x.daeun.pillar?.pillar??null}})),coverage,individual,...meta};
    const out=structuredClone(value);trusted.set(out,structuredClone({...value,rows,binding}));return out;
   }
  });
 }catch{return fail('checked-observation-and-birth-required');}
}
export function readRecordedMinuteTimingDirectionCell(result,request){
 const r=trusted.get(result);if(!r||!request||typeof request!=='object'||Array.isArray(request)||Object.keys(request).length!==4||!['sliceId','signature','profile','state'].every(k=>Object.hasOwn(request,k)))return fail('canonical-exact-slice-required');
 const x=r.rows.find(y=>y.sliceId===request.sliceId&&y.signature===request.signature&&y.profile===request.profile&&y.state===request.state);return x?structuredClone({status:'checked-recorded-minute-timing-direction-cell',...meta,...x,conditions:r.conditions,observationUtc:r.observationUtc}):fail('canonical-exact-slice-required');
}
export function compareRecordedMinuteTimingDirectionEndpoints(before,after){
 const a=trusted.get(before),b=trusted.get(after);if(!a||!b)return fail('trusted-endpoint-results-required');
 if(JSON.stringify(a.binding)!==JSON.stringify(b.binding)||JSON.stringify(a.conditions)!==JSON.stringify(b.conditions)||a.coverage.startUtc!==b.coverage.startUtc||a.coverage.endExclusiveUtc!==b.coverage.endExclusiveUtc)return fail('same-birth-profile-and-observation-policy-required');
 const profiles=STRENGTH_MODELS.map(x=>x.id),out=[];
 for(const profile of profiles){const A=a.rows.filter(r=>r.profile===profile),B=b.rows.filter(r=>r.profile===profile),checked=intersectRecordedMinuteDirectedSlices(A,B,a.coverage.startUtc,a.coverage.endExclusiveUtc);
  if(checked.status!=='checked-directed-slice-minute-intersection')return fail(checked.reason);
  const rows=checked.rows.map(r=>{const x=A.find(e=>e.sliceId===r.beforeSliceId),y=B.find(e=>e.sliceId===r.afterSliceId);return {...r,conditionChanges:x.evidence.map((e,k)=>({beforeStem:e.stem,afterStem:y.evidence[k].stem,beforeCoverage:e.coverage,afterCoverage:y.evidence[k].coverage,beforeState:e.state,afterState:y.evidence[k].state}))};});
  out.push({profile,rows,byTransition:checked.byTransition});
 }
 return structuredClone({status:'compared-recorded-minute-timing-direction-endpoints',beforeUtc:a.observationUtc,afterUtc:b.observationUtc,conditions:a.conditions,profiles:out,elapsedMs:60000,...meta});
}
