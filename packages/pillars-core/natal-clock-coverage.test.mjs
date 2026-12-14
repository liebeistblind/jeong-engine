import {test} from 'node:test';
import assert from 'node:assert/strict';
import {chart,natalClockCoverageFor} from './index.mjs';

const key=({year,month,day,hour})=>[year.pillar,month.pillar,day.pillar,hour.pillar].join('|');

test('Unknown-clock coverage enumerates distinct timed charts without completing the untimed chart',()=>{
 const input={birthDate:'1994-03-18',zone:'Asia/Seoul'};
 const coverage=natalClockCoverageFor(input);
 assert.deepEqual([coverage.validLabels,coverage.occurrences,coverage.clockBasis],[1440,1440,'civil']);
 const expected=new Set(Array.from({length:24},(_,hour)=>key(chart({...input,birthTime:String(hour).padStart(2,'0')+':00'}).pillars)));
 assert.equal(coverage.charts.length,12);
 assert.deepEqual(new Set(coverage.charts.map(key)),expected);
 assert.equal(chart(input).pillars.hour,null);
});

test('Birth-clock coverage excludes gaps and counts both actual occurrences of a fold',()=>{
 const zone='America/New_York';
 const gap=natalClockCoverageFor({birthDate:'2024-03-10',zone});
 const fold=natalClockCoverageFor({birthDate:'2024-11-03',zone});
 assert.deepEqual([gap.validLabels,gap.occurrences],[1380,1380]);
 assert.deepEqual([fold.validLabels,fold.occurrences],[1440,1500]);
 const skippedMidnight=natalClockCoverageFor({birthDate:'2018-11-04',zone:'America/Sao_Paulo'});
 assert.deepEqual([skippedMidnight.validLabels,skippedMidnight.occurrences],[1380,1380]);
});

test('Timed candidates keep independently shifting solar months, Late Rat and mean-solar clocks',()=>{
 const input={birthDate:'2024-03-05',zone:'Asia/Seoul',dayRule:'late-rat'};
 const clockSet=new Set(natalClockCoverageFor(input).charts.map(key));
 for(const birthTime of ['00:00','08:00','13:00','15:00','23:00','23:59']){
  assert.ok(clockSet.has(key(chart({...input,birthTime}).pillars)));
 }
 const triple=({month,day})=>[month.pillar,day.pillar].join('|');
 assert.deepEqual([...new Set(natalClockCoverageFor(input).charts.map(triple))],
  ['Byeong In|Mu Jin','Jeong Myo|Mu Jin','Jeong Myo|Gi Sa']);
 const longitude={...input,birthLongitude:126.978};
 const corrected=natalClockCoverageFor(longitude);
 assert.equal(corrected.clockBasis,'mean-solar');
 const correctedKeys=new Set(corrected.charts.map(key));
 assert.ok(correctedKeys.has(key(chart({...longitude,birthTime:'23:59'}).pillars)));
 assert.ok(correctedKeys.has(key(chart({...longitude,birthTime:'00:00'}).pillars)));
 assert.throws(()=>natalClockCoverageFor({...input,birthLongitude:181}),/Longitude/);
 assert.throws(()=>natalClockCoverageFor({...input,zone:'Not/AZone'}),/time zone/);
});
