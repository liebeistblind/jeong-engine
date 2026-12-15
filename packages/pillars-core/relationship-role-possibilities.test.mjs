import assert from 'node:assert/strict';
import {test} from 'node:test';
import {analyzeRelationship,relationshipConditionalRoles} from './relationship-analysis.mjs';
import {hiddenStemsFor,tenGodFor} from './index.mjs';

const zone='Asia/Seoul';
const a={birthDate:'1998-03-18',zone},b={birthDate:'1994-03-18',birthTime:'10:10',zone};
const hour={direction:'bFromA',position:'hour'};
const shape=x=>[x.anchor,x.stem,x.branch,x.principal,x.visible.id,x.hidden?.id];

test('An unknown target Hour keeps the visible and principal role on each possible whole pillar',()=>{
 const baseline=analyzeRelationship(a,b);
 const out=relationshipConditionalRoles(a,b,hour);
 assert.equal(out.status,'different-supported-roles');
 assert.equal(out.known.anchor,'Gye');assert.equal(out.known.status,'withheld');
 assert.equal(out.examples.length,12);
 assert.deepEqual(shape(out.examples.find(x=>x.branch==='In')),['Gye','Byeong','In','Gap','direct-wealth','hurting-officer']);
 for(const x of out.examples){
  assert.equal(x.anchor,'Gye');
  assert.equal(hiddenStemsFor(x.branch).find(h=>h.role==='principal').stem,x.principal);
  assert.equal(x.visible.id,tenGodFor(x.anchor,x.stem).id);
  assert.equal(x.hidden.id,tenGodFor(x.anchor,x.principal).id);
 }
 assert.equal(out.examples.some(x=>x.stem==='Byeong'&&x.principal==='Gye'),false);
 assert.deepEqual(analyzeRelationship(a,b),baseline);
 assert.equal(relationshipConditionalRoles({...a,birthTime:'10:10'},b,hour).status,'already-checked');
});

test('A late-Rat Day Stem can change the reference without changing the other chart',()=>{
 const out=relationshipConditionalRoles({...a,dayRule:'late-rat'},b,{direction:'aFromB',position:'day'});
 assert.deepEqual(out.examples.map(shape),[
  ['Gap','Gye','Myo','Eul','direct-resource','rival'],['Eul','Gye','Myo','Eul','indirect-resource','peer'],
 ]);
});

test('A contradictory clock projection is withheld instead of replacing a confirmed natal sign',()=>{
 const out=relationshipConditionalRoles({...a,birthLongitude:0},b,hour);
 assert.equal(out.status,'clock-coverage-unavailable');assert.deepEqual(out.examples,[]);
 assert.equal(out.blockers[0].chart,'A');assert.equal(out.blockers[0].reason,'confirmed-signs-would-change');
 assert.throws(()=>relationshipConditionalRoles(a,b,{direction:'wrong',position:'hour'}),/supported role direction/);
});
