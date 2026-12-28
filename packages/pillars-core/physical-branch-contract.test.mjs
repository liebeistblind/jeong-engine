import test from 'node:test';import assert from 'node:assert/strict';
import {preparePhysicalBranchAllocation as prepare} from './physical-branch-allocation.mjs';
import {prepareTemporalBranchAllocation as timing} from './temporal-branch-allocation.mjs';
const positions=['year','month','day','hour','daeun','seun','wolun','ilun'],groups=['natal','period'],roster=xs=>Object.fromEntries(positions.map((p,i)=>[p,xs[i]]));
test('shared physical slots retain four distinct cross-roster clash optima and prohibit double use',()=>{
 const b=roster(['Ja','Ja','O','O','Ja','Ja','O','O']),model=prepare(b,'cross',{positions,groups}),o=model.overview();
 assert.equal(model.status,'prepared-physical-branch-priority-hypothesis');assert.deepEqual(o.priorityVector,[4,0,0,0,0]);assert.equal(o.optimalAllocationCount,'4');
 const one='six-clash/year:Ja/wolun:O',two='six-clash/year:Ja/ilun:O',other='six-clash/month:Ja/ilun:O';
 assert.equal(model.query([one]).jointCount,'2');assert.deepEqual(model.query([one,two]).minimalConflict,[one,two]);
 assert.equal(model.query([one,other]).jointCount,'2');assert.equal(model.query([one,other]).countsAreProbabilities,false);
 const alternate=positions.map((_,i)=>'slot-'+i),alt=Object.fromEntries(alternate.map((p,i)=>[p,Object.values(b)[i]]));
 const q=prepare(alt,'cross',{positions:alternate,groups:['A','B']});assert.deepEqual(q.overview().priorityVector,o.priorityVector);assert.equal(q.overview().optimalAllocationCount,'4');
 assert.deepEqual(timing(b,'cross').overview(),o);
});
test('generic roster rejects overlap, invalid names and unauthorized absence; timing restricts absent slots',()=>{
 const b=roster(['Ja','Chuk','In','Myo','Jin','Sa','O','Mi']);
 assert.equal(prepare(b,'all',{positions:[...positions.slice(0,7),'year'],groups}).reason,'invalid-slot-roster');
 assert.equal(prepare(b,'all',{positions,groups:['all','B']}).reason,'invalid-group-roster');
 assert.equal(prepare(b,'bad',{positions,groups}).reason,'invalid-scope');
 assert.equal(prepare(b,'all',{positions,groups,inactive:['daeun']}).reason,'invalid-inactive-period-partition');
 const missing={...b,daeun:undefined};assert.equal(prepare(missing,'all',{positions,groups}).reason,'incomplete-physical-roster');
 assert.equal(prepare(missing,'all',{positions,groups,inactive:['daeun']}).status,'prepared-physical-branch-priority-hypothesis');
 assert.equal(timing({...b,year:undefined},'all',{inactive:['year']}).reason,'invalid-inactive-period-partition');
});
