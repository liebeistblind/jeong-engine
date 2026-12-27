import test from 'node:test';import assert from 'node:assert/strict';
import {maximumNamingOccurrenceMatch,namingOccurrenceRange,namingPhaseBottleneck} from './naming-distinct-occurrences.mjs';
import {prepareNamingStructuralConjunction,queryNamingStructuralConjunction} from './naming-structural-conjunction.mjs';
import {namingNatalContext} from './naming-natal-context.mjs';import {reviewNamingParts} from './naming-review.mjs';
const paths=[["Jeong","wealth-generates-authority","year/hidden/principal","month/hidden/principal","Sin","Gye","Yu","Ja"],["Jeong","hurting-officer-generates-wealth","day/hidden/carryover","hour/hidden/carryover","Mu","Sin","Hae","Sul"],["Jeong","wealth-generates-authority","hour/stem","month/hidden/principal","Gyeong","Gye",null,"Ja"]].map(x=>({path:JSON.stringify(x),side:'both'}));
const basis=namingNatalContext({birthDate:'1994-01-01',birthTime:'',dayRule:'midnight',zone:'Asia/Seoul'}).structuralBasis;
function run(onsets){const review=reviewNamingParts([{kind:'given',onsets}]);return queryNamingStructuralConjunction(prepareNamingStructuralConjunction(basis,review),paths);}
test('distinct natal sites are not collapsed to the same phase and a shared physical site counts once',()=>{
 const r=run(['b','tʃ','h']);assert.equal(r.jointPossible,true);assert.equal(r.distinctOccurrenceCoverage.confirmedCandidates,0);
 const [w]=r.rows.filter(x=>x.physicalAll);assert.equal(w.distinct.required,5);assert.equal(w.distinct.confirmed,3);assert.equal(w.distinct.upper,3);assert.equal(w.distinct.status,'insufficient-distinct-occurrences');
 const yes=run(['b','tʃ','s','s','h']);assert.equal(yes.distinctOccurrenceCoverage.confirmedCandidates,1);const [p]=yes.rows.filter(x=>x.physicalAll);
 assert.equal(p.distinct.required,5);assert.equal(p.distinct.confirmed,5);assert.equal(new Set(p.distinct.assignment.map(x=>x.witness)).size,5);assert.equal(new Set(p.distinct.assignment.map(x=>x.occurrence)).size,5);
 assert.equal(p.distinct.status,'distinct-occurrences-supported');assert.equal(yes.selectedChart,null);assert.equal(yes.nameAddsPhysicalRoot,false);
});
test('unresolved evidence can raise an upper bound but neutral sound cannot',()=>{
 const unknown=run(['b','s','s',null,'h']),neutral=run(['b','s','s','','h']);
 const a=unknown.rows.find(x=>x.physicalAll).distinct,b=neutral.rows.find(x=>x.physicalAll).distinct;
 assert.deepEqual([a.confirmed,a.upper,a.status],[4,5,'distinct-occurrences-unconfirmed']);
 assert.deepEqual([b.confirmed,b.upper,b.status],[4,4,'insufficient-distinct-occurrences']);
 assert.equal(unknown.distinctOccurrenceCoverage.confirmedCandidates,0);assert.equal(unknown.distinctOccurrenceCoverage.possibleCandidatesIncludingUnknown,1);
 assert.equal(neutral.distinctOccurrenceCoverage.possibleCandidatesIncludingUnknown,0);
});
test('one alternative occurrence fills only one site and augmenting paths avoid greedy loss',()=>{
 assert.deepEqual(maximumNamingOccurrenceMatch([1,2],[3]),{matched:1,pairs:[{witness:0,occurrence:0}]});
 assert.deepEqual(maximumNamingOccurrenceMatch([1,2],[3,1]),{matched:2,pairs:[{witness:0,occurrence:1},{witness:1,occurrence:0}]});
 assert.equal(maximumNamingOccurrenceMatch([4,4],[4,4]).matched,2);assert.equal(maximumNamingOccurrenceMatch([4,4],[4]).matched,1);
 for(const invalid of [[0],[3],[32],[null],Array(13).fill(1)])assert.equal(maximumNamingOccurrenceMatch(invalid,[1]),null);
 assert.equal(maximumNamingOccurrenceMatch([1],[32]),null);assert.equal(maximumNamingOccurrenceMatch([1],Array(145).fill(1)),null);
});

test('exact range distinguishes a possible full match from one guaranteed across explicit hypotheses',()=>{
 for(const [onsets,min,max,every] of [
  [['b','tʃ','s','s','h'],4,5,0], [['b','tʃ','s','tʃ','h'],3,5,0], [['b','s','s','s','h'],5,5,1],
  [['b','s','s',null,'h'],4,4,0], [['b','s','s','','h'],4,4,0]
 ]){
  const r=run(onsets),v=r.rows.find(x=>x.physicalAll).distinct;
  assert.deepEqual([v.explicitRange.minimum,v.explicitRange.maximum,r.distinctOccurrenceCoverage.allExplicitHypothesesCandidates],[min,max,every]);
  const source=prepareNamingStructuralConjunction(basis,reviewNamingParts([{kind:'given',onsets}]));
  for(const [bound,assignment] of [[min,v.explicitRange.minimumAssignment],[max,v.explicitRange.maximumAssignment]]){
   for(const {occurrence,phaseMask} of assignment){const a=source.occurrences.find(x=>x.index===occurrence);assert.ok(a.mask===0?phaseMask===0:[1,2,4,8,16].includes(phaseMask)&&(a.mask&phaseMask)!==0);}
   assert.equal(maximumNamingOccurrenceMatch([8,16,4,8,8],assignment.map(a=>a.phaseMask)).matched,bound);
  }
 }
});
test('empty and missing choices stay absent and invalid domains are withheld',()=>{
 assert.deepEqual(namingOccurrenceRange([],[]),{minimum:0,maximum:0,minimumAssignment:[],maximumAssignment:[]});
 assert.deepEqual(namingOccurrenceRange([1,2],[1,3,0]),{minimum:1,maximum:2,minimumAssignment:[1,1,0],maximumAssignment:[1,2,0]});
 assert.equal(namingOccurrenceRange([3],[1]),null);assert.equal(namingOccurrenceRange([1],[32]),null);
});

test('bottleneck certificates retain distinct physical endpoints and the correct name evidence scope',()=>{
 const value=onsets=>run(onsets).rows.find(x=>x.physicalAll).distinct;
 const base=value(['b','tʃ','h']),explicit=base.bottlenecks.explicitMaximum;
 assert.equal(explicit.deficit,2);assert.equal(explicit.bottlenecks.length,1);
 const [g]=explicit.bottlenecks;assert.deepEqual([g.phaseMask,g.needed,g.available,g.missing],[8,3,1,2]);
 assert.equal(new Set(g.witnesses.map(x=>x.id)).size,3);assert.deepEqual(g.witnesses.map(x=>x.phaseMask),[8,8,8]);assert.deepEqual(g.occurrences.map(x=>x.index),[1]);assert.equal(g.occurrences[0].unresolved,false);
 assert.deepEqual(base.bottlenecks.includingUnresolved,explicit);
 const unknown=value(['b','s','s',null,'h']),neutral=value(['b','s','s','','h']);
 assert.equal(unknown.bottlenecks.explicitMaximum.deficit,1);assert.deepEqual(unknown.bottlenecks.includingUnresolved,{deficit:0,bottlenecks:[]});
 assert.equal(neutral.bottlenecks.explicitMaximum.deficit,1);assert.equal(neutral.bottlenecks.includingUnresolved.deficit,1);
 const varied=value(['b','tʃ','s','s','h']);assert.deepEqual(varied.bottlenecks.explicitMaximum,{deficit:0,bottlenecks:[]});assert.equal(varied.bottlenecks.minimumAssignment.deficit,1);
 const stable=value(['b','s','s','s','h']);assert.deepEqual(Object.values(stable.bottlenecks),Array(3).fill({deficit:0,bottlenecks:[]}));
 const absent=run(['b','s','s','s','h']).rows.find(x=>!x.physicalAll).distinct;assert.equal(absent.status,'physical-path-absent');assert.equal(absent.bottlenecks,undefined);
});
test('shared ambiguous supply creates a combined bottleneck and independent deficits are not double-counted',()=>{
 assert.deepEqual(namingPhaseBottleneck([1,2,4],[3,4]),{deficit:1,bottlenecks:[{phaseMask:3,witnesses:[0,1],occurrences:[0],needed:2,available:1,missing:1}]});
 assert.deepEqual(namingPhaseBottleneck([1,2,4],[3]),{deficit:2,bottlenecks:[{phaseMask:7,witnesses:[0,1,2],occurrences:[0],needed:3,available:1,missing:2}]});
 assert.deepEqual(namingPhaseBottleneck([1,2],[3,1]),{deficit:0,bottlenecks:[]});
 assert.equal(namingPhaseBottleneck([0],[1]),null);assert.equal(namingPhaseBottleneck([1],[32]),null);assert.equal(namingPhaseBottleneck([1],Array(145).fill(1)),null);
});
