import test from 'node:test';
import assert from 'node:assert/strict';
import {chart} from './index.mjs';

const read=(birthDate,birthTime)=>chart({birthDate,birthTime,zone:'Asia/Seoul',dayRule:'midnight'});
const project=result=>Object.fromEntries(Object.entries(result.tenGods.byPillar).map(([k,p])=>[k,[
 result.pillars[k].pillar,p.visible?.id??null,p.hidden.map(x=>x.target.stem+':'+x.id),
]]));
const book={
 A:{anchor:'Gap',date:'1998-03-18',time:'10:10',roles:{
  year:['Mu In','indirect-wealth',['Mu:indirect-wealth','Byeong:eating-god','Gap:peer']],
  month:['Eul Myo','rival',['Gap:peer','Eul:rival']],
  day:['Gap Ja',null,['Im:indirect-resource','Gye:direct-resource']],
  hour:['Gi Sa','direct-wealth',['Mu:indirect-wealth','Gyeong:seven-killings','Byeong:eating-god']],
 }},
 B:{anchor:'Gye',date:'1994-03-18',time:'10:10',roles:{
  year:['Gap Sul','hurting-officer',['Sin:indirect-resource','Jeong:indirect-wealth','Mu:direct-officer']],
  month:['Jeong Myo','indirect-wealth',['Gap:hurting-officer','Eul:eating-god']],
  day:['Gye Myo',null,['Gap:hurting-officer','Eul:eating-god']],
  hour:['Jeong Sa','indirect-wealth',['Mu:direct-officer','Gyeong:direct-resource','Byeong:direct-wealth']],
 }},
 C:{anchor:'Eul',date:'1998-03-19',time:'08:10',roles:{
  year:['Mu In','direct-wealth',['Mu:direct-wealth','Byeong:hurting-officer','Gap:rival']],
  month:['Eul Myo','peer',['Gap:rival','Eul:peer']],
  day:['Eul Chuk',null,['Gye:indirect-resource','Sin:seven-killings','Gi:indirect-wealth']],
  hour:['Gyeong Jin','direct-officer',['Eul:peer','Gye:indirect-resource','Mu:direct-wealth']],
 }},
};
for(const [letter,example] of Object.entries(book)){
 test('Ten Gods field guide chart '+letter+' agrees with the calculator trace',()=>{
  const result=read(example.date,example.time);
  assert.equal(result.tenGods.anchor.stem,example.anchor);
  assert.deepEqual(project(result),example.roles);
 });
}
