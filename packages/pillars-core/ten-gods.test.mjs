import {test} from 'node:test';
import assert from 'node:assert/strict';
import {chart,tenGodFor,TEN_GODS_PROFILE} from './index.mjs';

// Independent reference grid: each row begins with its anchor and follows
// the target-stem sequence Gap, Eul, Byeong, Jeong, Mu, Gi, Gyeong, Sin, Im, Gye.
const grid = `
Gap peer rival eating-god hurting-officer indirect-wealth direct-wealth seven-killings direct-officer indirect-resource direct-resource
Eul rival peer hurting-officer eating-god direct-wealth indirect-wealth direct-officer seven-killings direct-resource indirect-resource
Byeong indirect-resource direct-resource peer rival eating-god hurting-officer indirect-wealth direct-wealth seven-killings direct-officer
Jeong direct-resource indirect-resource rival peer hurting-officer eating-god direct-wealth indirect-wealth direct-officer seven-killings
Mu seven-killings direct-officer indirect-resource direct-resource peer rival eating-god hurting-officer indirect-wealth direct-wealth
Gi direct-officer seven-killings direct-resource indirect-resource rival peer hurting-officer eating-god direct-wealth indirect-wealth
Gyeong indirect-wealth direct-wealth seven-killings direct-officer indirect-resource direct-resource peer rival eating-god hurting-officer
Sin direct-wealth indirect-wealth direct-officer seven-killings direct-resource indirect-resource rival peer hurting-officer eating-god
Im eating-god hurting-officer indirect-wealth direct-wealth seven-killings direct-officer indirect-resource direct-resource peer rival
Gye hurting-officer eating-god direct-wealth indirect-wealth direct-officer seven-killings direct-resource indirect-resource rival peer
`.trim().split('\n').map(line=>line.split(' '));
const targets = ["Gap","Eul","Byeong","Jeong","Mu","Gi","Gyeong","Sin","Im","Gye"];
test('all 100 anchor–target pairs match the reference grid',()=>{
 assert.equal(TEN_GODS_PROFILE,'ziping-phase-polarity@1');
 for(const [day,...row] of grid){
  assert.equal(row.length,10);
  for(const [j,to] of targets.entries()){
   const result=tenGodFor(day,to);
   assert.equal(result.id,row[j],day+' → '+to);
   assert.equal(result.day.stem,day);
   assert.equal(result.target.stem,to);
  }
 }
 assert.throws(()=>tenGodFor('Gap','constructor'),/Unknown stem/);
});
test('direction and polarity are explicit, and reversing the anchor changes output vs resource',()=>{
 assert.equal(tenGodFor('Gap','Byeong').relation,'day-generates-target');
 assert.equal(tenGodFor('Byeong','Gap').relation,'target-generates-day');
 assert.equal(tenGodFor('Gap','Gyeong').id,'seven-killings');
 assert.equal(tenGodFor('Gap','Gyeong').samePolarity,true);
 assert.equal(tenGodFor('Gap','Sin').id,'direct-officer');
 assert.equal(tenGodFor('Gap','Sin').samePolarity,false);
 assert.equal(tenGodFor('Gap','Sin').relation,'target-restrains-day');
});
test('chart separates anchor, visible targets and each hidden target; unresolved time stays unknown',()=>{
 const base={birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul'};
 const x=chart(base);
 assert.equal(x.tenGods.anchor.stem,'Gye');
 assert.equal(x.tenGods.byPillar.day.visible,null);
 assert.equal(x.tenGods.byPillar.day.hidden[1].id,'eating-god');
 assert.equal(x.tenGods.byPillar.year.visible.id,'hurting-officer');
 assert.equal(x.tenGods.byPillar.year.hidden[0].id,'indirect-resource');
 assert.equal(x.summary.phases.Metal,0);
 assert.equal(chart({...base,birthTime:''}).tenGods.byPillar.hour,null);
 assert.equal(chart({...base,birthDate:'2024-02-04',birthTime:''}).tenGods,null);
});
