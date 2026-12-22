import test from 'node:test';
import assert from 'node:assert/strict';
import {chart,natalClockCoverageFor,birthHourPossibilitiesFor} from './index.mjs';
const birthDate='2027-01-05',zone='Asia/Seoul';
const pair=p=>[p.month.pillar,p.day.pillar].join('/');
const day=dayRule=>natalClockCoverageFor({birthDate,zone,dayRule},{hourWindows:true});
const known=(birthTime,dayRule)=>pair(chart({birthDate,birthTime,zone,dayRule}).pillars);
test('adjacent day and solar-month cutoffs only permit jointly reachable natal pairs',()=>{
 const a=day('late-rat'),b=day('midnight');
 for(const c of [a,b]){
  assert.equal(c.validLabels,1440);assert.equal(c.occurrences,1440);
  assert.deepEqual([...new Set(c.charts.map(p=>p.year.pillar))],['Byeong O']);
  assert.equal(c.hourWindows.reduce((n,row)=>n+row.samples,0),1440);
 }
 const counts=c=>Object.fromEntries(c.charts.reduce((m,p)=>m.set(pair(p),(m.get(pair(p))??0)+1),new Map()));
 assert.deepEqual(counts(a),{'Gyeong Ja/Gap Sin':12,'Gyeong Ja/Eul Yu':1,'Sin Chuk/Eul Yu':1});
 assert.deepEqual(counts(b),{'Gyeong Ja/Gap Sin':12,'Sin Chuk/Gap Sin':1});
 assert.deepEqual(a.hourWindows.slice(-2).map(w=>[w.first,w.last,pair(w.pillars)]),[
  ['23:00','23:10','Gyeong Ja/Eul Yu'],['23:11','23:59','Sin Chuk/Eul Yu'],
 ]);
 assert.deepEqual(['22:59','23:00','23:10','23:11'].map(t=>known(t,'late-rat')),[
  'Gyeong Ja/Gap Sin','Gyeong Ja/Eul Yu','Gyeong Ja/Eul Yu','Sin Chuk/Eul Yu',
 ]);
 assert.equal(known('23:11','midnight'),'Sin Chuk/Gap Sin');
});

test('the hour summary lists exact pairs only when combining separate possibilities would be wrong',()=>{
 const rows=dayRule=>birthHourPossibilitiesFor({birthDate,zone,dayRule});
 const coupled=rows('late-rat');
 assert.deepEqual(coupled.jointMonthDayPairs,[{month:'Gyeong Ja',day:'Gap Sin'},{month:'Gyeong Ja',day:'Eul Yu'},{month:'Sin Chuk',day:'Eul Yu'}]);
 assert.equal(rows('midnight').jointMonthDayPairs,undefined);
 assert.equal(birthHourPossibilitiesFor({birthDate:'2027-01-06',zone,dayRule:'late-rat'}).jointMonthDayPairs,undefined);
 assert.ok(coupled.candidates.flatMap(row=>row.windows).every(w=>coupled.jointMonthDayPairs.some(p=>p.month===w.pillars.month.pillar&&p.day===w.pillars.day.pillar)));
});
