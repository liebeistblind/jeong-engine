import test from 'node:test';import assert from 'node:assert/strict';
import {namingNatalContext,namingComparisonToNatal} from './naming-natal-context.mjs';
import {reviewNamingParts} from './naming-review.mjs';
import {namingGroupBasisFor,compareNameToGroupBasis} from './naming-group-context.mjs';
import {compactNameGroupComparison,namingGroupCandidateByChart,expandNameGroupComparison} from './naming-group-compact.mjs';
const birth=(birthDate,birthTime,dayRule='midnight')=>({birthDate,birthTime,dayRule,zone:'Asia/Seoul'});
const names=[
 reviewNamingParts([{kind:'given',onsets:['b','tʃ','h'],meaning:{label:'river',phase:'Water'}}]),
 reviewNamingParts([{kind:'given',onsets:['s',null,'m'],meaning:{label:'tree',phase:'Wood'}}]),
 reviewNamingParts([{kind:'given',onsets:['dʒ','w'],meaning:{label:'metal',phase:'Metal'}},{kind:'family',onsets:['f'],meaning:{label:'sun',phase:'Fire'}}]),
];
const cases=[birth('1994-01-07','00:10'),birth('1994-01-10','20:10'),birth('1994-03-18','','late-rat'),birth('1994-04-05','09:31'),birth('1994-02-04','16:10')];
test('each name and chart produces exactly the same physical evidence and symbolic hypotheses when reconstructed',()=>{
 let compared=0;
 for(const input of cases){const natal=namingNatalContext(input),basis=namingGroupBasisFor(natal);
  for(const name of names){const compact=compactNameGroupComparison(basis,name),expanded=compareNameToGroupBasis(basis,name);
   assert.deepEqual(expandNameGroupComparison(compact),expanded);compared++;
   assert.equal(compact.confirmed,basis.confirmed);assert.equal(compact.candidates,basis.candidates);
   const phases=new Set([basis.confirmed,...(basis.candidates??[]).map(c=>c.basis)].flatMap(b=>b.groups.map(g=>g.phase)));
   assert.deepEqual(new Set(Object.keys(compact.symbolicByPhase)),phases);
  }
 }assert.equal(compared,15);
});
test('13 exact unknown-clock chart matches are selected by whole chart identity even when candidates are reordered',()=>{
 const natal=namingNatalContext(cases[2]),basis=namingGroupBasisFor(natal),c=compactNameGroupComparison(basis,names[0]);
 assert.equal(c.candidates.length,13);assert.deepEqual(c.confirmed.unknownPositions,['day','hour']);
 for(const item of c.candidates){const reverse={...c,candidates:[...c.candidates].reverse()};assert.equal(namingGroupCandidateByChart(reverse,item.chart),item);}
 const x=c.candidates[0];assert.equal(namingGroupCandidateByChart({...c,candidates:[...c.candidates,x]},x.chart),null);
 assert.equal(namingGroupCandidateByChart(c,{...x.chart,hour:'nonexistent'}),null);assert.equal(namingGroupCandidateByChart({...c,status:'incompatible-natal-basis'},x.chart),null);
});
test('unknown phonetic phase, affricate hypotheses and a declared meaning remain separate and no name adds physical membership',()=>{
 const basis=namingGroupBasisFor(namingNatalContext(cases[0])),c=compactNameGroupComparison(basis,names[0]),m=c.symbolicByPhase.Metal;
 assert.deepEqual(m.sound[1].options,[{phase:'Fire',status:'experimental-alternative',relationToGroup:'forward-restraint'},{phase:'Metal',status:'experimental-alternative',relationToGroup:'same-phase'}]);
 assert.deepEqual(m.meaning[0].options,[{phase:'Water',status:'declared-symbolic-meaning',relationToGroup:'reverse-generation'}]);assert.equal(m.sound[1].primaryPhase,null);
 const other=compactNameGroupComparison(basis,names[1]);assert.deepEqual(other.symbolicByPhase.Metal.sound[1].options,[]);assert.equal(c.confirmed,other.confirmed);assert.equal(c.nameAddsPhysicalBranch,false);assert.equal(c.nameAddsPhysicalRoot,false);
});
test('partial/duplicate counterpart basis leaves only confirmed data and no invented candidate',()=>{
 const n=namingNatalContext(cases[2]);for(const candidates of [n.balanceBasis.candidates.slice(1),[...n.balanceBasis.candidates,n.balanceBasis.candidates[0]]]){
 const bad=namingGroupBasisFor({...n,balanceBasis:{...n.balanceBasis,candidates}}),v=compactNameGroupComparison(bad,names[0]);assert.equal(v.status,'incompatible-natal-basis');assert.equal(v.candidates,null);assert.deepEqual(v.confirmed.unknownPositions,['day','hour']);assert.deepEqual(expandNameGroupComparison(v),compareNameToGroupBasis(bad,names[0]));
 }
});
test('unknown chart group response reduces repeated symbolic evidence without dropping any chart data',()=>{
 const n=namingNatalContext(cases[2]),basis=namingGroupBasisFor(n),expanded=compareNameToGroupBasis(basis,names[2]),compact=compactNameGroupComparison(basis,names[2]);
 assert.deepEqual(expandNameGroupComparison(compact),expanded);assert.ok(Buffer.byteLength(JSON.stringify(compact))<Buffer.byteLength(JSON.stringify(expanded)));
});

test('actual naming comparison caches the exact physical group basis across names and retains branch roles and root identifiers',()=>{
 for(const input of cases){const n=namingNatalContext(input);
  const a=namingComparisonToNatal(n,names[0]),b=namingComparisonToNatal(n,names[2]);
  assert.equal(a.groupContext.confirmed,n.groupBasis.confirmed);assert.equal(b.groupContext.confirmed,n.groupBasis.confirmed);assert.equal(a.groupContext.candidates,b.groupContext.candidates);
  for(const basis of [n.groupBasis.confirmed,...(n.groupBasis.candidates??[]).map(c=>c.basis)])for(const g of basis.groups){
   assert.deepEqual(Object.keys(g.signRoles),Object.keys(g.participants));
   for(const root of g.physicalExposure){assert.equal(basis.physicalWitnesses[root.reference].stem,root.stem);for(const id of [...root.exactInside,...root.samePhaseInside,...root.resourceInside])assert.ok(basis.physicalWitnesses[id]);}
  }
 }
});
