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

test('The observation view brackets every designated term across different civil clocks',async()=>{
 const {solarTerms}=await import('./index.mjs');
 const cases=[['UTC',0],['Asia/Seoul',540],['Asia/Kathmandu',345]];
 const formatted=(at,offset)=>{
  const iso=new Date(at+offset*60000).toISOString();
  return {date:iso.slice(0,10),time:iso.slice(11,16)};
 };
 for(const year of [1999,2000,2024]){
  const terms=[...solarTerms(year),...solarTerms(year+1)].filter(x=>x.cycleYear===year);
  assert.equal(terms.length,12);
  for(const term of terms){
   const floor=Math.floor(term.at/60000)*60000;
   // Use the adjacent whole minutes; handle a term landing exactly on a minute too.
   const earlier=floor<term.at?floor:floor-60000;
   const later=floor+60000;
   for(const [zone,offset] of cases){
    const x=timingAt({...formatted(earlier,offset),zone});
    const y=timingAt({...formatted(later,offset),zone});
    const context=zone+'/'+term.name+'/'+year;
    assert.equal(Date.parse(x.observationUtc),earlier,context);
    assert.equal(Date.parse(y.observationUtc),later,context);
    assert.equal(x.seun.year,term.index===0?year-1:year,context);
    assert.equal(y.seun.year,year,context);
    assert.equal(x.wolun.ordinal,term.index===0?12:term.index,context);
    assert.equal(y.wolun.ordinal,term.index+1,context);
    assert.equal(x.wolun.endExclusiveUtc,y.wolun.startUtc,context);
    assert.equal(y.wolun.startUtc,new Date(term.at).toISOString(),context);
   }
  }
 }
});
