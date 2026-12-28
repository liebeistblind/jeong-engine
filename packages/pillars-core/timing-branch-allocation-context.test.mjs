import test from 'node:test';import assert from 'node:assert/strict';
import {prepareTimingBranchAllocationContext as prepare,prepareTimingBranchAllocationContextFromPhysicalDomain as from} from './timing-branch-allocation-context.mjs';
import {resolveTimingPhysicalDomain as physical} from './timing-physical-domain.mjs';
import {prepareObservedTemporalBranchContextFromPhysicalDomain as observed} from './temporal-branch-observation.mjs';
import {fromPhysicalDomain as conditional} from './temporal-branch-conditional-daeun.mjs';
const b={birthDate:'1994-03-18',birthTime:'',zone:'Asia/Seoul',dayRule:'late-rat'},o={date:'2020-03-14',time:'11:06',zone:'Asia/Seoul'};
test('one trusted whole chart and observation basis, observed scopes and conditional alternatives remain separate',()=>{
 const basis=physical(b,o,{direction:'forward'}),v=from(basis),ordinary=observed(basis);
 assert.equal(v.status,'prepared-timing-branch-allocation-context');assert.equal(from(basis),v);
 assert.equal(from(structuredClone(basis)).status,'withheld');
 const coverage=v.coverage();assert.equal(coverage.conditionalDaeunAdmissible,true);assert.deepEqual(coverage.unavailable,['daeun']);assert.equal(coverage.natalCandidateCount,basis.charts.length);
 assert.deepEqual(v.observedOverview('natal'),ordinary.overview('natal'));
 assert.equal(v.observedOverview('all').status,'withheld');
 assert.equal(v.conditionalCatalog('natal').status,'withheld');
 const c=conditional(basis);
 for(const scope of ['all','cross','period']){
  const catalog=v.conditionalCatalog(scope);assert.deepEqual(catalog,c.catalog(scope));
  const id=catalog.exact.find(x=>x.includes('/daeun:'));assert.ok(id);
  const q=[{kind:'exact-witness',id}];
  assert.deepEqual(v.conditionalQuery(q,scope),c.query(q,scope));
 }
 let x=v.coverage();x.unavailable.push('bad');assert.deepEqual(v.coverage(),coverage);
});
test('known or explicitly inactive Daeun is never replaced by a sampled unknown-birth alternative',()=>{
 for(const date of ['1995-03-18','2020-04-01']){
  const birth={...b,birthTime:'10:10'},observation={...o,date},basis=physical(birth,observation,{direction:'forward'}),v=from(basis),direct=observed(basis);
  assert.equal(v.coverage().conditionalDaeunAdmissible,false);if(date==='1995-03-18')assert.deepEqual(v.coverage().inactive,['daeun']);else assert.ok(v.coverage().observed.daeun);
  assert.equal(v.conditionalCatalog('all').status,'withheld');
  assert.deepEqual(v.observedOverview('all'),direct.overview('all'));
  const e=v.observedOverview('all').counts.find(x=>x.everyOptimumCandidates||x.someOptimumCandidates);
  if(e)assert.deepEqual(v.observedQuery([e.id],'all'),direct.query([e.id],'all'));
 }
 // The original known-clock fixture is at an actual timing boundary. It is
 // unresolved even though the birth minute is known; do not confuse it with
 // an explicitly inactive Daeun or an unknown birth-clock conditional model.
 const edge=prepare({...b,birthTime:'10:10'},o,{direction:'forward'});assert.deepEqual(edge.coverage().unavailable,['daeun']);assert.deepEqual(edge.coverage().inactive,[]);assert.equal(edge.coverage().conditionalDaeunAdmissible,false);assert.equal(edge.observedOverview('all').status,'withheld');assert.equal(edge.conditionalCatalog('all').status,'withheld');
 const v=prepare(b,o);assert.equal(v.coverage().conditionalDaeunAdmissible,false);
 assert.equal(v.conditionalCatalog('all').status,'withheld');assert.equal(v.observedOverview('natal').status,'modeled-observation');
 assert.equal(v.observedOverview('bad').status,'withheld');assert.equal(v.observedQuery([], 'bad').status,'withheld');
});
