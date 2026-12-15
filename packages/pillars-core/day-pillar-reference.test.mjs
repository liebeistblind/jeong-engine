import assert from 'node:assert/strict';
import {test} from 'node:test';
import {chart,dayPillarReferenceFor} from './index.mjs';

const stems='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' ');
const branches='Ja Chuk In Myo Jin Sa O Mi Sin Yu Sul Hae'.split(' ');
const stemSymbols=Array.from('甲乙丙丁戊己庚辛壬癸');
const branchSymbols=Array.from('子丑寅卯辰巳午未申酉戌亥');
const cycle=Array.from({length:60},(_,i)=>[stems[i%10],branches[i%12]]);
const civilDate=n=>new Date(Date.UTC(2000,0,7+n)).toISOString().slice(0,10);

test('The Day Pillar reference exposes exactly the 60 canonical pairs in order',()=>{
 const ids=new Set();
 for(const [i,[stem,branch]] of cycle.entries()){
  const ref=dayPillarReferenceFor(stem,branch);
  assert.equal(ref.ordinal,i+1);
  assert.equal(ref.id,'day-pair-'+String(i+1).padStart(2,'0'));
  assert.equal(ref.pillar,stem+' '+branch);
  assert.equal(ref.characters,stemSymbols[i%10]+branchSymbols[i%12]);
  assert.equal(ref.stemPolarity,i%2?'Yin':'Yang');
  assert.equal(ref.branchPolarity,ref.stemPolarity);
  ids.add(ref.id);
 }
 assert.equal(ids.size,60);
});

test('Day Pillar reference refuses the other 60 Cartesian combinations and unknown values',()=>{
 for(const stem of stems)for(const branch of branches){
  const listed=cycle.some(([s,b])=>s===stem&&b===branch);
  assert.equal(dayPillarReferenceFor(stem,branch)!==null,listed,stem+' '+branch);
 }
 for(const input of [['gap','Ja'],['甲','Ja'],['constructor','Ja'],['Gap','unknown'],['Gap',null],[undefined,'Ja'],[{},'In']]){
  assert.equal(dayPillarReferenceFor(...input),null);
 }
});

test('The reference tracks real modeled Day Pillars, but does not silently resolve a day boundary',()=>{
 for(let i=0;i<=60;i++){
  const all=chart({birthDate:civilDate(i),birthTime:'12:00',zone:'Asia/Seoul',dayRule:'midnight'});
  const {stem,branch}=all.pillars.day;
  assert.equal(dayPillarReferenceFor(stem,branch).ordinal,i%60+1);
 }
 const base={birthDate:civilDate(59),birthTime:'23:25',zone:'Asia/Seoul'};
 const a=chart({...base,dayRule:'midnight'}).pillars.day;
 const b=chart({...base,dayRule:'late-rat'}).pillars.day;
 assert.equal(dayPillarReferenceFor(a.stem,a.branch).ordinal,60);
 assert.equal(dayPillarReferenceFor(b.stem,b.branch).ordinal,1);
});
