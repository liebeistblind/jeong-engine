import assert from 'node:assert/strict';import test from 'node:test';
import {natalClockCoverageFor,hiddenStemsFor,natalClimateSupportPossibilitiesFor as candidateClimateSupportFor,candidateRootClaim} from './index.mjs';
test('actual whole-chart candidates retain exact root evidence and refuse to merge on equal vectors',()=>{
 const inputs=[{birthDate:'1994-04-05',zone:'Asia/Seoul',dayRule:'late-rat'},{birthDate:'2024-02-04',zone:'Asia/Seoul'},{birthDate:'1988-07-01',zone:'Asia/Seoul',dayRule:'late-rat'},{birthDate:'2018-11-04',zone:'America/Sao_Paulo'},{birthDate:'2024-11-03',zone:'America/New_York'},{birthDate:'2024-04-07',zone:'Australia/Lord_Howe'},{birthDate:'2024-03-20',zone:'Asia/Seoul',birthLongitude:127.5}];
 let total=0,rootChecks=0,conditional=0,equalVectorsWithDifferentRoots=0,example;
 for(const input of inputs){
  const r=candidateClimateSupportFor(input),actual=natalClockCoverageFor(input).charts;
  const raw=new Map(actual.map(p=>[['year','month','day','hour'].map(k=>p[k].pillar).join('|'),p]));
  assert.equal(r.candidates.length,raw.size);
  for(const c of r.candidates){
   const p=raw.get(c.signature);assert.ok(p);
   for(const s of c.support.visibleStems){
    const pos=s.witness.split('/')[0],w=p[pos];assert.equal(s.stem,w.stem);
    for(const root of s.rootSlots){
     const [target,,role]=root.witness.split('/'),h=hiddenStemsFor(p[target].branch).find(x=>x.role===role);
     assert.ok(h);assert.equal(root.kind==='exact-stem-root'?h.stem===w.stem:h.element===w.stemElement,true);rootChecks++;
    }
   }
   for(const e of c.support.contacts)assert.ok(e.positions.every(id=>p[id.split('/')[0]]));
   total++;
  }
  for(const g of r.byVector){
   const grouped=g.chartSignatures.map(signature=>r.candidates.find(c=>c.signature===signature));assert.ok(grouped.every(c=>c.vector.T===g.T&&c.vector.M===g.M));
   const encoded=grouped.map(c=>JSON.stringify(c.support.visibleStems.map(s=>[s.witness,s.stem,s.rootSlots.map(x=>[x.witness,x.kind])])));
   if(new Set(encoded).size>1){equalVectorsWithDifferentRoots++;if(!example)example={input,T:g.T,M:g.M,charts:g.chartSignatures};}
  }
  // Independently enumerate every exact same-chart physical root for claims.
  const claims=new Map();
  for(const c of r.candidates)for(const s of c.support.visibleStems)for(const root of s.rootSlots){
   const q={stemWitness:s.witness,stem:s.stem,rootWitness:root.witness,kind:root.kind};claims.set(JSON.stringify(q),q);
  }
  for(const q of claims.values()){
   const expected=actual.filter(p=>{
    const w=p[q.stemWitness.split('/')[0]];
    const [pos,,role]=q.rootWitness.split('/');
    const h=hiddenStemsFor(p[pos].branch).find(x=>x.role===role);
    return w.stem===q.stem&&!!h&&(q.kind==='exact-stem-root'?h.stem===w.stem:h.element===w.stemElement&&h.stem!==w.stem);
   }).map(p=>['year','month','day','hour'].map(k=>p[k].pillar).join('|'));
   const found=candidateRootClaim(r,q);assert.deepEqual(found.chartSignatures,expected);
   assert.equal(found.scope,expected.length===r.candidates.length?'all':expected.length?'some':'none');
   if(found.scope==='some')conditional++;
  }
 }
 console.log({total,rootChecks,conditional,equalVectorsWithDifferentRoots,example});
 assert.ok(total>=84&&rootChecks>0&&conditional>0&&equalVectorsWithDifferentRoots>0);
});

test('an empty feasible chart domain is not a checked negative',()=>{assert.deepEqual(candidateRootClaim({candidates:[]},{stemWitness:'year/stem',stem:'Gap',rootWitness:'hour/hidden/principal',kind:'exact-stem-root'}),{scope:'withheld',chartSignatures:[],total:0});});
