import {test} from 'node:test';
import assert from 'node:assert/strict';
import {chart} from './index.mjs';
import {compareSharedPositions} from './shared-position-study.mjs';

const a=chart({birthDate:'1994-03-18',birthTime:'10:10'});
const b=chart({birthDate:'1994-03-24',birthTime:'18:10'});

test('Compare two named endpoints and do not promote their matches to a relationship verdict',()=>{
 const c=compareSharedPositions(a,'month',b,'hour');
 assert.equal(c.status,'compared');
 assert.deepEqual(c.structural.map(x=>[x.id,x.leftSign,x.rightSign]),[
  ['stem-clash','Jeong','Gye'],['six-clash','Myo','Yu'],
 ]);
 const reversed=compareSharedPositions(b,'hour',a,'month');
 assert.deepEqual(reversed.structural.map(x=>[x.id,x.rightSign,x.leftSign]),
  c.structural.map(x=>[x.id,x.leftSign,x.rightSign]));
 assert.equal(c.left.position,'month');
 assert.equal(c.right.position,'hour');
 assert.ok(!Object.hasOwn(c,'score'));
 assert.ok(!Object.hasOwn(c,'compatibility'));
});

test('Keep symbolic markers, known nonmatches and unknown positions distinct',()=>{
 const symbolic=compareSharedPositions(a,'hour',b,'year');
 assert.deepEqual(symbolic.symbolic.map(x=>x.id),['wonjin','gwimun']);
 assert.deepEqual(symbolic.structural,[]);
 assert.equal(compareSharedPositions(a,'month',b,'month').status,'no-supported-match');
 const x=chart({birthDate:'1994-03-18',dayRule:'late-rat'});
 assert.equal(compareSharedPositions(x,'hour',b,'year').left.status,'unavailable');
 const blocked=compareSharedPositions(x,'day',b,'year');
 assert.equal(blocked.status,'withheld');
 assert.equal(blocked.left.status,'ambiguous');
 assert.deepEqual(blocked.structural,[]);
 assert.deepEqual(blocked.symbolic,[]);
 const agreed=compareSharedPositions(x,'month',b,'hour');
 assert.equal(agreed.left.status,'confirmed-across-candidates');
 assert.deepEqual(agreed.structural,compareSharedPositions(a,'month',b,'hour').structural);
 assert.throws(()=>compareSharedPositions(a,'partner',b,'hour'),/choose/i);
});

test('The Lab worked example distinguishes focus changes from a missing endpoint',()=>{
 const a=chart({birthDate:'1994-03-24',birthTime:'18:10'});
 const b=chart({birthDate:'1994-03-12',birthTime:'06:10'});
 const missing=chart({birthDate:'1994-03-24',birthTime:''});
 const match=compareSharedPositions(a,'month',b,'day');
 const none=compareSharedPositions(a,'year',b,'year');
 const uncertain=compareSharedPositions(a,'year',missing,'hour');
 assert.deepEqual(match.structural.map(x=>[x.id,x.leftSign,x.rightSign]),[['six-clash','Myo','Yu']]);
 assert.deepEqual([none.left.pillar.branch,none.right.pillar.branch,none.status],['Sul','Sul','no-supported-match']);
 assert.equal(uncertain.status,'withheld');
 assert.equal(uncertain.right.status,'unavailable');
});
