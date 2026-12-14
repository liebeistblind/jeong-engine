import {test} from 'node:test';
import assert from 'node:assert/strict';
import {chart} from './index.mjs';
const read=(birthDate,birthTime)=>chart({birthDate,birthTime,zone:'Asia/Seoul'}).tenGods.byPillar;
test('Wealth workshop distinguishes stable stems, a new day anchor, and visible versus principal roles',()=>{
 const sa=read('1998-03-18','10:10'), jin=read('1998-03-18','08:10'), eul=read('1998-03-19','08:10');
 assert.equal(sa.year.visible.target.stem,jin.year.visible.target.stem);
 assert.equal(sa.year.visible.target.stem,eul.year.visible.target.stem);
 assert.equal(sa.year.visible.id,'indirect-wealth');
 assert.equal(eul.year.visible.id,'direct-wealth');
 assert.equal(sa.hour.visible.id,'direct-wealth');
 assert.equal(sa.hour.principal.role.id,'eating-god');
 assert.equal(jin.hour.principal.role.id,'indirect-wealth');
 assert.equal(jin.hour.visible.target.stem,jin.hour.principal.role.target.stem);
 assert.equal(eul.hour.visible.id,'direct-officer');
 assert.equal(eul.hour.principal.role.id,'direct-wealth');
 assert.equal(read('1998-03-18','').hour,null);
});
