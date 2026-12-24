import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeRelationship} from './relationship-analysis.mjs';
import {tenGodFor} from './index.mjs';
const zone='Asia/Seoul',birth=(birthDate,birthTime='10:10',dayRule='midnight')=>({birthDate,birthTime,dayRule,zone});
const a=birth('1994-03-09'),b=birth('1997-06-01'),other=birth('1967-06-01');
const first=r=>r.questionEvidence.blocks[0].evidence[0];
const roles=x=>x.entries.map(e=>[e.slot,e.stem,e.roleId]);

test('the same family question connects each target branch to a different directional hidden role roster',()=>{
 const young=analyzeRelationship(a,b,'family'),older=analyzeRelationship(a,other,'family');
 const [y,z]=[young,older].map(r=>first(r).roleContext[0]);
 assert.equal(y.reference,'A');assert.equal(y.targetChart,'B');assert.equal(y.targetPosition,'year');assert.equal(y.axis,'branch');
 assert.equal(y.anchor,'Gap');assert.equal(z.anchor,'Gap');
 assert.deepEqual(roles(y),[['carryover','Gye','direct-resource'],['intermediate','Sin','direct-officer'],['principal','Gi','direct-wealth']]);
 assert.deepEqual(roles(z),[['carryover','Jeong','hurting-officer'],['intermediate','Eul','rival'],['principal','Gi','direct-wealth']]);
 assert.deepEqual(young.rolePositions.aFromB.year.role,older.rolePositions.aFromB.year.role);
 for(const chart of [young,older])for(const row of first(chart).roleContext)for(const entry of row.entries)
  assert.equal(entry.roleId,tenGodFor(row.anchor,entry.stem).id);
 assert.deepEqual(young.pairs,analyzeRelationship(a,b,'partners').pairs);
 assert.deepEqual(young.temperature,analyzeRelationship(a,b,'collaboration').temperature);
});

test('stem questions use the visible targets, not the branch roster; swapping charts swaps directional sources',()=>{
 const x=analyzeRelationship(a,b,'collaboration'),y=analyzeRelationship(b,a,'collaboration');
 const l=first(x).roleContext,r=first(y).roleContext;
 assert.equal(l[0].axis,'stem');assert.equal(l[0].targetPosition,'month');assert.equal(l[0].entries.length,1);
 assert.equal(l[0].entries[0].slot,'visible');
 assert.deepEqual(roles(l[0]),roles(r[1]));assert.deepEqual(roles(l[1]),roles(r[0]));
 assert.equal(l[0].anchor,r[1].anchor);
});

test('one unknown target does not prevent the other directional role from being derived',()=>{
 const partial=analyzeRelationship(a,birth('1997-06-01',''),'partners');
 const rows=partial.questionEvidence.blocks[1].evidence;
 const [aRef,bRef]=rows[0].roleContext;
 assert.equal(rows[0].status,'unconfirmed');
 assert.equal(aRef.reference,'A');assert.equal(aRef.targetPosition,'hour');
 assert.equal(aRef.status,'target-unconfirmed');assert.deepEqual(aRef.entries,[]);
 assert.equal(bRef.reference,'B');assert.equal(bRef.targetPosition,'day');
 assert.equal(bRef.status,'derived');assert.ok(bRef.entries.length);
 const other=analyzeRelationship(birth('1994-03-18','','late-rat'),b,'family');
 const [unknown,known]=first(other).roleContext;
 assert.equal(unknown.status,'anchor-unconfirmed');assert.equal(unknown.sign,'Chuk');assert.deepEqual(unknown.entries,[]);
 assert.equal(known.status,'derived');
});
