import test from 'node:test';import assert from 'node:assert/strict';
import {prepareTimingDirectionMatrix as prepare,compareTimingDirectionMatrices as compare} from './timing-direction-matrix.mjs';
import {resolveTimingPhysicalDomain} from './timing-physical-domain.mjs';
import {prepareMultiAxisProfileSensitivity as matrix} from './multi-axis-profile-sensitivity.mjs';
const levels=['daeun','seun','wolun','ilun'],slots=['visible','carryover','intermediate','principal'],axes=['thermal','moisture','structure'];
const root={Ja:['Im',null,'Gye'],Chuk:['Gye','Sin','Gi'],In:['Mu','Byeong','Gap'],Myo:['Gap',null,'Eul'],Jin:['Eul','Gye','Mu'],Sa:['Mu','Gyeong','Byeong'],O:['Byeong','Gi','Jeong'],Mi:['Jeong','Eul','Gi'],Sin:['Mu','Im','Gyeong'],Yu:['Gyeong',null,'Sin'],Sul:['Sin','Jeong','Mu'],Hae:['Mu','Gap','Im']};
const birth=(birthDate,birthTime='')=>({birthDate,birthTime,zone:'Asia/Seoul',dayRule:'late-rat'}),o=(date,time='12:00')=>({date,time,zone:'Asia/Seoul'}),opt={direction:'forward'};
const requests=levels.flatMap(level=>slots.flatMap(slot=>axes.map(axis=>({level,slot,axis}))));
function oracle(d,b,q){
 const p=b.observed[q.level];if(!p)return {coverage:b.inactive.includes(q.level)?'inactive':'withheld',stem:null,state:b.inactive.includes(q.level)?'inactive':'withheld'};
 const stem=q.slot==='visible'?p.stem:root[p.branch][slots.indexOf(q.slot)-1];if(!stem)return {coverage:'checked-absent',stem:null,state:'checked-absent'};return {coverage:'checked',stem,state:d.stems.find(s=>s.stem===stem).axes[q.axis].state};
}
const status=xs=>xs.some(s=>['opposes','neutral','inactive','checked-absent'].includes(s))?'excluded':xs.every(x=>x==='supports')?'supported':'unresolved';
test('observed incoming slots are distinct from withheld decade and absent hidden roles, and only one chart/profile can satisfy all',()=>{
 let cases=0,cells=0,checked=0,unknown=0,inactive=0,absent=0,changes=0;
 const fixtures=[[birth('1994-03-18'),o('2025-02-03'),o('2025-02-05')],[birth('1980-01-18','10:10'),o('2025-07-06'),o('2025-07-07')],[birth('2024-07-05','10:10'),o('2024-07-06'),o('2024-07-07')]];
 for(const [b,from,to] of fixtures){
  const d=matrix(b).overview(),a=prepare(b,from,opt),z=prepare(b,to,opt),ab=resolveTimingPhysicalDomain(b,from,opt),zb=resolveTimingPhysicalDomain(b,to,opt);assert.equal(a.status,'prepared-timing-direction-matrix');assert.equal(z.status,'prepared-timing-direction-matrix');
  for(let i=0;i<requests.length;i+=2)for(let j=i+1;j<requests.length;j+=5){
   const qs=[requests[i],requests[j]],x=a.query(qs),y=z.query(qs);assert.equal(x.status,'compared-timing-direction-matrix');assert.equal(y.status,x.status);
   const v=compare(x,y);assert.equal(v.status,'compared-timing-direction-endpoints');
   let n=0;for(const row of d.rows)for(const c of row.cells){
    const w=qs.map(q=>oracle(c,ab,q)),u=qs.map(q=>oracle(c,zb,q)),p=x.rows[n],q=y.rows[n],r=v.rows[n];
    assert.deepEqual(p.evidence.map(e=>({coverage:e.coverage,stem:e.stem,state:e.state})),w);assert.deepEqual(q.evidence.map(e=>({coverage:e.coverage,stem:e.stem,state:e.state})),u);
    assert.equal(p.status,status(w.map(e=>e.state)));assert.equal(q.status,status(u.map(e=>e.state)));assert.equal(r.signature,row.signature);assert.equal(r.profile,c.profile);assert.equal(r.before,p.status);assert.equal(r.after,q.status);
    checked+=w.filter(e=>e.coverage==='checked').length;unknown+=w.filter(e=>e.coverage==='withheld').length;inactive+=w.filter(e=>e.coverage==='inactive').length;absent+=w.filter(e=>e.coverage==='checked-absent').length;
    changes+=r.conditionChanges.filter(e=>e.before!==e.after).length;n++;cells++;
   }cases++;
  }
 }
 const x=prepare(birth('1994-03-18'),o('2025-02-03'),opt).query([requests[0]]),y=prepare(birth('1998-03-18'),o('2025-02-03'),opt).query([requests[0]]);assert.equal(compare(x,y).status,'withheld');
 console.log({cases,cells,checked,unknown,inactive,absent,changes});assert.ok(checked&&unknown&&inactive&&absent&&changes);
});
test('endpoint evidence cannot be forged or rejoined under a different Daeun policy',()=>{
 const b=birth('1980-01-18','10:10'),qs=[requests[0],requests[13]],a=prepare(b,o('2025-07-06'),opt),z=prepare(b,o('2025-07-07'),opt);
 const x=a.query(qs),y=z.query(qs),expected=compare(x,y);
 assert.equal(expected.status,'compared-timing-direction-endpoints');
 assert.equal(compare(structuredClone(x),y).reason,'trusted-direction-results-required');
 assert.equal(compare(x,structuredClone(y)).reason,'trusted-direction-results-required');
 x.rows[0].states[0]='forged';x.rows[0].evidence[0].stem='forged';x.conditions[0].axis='forged';x.observationUtc='forged';
 assert.deepEqual(compare(x,y),expected);
 const reverse=prepare(b,o('2025-07-07'),{direction:'reverse'}).query(qs);
 assert.equal(compare(a.query(qs),reverse).reason,'same-birth-and-period-policy-required');
 assert.equal(prepare(b,o('2025-07-06'),{...opt,order:1}).reason,'reference-decade-not-permitted');
});
