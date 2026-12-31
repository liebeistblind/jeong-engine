// Private P4 relationship source/recipient pattern inference. No actual
// relationship effect, compatibility score, guessed clock, or useful-god rank.
import {preparePatternContactReserve} from './pattern-contact-reserve.mjs';
import {prepareRelationshipDirectionMatrix} from './relationship-direction-matrix.mjs';
import {natalRecordedMinuteDomainFor} from './index.mjs';
import {summarizeRecordedMinutePairCoverage} from './recorded-minute-pair-coverage.mjs';
import {states,classify,valid,patternPeriodCondition} from './pattern-period-evidence.mjs';
const pos=['year','month','day','hour'],sides=['A','B'],meta={actualPattern:'not-established',actualUsefulGod:'not-established',actualContactEffect:'not-established',actualRelationshipEffect:'not-established',countsAreProbabilities:false,selectedBirthSecondA:null,selectedBirthSecondB:null,temperatureAltered:false,profileAggregation:'none',ranking:null};
const reject=reason=>({status:'withheld',reason,...meta}),trusted=new WeakMap(),tally=rows=>Object.fromEntries(states.map(s=>[s,rows.filter(x=>x.state===s).length]));
const basis=b=>b?.birthTime?'recorded-minute':'standard';
function validQ(q){
 if(!q||!sides.includes(q.recipient)||!pos.includes(q.position)||!Object.keys(q).every(k=>['recipient','position','from','to','mode','requireReserve','externalRoots','slot','match','relation','axes'].includes(k)))return false;
 const {recipient,position,...rest}=q;return valid({...rest,level:'ilun'});
}
const key=q=>JSON.stringify([q.recipient,q.position,q.from,q.to,q.mode,q.requireReserve,q.externalRoots,q.slot,q.match,q.relation,[...q.axes].sort()]);
export function preparePatternRelationshipDirection(birthA,birthB){
 let A,B,natal,timing,domainA,domainB;try{A=structuredClone(birthA);B=structuredClone(birthB);natal={A:preparePatternContactReserve(A),B:preparePatternContactReserve(B)};timing=prepareRelationshipDirectionMatrix(A,B,{basisA:basis(A),basisB:basis(B)});domainA=A.birthTime?natalRecordedMinuteDomainFor(A):null;domainB=B.birthTime?natalRecordedMinuteDomainFor(B):null;}catch{return reject('checked-two-birth-domains-required');}
 if(sides.some(s=>natal[s].status!=='prepared-pattern-contact-reserve')||timing.status!=='prepared-relationship-direction-matrix'||[domainA,domainB].some(d=>d&&d.status!=='checked-recorded-minute-domain'))return reject('complete-candidate-pair-domain-required');
 const charts=Object.fromEntries(sides.map(s=>[s,new Map(natal[s].overview().rows.map(r=>[r.signature,r]))]));if(charts.A.size!==timing.coverageA||charts.B.size!==timing.coverageB)return reject('same-two-whole-chart-domains-required');
 return Object.freeze({status:'prepared-pattern-relationship-direction',candidateCountA:charts.A.size,candidateCountB:charts.B.size,basisA:natal.A.basis,basisB:natal.B.basis,...meta,
  query({profile,requirements}={}){
   if(!Array.isArray(requirements)||!requirements.length||requirements.length>3||Array.from(requirements).some(q=>!validQ(q))||new Set(requirements.map(key)).size!==requirements.length)return reject('distinct-recipient-physical-pattern-conditions-required');
   const requested=[...new Map(requirements.flatMap(q=>q.axes.map(axis=>({recipient:q.recipient,position:q.position,slot:q.slot,axis}))).map(x=>[JSON.stringify(x),x])).values()];if(requested.length>6)return reject('maximum-six-source-axis-observations');
   const model=timing.query(requested);if(model.status!=='compared-relationship-direction-matrix')return reject(model.reason);
   const rows=model.rows.filter(r=>r.profile===profile);if(rows.length!==charts.A.size*charts.B.size||new Set(rows.map(r=>r.a+'/'+r.b)).size!==rows.length)return reject('complete-fixed-profile-chart-pair-required');
   const reserves=requirements.map(q=>natal[q.recipient].query({mode:q.mode,from:q.from,to:q.to,externalRoots:q.externalRoots}));if(reserves.some(x=>x.status!=='checked-pattern-contact-reserve-query'))return reject('checked-recipient-reserve-required');
   let out;try{out=rows.map(r=>{
    const byOwner={A:r.a,B:r.b},parts=requirements.map((q,i)=>{
     const recipient=q.recipient,owner=recipient==='A'?'B':'A',raw=charts[recipient].get(byOwner[recipient]),reserve=reserves[i].rows.find(x=>x.signature===byOwner[recipient]),p=byOwner[owner].split('|')[pos.indexOf(q.position)];
     if(!raw||!reserve||!p)throw Error('invalid-owner-domain');
     const source=q.axes.map(axis=>r.evidence.find(e=>e.recipient===recipient&&e.position===q.position&&e.slot===q.slot&&e.axis===axis));
     if(source.some(e=>!e||e.owner!==owner)||source.some(e=>e.coverage==='checked'&&(!e.witness?.startsWith(owner+'/')||e.witness!==source[0].witness)))throw Error('invalid-other-owner-witness');
     const ev=source.map(e=>({...e,level:q.position,pillar:p})),part=patternPeriodCondition(raw,reserve,{...q,level:q.position},ev);
     return {...part,recipient,owner,incoming:{...part.incoming,owner,recipient,position:q.position,physicalWitness:source[0].witness}};
    });return {a:r.a,b:r.b,profile,intervalsA:charts.A.get(r.a).intervals,intervalsB:charts.B.get(r.b).intervals,parts,state:classify(parts.map(p=>p.state))};
   });}catch{return reject('same-pair-physical-owner-domain-required');}
   let minuteCoverage=null;
   if(domainA&&domainB){minuteCoverage=summarizeRecordedMinutePairCoverage(domainA,domainB,out.map(r=>({a:r.a,b:r.b,state:r.state})));if(minuteCoverage.status!=='checked-recorded-minute-pair-coverage')return reject(minuteCoverage.reason);}
   const value={status:'checked-pattern-relationship-direction',profile,basisA:natal.A.basis,basisB:natal.B.basis,requirements,rows:out,joint:tally(out),individual:requirements.map((_,i)=>({condition:i+1,counts:tally(out.map(r=>r.parts[i]))})),minuteCoverage,...meta};const pub=structuredClone(value);trusted.set(pub,structuredClone(value));return pub;
  }
 });
}
export function readPatternRelationshipDirectionCell(result,request){
 const r=trusted.get(result);if(!r||!request||Object.keys(request).length!==4||!['a','b','profile','state'].every(k=>Object.hasOwn(request,k)))return reject('trusted-pair-profile-selection-required');
 const row=r.rows.find(x=>x.a===request.a&&x.b===request.b&&x.profile===request.profile&&x.state===request.state);return row?structuredClone({status:'checked-pattern-relationship-direction-cell',...row,...meta}):reject('canonical-pair-required');
}

// Full canonical query, with original ordered question and explicit profile.
// The result's presentation copy may be mutated, but cannot alter this proof.
export function readPatternRelationshipDirectionSummary(result,request){
 const r=trusted.get(result);
 if(!r||!request||Object.keys(request).length!==2||request.profile!==r.profile||!Array.isArray(request.requirements)||request.requirements.length!==r.requirements.length)return reject('canonical-complete-pair-query-required');
 try{if(Array.from(request.requirements).some((q,i)=>!validQ(q)||key(q)!==key(r.requirements[i])||JSON.stringify(q.axes)!==JSON.stringify(r.requirements[i].axes)))return reject('canonical-complete-pair-query-required');}catch{return reject('canonical-complete-pair-query-required');}
 return structuredClone({...r,status:'checked-pattern-relationship-direction-summary'});
}
