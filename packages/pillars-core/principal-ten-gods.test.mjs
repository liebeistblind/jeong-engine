import test from 'node:test';
import assert from 'node:assert/strict';
import {chart} from './index.mjs';
const input={birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul'};

test('A principal branch summary points to the roster slot without replacing full evidence',()=>{
 const rows=chart(input).tenGods.byPillar;
 assert.equal(rows.year.visible.id,'hurting-officer');
 assert.deepEqual(rows.year.hidden.map(r=>r.id),['indirect-resource','indirect-wealth','direct-officer']);
 assert.equal(rows.year.principal.branch,'Sul');
 assert.equal(rows.year.principal.role.target.stem,'Mu');
 assert.equal(rows.year.principal.role.id,'direct-officer');
 assert.equal(rows.day.visible,null);
 assert.equal(rows.day.principal.branch,'Myo');
 assert.equal(rows.day.principal.role.target.stem,'Eul');
 assert.equal(rows.day.principal.role.id,'eating-god');
 for(const row of Object.values(rows))assert.deepEqual(row.principal.role,row.hidden.find(r=>r.slot==='principal'));
});

test('Principal summaries preserve unknown hours and withheld candidate charts',()=>{
 assert.equal(chart({...input,birthTime:''}).tenGods.byPillar.hour,null);
 assert.equal(chart({...input,birthDate:'2024-02-04',birthTime:''}).tenGods,null);
});
