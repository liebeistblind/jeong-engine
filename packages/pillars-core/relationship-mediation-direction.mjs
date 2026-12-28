// Compare structural mediation routes of one recipient's natal chart using
// an actual counterpart stem. The counterpart is not a therapeutic agent or
// assigned a relationship outcome. Each question is a symbolic hypothesis;
// repeated source IDs do not represent independent material allocations.
import {prepareRelationshipDirectionMatrix} from './relationship-direction-matrix.mjs';
import {prepareOuterInnerEvidence} from './outer-inner-evidence.mjs';
const phases=['Wood','Fire','Earth','Metal','Water'],stems='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' '),sides=['A','B'],positions=['year','month','day','hour'],slots=['visible','carryover','intermediate','principal'],axes=['thermal','moisture','structure'];
const phase=s=>phases[Math.floor(stems.indexOf(s)/2)],other=s=>s==='A'?'B':'A';
const meta={countsAreProbabilities:false,actualMediationEffect:'not-established',actualRelationshipEffect:'not-established',actualUsefulGod:'not-established',temperatureAltered:false,independentMaterialAllocation:false,profilePolicy:'same-declared-profile-for-both'};
const reject=reason=>({status:'withheld',reason,...meta});
const valid=q=>q&&sides.includes(q.recipient)&&phases.includes(q.from)&&phases[(phases.indexOf(q.from)+2)%5]===q.to&&positions.includes(q.position)&&slots.includes(q.slot)&&axes.includes(q.axis)&&['all','visible','hidden'].includes(q.natalScope)&&typeof q.distinctNatalPillars==='boolean';
const key=q=>JSON.stringify([q.recipient,q.from,q.to,q.position,q.slot,q.axis,q.natalScope,q.distinctNatalPillars]);
const nativeRoster=(row,owner)=>row.positions.flatMap(p=>[{id:owner+'/'+p.visibleWitness,position:p.position,slot:'visible',stem:p.visibleStem,phase:phase(p.visibleStem)},...p.hidden.map(h=>({id:owner+'/'+h.witness,position:p.position,slot:h.role,stem:h.stem,phase:phase(h.stem)}))]);
function bridge(roster,q,incoming){
 const all=roster.filter(w=>q.natalScope==='all'||(w.slot==='visible')===(q.natalScope==='visible')),middle=phases[(phases.indexOf(q.from)+1)%5],pairs=[];
 for(const a of all.filter(x=>x.phase===q.from))for(const b of all.filter(x=>x.phase===q.to))if(!q.distinctNatalPillars||a.position!==b.position)pairs.push([a.id,b.id]);
 const source={recipient:q.recipient,owner:other(q.recipient),position:q.position,slot:q.slot,stem:incoming.stem,coverage:incoming.coverage,witness:incoming.witness};
 if(!pairs.length)return {state:'no-natal-restraining-pair',middle,pairs,triples:[],source};
 if(incoming.coverage==='withheld')return {state:'counterpart-unresolved',middle,pairs,triples:[],source};
 if(incoming.coverage==='checked-absent')return {state:'counterpart-absent',middle,pairs,triples:[],source};
 if(phase(incoming.stem)!==middle)return {state:'different-counterpart-phase',middle,pairs,triples:[],source};
 if(!incoming.witness||!incoming.witness.startsWith(other(q.recipient)+'/'))return null;
 return {state:'counterpart-bridge-witnessed',middle,pairs,triples:pairs.map(([a,b])=>[a,incoming.witness,b]),source};
}
const conditionState=(b,d)=>['no-natal-restraining-pair','counterpart-absent','different-counterpart-phase'].includes(b.state)||['opposes','neutral','checked-absent'].includes(d)?'excluded':b.state==='counterpart-bridge-witnessed'&&d==='supports'?'supported':'unresolved';
const joint=xs=>xs.includes('excluded')?'excluded':xs.every(x=>x==='supported')?'supported':'unresolved';
const counts=xs=>Object.fromEntries(['supported','excluded','unresolved'].map(s=>[s,xs.filter(x=>x===s).length]));
export function prepareRelationshipMediationDirection(birthA,birthB){
 let rel,na,nb;try{rel=prepareRelationshipDirectionMatrix(birthA,birthB);na=prepareOuterInnerEvidence(birthA);nb=prepareOuterInnerEvidence(birthB);}catch{return reject('checked-paired-domains-required');}
 if(rel.status!=='prepared-relationship-direction-matrix'||na.status!=='prepared-outer-inner-evidence'||nb.status!=='prepared-outer-inner-evidence')return reject(rel.reason??na.reason??nb.reason??'checked-paired-domains-required');
 const A=new Map(na.overview().rows.map(r=>[r.signature,nativeRoster(r,'A')])),B=new Map(nb.overview().rows.map(r=>[r.signature,nativeRoster(r,'B')]));
 if(A.size!==rel.coverageA||B.size!==rel.coverageB)return reject('exact-paired-domain-disagrees');
 return Object.freeze({status:'prepared-relationship-mediation-direction',coverageA:rel.coverageA,coverageB:rel.coverageB,profileCount:rel.profileCount,...meta,query(qs){
  if(!Array.isArray(qs)||!qs.length||qs.length>5||qs.some(q=>!valid(q))||new Set(qs.map(key)).size!==qs.length)return reject('valid-distinct-paired-conditions-required');
  const requests=qs.map(q=>({recipient:q.recipient,position:q.position,slot:q.slot,axis:q.axis})),unique=[...new Map(requests.map(q=>[JSON.stringify(q),q])).values()],raw=rel.query(unique);
  if(raw.status!=='compared-relationship-direction-matrix'||raw.rows.some(r=>!A.has(r.a)||!B.has(r.b)))return reject('exact-paired-domain-disagrees');
  const rows=[];for(const r of raw.rows){
   const conditions=[];for(const [i,q] of qs.entries()){
    const e=r.evidence[unique.findIndex(x=>JSON.stringify(x)===JSON.stringify(requests[i]))],roster=q.recipient==='A'?A.get(r.a):B.get(r.b);
    if(e.recipient!==q.recipient||e.owner!==other(q.recipient))return reject('inconsistent-counterpart-owner');
    const b=bridge(roster,q,e);if(!b)return reject('inconsistent-counterpart-physical-witness');
    conditions.push({bridge:b,directionState:e.state,directionEvidence:e.evidence,state:conditionState(b,e.state)});
   }
   rows.push({a:r.a,b:r.b,profile:r.profile,status:joint(conditions.map(c=>c.state)),conditions});
  }
  const summary=counts(rows.map(r=>r.status)),individual=qs.map((_,i)=>counts(rows.map(r=>r.conditions[i].state)));
  let minimalConflict=null;if(summary.excluded===rows.length&&individual.every(x=>x.supported>0))for(let n=2;n<=qs.length&&!minimalConflict;n++)for(let mask=1;mask<1<<qs.length;mask++){
    const idx=qs.map((_,i)=>i).filter(i=>mask>>i&1);if(idx.length===n&&rows.every(r=>joint(idx.map(i=>r.conditions[i].state))==='excluded')){minimalConflict=idx.map(i=>i+1);break;}
  }
  return structuredClone({status:'compared-relationship-mediation-direction',coverageA:raw.coverageA,coverageB:raw.coverageB,profileCount:raw.profileCount,cellCount:rows.length,conditions:qs,summary,individual,minimalConflict,rows,...meta});
 }});
}
