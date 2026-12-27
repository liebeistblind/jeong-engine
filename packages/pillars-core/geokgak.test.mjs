import assert from 'node:assert/strict';
import test from 'node:test';
import {chart,natalClimateObservationsFor,natalGeokgakFor,natalMarkerIndexFor,periodPillarFields} from './index.mjs';
import {geokgakTarget,geokgakMatch,geokgakForObservedSlots,geokgakForPeriod} from './geokgak.mjs';
const witnessMap={Ja:'In',Chuk:'Myo',In:'Jin',Myo:'Sa',Jin:'O',Sa:'Mi',O:'Sin',Mi:'Yu',Sin:'Sul',Yu:'Hae',Sul:'Ja',Hae:'Chuk'};
test('all 144 ordered branch combinations, including wraparound and reverse negative',()=>{
 let n=0;
 for(const [a,t] of Object.entries(witnessMap)){
  assert.equal(geokgakTarget(a),t);
  for(const b of Object.keys(witnessMap)){assert.deepEqual(geokgakMatch(a,b),{status:'checked',matched:b===t,anchor:a,target:b,expected:t});n++;}
 }
 assert.equal(n,144);assert.equal(geokgakMatch(null,'Ja').matched,null);assert.equal(geokgakMatch('Ja',null).matched,null);
});
test('observed charts preserve year/month/hour only and period anchor never changes',()=>{
 let n=0;
 for(const birthDate of ['1994-03-18','1994-04-05','2000-01-11','1988-07-01'])for(const birthTime of ['02:10','09:31','10:10','18:10','']){
  const reading=chart({birthDate,birthTime,zone:'Asia/Seoul',dayRule:'late-rat'}),obs=natalClimateObservationsFor(reading);
  const r=geokgakForObservedSlots(obs.slots);assert.deepEqual(natalGeokgakFor(reading),r);assert.deepEqual(reading.geokgak,r);assert.equal(Object.hasOwn(r.byPillar,'day'),false);
  for(const [pos,x] of Object.entries(r.byPillar)){
   const target=obs.slots.find(s=>s.position===pos&&s.axis==='branch');
   assert.equal(x.matched,r.anchor&&target.status==='checked'?witnessMap[r.anchor]===target.sign:null);
  }
  for(const branch of Object.keys(witnessMap)){
   assert.equal(geokgakForPeriod(obs.slots,{branch},'ilun').matched,r.anchor?witnessMap[r.anchor]===branch:null);assert.equal(periodPillarFields({stem:'Gap',branch},{dayBranch:r.anchor}).symbolic.geokgak.matched,r.anchor?witnessMap[r.anchor]===branch:null);n++;
  }
 }
 assert.equal(n,240);
});

test('actual chart index and birth hour withholding retain distinct positive physical matches',()=>{
 const b={birthDate:'1994-03-18',zone:'Asia/Seoul',dayRule:'midnight'};
 const a=chart({...b,birthTime:'10:10'}),c=chart({...b,birthTime:'12:10'});
 assert.ok(a.geokgak.byPillar.hour.matched);assert.equal(c.geokgak.byPillar.hour.matched,false);
 const hit=natalMarkerIndexFor(a).byPillar.hour.filter(x=>x.id==='geokgak');
 assert.equal(hit.length,1);assert.equal(hit[0].anchorWitness,'day/branch');assert.equal(hit[0].targetWitness,'hour/branch');
 assert.equal(natalMarkerIndexFor(c).byPillar.hour.some(x=>x.id==='geokgak'),false);
 const u=chart(b);assert.equal(u.geokgak.byPillar.hour.matched,null);assert.equal(u.geokgak.anchor,'Myo');
 const a2=chart({...b,dayRule:'late-rat'});assert.equal(a2.geokgak.anchor,null);
 assert.ok(Object.values(a2.geokgak.byPillar).every(x=>x.matched===null));
});
test('term minute withholds only affected target positions and does not change the period anchor',()=>{
 const b={birthDate:'1994-04-05',birthTime:'09:31',zone:'Asia/Seoul'};
 const r=chart(b);assert.equal(r.geokgak.byPillar.month.status,'withheld');assert.equal(r.geokgak.byPillar.year.status,'checked');
 assert.equal(r.geokgak.anchor,'Yu');assert.equal(r.geokgak.expected,'Hae');
 const p=periodPillarFields({stem:'Jeong',branch:'Hae'},{dayBranch:r.geokgak.anchor});
 assert.equal(p.symbolic.geokgak.matched,true);
 const spring=chart({birthDate:'2024-02-04',birthTime:'17:26',zone:'Asia/Seoul'});
 assert.equal(spring.geokgak.byPillar.year.status,'withheld');assert.equal(spring.geokgak.byPillar.month.status,'withheld');
});
