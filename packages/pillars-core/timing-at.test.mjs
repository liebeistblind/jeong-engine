import {test} from 'node:test';
import assert from 'node:assert/strict';
import {timingAt} from './index.mjs';

test('One Ipchun instant changes annual and monthly periods but not the local day',()=>{
 for(const [zone,a,b] of [['Asia/Seoul','17:26','17:28'],['Asia/Kathmandu','14:11','14:12']]){
  const x=timingAt({date:'2024-02-04',zone,time:a});
  const y=timingAt({date:'2024-02-04',zone,time:b});
  assert.deepEqual([x.seun.year,x.wolun.ordinal],[2023,12]);
  assert.deepEqual([y.seun.year,y.wolun.ordinal],[2024,1]);
  assert.equal(x.seun.endExclusiveUtc,y.seun.startUtc);
  assert.equal(x.wolun.endExclusiveUtc,y.wolun.startUtc);
  assert.equal(y.seun.startUtc,y.wolun.startUtc);
  assert.equal(x.ilun.pillar.pillar,y.ilun.pillar.pillar);
 }
});

test('One late-night observation changes the selected day without moving the solar interval',()=>{
 const x=timingAt({date:'2024-03-05',time:'23:00',dayRule:'midnight'});
 const y=timingAt({date:'2024-03-05',time:'23:00',dayRule:'late-rat'});
 assert.equal(x.observationUtc,y.observationUtc);
 assert.deepEqual(x.seun,y.seun);
 assert.deepEqual(x.wolun,y.wolun);
 assert.equal(x.ilun.pillar.pillar,'Mu Jin');
 assert.equal(y.ilun.pillar.pillar,'Gi Sa');
 assert.equal(timingAt({date:'2024-03-05'}).timeMode,'local-noon');
});

test('A repeated clock requires a fold; unsupported solar years do not return partial results',()=>{
 const opts={date:'2024-04-07',time:'02:30',zone:'Australia/Adelaide'};
 assert.throws(()=>timingAt(opts),/occurred twice/);
 const x=timingAt({...opts,fold:'earlier'}),y=timingAt({...opts,fold:'later'});
 assert.equal(Date.parse(y.observationUtc)-Date.parse(x.observationUtc),3600000);
 assert.deepEqual(x.seun,y.seun);
 assert.throws(()=>timingAt({date:'1901-01-01'}),/outside solar-cycle years/);
});
