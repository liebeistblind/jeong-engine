import test from 'node:test';import assert from 'node:assert/strict';
import {chart,natalRootExposureFor,hiddenStemsFor} from './index.mjs';
import {analyzeRelationship} from './relationship-analysis.mjs';
import {crossNatalRootExposure,crossRootCorrespondence} from './relationship-root-exposure.mjs';
const b=(birthDate,birthTime,dayRule='midnight')=>({birthDate,birthTime,dayRule,zone:'Asia/Seoul'});
const a=b('1994-01-01','04:10'),before=b('1994-01-02','10:10'),after=b('1994-01-02','12:10');
const roots=x=>natalRootExposureFor(chart(x));
const get=(x,side,p)=>x[side].groups.find(g=>g.position===p);
test('same broad mechanisms in both directions can conceal a changed cross-chart physical correspondence',()=>{
 const first=analyzeRelationship(a,before,'partners').balanceContext,second=analyzeRelationship(a,after,'partners').balanceContext;
 for(const side of ['aFromB','bFromA'])assert.deepEqual(first[side].routes.map(r=>r.state),second[side].routes.map(r=>r.state));
 const own=roots(a),x=crossNatalRootExposure(own,roots(before)),y=crossNatalRootExposure(own,roots(after));
 const f=get(x,'aFromB','day'),g=get(y,'aFromB','day');assert.equal(own.witnesses[f.reference].stem,'Jeong');
 assert.equal(f.state['exact-stem-root'].counterpart,'checked-absent');assert.equal(g.state['exact-stem-root'].counterpart,'observed');
 assert.equal(g.correspondence['exact-stem-root'],'counterpart-only');assert.equal(g.state['exact-stem-root'].own,'checked-absent');
 assert.equal(f.counterpart.find(p=>p.position==='hour').pairs.find(p=>p.id.endsWith('/principal')).rootKind,'same-phase-root');
 assert.equal(g.counterpart.find(p=>p.position==='hour').pairs.find(p=>p.id.endsWith('/principal')).rootKind,'exact-stem-root');
 assert.deepEqual(f.own,g.own);assert.deepEqual(f.own,own.roots.find(r=>r.position==='day').byBranch.map(b=>({position:b.position,pairs:b.hidden?.map(h=>({id:h.id,rootKind:h.kind}))??null})));
});
test('two directions swap exactly without changing own chart or borrowing the other chart identity',()=>{
 const ar=roots(a),br=roots(after),x=crossNatalRootExposure(ar,br),y=crossNatalRootExposure(br,ar);
 assert.deepEqual(x.aFromB,y.bFromA);assert.deepEqual(x.bFromA,y.aFromB);assert.deepEqual(x.aWitnesses,y.bWitnesses);assert.deepEqual(x.bWitnesses,y.aWitnesses);
});
test('unknown clock does not convert the counterpart-only exact contact into absence',()=>{
 const x=crossNatalRootExposure(roots(a),roots(b('1994-01-02',''))),g=get(x,'aFromB','day');
 assert.equal(g.state['exact-stem-root'].own,'checked-absent');assert.equal(g.state['exact-stem-root'].counterpart,'withheld');
 assert.equal(g.counterpart.find(p=>p.position==='hour').pairs,null);assert.equal(g.correspondence['exact-stem-root'],'counterpart-withheld');
});
test('term-edge and unknown Day reference leave unrelated confirmed physical witnesses inspectable',()=>{
 const edge=crossNatalRootExposure(roots(a),roots(b('1994-04-05','09:31')));
 assert.ok(edge.aFromB.groups.every(g=>g.counterpart.find(p=>p.position==='month').pairs===null));assert.equal(get(edge,'bFromA','month').reference,null);
 const unknown=crossNatalRootExposure(roots(a),roots(b('1994-03-18','','late-rat')));
 assert.equal(get(unknown,'bFromA','day').reference,null);assert.ok(get(unknown,'bFromA','year').reference);assert.ok(get(unknown,'aFromB','day').counterpart.find(p=>p.position==='year').pairs.length);
});
test('independent positions and named hidden slots form each directed physical pairing once in 36 synthetic pair cases',()=>{
 const ar=roots(a);
 for(let i=0;i<36;i++){
  const br=roots(b(new Date(Date.UTC(1994,0,i+2)).toISOString().slice(0,10),'12:10')),x=crossNatalRootExposure(ar,br);
  for(const [side,ref,target] of [['aFromB',ar,br],['bFromA',br,ar]]){
   let seen=new Set();
   for(const g of x[side].groups)for(const p of g.counterpart){
    if(!p.pairs)continue;const branch=target.witnesses[p.pairs[0].id].branch;assert.equal(p.pairs.length,hiddenStemsFor(branch).length);
    for(const e of p.pairs){const key=g.reference+'→'+e.id;assert.ok(!seen.has(key));seen.add(key);assert.equal(ref.witnesses[g.reference].stem===target.witnesses[e.id].stem,e.rootKind==='exact-stem-root');assert.ok((e.exposureKind==='exact-stem-exposure')===(e.rootKind==='exact-stem-root'));}
   }
  }
 }
});
test('observed counterpart does not fill a missing own-root roster or promote partial chart to checked absence',()=>{
 const x=crossNatalRootExposure(roots({...a,birthTime:''}),roots(after)),g=get(x,'aFromB','day');
 assert.equal(g.state['exact-stem-root'].own,'withheld');assert.equal(g.state['exact-stem-root'].counterpart,'observed');
 assert.equal(g.correspondence['exact-stem-root'],'own-unresolved');assert.equal(g.own.find(p=>p.position==='hour').pairs,null);
});

test('the public analysis exposes independent roots without modifying the temperature or relationship-lens semantics',()=>{
 const x=analyzeRelationship(a,after,'partners'),y=analyzeRelationship(a,after,'communication'),swap=analyzeRelationship(after,a,'partners');
 assert.deepEqual(x.rootExposure,crossNatalRootExposure(roots(a),roots(after)));
 assert.deepEqual(x.rootExposure,y.rootExposure);assert.deepEqual(x.temperature,y.temperature);
 assert.deepEqual(x.rootExposure.aFromB,swap.rootExposure.bFromA);
 assert.equal(get(x.rootExposure,'aFromB','day').correspondence['exact-stem-root'],'counterpart-only');
});
test('the two independent evidence states preserve all nine possible correspondences',()=>{
 const states=['observed','withheld','checked-absent'];
 const table=[
  ['both-separate','counterpart-withheld','no-counterpart-match'],
  ['own-unresolved','counterpart-withheld','no-counterpart-match'],
  ['counterpart-only','counterpart-withheld','no-counterpart-match']
 ];
 for(let i=0;i<3;i++)for(let j=0;j<3;j++)assert.equal(crossRootCorrespondence(states[i],states[j]),table[i][j]);
 assert.equal(crossRootCorrespondence('unknown','observed'),null);
});
