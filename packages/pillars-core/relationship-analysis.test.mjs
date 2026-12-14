import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeRelationship} from './relationship-analysis.mjs';
const birth=(birthDate,birthTime='10:10',dayRule='midnight')=>({birthDate,birthTime,dayRule,zone:'Asia/Seoul'});
const a=birth('1994-03-09'),b=birth('1994-03-25');
const pick=(r,l='day',s='day')=>r.pairs.find(p=>p.aPosition===l&&p.bPosition===s);

test('The two directional day roles differ while the two structural checks survive swapping',()=>{
 const r=analyzeRelationship(a,b),s=analyzeRelationship(b,a);
 assert.equal(r.pairs.length,16);
 assert.equal(r.roles.aFromB.role.id,'seven-killings');
 assert.equal(r.roles.bFromA.role.id,'indirect-wealth');
 assert.deepEqual(r.roles.aFromB,s.roles.bFromA);
 assert.deepEqual(r.roles.bFromA,s.roles.aFromB);
 assert.deepEqual(pick(r).branch.structural,[{id:'half-combination',label:'Half combination'}]);
 assert.deepEqual(pick(r).stem.structural,[{id:'stem-clash',label:'Stem clash'}]);
 for(const p of r.pairs){
  const q=pick(s,p.bPosition,p.aPosition);
  for(const kind of ['stem','branch']){
   assert.equal(p[kind].left,q[kind].right);
   assert.deepEqual(p[kind].structural,q[kind].structural);
   assert.deepEqual(p[kind].symbolic,q[kind].symbolic);
  }
 }
});

test('An unsettled Day withholds both directional roles but not independently known sign checks',()=>{
 const r=analyzeRelationship(birth('1994-03-18','','late-rat'),b);
 assert.equal(r.roles.aFromB.anchorStatus,'ambiguous');
 assert.equal(r.roles.aFromB.status,'withheld');
 assert.equal(r.roles.bFromA.status,'withheld');
 assert.equal(pick(r,'hour','year').branch.leftStatus,'unknown');
 assert.equal(pick(r,'hour','year').branch.status,'withheld');
 assert.notEqual(pick(r,'year','year').branch.status,'withheld');
 const noMatch=r.pairs.find(p=>p.branch.status==='no-supported-match');
 assert.ok(noMatch.branch.left&&noMatch.branch.right);
 assert.deepEqual(noMatch.branch.structural,[]);
});

test('Relationship lens affects the question, never the two charts or their checks',()=>{
 const work=analyzeRelationship(a,b,'collaboration'),care=analyzeRelationship(a,b,'care');
 assert.notEqual(work.reflection.prompt,care.reflection.prompt);
 assert.deepEqual(work.roles,care.roles);
 assert.deepEqual(work.pairs,care.pairs);
 assert.throws(()=>analyzeRelationship(a,b,'rank'),/relationship context/);
});

test('A chosen relationship scenario changes the discussion, never the temperature or pair evidence',()=>{
 const base=analyzeRelationship(a,b);
 const ids=['friends','family','partners','mentoring'];
 const results=ids.map(id=>analyzeRelationship(a,b,id));
 assert.equal(new Set(results.map(r=>r.reflection.prompt)).size,ids.length);
 for(const [i,r] of results.entries()){
  assert.equal(r.reflection.id,ids[i]);
  assert.deepEqual(r.temperature,base.temperature);
  assert.deepEqual(r.roles,base.roles);
  assert.deepEqual(r.pairs,base.pairs);
 }
 const reversed=analyzeRelationship(b,a,'mentoring');
 assert.equal(reversed.reflection.prompt,results[3].reflection.prompt);
 assert.equal(reversed.temperature.tone,base.temperature.tone);
});
