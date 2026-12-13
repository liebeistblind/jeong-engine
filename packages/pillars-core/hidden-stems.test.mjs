import {test} from 'node:test';
import assert from 'node:assert/strict';
import {chart, hiddenStemsFor, HIDDEN_STEM_PROFILE} from './index.mjs';

test('the Korean roster matches all twelve reference rows, including the empty middle slots',()=>{
 const expected={
  Ja:'壬/—/癸',Chuk:'癸/辛/己',In:'戊/丙/甲',Myo:'甲/—/乙',Jin:'乙/癸/戊',Sa:'戊/庚/丙',
  O:'丙/己/丁',Mi:'丁/乙/己',Sin:'戊/壬/庚',Yu:'庚/—/辛',Sul:'辛/丁/戊',Hae:'戊/甲/壬'
 };
 for(const [branch,row] of Object.entries(expected)){
  const stems=hiddenStemsFor(branch), lookup=new Map(stems.map(x=>[x.role,x.character]));
  assert.equal(['carryover','intermediate','principal'].map(x=>lookup.get(x)??'—').join('/'),row,branch);
  assert.equal(stems.at(-1).role,'principal',branch);
 }
 assert.throws(()=>hiddenStemsFor('constructor'),/Unknown/);
 assert.equal(HIDDEN_STEM_PROFILE,'kr-seasonal-roster@1');
 assert.deepEqual(hiddenStemsFor('Ja').at(-1),{stem:'Gye',character:'癸',element:'Water',polarity:'Yin',role:'principal'});
});

test('hidden Metal stays separate from the unchanged zero visible Metal count',()=>{
 const input={birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul'};
 const x=chart(input);
 assert.equal(x.summary.phases.Metal,0);
 assert.equal(x.hiddenStems.byPillar.year[0].stem,'Sin');
 assert.equal(x.hiddenStems.byPillar.hour[1].stem,'Gyeong');
 assert.equal(chart({...input,birthTime:''}).hiddenStems.byPillar.hour,null);
 assert.equal(chart({...input,birthDate:'2024-02-04',birthTime:''}).hiddenStems,null);
 assert.equal(Object.values(x.summary.phases).reduce((a,b)=>a+b),8);
});
