import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeRelationship} from './relationship-analysis.mjs';
const birth=(birthDate,birthTime='10:10',dayRule='midnight')=>({birthDate,birthTime,dayRule,zone:'Asia/Seoul'});
const a=birth('1994-03-09'),b=birth('1997-06-01');
const first=r=>r.questionEvidence.blocks[0].evidence[0].pairRoleCorrespondence;
const links=r=>r.links.map(x=>[x.kind,x.a.slot,x.a.stem,x.a.roleInB,x.b.slot,x.b.stem,x.b.roleInA,x.roleAlignment]);
test('same selected branch pair and different Day Stems can give different labels even for the same actual stem',()=>{
 const x=analyzeRelationship(a,b,'family'),y=analyzeRelationship(a,birth('1997-06-02'),'family');
 const r=first(x),s=first(y);
 assert.equal(r.status,'checked');assert.deepEqual([r.aPosition,r.bPosition,r.axis],['year','year','branch']);
 assert.deepEqual(links(r),[
  ['same-stem','carryover','Sin','direct-officer','intermediate','Sin','direct-officer','same-role'],
  ['opposite-polarity','principal','Mu','indirect-wealth','principal','Gi','direct-wealth','different-role']]);
 assert.deepEqual(links(s),[
  ['same-stem','carryover','Sin','seven-killings','intermediate','Sin','direct-officer','different-role'],
  ['opposite-polarity','principal','Mu','direct-wealth','principal','Gi','direct-wealth','same-role']]);
 assert.deepEqual(x.questionEvidence.blocks[0].evidence[0].rules,y.questionEvidence.blocks[0].evidence[0].rules);
 assert.equal(analyzeRelationship(a,b,'partners').temperature.score,x.temperature.score);
});
test('pair-local evidence excludes exact stems elsewhere; only actual chosen slots, not entire natal roster',()=>{
 const r=analyzeRelationship(a,b,'family');
 const pair=r.questionEvidence.blocks[0].evidence[0];
 assert.ok(pair.roleContext[0].natalEcho.some(x=>x.exact.some(w=>w.position==='hour')));
 assert.ok(pair.pairRoleCorrespondence.links.every(x=>pair.roleContext[0].entries.some(e=>e.slot===x.b.slot&&e.stem===x.b.stem)&&pair.roleContext[1].entries.some(e=>e.slot===x.a.slot&&e.stem===x.a.stem)));
 assert.equal(first(analyzeRelationship(a,b,'collaboration')).links.every(x=>x.a.slot==='visible'&&x.b.slot==='visible'),true);
});
test('unknown target or day stem keeps confirmed direction separate but never claims pair correspondence',()=>{
 const r=analyzeRelationship(a,birth('1997-06-01',''),'partners');
 const partial=r.questionEvidence.blocks[1].evidence[0].pairRoleCorrespondence;
 assert.equal(partial.status,'partial');assert.deepEqual(partial.coverage,{A:'target-unconfirmed',B:'derived'});assert.deepEqual(partial.links,[]);
 const other=first(analyzeRelationship(birth('1994-03-18','','late-rat'),b,'family'));
 assert.equal(other.status,'partial');assert.deepEqual(other.coverage,{A:'anchor-unconfirmed',B:'derived'});assert.deepEqual(other.links,[]);
});
test('swap A/B exactly swaps sources and the receiving perspectives',()=>{
 const r=first(analyzeRelationship(a,birth('1997-06-02'),'family')),s=first(analyzeRelationship(birth('1997-06-02'),a,'family'));
 const flip=x=>({kind:x.kind,a:{slot:x.b.slot,stem:x.b.stem,roleInB:x.b.roleInA},b:{slot:x.a.slot,stem:x.a.stem,roleInA:x.a.roleInB},roleAlignment:x.roleAlignment});
 assert.deepEqual(r.links.map(flip).map(JSON.stringify).sort(),s.links.map(JSON.stringify).sort());
});
