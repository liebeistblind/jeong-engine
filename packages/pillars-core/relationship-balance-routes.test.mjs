import test from 'node:test';
import assert from 'node:assert/strict';
import {chart,natalBalanceRoutesFor,natalClimateObservationsFor} from './index.mjs';
import {analyzeRelationship} from './relationship-analysis.mjs';
import {relationshipBalanceContextFor,RELATIONSHIP_BALANCE_ROUTE_PROFILE} from './relationship-balance-routes.mjs';
const b=(birthDate,birthTime='10:10',dayRule='midnight')=>({birthDate,birthTime,dayRule,zone:'Asia/Seoul'});
function view(a,b){return analyzeRelationship(a,b,'partners').balanceContext;}
const a=b('1999-05-06'),b2=b('2000-08-20'),unknown=b('1994-03-18','','late-rat'),boundary=b('1994-04-05','09:31');
const route=(d,id)=>d.routes.find(r=>r.id===id);
test('swapping charts exactly swaps directions without merging the reference role families',()=>{
 const x=view(a,b2),y=view(b2,a);assert.deepEqual(x.aFromB,y.bFromA);assert.deepEqual(x.bFromA,y.aFromB);
 assert.equal(x.profile,RELATIONSHIP_BALANCE_ROUTE_PROFILE);assert.notDeepEqual(x.aFromB.anchor,x.bFromA.anchor);
 assert.notEqual(x.aFromB.incomingWitnesses['incoming/day/stem/visible'].tenGod,x.bFromA.incomingWitnesses['incoming/day/stem/visible'].tenGod);
});
test('known reference can read partner confirmed signs even when partner has no confirmed Day Stem',()=>{
 const x=view(a,unknown);assert.ok(x.aFromB.anchor);assert.equal(x.bFromA.anchor,null);
 assert.ok(x.aFromB.incomingSlots.some(s=>s.state==='checked'));assert.equal(x.aFromB.incomingSlots.find(s=>s.position==='day'&&s.axis==='stem').state,'withheld-position');
 assert.ok(x.bFromA.incomingSlots.every(s=>s.state!=='checked'));assert.ok(x.bFromA.routes.every(r=>r.state==='withheld'&&r.sourcePairs.length===0));
});
test('actual recorded solar minute masks target month roster rather than using nominal directional role',()=>{
 const x=view(a,boundary);assert.ok(x.aFromB.incomingSlots.filter(s=>s.position==='month').every(s=>s.state==='withheld-position'&&s.witnessIds===null));
 assert.ok(x.bFromA.referenceSlots.filter(s=>s.position==='month').every(s=>s.state==='withheld'));
 assert.ok(Object.keys(x.aFromB.incomingWitnesses).every(id=>!id.startsWith('incoming/month/')));
});
test('known incoming Day Stem and all named hidden roles are each represented exactly once',()=>{
 const x=view(a,b2).aFromB;
 assert.equal(x.incomingSlots.length,8);assert.equal(x.incomingSlots.filter(s=>s.axis==='stem').length,4);
 assert.ok(x.incomingWitnesses['incoming/day/stem/visible']);
 const ids=x.incomingSlots.flatMap(s=>s.witnessIds??[]);
 assert.equal(new Set(ids).size,ids.length);assert.deepEqual(new Set(ids),new Set(Object.keys(x.incomingWitnesses)));
 assert.ok(Object.values(x.incomingWitnesses).filter(w=>w.axis==='branch').every(w=>['carryover','intermediate','principal'].includes(w.slot)));
});
test('route groups are directional and every pair obeys actual elemental relations',()=>{
 const phases=['Wood','Fire','Earth','Metal','Water'],g=(a,b)=>(phases.indexOf(b)-phases.indexOf(a)+5)%5;
 const x=view(a,b2);
 for(const d of [x.aFromB,x.bFromA])for(const r of d.routes){
  const positions=id=>d.referenceWitnesses[id]??d.incomingWitnesses[id];
  for(const group of r.sourcePairs){
   assert.equal(group.scope,group.fromSource===group.toSource?'incoming-only':'mixed');assert.ok(group.fromSource!=='reference'||group.toSource!=='reference');
   for(const aa of group.left)for(const bb of group.right){const a=positions(aa),b=positions(bb);assert.equal(a.family,r.fromFamily);assert.equal(b.family,r.toFamily);
    if(r.via==='day'){assert.equal(g(a.phase,d.anchor.phase),1);assert.equal(g(d.anchor.phase,b.phase),1);}else assert.equal(g(a.phase,b.phase),r.relation==='generates'?1:2);
   }
  }
 }
});
test('same two people can complete checked absence in one direction but only add an existing route in the other',()=>{
 const x=view(a,b2),left=route(x.aFromB,'wealth-resource'),right=route(x.bFromA,'wealth-resource');
 assert.equal(left.referenceState,'checked-absent');assert.equal(left.activation,'completes-checked-absence');
 assert.deepEqual(left.sourcePairs.map(p=>p.fromSource+'/'+p.toSource),['incoming/reference','incoming/incoming']);
 assert.equal(right.referenceState,'confirmed');assert.equal(right.activation,'additional-witnesses');
 assert.deepEqual(right.sourcePairs.map(p=>p.fromSource+'/'+p.toSource),['reference/incoming','incoming/reference','incoming/incoming']);
});

test('the same counterpart has different directional Ten Gods for each of the ten actual Day Stems',()=>{
 const target=b('2000-08-20'),targetChart=chart(target),anchors=new Set();
 for(let i=0;i<10;i++){
  const birth=b(new Date(Date.UTC(1999,4,1+i)).toISOString().slice(0,10)),x=view(birth,target).aFromB;
  anchors.add(x.anchor.stem);
  const day=x.incomingWitnesses['incoming/day/stem/visible'];
  assert.equal(day.stem,targetChart.pillars.day.stem);
  const phases=['Wood','Fire','Earth','Metal','Water'],d=phases.indexOf(x.anchor.phase),t=phases.indexOf(day.phase);
  assert.equal(day.family,['peer','output','wealth','authority','resource'][(t-d+5)%5]);
  assert.ok(x.incomingSlots.every(s=>s.state==='checked'));
 }
 assert.equal(anchors.size,10);
});
test('nominal role data cannot replace an incompatible or withheld physical slot',()=>{
 const x=chart(a),y=chart(b2),r=analyzeRelationship(a,b2,'partners');
 const bad=structuredClone(r.rolePositions);bad.aFromB.month.target=bad.aFromB.month.target==='Gap'?'Eul':'Gap';bad.aFromB.month.hiddenRoster.branch=bad.aFromB.month.hiddenRoster.branch==='Ja'?'Chuk':'Ja';
 const v=relationshipBalanceContextFor(natalBalanceRoutesFor(x),natalBalanceRoutesFor(y),natalClimateObservationsFor(x),natalClimateObservationsFor(y),bad).aFromB;
 assert.ok(v.incomingSlots.filter(s=>s.position==='month').every(s=>s.state==='withheld-role'&&s.witnessIds===null));
 assert.ok(Object.keys(v.incomingWitnesses).every(i=>!i.startsWith('incoming/month/')));
});
