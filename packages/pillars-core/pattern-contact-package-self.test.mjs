import test from 'node:test';import assert from 'node:assert/strict';
import {preparePatternCoexistence} from '@jeong-engine/pillars-core/pattern-coexistence';
import {preparePatternContactReserve} from '@jeong-engine/pillars-core/pattern-contact-reserve';
const b=(birthDate,birthTime)=>({birthDate,birthTime,zone:'Asia/Seoul',dayRule:'midnight'});
test('public coexistence and contact APIs keep two actual alternative paths and allocation choices separate',()=>{
 const p=preparePatternContactReserve(b('1977-06-13','01:10')),r=p.overview().rows[0];
 assert.equal(r.signature,'Jeong Sa|Byeong O|Sin Chuk|Gi Chuk');assert.equal(r.proposal.primary,null);assert.equal(r.proposal.retained.length,3);
 const compare=from=>p.query({mode:'all',from,to:'indirect-resource'}).rows[0];
 assert.deepEqual([compare('direct-officer').joint,compare('seven-killings').joint],[0,1]);
 assert.equal(preparePatternCoexistence(b('1977-06-13','01:10')).overview().rows[0].proposal.primary,null);
 const a=preparePatternContactReserve(b('1971-10-18','05:10')).overview().rows[0];
 assert.equal(a.models.all.allocationCount,2);assert.notDeepEqual(a.models.all.assignments[0].occupied,a.models.all.assignments[1].occupied);
 assert.equal(p.actualPattern,'not-established');
});
