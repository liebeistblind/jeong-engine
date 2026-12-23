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
test('A repeated late-Rat label keeps both chart candidates but does not invent a second Day change',()=>{
 const input={birthDate:'2018-02-17',birthTime:'',zone:'America/Sao_Paulo',dayRule:'late-rat'};
 const untimed=chart(input),first='2018-02-18T01:00:00.000Z',second='2018-02-18T02:00:00.000Z';
 assert.deepEqual(untimed.unknownClock,{hasAlternatives:true,changes:[{kind:'late-rat',atUtc:first,changesPillars:['day']}]});
 assert.deepEqual(untimed.alternatives.map(r=>r.day),['Gyeong Jin','Sin Sa']);
 assert.equal(untimed.candidateAgreement.signs.day.stem.status,'ambiguous');
 assert.ok(untimed.alternatives.every(r=>!Object.hasOwn(r,'hour')));
 const clock=fold=>chart({...input,birthTime:'23:00',fold});
 assert.equal(clock('earlier').birthClock.utc,first);
 assert.equal(clock('later').birthClock.utc,second);
 assert.equal(clock('earlier').pillars.day.pillar,'Sin Sa');
 assert.equal(clock('later').pillars.day.pillar,'Sin Sa');
 assert.throws(()=>chart({...input,birthTime:'23:00'}),/occurred twice/u);
 const midnight=chart({...input,dayRule:'midnight'});
 assert.deepEqual(midnight.unknownClock,{hasAlternatives:false,changes:[]});
});

test('A rollback within the birth date can reverse the Day Pillar before the second actual Late Rat transition',()=>{
 const input={birthDate:'1945-09-11',birthTime:'',zone:'Asia/Singapore',dayRule:'late-rat'};
 const r=chart(input);
 assert.deepEqual(r.unknownClock.changes,[
  {kind:'late-rat',atUtc:'1945-09-11T14:00:00.000Z',changesPillars:['day']},
  {kind:'clock-change',name:'Local clock rolls back',atUtc:'1945-09-11T15:00:00.000Z',changesPillars:['day']},
  {kind:'late-rat',atUtc:'1945-09-11T15:30:00.000Z',changesPillars:['day']},
 ]);
 assert.deepEqual(r.alternatives.map(c=>c.day),['Gye Mi','Gap Sin']);
 assert.ok(r.alternatives.every(c=>!Object.hasOwn(c,'hour')));
 for(const [birthTime,fold,pillar] of [['23:59','earlier','Gap Sin'],['22:30','later','Gye Mi'],['23:00','later','Gap Sin']]){
  const timed=chart({...input,birthTime,fold});assert.equal(timed.pillars.day.pillar,pillar);
 }
 assert.deepEqual(chart({...input,dayRule:'midnight'}).unknownClock,{hasAlternatives:false,changes:[]});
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
