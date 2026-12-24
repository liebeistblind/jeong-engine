import assert from 'node:assert/strict';
import test from 'node:test';
import {chart,natalStrengthComponentsFor,surroundingSupportBounds,NATAL_SUPPORT_PROFILE} from './index.mjs';
const states=['withheld','not-support','supports'];
test('all 243 abstract patterns match the exact set of completed support counts',()=>{
 for(let n=0;n<243;n++){
  const row=n.toString(3).padStart(5,'0').split('').map(i=>states[Number(i)]);
  let counts=[0];
  for(const state of row)counts=state==='withheld'?counts.flatMap(v=>[v,v+1]):counts.map(v=>v+(state==='supports'?1:0));
  const minimum=Math.min(...counts),maximum=Math.max(...counts);
  const categories=new Set(counts.map(v=>v===0?'none':v===1?'one':'multiple'));
  assert.deepEqual(surroundingSupportBounds(row),{minimum,maximum,withheld:maximum-minimum,category:categories.size===1?[...categories][0]:'unresolved'});
 }
 assert.equal(surroundingSupportBounds(['supports']),null);
});
test('month and day support are separate from surrounding visible evidence and hidden roots',()=>{
 const r=chart({birthDate:'2000-09-02',birthTime:'00:10',zone:'Asia/Seoul'}),v=natalStrengthComponentsFor(r);
 assert.equal(v.profile,NATAL_SUPPORT_PROFILE);
 assert.deepEqual([v.month.relation,v.day.relation],['generates-day','same-phase']);
 assert.deepEqual(v.bounds,{minimum:3,maximum:3,withheld:0,category:'multiple'});
 assert.deepEqual(v.surrounding.filter(x=>x.state==='supports').map(x=>[x.position,x.axis]),[['year','stem'],['hour','stem'],['hour','branch']]);
 assert.equal(v.surrounding.some(x=>x.position==='day'),false);
 assert.equal(v.surrounding.some(x=>x.position==='month'&&x.axis==='branch'),false);
});
test('unknown hour produces a conservative range; missing Day Stem withholds the entire directed comparison',()=>{
 const b={birthDate:'1994-03-18',zone:'Asia/Seoul'};
 const r=natalStrengthComponentsFor(chart(b));assert.deepEqual(r.bounds,{minimum:0,maximum:2,withheld:2,category:'unresolved'});
 const known=natalStrengthComponentsFor(chart({...b,birthTime:'10:10'}));assert.deepEqual(known.bounds,{minimum:0,maximum:0,withheld:0,category:'none'});
 const unresolved=natalStrengthComponentsFor(chart({...b,dayRule:'late-rat'}));assert.equal(unresolved.status,'anchor-withheld');assert.equal(unresolved.bounds,null);
});
test('solar term birth-minute ambiguity withholds changing positions without altering the stored natal chart',()=>{
 const b={birthDate:'1994-04-05',zone:'Asia/Seoul'};
 const result=chart({...b,birthTime:'09:31'}),v=natalStrengthComponentsFor(result);
 assert.equal(result.pillars.month.branch,'Myo');assert.equal(v.month.state,'withheld');assert.equal(v.surrounding.find(x=>x.position==='month').state,'withheld');
 assert.equal(v.day.state,'supports');assert.deepEqual(v.bounds,{minimum:1,maximum:2,withheld:1,category:'unresolved'});
 const b2={birthDate:'2024-02-04',birthTime:'17:26',zone:'Asia/Seoul'};
 const edge=natalStrengthComponentsFor(chart(b2));assert.ok(edge.surrounding.filter(x=>x.position==='year'||x.position==='month').every(x=>x.state==='withheld'));
});
