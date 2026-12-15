import test from 'node:test';
import assert from 'node:assert/strict';
import {reviewCandidateDates} from './date-review.mjs';

const birth={birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul'};
const review=(date,time,windowEnd,extra={})=>reviewCandidateDates(birth,{start:date,end:date,time,windowEnd,...extra}).rows[0].window.occupiedContext;

test('One checked occupied instant can change both solar periods without changing the day',()=>{
 const crossed=review('2024-02-04','17:00','18:00');
 assert.equal(crossed.cutovers.length,1);
 const [cut]=crossed.cutovers;
 assert.equal(cut.utc,'2024-02-04T08:26:49.630Z');
 assert.deepEqual(cut.levels,['seun','wolun']);
 assert.equal(Date.parse(cut.after.utc)-Date.parse(cut.before.utc),1);
 assert.equal(cut.before.pillars.ilun,cut.after.pillars.ilun);
 assert.notEqual(cut.before.pillars.wolun,cut.after.pillars.wolun);
});

test('The selected earlier Late Rat boundary has its own two checked day signs',()=>{
 const sample=review('2024-03-05','22:45','23:00',{endDayOffset:1,dayRule:'late-rat'});
 assert.equal(sample.cutovers.length,1);
 const [cut]=sample.cutovers;
 assert.deepEqual([cut.before.pillars.ilun,cut.after.pillars.ilun],['Mu Jin','Gi Sa']);
 assert.notDeepEqual(cut.before.dayEvidence,cut.after.dayEvidence);
 assert.notEqual(sample.finish.pillars.ilun,cut.after.pillars.ilun);
 const extended=review('2024-03-05','22:45','23:01',{endDayOffset:1,dayRule:'late-rat'});
 assert.equal(extended.cutovers.length,2);
 assert.deepEqual([extended.cutovers[1].before.pillars.ilun,extended.cutovers[1].after.pillars.ilun],['Gi Sa','Gyeong O']);
});

test('Midnight that is only the nominal end is never inside the occupied cutovers',()=>{
 const sample=review('2024-03-05','23:45','00:00',{endDayOffset:1});
 assert.deepEqual(sample.cutovers,[]);
 assert.notEqual(sample.finish.pillars.ilun,sample.lastOccupied.pillars.ilun);
});
