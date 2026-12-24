import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeRelationship} from './relationship-analysis.mjs';
const birth=(birthDate,birthTime)=>({birthDate,birthTime,zone:'Asia/Seoul',dayRule:'midnight'});
const a=birth('1994-03-09','02:10'),b=birth('1997-06-01','10:10');
const side=(r,ref)=>r.questionEvidence.directionalSummary.find(x=>x.reference===ref);
const role=(r,ref,id)=>side(r,ref).roles.find(x=>x.roleId===id);
test('a repeated question route is not a second natal witness, while two positions are distinct',()=>{
 const r=analyzeRelationship(a,b,'partners');
 const sin=role(r,'A','direct-officer'),mu=role(r,'A','indirect-wealth');
 assert.deepEqual([sin.type,sin.witnessCount,sin.routeCount,sin.positions],['same-witness-reused',1,2,['day']]);
 assert.deepEqual(sin.witnesses[0].routes.map(x=>x.block),['shared-commitments','personal-space']);
 assert.deepEqual([mu.type,mu.witnessCount,mu.routeCount,mu.positions],['multiple-positions',2,3,['day','hour']]);
 assert.deepEqual(mu.witnesses.map(x=>[x.targetPosition,x.axis,x.slot]),[['day','branch','principal'],['hour','branch','carryover']]);
 assert.equal(side(r,'A').status,'checked');
 assert.deepEqual(r.temperature,analyzeRelationship(a,b,'family').temperature);
});
test('a missing Hour removes no checked Day witness and cannot imply a fully checked single occurrence',()=>{
 const known=analyzeRelationship(a,b,'partners'),unknown=analyzeRelationship(a,{...b,birthTime:''},'partners');
 const mu=role(unknown,'A','indirect-wealth');
 assert.deepEqual([mu.type,mu.witnessCount,mu.routeCount],['same-witness-reused',1,2]);
 assert.equal(side(unknown,'A').status,'partial');
 assert.deepEqual(side(unknown,'A').coverage.filter(x=>x.status!=='derived').map(x=>[x.targetPosition,x.axis,x.status]),[['hour','branch','target-unconfirmed']]);
 assert.deepEqual(side(unknown,'B'),side(known,'B'));
});
test('reference and target directions remain separate under swap and question choice',()=>{
 const r=analyzeRelationship(a,b,'partners'),swapped=analyzeRelationship(b,a,'partners');
 const aMu=role(r,'A','indirect-wealth'),bMu=role(swapped,'B','indirect-wealth');
 const compact=x=>x.witnesses.map(w=>[w.targetPosition,w.axis,w.slot,w.sign,w.routes.map(q=>q.block).sort()]);
 assert.deepEqual(compact(aMu),compact(bMu));
 assert.deepEqual([aMu.witnessCount,aMu.routeCount],[bMu.witnessCount,bMu.routeCount]);
 const family=analyzeRelationship(a,b,'family'),other=role(family,'A','direct-officer');
 assert.deepEqual([other.type,other.witnessCount,other.routeCount,other.positions],['multiple-positions',2,3,['year','day']]);
 const work=analyzeRelationship(a,b,'collaboration'),workRole=role(work,'A','rival');
 assert.equal(workRole.type,'same-witness-reused');assert.equal(workRole.witnessCount,1);
 assert.equal(r.temperature.score,work.temperature.score);
});
