import test from 'node:test';
import assert from 'node:assert/strict';
import {dailyCalendarFor,ilunFor,tenGodFor,hiddenStemsFor} from './index.mjs';

test('A civil month has the correct weekday and day pillar without guessing a birth time',()=>{
 const r=dailyCalendarFor({year:2024,month:2,zone:'Asia/Seoul'});
 assert.equal(r.referenceTime,'12:00');
 assert.equal(r.days.length,29);
 assert.equal(r.days[0].weekday,4);
 assert.equal(r.days[28].date,'2024-02-29');
 assert.deepEqual(r.days[9].lunar,{year:2024,month:1,day:1,leap:false});
 for(const day of r.days){
  const known=ilunFor(day.date,'12:00',r.zone);
  assert.equal(day.observationUtc,known.observationUtc);
  assert.deepEqual(day.pillar,known.pillar);
 }
});

test('Korean lunar leap labels are independent of the calendar display time zone',()=>{
 const kr=dailyCalendarFor({year:2020,month:5,zone:'Asia/Seoul'});
 const ny=dailyCalendarFor({year:2020,month:5,zone:'America/New_York',dayRule:'late-rat'});
 assert.deepEqual(kr.days[22].lunar,{year:2020,month:4,day:1,leap:true});
 assert.deepEqual(kr.days[22].lunar,ny.days[22].lunar);
 assert.deepEqual(kr.days[22].pillar,ny.days[22].pillar);
 assert.notEqual(kr.days[22].observationUtc,ny.days[22].observationUtc);
});

test('Lunar coverage gaps do not suppress the Gregorian calendar',()=>{
 const edge=dailyCalendarFor({year:2099,month:12});
 assert.equal(edge.days.length,31);
 assert.equal(edge.days[0].lunar,null);
 assert.equal(edge.days[0].lunarStatus,'outside-lunar-range');
 assert.equal(edge.days[0].status,'computed');
 assert.throws(()=>dailyCalendarFor({year:2024,month:13}),/Gregorian calendar month/);
});

test('All twenty-four terms have one civil day; the twelve month boundaries remain distinct',()=>{
 const months=Array.from({length:12},(_,index)=>dailyCalendarFor({year:2024,month:index+1,zone:'Asia/Seoul'}));
 const terms=months.flatMap(m=>m.days.flatMap(day=>day.terms.map(term=>({...term,date:day.date}))));
 assert.equal(terms.length,24);
 assert.equal(new Set(terms.map(x=>x.utc)).size,24);
 assert.equal(terms.filter(x=>x.kind==='month-boundary').length,12);
 assert.equal(terms.find(x=>x.name==='Start of Spring').date,'2024-02-04');
 assert.equal(terms.find(x=>x.name==='Rain Water').date,'2024-02-19');
 assert.ok(terms.every(x=>x.utcOffsetSeconds===32400));
});

test('An absolute solar term is placed on its actual local calendar date',()=>{
 const month=zone=>dailyCalendarFor({year:2020,month:2,zone}).days.flatMap(
  day=>day.terms.map(term=>({...term,date:day.date})));
 const seoul=month('Asia/Seoul').find(t=>t.name==='Rain Water');
 const ny=month('America/New_York').find(t=>t.name==='Rain Water');
 assert.equal(seoul.utc,ny.utc);
 assert.equal(seoul.date,'2020-02-19');
 assert.equal(ny.date,'2020-02-18');
});

test('The two Ten Gods labels name their respective day stem and branch principal',()=>{
 const r=dailyCalendarFor({year:2024,month:2,natalDayStem:'Gap'});
 for(const day of r.days){
  const principal=hiddenStemsFor(day.pillar.branch).find(s=>s.role==='principal');
  assert.equal(day.tenGods.principalStem,principal.stem);
  assert.deepEqual(day.tenGods.stem,tenGodFor('Gap',day.pillar.stem));
  assert.deepEqual(day.tenGods.branchPrincipal,tenGodFor('Gap',principal.stem));
 }
 assert.ok(dailyCalendarFor({year:2024,month:2}).days.every(day=>day.tenGods===null));
});
