import {reviewKoreanOrthographicName} from './korean-name-onsets.mjs';
import {namingNatalContext} from './naming-natal-context.mjs';
import {civilClockAt} from './index.mjs';
import {namingPhaseRelation} from './naming-review.mjs';
const positions=['year','month','day','hour'],kinds=['visible-stem','visible-branch','hidden','exact-rooted-stem','same-phase-rooted-stem','exact-exposed-hidden','same-phase-exposed-hidden'];
const chartSignature=c=>positions.map(p=>c[p]).join('|');
const DAY=86400000,HOUR=3600000;
const localKey=(wall,rule)=>[Math.floor((wall+(rule==='late-rat'?HOUR:0))/DAY),Math.floor((wall+HOUR)/(2*HOUR))];
function knownStable(c,solar,rule){
 const start=Date.parse(c?.utc);if(c?.status!=='resolved'||!Number.isSafeInteger(start)||!Number.isSafeInteger(c.pillarWall)||solar)return false;
 const end=civilClockAt(start+59999,c.zone);return end.date===c.civilDate&&end.time.slice(0,5)===c.civilTime&&end.offsetSeconds===c.utcOffsetSeconds&&JSON.stringify(localKey(c.pillarWall,rule))===JSON.stringify(localKey(c.pillarWall+59999,rule));
}
const keys=q=>[q.rowIndex,q.kind,q.position].join('/');
function witnesses(physical,phase,q){
 const entries=Object.entries(physical.witnesses).filter(([,w])=>w.element===phase&&(q.position==='any'||w.position===q.position));
 if(q.kind==='visible-stem'||q.kind==='visible-branch'||q.kind==='hidden'){
  const axis=q.kind.replace('visible-','');return entries.filter(([,w])=>w.axis===axis).map(([id])=>({id,links:[]}));
 }
 const isRoot=q.kind.endsWith('rooted-stem'),exact=q.kind.startsWith('exact-');
 if(isRoot)return entries.filter(([,w])=>w.axis==='stem').flatMap(([id,w])=>{
  const ids=physical.roots.find(r=>r.reference===id)?.byBranch.flatMap(r=>(r.hidden??[]).filter(h=>h.kind===(exact?'exact-stem-root':'same-phase-root')).map(h=>h.id))??[];
  return ids.length?[{id,links:ids}]:[];
 });
 return entries.filter(([,w])=>w.axis==='hidden').flatMap(([id,w])=>{
  const row=physical.exposures.find(e=>e.position===w.position)?.rows?.find(r=>r.id===id);
  const ids=row?.visible.filter(v=>v.position!=='day'&&v.kind===(exact?'exact-stem-exposure':'same-phase-exposure')).map(v=>v.id)??[];
  return ids.length?[{id,links:ids}]:[];
 });
}
function minimalConflict(rows,count){
 if(rows.some(r=>r.joint)||!Array.from({length:count},(_,i)=>rows.some(r=>r.individual[i])).every(Boolean))return null;
 for(let k=2;k<=count;k++)for(let mask=1;mask<1<<count;mask++){const ids=Array.from({length:count},(_,i)=>i).filter(i=>mask>>i&1);if(ids.length===k&&!rows.some(r=>ids.every(i=>r.individual[i])))return ids.map(i=>i+1);}
 return null;
}
/** Keep the orthographic name profile separate from pronunciation and compare
 * only its symbolic phases to actual natal physical witnesses. Do not infer
 * beneficial effects, missing-element compensation, or strength from counts. */
export function prepareKoreanNameNatalEvidence(birth,parts){
 const name=reviewKoreanOrthographicName(parts);if(name.status==='withheld')return name;
 let ctx;try{ctx=namingNatalContext(birth);}catch{return {status:'withheld',reason:'valid-birth-context-required'};}
 let candidates;
 if(birth.birthTime){
  if(ctx.status!=='complete'||!knownStable(ctx.birthClock,ctx.solarMinuteBoundary,birth.dayRule??'midnight'))return {status:'withheld',reason:'recorded-minute-chart-unverified'};
  const chart=Object.fromEntries(ctx.positions.map(p=>[p.position,p.stem.sign+' '+p.branch.sign]));candidates=[{chart,physical:ctx.groundingBasis.confirmed}];
 }else{
  const physical=ctx.groundingBasis.candidates;if(ctx.phaseClockCoverage?.status!=='checked'||!physical?.length)return {status:'withheld',reason:'complete-candidate-domain-required'};
  const keys=ctx.phaseClockCoverage.placements.map(p=>chartSignature(p.example)),actual=physical.map(p=>chartSignature(p.chart));if(new Set(keys).size!==keys.length||JSON.stringify([...keys].sort())!==JSON.stringify([...actual].sort()))return {status:'withheld',reason:'incompatible-candidate-domain'};
  candidates=physical;
 }
 if(!candidates.length||candidates.length>64||candidates.some(c=>positions.some(p=>!c.physical.witnesses[p+'/stem']||!c.physical.witnesses[p+'/branch']||!c.physical.exposures.find(e=>e.position===p)?.roster)))return {status:'withheld',reason:'complete-physical-roster-required'};
 const cache=new Map();
 const output=Object.freeze({status:'prepared-korean-orthographic-natal-evidence',coverage:candidates.length,orthographicName:()=>structuredClone(name),
  query(questions){
   if(!Array.isArray(questions)||!questions.length||questions.length>4||questions.some(q=>!q||!Number.isInteger(q.rowIndex)||!name.rows[q.rowIndex]?.phase||!kinds.includes(q.kind)||!['any',...positions].includes(q.position))||new Set(questions.map(keys)).size!==questions.length)return {status:'withheld',reason:'one-to-four-distinct-resolved-symbolic-conditions-required'};
   const columns=questions.map(q=>{const k=keys(q);if(!cache.has(k))cache.set(k,candidates.map(c=>witnesses(c.physical,name.rows[q.rowIndex].phase,q)));return cache.get(k);});
   const rows=candidates.map((c,i)=>{const evidence=columns.map(col=>structuredClone(col[i])),individual=evidence.map(w=>w.length>0);const ids=[...new Set(evidence.flatMap(x=>x.flatMap(w=>[w.id,...w.links])))];const physicalWitnesses=Object.fromEntries(ids.map(id=>[id,structuredClone(c.physical.witnesses[id])]));return {signature:chartSignature(c.chart),individual,joint:individual.every(Boolean),evidence,physicalWitnesses,anchorRelations:questions.map(q=>({day:namingPhaseRelation(name.rows[q.rowIndex].phase,c.physical.witnesses['day/stem'].element),month:namingPhaseRelation(name.rows[q.rowIndex].phase,c.physical.witnesses['month/branch'].element)}))};});
   return {status:'korean-orthographic-natal-evidence-only',rows,candidateCount:rows.length,individual:questions.map((_,i)=>rows.filter(r=>r.individual[i]).length),joint:rows.filter(r=>r.joint).length,minimalConflict:minimalConflict(rows,questions.length),countsAreProbabilities:false,birthFit:'not-evaluated',actualEffect:'not-established'};
  }});return output;
}
