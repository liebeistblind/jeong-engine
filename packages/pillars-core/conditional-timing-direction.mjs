// Retained actual Daeun choices per exact natal signature, never a guessed
// hour or a relaxed enumeration of all 60 pillars. Counts are separate from
// observed-period evidence and from any claim of empirical predictive accuracy.
import {resolveTimingPhysicalDomain,timingPhysicalDomainInputs} from './timing-physical-domain.mjs';
import {daeunStableRecordedMinuteIntervals,hiddenStemsFor} from './index.mjs';
import {prepareMultiAxisProfileSensitivity} from './multi-axis-profile-sensitivity.mjs';
const pos=['year','month','day','hour'],levels=['daeun','seun','wolun','ilun'],slots=['visible','carryover','intermediate','principal'],axes=['thermal','moisture','structure','disease-remedy','mediation'];
const meta={countsAreProbabilities:false,actualPeriodEffect:'not-established',actualUsefulGod:'not-established',continuousDateCoverage:'not-asserted',rankingAltered:false};
const reject=reason=>({status:'withheld',reason,...meta});
const sig=c=>pos.map(p=>c[p]?.pillar).join('|'),key=q=>[q.level,q.slot,q.axis].join('/');
const valid=q=>q&&levels.includes(q.level)&&slots.includes(q.slot)&&axes.includes(q.axis);
const k=r=>JSON.stringify([r.status,r.order??null,r.pillar??null]);
const total=(xs,x)=>xs.reduce((n,r)=>n+r[x],0);
const classify=ss=>ss.some(s=>['opposes','neutral','inactive','checked-absent'].includes(s))?'excluded':ss.every(s=>s==='supports')?'supported':'unresolved';
function observedPeriod(b,variant,level){
 if(level==='daeun'){
  if(['before-birth','before-first'].includes(variant.status))return {coverage:'inactive',pillar:null};
  if(variant.status!=='active')return {coverage:'withheld',pillar:null};
  const [stem,branch]=variant.pillar.split(' ');return {coverage:'checked',pillar:variant.pillar,stem,branch};
 }
 const p=b.observed[level];return p?{coverage:'checked',...p}:{coverage:'withheld',pillar:null};
}
function evidence(b,variant,cell,q){
 const p=observedPeriod(b,variant,q.level);
 if(p.coverage!=='checked')return {...q,pillar:p.pillar,stem:null,coverage:p.coverage,state:p.coverage,evidence:null};
 const stem=q.slot==='visible'?p.stem:hiddenStemsFor(p.branch).find(h=>h.role===q.slot)?.stem;
 if(!stem)return {...q,pillar:p.pillar,stem:null,coverage:'checked-absent',state:'checked-absent',evidence:null};
 const e=cell.stems.find(s=>s.stem===stem).axes[q.axis];
 return {...q,pillar:p.pillar,stem,coverage:'checked',state:e.state,evidence:e};
}
export function prepareConditionalTimingDirection(birth,observation,{direction=''}={}){
 if(birth?.birthTime||!['forward','reverse','birth-rule'].includes(direction))return reject('unknown-birth-clock-and-explicit-direction-required');
 let b,model,m;try{b=resolveTimingPhysicalDomain(birth,observation,{direction});if(b.status!=='checked')return reject(b.reason);
  if(b.unavailable.length!==1||b.unavailable[0]!=='daeun'||b.inactive.length)return reject('only-open-daeun-required');
  const trusted=timingPhysicalDomainInputs(b);m=daeunStableRecordedMinuteIntervals(trusted.birth,b.observationUtc,trusted.direction);
  model=prepareMultiAxisProfileSensitivity(birth);
 }catch{return reject('checked-birth-and-timing-domain-required');}
 if(!m||model.status!=='prepared-multi-axis-profile-matrix')return reject('checked-model-required');
 const d=model.overview(),names=b.charts.map(sig),expected=new Set(names);
 if(new Set(d.rows.map(r=>r.signature)).size!==names.length||d.rows.some(r=>!expected.has(r.signature))||m.sampledOptions.some(r=>!expected.has(r.signature))||new Set(m.sampledOptions.map(r=>r.signature)).size!==names.length||m.rows.some(r=>!expected.has(r.signature))||m.withheld.some(r=>!expected.has(r.signature)))return reject('exact-chart-domains-disagree');
 if(total(m.sampledOptions,'occurrences')!==m.occurrences||total(m.rows,'modeledMs')!==m.coveredMs||m.coveredMinutes+m.withheld.length!==m.occurrences||m.coveredMs!==m.coveredMinutes*60000||m.rows.some(r=>total(r.periods,'modeledMs')!==r.modeledMs||r.modeledMs!==r.minuteOccurrences*60000))return reject('recorded-minute-partition-disagrees');
 const roster=d.rows.map(r=>{
  const samples=m.sampledOptions.filter(x=>x.signature===r.signature),retained=m.rows.find(x=>x.signature===r.signature);
  const variants=new Map();for(const x of samples){const old=variants.get(k(x))??{status:x.status,pillar:x.pillar,order:x.order,sampledOccurrences:0,modeledBirthMs:0};old.sampledOccurrences+=x.occurrences;variants.set(k(x),old);}
  for(const x of retained?.periods??[]){const old=variants.get(k(x))??{status:x.status,pillar:x.pillar,order:x.order,sampledOccurrences:0,modeledBirthMs:0};old.modeledBirthMs+=x.modeledMs;variants.set(k(x),old);}
  const withheldMinutes=m.withheld.filter(x=>x.signature===r.signature).length;
  if(total(samples,'occurrences')!==(retained?.minuteOccurrences??0)+withheldMinutes)return null;
  return {...r,variants:[...variants.values()],withheldMinutes};
 });
 if(roster.some(x=>!x))return reject('candidate-minute-partition-disagrees');
 return Object.freeze({status:'prepared-conditional-timing-direction',candidateCount:names.length,profileCount:d.profiles.length,coveredBirthMs:m.coveredMs,sampledOccurrences:m.occurrences,withheldMinutes:m.withheld.length,...meta,query(qs){
  if(!Array.isArray(qs)||!qs.length||qs.length>6||qs.some(q=>!valid(q))||new Set(qs.map(key)).size!==qs.length||!qs.some(q=>q.level==='daeun'))return reject('distinct-conditions-with-daeun-required');
  const cells=roster.flatMap(row=>row.cells.map(cell=>{
   const variants=row.variants.map(v=>{const ev=qs.map(q=>evidence(b,v,cell,q)),states=ev.map(e=>e.state);return {...v,evidence:ev,states,result:classify(states)};});
   const summarize=select=>{const rows=variants.filter(select);return {sampledOccurrences:total(rows,'sampledOccurrences'),modeledBirthMs:total(rows,'modeledBirthMs')};};
   return {signature:row.signature,profile:cell.profile,withheldMinutes:row.withheldMinutes,variants,individual:qs.map((_,i)=>summarize(v=>v.states[i]==='supports')),joint:summarize(v=>v.result==='supported'),unresolved:summarize(v=>v.result==='unresolved')};
  }));
  // Never sum over profiles as if the same birth minute occurred three times.
  const profiles=d.profiles.map(profile=>({profile,jointModeledBirthMs:total(cells.filter(c=>c.profile===profile).map(c=>c.joint),'modeledBirthMs'),jointSampledOccurrences:total(cells.filter(c=>c.profile===profile).map(c=>c.joint),'sampledOccurrences')}));
  return structuredClone({status:'conditional-timing-direction-evidence',conditions:qs,observationUtc:b.observationUtc,cellCount:cells.length,coveredBirthMs:m.coveredMs,sampledOccurrences:m.occurrences,withheldMinutes:m.withheld.length,profiles,cells,...meta});
 }});
}
