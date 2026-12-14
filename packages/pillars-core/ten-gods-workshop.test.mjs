import {test} from 'node:test';
import assert from 'node:assert/strict';
import {chart} from './index.mjs';

const read=(birthDate,birthTime)=>chart({birthDate,birthTime,zone:'Asia/Seoul',dayRule:'midnight'});
const rows=o=>o.tenGods.byPillar;
const roots=(o,stem)=>Object.entries(rows(o)).flatMap(([p,r])=>(r?.hidden??[]).filter(x=>x.target.stem===stem).map(x=>[p,x.slot]));

test('Workshop contrasts hidden co-occurrence with exposed stems and different exact roots',()=>{
 const a=read('1998-03-18','10:10'),b=read('1998-04-17','12:10');
 assert.equal(rows(a).hour.visible.id,'direct-wealth');
 assert.deepEqual(roots(a,'Gyeong'),[['hour','intermediate']]);
 assert.equal(rows(a).hour.principal.role.id,'eating-god');
 assert.equal(rows(b).month.visible.id,'eating-god');
 assert.equal(rows(b).hour.visible.id,'seven-killings');
 assert.deepEqual(roots(b,'Gyeong'),[]);
 assert.equal(rows(b).month.principal.role.target.stem,'Mu');
});
test('Workshop holds the three known pillars fixed while the hour changes the evidence',()=>{
 const output=read('1998-08-15','04:10'),resource=read('1998-08-15','16:10'),unknown=read('1998-08-15','');
 for(const pos of ['year','month','day'])assert.deepEqual(output.pillars[pos],resource.pillars[pos]);
 assert.deepEqual(roots(output,'Byeong'),[['year','intermediate'],['day','carryover'],['hour','intermediate']]);
 assert.deepEqual(roots(resource,'Byeong'),[['year','intermediate'],['day','carryover']]);
 assert.deepEqual(roots(resource,'Gyeong'),[['month','principal'],['hour','principal']]);
 assert.equal(rows(output).hour.visible.id,'eating-god');
 assert.equal(rows(resource).hour.visible.id,'indirect-resource');
 assert.equal(rows(unknown).hour,null);
 assert.deepEqual(roots(unknown,'Gyeong'),[['month','principal']]);
});
