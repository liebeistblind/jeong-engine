import test from 'node:test';
import assert from 'node:assert/strict';
import {dailyCalendarFor} from './index.mjs';
import {calendarPillarChange} from './calendar-pillar-change.mjs';

function boundary(year,month,zone='Asia/Seoul'){
 const {days}=dailyCalendarFor({year,month,zone});
 const day=days.find(d=>d.terms.some(t=>t.kind==='month-boundary'));
 const term=day.terms.find(t=>t.kind==='month-boundary');
 return {day,term,change:calendarPillarChange(term)};
}
const pair=x=>[x.year.characters,x.month.characters];

test('the same spring boundary is labelled on the selected local date',()=>{
 const kr=boundary(2027,2),ny=boundary(2027,2,'America/New_York');
 assert.equal(kr.day.date,'2027-02-04');
 assert.equal(ny.day.date,'2027-02-03');
 assert.equal(kr.term.utc,ny.term.utc);
 assert.deepEqual(kr.change,ny.change);
 assert.deepEqual(pair(kr.change.before),['丙午','辛丑']);
 assert.deepEqual(pair(kr.change.after),['丁未','壬寅']);
 assert.ok(Date.parse(kr.day.observationUtc)>Date.parse(kr.term.utc));
 assert.ok(Date.parse(ny.day.observationUtc)<Date.parse(ny.term.utc));
});
test('minor cold changes only the month, middle terms do not show a transition',()=>{
 const {change}=boundary(2027,1);
 assert.deepEqual(pair(change.before),['丙午','庚子']);
 assert.deepEqual(pair(change.after),['丙午','辛丑']);
 for(let month=1;month<=12;month++){
  const terms=dailyCalendarFor({year:2025,month}).days.flatMap(d=>d.terms);
  assert.equal(terms.filter(calendarPillarChange).length,1);
  assert.equal(calendarPillarChange(terms.find(t=>t.kind==='middle-term')),null);
 }
});
test('the first supported spring shows only its supported side',()=>{
 const {change}=boundary(1901,2);
 assert.equal(change.before,null);
 assert.deepEqual(pair(change.after),['辛丑','庚寅']);
 assert.equal(boundary(1901,1).change.after,null);
 assert.deepEqual(pair(boundary(2099,12).change.after),['己未','丙子']);
});

test('every supported civil-year boundary advances one month and only spring advances the year',async()=>{
 const {solarTerms}=await import('./index.mjs');
 const stems=[...'甲乙丙丁戊己庚辛壬癸'],branches=[...'子丑寅卯辰巳午未申酉戌亥'];
 const cycle=Array.from({length:60},(_,i)=>stems[i%10]+branches[i%12]);
 const advance=pair=>cycle[(cycle.indexOf(pair)+1)%60];
 let checked=0;
 for(let year=1901;year<=2099;year++)for(const t of solarTerms(year)){
  const edge=calendarPillarChange({kind:'month-boundary',utc:new Date(t.at).toISOString()});
  if(year===1901&&t.id===0){assert.deepEqual(edge,{before:null,after:null});continue;}
  assert.ok(edge.after,year+' '+t.name);
  if(year===1901&&t.id===1){assert.equal(edge.before,null);continue;}
  assert.ok(edge.before,year+' '+t.name);
  assert.equal(edge.after.month.characters,advance(edge.before.month.characters),year+' '+t.name);
  assert.equal(edge.after.year.characters,t.id===1?advance(edge.before.year.characters):edge.before.year.characters,year+' '+t.name);
  checked++;
 }
 assert.equal(checked,2386);
});
