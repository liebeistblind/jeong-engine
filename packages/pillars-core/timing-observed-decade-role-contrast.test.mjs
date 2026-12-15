import assert from 'node:assert/strict';
import {test} from 'node:test';
import {analyzeTimingLayers} from './timing-analysis.mjs';

const birth={birthDate:'1998-03-18',birthTime:'10:10',zone:'Asia/Seoul',daeunSex:'male'};
const settings={direction:'birth-rule'};
const compare=(date,opts=settings,input=birth)=>analyzeTimingLayers(input,{date,time:'12:00'},opts).longFlow.atObservation.decadeRoles;
test('The same principal role is distinct from the same elemental relation in another year',()=>{
 const repeat=compare('2026-03-18');
 assert.equal(repeat.anchor,'Gap');
 assert.equal(repeat.decade,'Mu O');
 assert.deepEqual(Object.keys(repeat.periods),['seun','wolun']);
 const pair=repeat.periods.seun.slots.principal;
 assert.equal(pair.status,'same-ten-god');
 assert.deepEqual([pair.decade.stem,pair.observed.stem],['Jeong','Jeong']);
 assert.equal(repeat.periods.seun.slots.visible.status,'different-phase-relation');
 assert.equal(repeat.periods.wolun.slots.principal.status,'different-phase-relation');
 const earlier=compare('2025-03-18').periods.seun.slots.principal;
 assert.equal(earlier.status,'same-phase-relation');
 assert.deepEqual([earlier.decade.id,earlier.observed.id],['hurting-officer','eating-god']);
 assert.equal(earlier.decade.relation,earlier.observed.relation);
 assert.notEqual(earlier.decade.polarity,earlier.observed.polarity);
});

test('A reference choice, a missing clock, and a skipped decade cannot supply an actual decade role',()=>{
 const date='2026-03-18';
 assert.deepEqual(compare(date,{...settings,order:1}),compare(date));
 const skipped=compare(date,{});
 assert.equal(skipped.periods.seun.slots.principal.status,'withheld');
 assert.equal(skipped.periods.seun.slots.principal.reason,'not-selected');
 assert.equal(skipped.periods.seun.slots.principal.decade,null);
 assert.equal(skipped.periods.seun.slots.principal.observed.id,'hurting-officer');
 const missing=compare(date,settings,{...birth,birthTime:''});
 assert.equal(missing.status,'birth-time-required');
 assert.equal(missing.periods.wolun.slots.visible.reason,'birth-time-required');
 assert.equal(missing.periods.wolun.slots.visible.decade,null);
});
