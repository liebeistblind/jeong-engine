// One real pair of natal possibilities and one shared declared weight profile.
// Each directional condition belongs to a recipient and a physical source
// position in the other chart. No compatibility score or effect is inferred.
import {prepareOuterInnerEvidence} from './outer-inner-evidence.mjs';
import {prepareMultiAxisProfileSensitivity} from './multi-axis-profile-sensitivity.mjs';
const sides=['A','B'],positions=['year','month','day','hour'],slots=['visible','carryover','intermediate','principal'],axes=['thermal','moisture','structure','disease-remedy','mediation'];
const meta={countsAreProbabilities:false,actualRelationshipEffect:'not-established',actualUsefulGod:'not-established',temperatureAltered:false,profilePolicy:'same-declared-profile-for-both'};
const reject=reason=>({status:'withheld',reason,...meta});
const valid=q=>q&&sides.includes(q.recipient)&&positions.includes(q.position)&&slots.includes(q.slot)&&axes.includes(q.axis);
const key=q=>[q.recipient,q.position,q.slot,q.axis].join('/');
const classify=ss=>ss.some(s=>['opposes','neutral','checked-absent'].includes(s))?'excluded':ss.every(s=>s==='supports')?'supported':'unresolved';
const counts=xs=>Object.fromEntries(['supported','excluded','unresolved'].map(s=>[s,xs.filter(x=>x===s).length]));
function prepareSide(birth,basis){
 const a=prepareOuterInnerEvidence(birth,{basis}),b=prepareMultiAxisProfileSensitivity(birth,{basis});
 if(a.status!=='prepared-outer-inner-evidence'||b.status!=='prepared-multi-axis-profile-matrix')return reject(a.reason??b.reason??'checked-domain-required');
 const x=a.overview().rows,y=b.overview(),bySig=new Map(y.rows.map(r=>[r.signature,r]));
 if(x.length!==y.rows.length||bySig.size!==x.length||new Set(x.map(r=>r.signature)).size!==x.length||x.some(r=>!bySig.has(r.signature)))return reject('exact-chart-domain-disagrees');
 return {status:'checked',profiles:y.profiles,rows:x.map(r=>({signature:r.signature,positions:r.positions,cells:bySig.get(r.signature).cells}))};
}
function evaluate(rows,profile,q){
 const owner=q.recipient==='A'?'B':'A',p=rows[owner].positions.find(p=>p.position===q.position);
 const h=q.slot==='visible'?{stem:p.visibleStem,witness:p.visibleWitness}:p.hidden.find(h=>h.role===q.slot);
 if(!h)return {recipient:q.recipient,owner,position:q.position,slot:q.slot,axis:q.axis,coverage:'checked-absent',stem:null,witness:null,state:'checked-absent',evidence:null};
 const c=rows[q.recipient].cells.find(c=>c.profile===profile),s=c.stems.find(x=>x.stem===h.stem),e=s.axes[q.axis];
 return {recipient:q.recipient,owner,position:q.position,slot:q.slot,axis:q.axis,coverage:'checked',stem:h.stem,witness:owner+'/'+h.witness,state:e.state,evidence:e};
}
export function prepareRelationshipDirectionMatrix(birthA,birthB,{basisA='standard',basisB='standard'}={}){
 let A,B;try{A=prepareSide(birthA,basisA);B=prepareSide(birthB,basisB);}catch{return reject('checked-birth-domains-required');}
 if(A.status!=='checked'||B.status!=='checked')return reject(A.reason??B.reason);
 if(JSON.stringify(A.profiles)!==JSON.stringify(B.profiles))return reject('shared-profile-domain-disagrees');
 const profiles=A.profiles,domain=A.rows.flatMap(a=>B.rows.flatMap(b=>profiles.map(profile=>({A:a,B:b,profile}))));
 return Object.freeze({status:'prepared-relationship-direction-matrix',coverageA:A.rows.length,coverageB:B.rows.length,profileCount:profiles.length,...meta,query(qs){
  if(!Array.isArray(qs)||!qs.length||qs.length>6||qs.some(q=>!valid(q))||new Set(qs.map(key)).size!==qs.length)return reject('distinct-recipient-source-slot-axis-required');
  const rows=domain.map(d=>{const evidence=qs.map(q=>evaluate(d,d.profile,q)),states=evidence.map(e=>e.state);return {a:d.A.signature,b:d.B.signature,profile:d.profile,evidence,states,status:classify(states)};});
  const summary=counts(rows.map(r=>r.status)),individual=qs.map((q,i)=>({condition:q,...counts(rows.map(r=>classify([r.states[i]])))}));
  // An unresolved cell never proves incompatibility. Only no possible
  // support across every complete modeled cell licenses this diagnosis.
  let minimalConflict=null;
  if(summary.excluded===rows.length&&individual.every(x=>x.supported))for(let n=2;n<=qs.length&&!minimalConflict;n++)for(let mask=1;mask<1<<qs.length;mask++){
    const idx=qs.map((_,i)=>i).filter(i=>mask>>i&1);
    if(idx.length===n&&rows.every(r=>classify(idx.map(i=>r.states[i]))==='excluded')){minimalConflict=idx.map(i=>i+1);break;}
  }
  return structuredClone({status:'compared-relationship-direction-matrix',coverageA:A.rows.length,coverageB:B.rows.length,profileCount:profiles.length,cellCount:rows.length,conditions:qs,summary,individual,minimalConflict,rows,...meta});
 }});
}
