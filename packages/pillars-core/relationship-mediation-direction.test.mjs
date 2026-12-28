import test from 'node:test';import assert from 'node:assert/strict';
import {prepareRelationshipMediationDirection as prepare} from './relationship-mediation-direction.mjs';
import {prepareRelationshipDirectionMatrix as direction} from './relationship-direction-matrix.mjs';
import {natalClockCoverageFor,chart,hiddenStemsFor} from './index.mjs';
const phases=['Wood','Fire','Earth','Metal','Water'],stems='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' '),positions=['year','month','day','hour'],slots=['visible','carryover','intermediate','principal'],axes=['thermal','moisture','structure'],sides=['A','B'],p=s=>phases[Math.floor(stems.indexOf(s)/2)],mirror=s=>s==='A'?'B':'A',birth=(birthDate,birthTime='')=>({birthDate,birthTime,zone:'Asia/Seoul',dayRule:'late-rat'}),sig=c=>positions.map(k=>c[k].pillar).join('|');
const joint=ss=>ss.includes('excluded')?'excluded':ss.every(x=>x==='supported')?'supported':'unresolved';
const native=(c,owner,scope)=>positions.flatMap(k=>[{id:owner+'/'+k+'/stem',position:k,kind:'visible',phase:p(c[k].stem)},...hiddenStemsFor(c[k].branch).map(h=>({id:owner+'/'+k+'/hidden/'+h.role,position:k,kind:'hidden',phase:p(h.stem)}))]).filter(w=>scope==='all'||w.kind===scope);
function actual(b){return b.birthTime?[chart(b).pillars]:natalClockCoverageFor(b).charts;}
const make=(recipient,from,position,slot,axis,i)=>({recipient,from,to:phases[(phases.indexOf(from)+2)%5],position,slot,axis,natalScope:['all','visible','hidden'][i%3],distinctNatalPillars:i%2===0});
const key=r=>JSON.stringify([r.a,r.b,r.profile]),mirrorID=id=>mirror(id[0])+id.slice(1);
test('counterpart is the actual physical source on the other chart; recipient natal endpoints, shared profile and mirror must agree',()=>{
 let checks=0,positives=0,absent=0,different=0,noPair=0,unresolved=0,mirrorChecks=0,conflicts=0,cases=0;
 for(const [a,b] of [[birth('1994-03-18'),birth('1998-03-18')],[birth('1980-01-18','10:10'),birth('1998-03-18')]]){
  const A=actual(a),B=actual(b),m=prepare(a,b),d=direction(a,b),rev=prepare(b,a);assert.equal(m.status,'prepared-relationship-mediation-direction');
  const queries=[];let i=0;
  for(const side of sides)for(const [k,from] of phases.entries())for(const [j,position] of positions.entries()){
   const slot=slots[(k+j)%slots.length],axis=axes[(k+2*j)%axes.length];queries.push(make(side,from,position,slot,axis,i++));
  }
  // Ensure all visible and hidden roles and both chart perspectives occur.
  for(const q of queries){
   const r=m.query([q]),raw=d.query([{recipient:q.recipient,position:q.position,slot:q.slot,axis:q.axis}]),mirrored=rev.query([{...q,recipient:mirror(q.recipient)}]);
   assert.equal(r.status,'compared-relationship-mediation-direction');assert.equal(r.cellCount,raw.cellCount);assert.deepEqual(r.summary,mirrored.summary);const rm=new Map(mirrored.rows.map(x=>[JSON.stringify([x.b,x.a,x.profile]),x]));
   for(const [j,c] of r.rows.entries()){
    const x=raw.rows[j],e=x.evidence[0],roster=q.recipient==='A'?A:B,candidate=roster.find(z=>sig(z)===(q.recipient==='A'?c.a:c.b)),w=native(candidate,q.recipient,q.natalScope),pairs=w.filter(x=>x.phase===q.from).flatMap(a=>w.filter(b=>b.phase===q.to&&(!q.distinctNatalPillars||a.position!==b.position)).map(b=>[a.id,b.id])),middle=phases[(phases.indexOf(q.from)+1)%5],state=!pairs.length?'no-natal-restraining-pair':e.coverage==='withheld'?'counterpart-unresolved':e.coverage==='checked-absent'?'counterpart-absent':p(e.stem)!==middle?'different-counterpart-phase':'counterpart-bridge-witnessed',condition=['no-natal-restraining-pair','counterpart-absent','different-counterpart-phase'].includes(state)||['opposes','neutral','checked-absent'].includes(e.state)?'excluded':state==='counterpart-bridge-witnessed'&&e.state==='supports'?'supported':'unresolved',b0=c.conditions[0].bridge;
    assert.equal(c.status,condition);assert.equal(b0.state,state);assert.deepEqual(b0.pairs,pairs);assert.deepEqual(b0.triples,state==='counterpart-bridge-witnessed'?pairs.map(([a,b])=>[a,e.witness,b]):[]);assert.equal(b0.source.witness,e.witness);assert.equal(b0.source.owner,mirror(q.recipient));assert.equal(b0.source.stem,e.stem);
    const z=rm.get(key(c)),b1=z.conditions[0].bridge;assert.equal(z.status,c.status);assert.equal(b1.state,state);assert.equal(b1.source.recipient,mirror(q.recipient));assert.equal(b1.source.owner,q.recipient);assert.deepEqual(b1.pairs,b0.pairs.map(s=>s.map(mirrorID)));assert.deepEqual(b1.triples,b0.triples.map(s=>s.map(mirrorID)));assert.equal(b1.source.witness,b0.source.witness?mirrorID(b0.source.witness):null);mirrorChecks++;
    if(condition==='supported')positives++;if(condition==='unresolved')unresolved++;if(state==='counterpart-absent')absent++;if(state==='different-counterpart-phase')different++;if(state==='no-natal-restraining-pair')noPair++;checks++;
   }cases++;
  }
  for(let j=0;j<queries.length/2;j++){const qs=[queries[j],queries[j+queries.length/2]],r=m.query(qs),a=m.query([qs[0]]),b=m.query([qs[1]]);assert.equal(r.rows.length,a.rows.length);for(const [i,row] of r.rows.entries())assert.equal(row.status,joint([a.rows[i].status,b.rows[i].status]));if(r.minimalConflict){assert.deepEqual(r.minimalConflict,[1,2]);assert.ok(r.individual.every(x=>x.supported>0)&&r.summary.excluded===r.cellCount);conflicts++;}}
  assert.equal(m.query([queries[0],queries[0]]).status,'withheld');
 }
 console.log({cases,checks,positives,absent,different,noPair,unresolved,mirrorChecks,conflicts});
 assert.ok(checks>10000&&positives>0&&absent>0&&different>0&&noPair>0&&unresolved>0&&mirrorChecks===checks);
});
