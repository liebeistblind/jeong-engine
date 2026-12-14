import {test} from 'node:test';
import assert from 'node:assert/strict';
import {chart,wolunFor} from './index.mjs';
test('Twelve monthly intervals begin at Ipchun, share exact endpoint boundaries, and run through the following January',()=>{
 const a=Array.from({length:12},(_,i)=>wolunFor(2024,i+1));
 assert.equal(a[0].pillar.pillar,'Byeong In');
 assert.equal(a[1].pillar.pillar,'Jeong Myo');
 assert.equal(a[11].pillar.pillar,'Jeong Chuk');
 assert.ok(a[11].startUtc.startsWith('2025-01-05'));
 assert.equal(a[11].endExclusiveUtc,wolunFor(2025,1).startUtc);
 for(let i=0;i<11;i++)assert.equal(a[i].endExclusiveUtc,a[i+1].startUtc);
 const birthDate='2024-02-04',zone='Asia/Seoul';
 assert.notEqual(chart({birthDate,birthTime:'17:26',zone}).pillars.month.pillar,a[0].pillar.pillar);
 assert.equal(chart({birthDate,birthTime:'17:27',zone}).pillars.month.pillar,a[0].pillar.pillar);
});
test('Wolun preserves unresolved time, and selecting it does not alter the Seun overlay',()=>{
 const input={birthDate:'1998-03-18',birthTime:'',zone:'Asia/Seoul',seunYear:2024};
 const a=chart({...input,wolunYear:'2024',wolunOrdinal:'9'});
 assert.equal(a.wolun.byPillar.hour,null);
 assert.ok(a.wolun.cheonbok);
 assert.deepEqual(a.seun,chart(input).seun);
 const unclear=chart({...input,birthDate:'1998-03-06',wolunYear:2024,wolunOrdinal:12});
 assert.equal(unclear.wolun.pillar.pillar,'Jeong Chuk');
 assert.equal(unclear.wolun.byPillar,null);
 assert.equal(unclear.wolun.cheonbok,null);
 assert.throws(()=>chart({...input,wolunYear:2024}),/Set both/);
 assert.throws(()=>wolunFor(2024,13),/1 to 12/);
});
