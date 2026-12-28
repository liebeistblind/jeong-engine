// An actual incoming stem may be the middle link of a hypothesized Five
// Phase generation bridge between natal positions. This tests evidence,
// not neutralization, efficacy, or actual Yongshin.
import {prepareTimingDirectionMatrix} from './timing-direction-matrix.mjs';
import {prepareOuterInnerEvidence} from './outer-inner-evidence.mjs';
const phases=['Wood','Fire','Earth','Metal','Water'],stems='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' '),levels=['daeun','seun','wolun','ilun'],slots=['visible','carryover','intermediate','principal'],axes=['thermal','moisture','structure'];
const phase=s=>phases[Math.floor(stems.indexOf(s)/2)];
const meta={countsAreProbabilities:false,actualMediationEffect:'not-established',actualUsefulGod:'not-established',rankingAltered:false};
const reject=reason=>({status:'withheld',reason,...meta});
const valid=q=>q&&phases.includes(q.from)&&phases[(phases.indexOf(q.from)+2)%5]===q.to&&levels.includes(q.level)&&slots.includes(q.slot)&&axes.includes(q.axis)&&['all','visible','hidden'].includes(q.natalScope)&&typeof q.distinctNatalPillars==='boolean';
const key=q=>JSON.stringify([q.from,q.to,q.level,q.slot,q.axis,q.natalScope,q.distinctNatalPillars]);
function natalRoster(row){return row.positions.flatMap(p=>[{id:p.visibleWitness,position:p.position,slot:'visible',stem:p.visibleStem,phase:phase(p.visibleStem)},...p.hidden.map(h=>({id:h.witness,position:p.position,slot:h.role,stem:h.stem,phase:phase(h.stem)}))]);}
function bridge(roster,q,incoming){
 const all=roster.filter(w=>q.natalScope==='all'||(w.slot==='visible')===(q.natalScope==='visible')),middle=phases[(phases.indexOf(q.from)+1)%5];
 const pairs=[];for(const a of all.filter(x=>x.phase===q.from))for(const b of all.filter(x=>x.phase===q.to))if(!q.distinctNatalPillars||a.position!==b.position)pairs.push([a.id,b.id]);
 const source={period:q.level,slot:q.slot,stem:incoming.stem,pillar:incoming.pillar,coverage:incoming.coverage},mediatorId=q.level+'/'+q.slot;
 if(!pairs.length)return {state:'no-natal-restraining-pair',middle,pairs,triples:[],source};
 if(incoming.coverage==='withheld')return {state:'incoming-unresolved',middle,pairs,triples:[],source};
 if(incoming.coverage==='inactive'||incoming.coverage==='checked-absent')return {state:'incoming-absent',middle,pairs,triples:[],source};
 if(phase(incoming.stem)!==middle)return {state:'different-incoming-phase',middle,pairs,triples:[],source};
 return {state:'incoming-bridge-witnessed',middle,pairs,triples:pairs.map(([a,b])=>[a,mediatorId,b]),source};
}
function conditionState(b,d){
 if(['no-natal-restraining-pair','incoming-absent','different-incoming-phase'].includes(b.state)||['opposes','neutral','inactive','checked-absent'].includes(d))return 'excluded';
 if(b.state==='incoming-bridge-witnessed'&&d==='supports')return 'supported';
 return 'unresolved';
}
const both=xs=>xs.includes('excluded')?'excluded':xs.every(x=>x==='supported')?'supported':'unresolved';
export function prepareTimingMediationDirection(birth,observation,options={}){
 let timing,natal;try{timing=prepareTimingDirectionMatrix(birth,observation,options);natal=prepareOuterInnerEvidence(birth);}catch{return reject('checked-domain-required');}
 if(timing.status!=='prepared-timing-direction-matrix'||natal.status!=='prepared-outer-inner-evidence')return reject(timing.reason??natal.reason??'checked-domain-required');
 const bySig=new Map(natal.overview().rows.map(r=>[r.signature,natalRoster(r)]));
 if(bySig.size!==timing.candidateCount)return reject('exact-chart-domain-disagrees');
 return Object.freeze({status:'prepared-timing-mediation-direction',...meta,query(qs){
  if(!Array.isArray(qs)||!qs.length||qs.length>5||qs.some(q=>!valid(q))||new Set(qs.map(key)).size!==qs.length)return reject('valid-distinct-directed-conditions-required');
  // Axis trials can share the same incoming source but each mediation clause
  // remains independent, with actual visible/hidden slot evidence preserved.
  const ts=qs.map(q=>({level:q.level,slot:q.slot,axis:q.axis})),unique=[...new Map(ts.map(t=>[JSON.stringify(t),t])).values()],d=timing.query(unique);
  if(d.status!=='compared-timing-direction-matrix'||d.rows.some(r=>!bySig.has(r.signature)))return reject('exact-chart-domain-disagrees');
  const rows=d.rows.map(r=>{const conditions=qs.map((q,i)=>{const e=r.evidence[unique.findIndex(x=>JSON.stringify(x)===JSON.stringify(ts[i]))],b=bridge(bySig.get(r.signature),q,e);return {bridge:b,directionState:e.state,directionEvidence:e.evidence,state:conditionState(b,e.state)};});return {signature:r.signature,profile:r.profile,conditions,status:both(conditions.map(c=>c.state))};});
  const stats=xs=>Object.fromEntries(['supported','excluded','unresolved'].map(s=>[s,xs.filter(x=>x===s).length]));
  return structuredClone({status:'compared-timing-mediation-direction',candidateCount:d.candidateCount,profileCount:d.profileCount,cellCount:rows.length,conditions:qs,summary:stats(rows.map(r=>r.status)),individual:qs.map((_,i)=>stats(rows.map(r=>r.conditions[i].state))),rows,...meta});
 }});
}
