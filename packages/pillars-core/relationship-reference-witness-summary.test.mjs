import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeRelationship} from './relationship-analysis.mjs';
const birth=(birthDate,birthTime)=>({birthDate,birthTime,zone:'Asia/Seoul',dayRule:'midnight'});
const a=birth('1994-03-09','02:10'),b=birth('1997-06-01','10:10');
const side=(r,reference)=>r.questionEvidence.referenceSummary.find(x=>x.reference===reference);
const witness=(r,reference,position,slot,stem)=>side(r,reference).witnesses.find(x=>x.position===position&&x.slot===slot&&x.stem===stem);
const links=w=>w.links.map(x=>[x.kind,x.targetPosition,x.axis,x.slot,x.stem,x.roleId,x.routes.length]);
test('one reference root can be exact for one target and counterpart for another without becoming two physical roots',()=>{
 const r=analyzeRelationship(a,b,'family'),s=side(r,'A'),mu=witness(r,'A','year','principal','Mu');
 assert.deepEqual([s.status,s.witnessCount,s.linkCount,s.routeCount],['checked',10,15,21]);
 assert.deepEqual([mu.linkCount,mu.routeCount,mu.kinds],[2,3,['counterpart','exact']]);
 assert.deepEqual(links(mu),[
  ['counterpart','year','branch','principal','Gi','direct-wealth',2],
  ['exact','day','branch','principal','Mu','indirect-wealth',1]]);
 assert.deepEqual(mu.links[0].routes,[{block:'family-background',aPosition:'year',bPosition:'year'},{block:'family-personal',aPosition:'day',bPosition:'year'}]);
 for(const item of [witness(r,'A','year','carryover','Sin'),witness(r,'A','hour','intermediate','Sin')]){
  assert.equal(item.linkCount,2);assert.equal(item.routeCount,3);assert.deepEqual(item.kinds,['exact']);
  assert.deepEqual(links(item),[['exact','year','branch','intermediate','Sin','direct-officer',2],['exact','day','branch','carryover','Sin','direct-officer',1]]);
 }
 assert.equal(s.witnesses.filter(x=>x.position==='year'&&x.slot==='principal'&&x.stem==='Mu').length,1);
 assert.equal(s.witnesses.some(x=>x.position==='day'&&x.slot==='visible'),false);
 assert.equal(r.temperature.score,analyzeRelationship(a,b,'partners').temperature.score);
});
test('missing reference Hour preserves checked physical sources, not a false complete absence',()=>{
 const known=analyzeRelationship(a,b,'family'),unknown=analyzeRelationship({...a,birthTime:''},b,'family'),s=side(unknown,'A');
 assert.equal(s.status,'partial');assert.deepEqual(s.referenceUnchecked,[{position:'hour',axis:'stem'},{position:'hour',axis:'branch'}]);
 assert.deepEqual(witness(unknown,'A','year','principal','Mu'),witness(known,'A','year','principal','Mu'));
 assert.equal(s.witnesses.some(x=>x.position==='hour'),false);assert.deepEqual(side(unknown,'B'),side(known,'B'));
 const targetMissing=analyzeRelationship(a,{...b,birthTime:''},'partners');
 const ta=side(targetMissing,'A');assert.equal(ta.status,'partial');assert.deepEqual(ta.referenceUnchecked,[]);
 assert.deepEqual(ta.targetUnchecked.map(x=>[x.targetPosition,x.axis,x.status]),[['hour','branch','target-unconfirmed']]);
 assert.ok(ta.witnesses.every(w=>w.links.every(l=>l.targetPosition!=='hour')));
});
test('distinct visible and hidden slots in the same pillar are distinct actual sources',()=>{
 const r=analyzeRelationship(birth('1994-03-09','04:10'),birth('1967-06-01','10:10'),'family');
 const visible=witness(r,'B','year','visible','Jeong'),hidden=witness(r,'B','year','carryover','Jeong');
 assert.equal(visible.roleId,'rival');assert.equal(hidden.roleId,'rival');assert.deepEqual(links(visible),links(hidden));
 assert.ok(visible.links.some(l=>l.kind==='exact'&&l.stem==='Jeong'));
 assert.equal(side(r,'B').witnesses.filter(w=>w.position==='year'&&w.stem==='Jeong').length,2);
});
test('directional swapping mirrors distinct source and link counts without combining people',()=>{
 const r=analyzeRelationship(a,b,'family'),swapped=analyzeRelationship(b,a,'family');
 const compact=s=>s.witnesses.map(w=>[w.position,w.slot,w.stem,w.roleId,w.linkCount,w.routeCount,links(w).map(x=>JSON.stringify(x)).sort()]).map(x=>JSON.stringify(x)).sort();
 assert.deepEqual(compact(side(r,'A')),compact(side(swapped,'B')));
 assert.deepEqual(compact(side(r,'B')),compact(side(swapped,'A')));
 for(const side of r.questionEvidence.referenceSummary){
  assert.equal(side.witnessCount,side.witnesses.length);
  assert.equal(side.linkCount,side.witnesses.reduce((n,w)=>n+w.links.length,0));
  assert.equal(side.routeCount,side.witnesses.reduce((n,w)=>n+w.links.reduce((x,l)=>x+l.routes.length,0),0));
 }
});
