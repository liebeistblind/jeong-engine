import test from 'node:test';
import assert from 'node:assert/strict';
import {natalClockCoverageFor,chart} from './index.mjs';
const repeat={birthDate:'2024-11-03',zone:'America/New_York',dayRule:'midnight'};
const withWindows=rec=>natalClockCoverageFor(rec,{hourWindows:true});
test('reusing a civil date preserves both repeated occurrences and keeps returned records independent',()=>{
 const first=withWindows(repeat);
 assert.deepEqual([first.validLabels,first.occurrences],[1440,1500]);
 assert.deepEqual(first.hourWindows.filter(x=>x.fold).map(x=>[x.fold,x.offsetSeconds]),[['earlier',-14400],['later',-18000]]);
 const expected=structuredClone(first);
 first.charts[0].day.pillar='modified by caller';
 first.hourWindows[0].samples=0;
 assert.deepEqual(withWindows(repeat),expected);
 const {hourWindows,...counts}=expected;
 assert.deepEqual(natalClockCoverageFor(repeat),counts);
});

test('reusing the same clock day recalculates the requested boundary and longitude, and never mixes zones',()=>{
 const date={birthDate:'1954-03-20',zone:'Asia/Seoul'};
 const civil=withWindows({...date,dayRule:'midnight'});
 const corrected=withWindows({...date,dayRule:'late-rat',birthLongitude:126.978});
 const early=corrected.hourWindows.find(x=>x.fold==='earlier'&&x.first==='23:30');
 const later=corrected.hourWindows.find(x=>x.fold==='later'&&x.first==='23:30');
 assert.deepEqual([early.pillars.day.pillar,later.pillars.day.pillar],['Eul Hae','Byeong Ja']);
 assert.equal(early.pillars.hour.pillar,chart({...date,birthTime:'23:30',fold:'earlier',dayRule:'late-rat',birthLongitude:126.978}).pillars.hour.pillar);
 assert.deepEqual(withWindows({...date,dayRule:'midnight'}),civil);
 assert.notEqual(withWindows({...date,zone:'UTC'}).occurrences,civil.occurrences);
});

test('old civil dates may be evicted without losing fold or gap evidence',()=>{
 const expected=withWindows(repeat);
 for(const birthDate of ['2024-03-10','2024-04-07','2024-06-21','2024-09-23','2024-10-06'])withWindows({birthDate,zone:'America/New_York'});
 const gap=withWindows({birthDate:'2024-03-10',zone:'America/New_York'});
 assert.deepEqual([gap.validLabels,gap.occurrences],[1380,1380]);
 assert.deepEqual(withWindows(repeat),expected);
});
