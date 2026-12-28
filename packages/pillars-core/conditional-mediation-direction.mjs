// Conditional timing mediation over actual retained recorded-minute Daeun
// alternatives of the same natal chart and declared strength profile.
// Distinguish assessed minutes, sampled-only alternatives, and uncertainty.
import {prepareConditionalTimingDirection} from './conditional-timing-direction.mjs';
import {prepareOuterInnerEvidence} from './outer-inner-evidence.mjs';
const phases=['Wood','Fire','Earth','Metal','Water'],stems='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' '),levels=['daeun','seun','wolun','ilun'],slots=['visible','carryover','intermediate','principal'],axes=['thermal','moisture','structure'];
const phase=s=>phases[Math.floor(stems.indexOf(s)/2)],meta={countsAreProbabilities:false,actualMediationEffect:'not-established',actualUsefulGod:'not-established',actualPeriodEffect:'not-established',rankingAltered:false,continuousBirthSeconds:'not-inferred'};
const reject=reason=>({status:'withheld',reason,...meta}),valid=q=>q&&phases.includes(q.from)&&phases[(phases.indexOf(q.from)+2)%5]===q.to&&levels.includes(q.level)&&slots.includes(q.slot)&&axes.includes(q.axis)&&['all','visible','hidden'].includes(q.natalScope)&&typeof q.distinctNatalPillars==='boolean';
const key=q=>JSON.stringify([q.from,q.to,q.level,q.slot,q.axis,q.natalScope,q.distinctNatalPillars]);
const nativeRoster=r=>r.positions.flatMap(p=>[{id:p.visibleWitness,position:p.position,slot:'visible',stem:p.visibleStem,phase:phase(p.visibleStem)},...p.hidden.map(h=>({id:h.witness,position:p.position,slot:h.role,stem:h.stem,phase:phase(h.stem)}))]);
function bridge(roster,q,e){
 const all=roster.filter(w=>q.natalScope==='all'||(w.slot==='visible')===(q.natalScope==='visible')),middle=phases[(phases.indexOf(q.from)+1)%5],pairs=[];
 for(const a of all.filter(x=>x.phase===q.from))for(const b of all.filter(x=>x.phase===q.to))if(!q.distinctNatalPillars||a.position!==b.position)pairs.push([a.id,b.id]);
 const source={period:q.level,slot:q.slot,stem:e.stem,pillar:e.pillar,coverage:e.coverage};
 if(!pairs.length)return {state:'no-natal-restraining-pair',middle,pairs,triples:[],source};
 if(e.coverage==='withheld')return {state:'incoming-unresolved',middle,pairs,triples:[],source};
 if(['inactive','checked-absent'].includes(e.coverage))return {state:'incoming-absent',middle,pairs,triples:[],source};
 if(phase(e.stem)!==middle)return {state:'different-incoming-phase',middle,pairs,triples:[],source};
 return {state:'incoming-bridge-witnessed',middle,pairs,triples:pairs.map(([a,b])=>[a,q.level+'/'+q.slot,b]),source};
}
const condition=(b,d)=>['no-natal-restraining-pair','incoming-absent','different-incoming-phase'].includes(b.state)||['opposes','neutral','inactive','checked-absent'].includes(d)?'excluded':b.state==='incoming-bridge-witnessed'&&d==='supports'?'supported':'unresolved';
const joint=ss=>ss.includes('excluded')?'excluded':ss.every(s=>s==='supported')?'supported':'unresolved',sum=(xs,k)=>xs.reduce((n,r)=>n+r[k],0);
const duration=(xs,select)=>{let r=xs.filter(select);return {modeledBirthMs:sum(r,'modeledBirthMs'),sampledOccurrences:sum(r,'sampledOccurrences')};};
const states=['supported','excluded','unresolved'];
export function prepareConditionalMediationDirection(birth,observation,options={}){
 let t,n;try{t=prepareConditionalTimingDirection(birth,observation,options);n=prepareOuterInnerEvidence(birth);}catch{return reject('checked-birth-and-actual-period-domain-required');}
 if(t.status!=='prepared-conditional-timing-direction'||n.status!=='prepared-outer-inner-evidence')return reject(t.reason??n.reason??'checked-domain-required');
 const bySig=new Map(n.overview().rows.map(r=>[r.signature,nativeRoster(r)]));
 if(bySig.size!==t.candidateCount)return reject('exact-chart-domain-disagrees');
 return Object.freeze({status:'prepared-conditional-mediation-direction',candidateCount:t.candidateCount,profileCount:t.profileCount,coveredBirthMs:t.coveredBirthMs,sampledOccurrences:t.sampledOccurrences,withheldMinutes:t.withheldMinutes,...meta,query(qs){
  if(!Array.isArray(qs)||!qs.length||qs.length>5||qs.some(q=>!valid(q))||new Set(qs.map(key)).size!==qs.length||!qs.some(q=>q.level==='daeun'))return reject('distinct-conditions-with-daeun-required');
  const requests=qs.map(q=>({level:q.level,slot:q.slot,axis:q.axis})),unique=[...new Map(requests.map(x=>[JSON.stringify(x),x])).values()],r=t.query(unique);
  if(r.status!=='conditional-timing-direction-evidence'||r.cells.some(c=>!bySig.has(c.signature)))return reject('exact-chart-and-actual-period-domain-disagrees');
  const cells=r.cells.map(c=>{
   const variants=c.variants.map(v=>{
    const conditions=qs.map((q,i)=>{const e=v.evidence[unique.findIndex(x=>JSON.stringify(x)===JSON.stringify(requests[i]))],b=bridge(bySig.get(c.signature),q,e);return {bridge:b,directionState:e.state,directionEvidence:e.evidence,state:condition(b,e.state)};});
    return {status:v.status,order:v.order,pillar:v.pillar,modeledBirthMs:v.modeledBirthMs,sampledOccurrences:v.sampledOccurrences,conditions,state:joint(conditions.map(c=>c.state))};
   });
   return {signature:c.signature,profile:c.profile,withheldMinutes:c.withheldMinutes,variants,summary:Object.fromEntries(states.map(s=>[s,duration(variants,v=>v.state===s)])),individual:qs.map((_,i)=>Object.fromEntries(states.map(s=>[s,duration(variants,v=>v.conditions[i].state===s)])))};
  });
  const profiles=r.profiles.map(({profile})=>{
   const cs=cells.filter(c=>c.profile===profile),variants=cs.flatMap(c=>c.variants);
   if(sum(variants,'modeledBirthMs')!==r.coveredBirthMs||sum(variants,'sampledOccurrences')!==r.sampledOccurrences)return null;
   return {profile,summary:Object.fromEntries(states.map(s=>[s,duration(variants,v=>v.state===s)])),individual:qs.map((_,i)=>Object.fromEntries(states.map(s=>[s,duration(variants,v=>v.conditions[i].state===s)])))};
  });
  if(profiles.some(p=>!p))return reject('inconsistent-profile-coverage');
  return structuredClone({status:'compared-conditional-mediation-direction',conditions:qs,candidateCount:t.candidateCount,profileCount:t.profileCount,cellCount:cells.length,coveredBirthMs:r.coveredBirthMs,sampledOccurrences:r.sampledOccurrences,withheldMinutes:r.withheldMinutes,profiles,cells,...meta});
 }});
}
