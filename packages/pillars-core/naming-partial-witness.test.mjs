import assert from 'node:assert/strict';
import test from 'node:test';
import {compareNamingPronunciations as compare} from './naming-review.mjs';

const witness=(phase,status)=>({phase,status});
const mapped=phase=>witness(phase,'classified');

test('unmapped pronunciation endings do not hide the independently confirmed given and family onsets',()=>{
 const r=compare([{kind:'given'},{kind:'family'}],[[['k'],['r']],[['k'],['']],[['k'],[null]]]).boundaries[0];
 assert.equal(r.status,'unresolved');
 assert.deepEqual(r.phasePairs,[null,null,null]);
 assert.deepEqual(r.partialWitnesses,[
  [mapped('Wood'),witness(null,'outside-profile')],
  [mapped('Wood'),witness(null,'no-consonant-onset')],
  [mapped('Wood'),witness(null,'unrecorded')],
 ]);
});
test('a single name part can retain a confirmed endpoint even if neither pronunciation has a complete pair',()=>{
 const r=compare([{kind:'given'}],[[['m','r']],[['n',null]]]).withinParts[0].edges[0];
 assert.equal(r.stableRelation,null);
 assert.deepEqual(r.relations,['unresolved','unresolved']);
 assert.deepEqual(r.partialWitnesses,[[mapped('Earth'),witness(null,'outside-profile')],[mapped('Fire'),witness(null,'unrecorded')]]);
 assert.equal(compare([{kind:'given'}],[[[null,'r']],[['',null]]]).withinParts,undefined);
});
