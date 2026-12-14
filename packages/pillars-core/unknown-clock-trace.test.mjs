import {test} from 'node:test';
import assert from 'node:assert/strict';
import {chart} from './index.mjs';

test('Unknown clock shows both independent cutovers and keeps all three chart candidates',()=>{
 const r=chart({birthDate:'2024-03-05',birthTime:'',zone:'Asia/Seoul',dayRule:'late-rat'});
 assert.equal(r.pillars,null);
 assert.equal(r.unknownClock.hasAlternatives,true);
 const changes=r.unknownClock.changes;
 assert.deepEqual(changes.map(x=>x.kind),['solar-term','late-rat']);
 assert.deepEqual(changes.map(x=>x.changesPillars),[['month'],['day']]);
 assert.equal(changes[0].name,'Awakening of Insects');
 assert.equal(changes[1].atUtc,'2024-03-05T14:00:00.000Z');
 assert.deepEqual(r.alternatives.map(x=>[x.month,x.day]),[
  ['Byeong In','Mu Jin'],['Jeong Myo','Mu Jin'],['Jeong Myo','Gi Sa'],
 ]);
 for(const x of r.alternatives)assert.ok(!Object.hasOwn(x,'hour'));
});
test('Unknown clock does not add fictional changes to a resolved date, and timed charts have no unknown trace',()=>{
 const r=chart({birthDate:'1998-03-18',birthTime:'',zone:'Asia/Seoul'});
 assert.deepEqual(r.unknownClock,{hasAlternatives:false,changes:[]});
 assert.equal(r.pillars.hour,null);
 const t=chart({birthDate:'2024-03-05',birthTime:'12:00',zone:'Asia/Seoul',dayRule:'late-rat'});
 assert.equal(t.unknownClock,null);
 const ip=chart({birthDate:'2024-02-04',birthTime:'',zone:'Asia/Seoul'});
 assert.deepEqual(ip.unknownClock.changes.map(x=>x.changesPillars),[['year','month']]);
});
