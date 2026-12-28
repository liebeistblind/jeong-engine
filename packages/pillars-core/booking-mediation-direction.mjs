// Private P4 research: possible generation bridge on one fixed sampled natal
// path and weight profile throughout an actual occupied calendar interval.
// Evidence only, not an actual favorable event, neutralization or ranking.
import {prepareBookingDirectionMatrix} from './booking-direction-matrix.mjs';
import {prepareOuterInnerEvidence} from './outer-inner-evidence.mjs';
const phases=['Wood','Fire','Earth','Metal','Water'],stems='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' '),levels=['daeun','seun','wolun','ilun'],slots=['visible','carryover','intermediate','principal'],axes=['thermal','moisture','structure'];
const meta={countsAreProbabilities:false,actualMediationEffect:'not-established',actualUsefulGod:'not-established',rankingAltered:false,selectedClock:null,continuousBirthSeconds:'not-inferred'};
const reject=reason=>({status:'withheld',reason,...meta}),phase=s=>phases[Math.floor(stems.indexOf(s)/2)],valid=q=>q&&phases.includes(q.from)&&phases[(phases.indexOf(q.from)+2)%5]===q.to&&levels.includes(q.level)&&slots.includes(q.slot)&&axes.includes(q.axis)&&['all','visible','hidden'].includes(q.natalScope)&&typeof q.distinctNatalPillars==='boolean';
const key=q=>JSON.stringify([q.from,q.to,q.level,q.slot,q.axis,q.natalScope,q.distinctNatalPillars]),dirKey=q=>JSON.stringify([q.level,q.slot,q.axis]),joint=xs=>xs.includes('excluded')?'excluded':xs.every(s=>s==='supported')?'supported':'unresolved';
function roster(r){return r.positions.flatMap(p=>[{id:p.visibleWitness,position:p.position,scope:'visible',phase:phase(p.visibleStem)},...p.hidden.map(h=>({id:h.witness,position:p.position,scope:'hidden',phase:phase(h.stem)}))]);}
function condition(q,ws,e){
 const middle=phases[(phases.indexOf(q.from)+1)%5],a=ws.filter(w=>q.natalScope==='all'||q.natalScope===w.scope),pairs=[];
 for(const x of a.filter(w=>w.phase===q.from))for(const y of a.filter(w=>w.phase===q.to))if(!q.distinctNatalPillars||x.position!==y.position)pairs.push([x.id,y.id]);
 const state=!pairs.length?'no-natal-restraining-pair':e.coverage==='withheld'?'incoming-unresolved':['inactive','checked-absent'].includes(e.coverage)?'incoming-absent':phase(e.stem)!==middle?'different-incoming-phase':'incoming-bridge-witnessed';
 const status=['no-natal-restraining-pair','incoming-absent','different-incoming-phase'].includes(state)||['opposes','neutral','inactive','checked-absent'].includes(e.state)?'excluded':state==='incoming-bridge-witnessed'&&e.state==='supports'?'supported':'unresolved';
 return {status,bridge:{state,middle,pairs,triples:state==='incoming-bridge-witnessed'?pairs.map(([x,y])=>[x,e.level+'/'+e.slot,y]):[],source:{level:e.level,slot:e.slot,pillar:e.pillar,stem:e.stem,coverage:e.coverage}},directionState:e.state,directionEvidence:e.evidence};
}
function durations(slices,states){
 let lowerMs=0,upperMs=0,longestLowerMs=0,longestUpperMs=0,runL=0,runU=0;
 for(const [i,s] of slices.entries()){const t=s.elapsedMs;runL=states[i]==='supported'?runL+t:0;runU=states[i]!=='excluded'?runU+t:0;if(states[i]==='supported')lowerMs+=t;if(states[i]!=='excluded')upperMs+=t;longestLowerMs=Math.max(longestLowerMs,runL);longestUpperMs=Math.max(longestUpperMs,runU);}
 return {lowerMs,upperMs,longestLowerMs,longestUpperMs};
}
export function prepareBookingMediationDirection(birth,options){
 let natal,base;try{natal=prepareOuterInnerEvidence(birth);base=prepareBookingDirectionMatrix(birth,options);}catch{return reject('checked-calendar-domain-required');}
 if(natal.status!=='prepared-outer-inner-evidence'||base.status!=='prepared-booking-direction-matrix')return reject(base.reason??natal.reason??'checked-calendar-domain-required');
 const ws=new Map(natal.overview().rows.map(r=>[r.signature,roster(r)]));
 function convert(raw,qs,ds){
  if(raw.status!=='compared-fixed-booking-direction')return raw;
  if(ws.size!==raw.candidateCount||raw.rows.some(r=>!ws.has(r.signature)))return reject('exact-chart-domain-disagrees');
  const rows=raw.rows.map(r=>{
   const slices=r.slices.map(s=>{const conditions=qs.map(q=>condition(q,ws.get(r.signature),s.evidence[ds.findIndex(d=>dirKey(d)===dirKey(q))]));const {evidence,state,...physical}=s;return {...physical,conditions,status:joint(conditions.map(c=>c.status))};});
   return {path:r.path,signature:r.signature,profile:r.profile,occurrences:r.occurrences,slices,joint:durations(slices,slices.map(s=>s.status)),individual:qs.map((q,i)=>({condition:q,...durations(slices,slices.map(s=>s.conditions[i].status))}))};
  });
  const profiles=raw.profiles.map(p=>{const rs=rows.filter(r=>r.profile===p.profile);return {profile:p.profile,minLowerMs:Math.min(...rs.map(r=>r.joint.lowerMs)),maxUpperMs:Math.max(...rs.map(r=>r.joint.upperMs)),minLongestLowerMs:Math.min(...rs.map(r=>r.joint.longestLowerMs)),maxLongestUpperMs:Math.max(...rs.map(r=>r.joint.longestUpperMs)),possibleSupportOccurrences:rs.filter(r=>r.joint.upperMs>0).reduce((n,r)=>n+r.occurrences,0)};});
  return {status:'compared-fixed-booking-mediation',elapsedMs:raw.elapsedMs,candidateCount:raw.candidateCount,pathCount:raw.pathCount,sampledOccurrences:raw.sampledOccurrences,profileCount:raw.profileCount,conditions:qs,profiles,rows,...meta};
 }
 return Object.freeze({status:'prepared-booking-mediation-direction',...meta,query(i,qs){
  if(!Array.isArray(qs)||!qs.length||qs.length>5||qs.some(q=>!valid(q))||new Set(qs.map(key)).size!==qs.length)return reject('valid-distinct-directed-conditions-required');
  const ds=[...new Map(qs.map(q=>[dirKey(q),{level:q.level,slot:q.slot,axis:q.axis}])).values()],raw=base.query(i,ds);
  if(raw.status!=='conditional-clocks')return structuredClone(convert(raw,qs,ds));
  return structuredClone({status:'conditional-clocks',alternatives:raw.alternatives.map(a=>({...a,window:a.window?convert(a.window,qs,ds):null})),...meta});
 }});
}
