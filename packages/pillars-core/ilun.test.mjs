import {test} from 'node:test';
import assert from 'node:assert/strict';
import {chart,ilunFor} from './index.mjs';
test('Ilun uses exactly the selected local day convention; date-only means stated noon',()=>{
 const d='2024-03-05',z='Asia/Seoul';
 assert.equal(ilunFor(d).timeMode,'local-noon');
 assert.equal(ilunFor(d).time,'12:00');
 assert.equal(ilunFor(d).pillar.pillar,'Mu Jin');
 assert.equal(ilunFor(d,'22:59',z,'late-rat').pillar.pillar,'Mu Jin');
 assert.equal(ilunFor(d,'23:00',z,'midnight').pillar.pillar,'Mu Jin');
 assert.equal(ilunFor(d,'23:00',z,'late-rat').pillar.pillar,'Gi Sa');
 assert.equal(ilunFor('2024-03-06','00:00',z,'midnight').pillar.pillar,'Gi Sa');
});
test('Ilun refuses nonexistent clocks and requires an occurrence when an observation clock repeats',()=>{
 const z='America/New_York';
 assert.throws(()=>ilunFor('2024-03-10','02:30',z),/did not occur/);
 assert.throws(()=>ilunFor('2024-11-03','01:30',z),/occurred twice/);
 const a=ilunFor('2024-11-03','01:30',z,'midnight','earlier');
 const b=ilunFor('2024-11-03','01:30',z,'midnight','later');
 assert.equal(Date.parse(b.observationUtc)-Date.parse(a.observationUtc),3600000);
 assert.equal(a.pillar.pillar,b.pillar.pillar);
});
test('Changing the Ilun date keeps natal and other periods fixed',()=>{
 const a={birthDate:'1998-03-18',birthTime:'',zone:'Asia/Seoul',seunYear:2024,wolunYear:2024,wolunOrdinal:4};
 const c=chart({...a,ilunDate:'2024-03-05'});
 const d=chart({...a,ilunDate:'2024-03-06'});
 assert.deepEqual(c.pillars,d.pillars);
 assert.deepEqual(c.seun,d.seun);
 assert.deepEqual(c.wolun,d.wolun);
 assert.notEqual(c.ilun.pillar.pillar,d.ilun.pillar.pillar);
 assert.equal(c.ilun.byPillar.hour,null);
 const unclear=chart({...a,birthDate:'1998-03-06',ilunDate:'2024-03-05'});
 assert.equal(unclear.ilun.pillar.pillar,'Mu Jin');
 assert.equal(unclear.ilun.byPillar,null);
 assert.throws(()=>chart({...a,ilunTime:'12:00'}),/observation date/);
});
