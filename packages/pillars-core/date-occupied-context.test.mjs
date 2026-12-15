import test from 'node:test';
import assert from 'node:assert/strict';
import {reviewCandidateDates} from './date-review.mjs';
const birth={birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul'};
const opts={start:'2024-03-05',end:'2024-03-05',time:'23:45',windowEnd:'00:00',endDayOffset:1};
const run=(input,choice)=>reviewCandidateDates(input,choice).rows[0];

test('An exact midnight finish does not place its new day context inside the window',()=>{
 const exact=run(birth,opts);
 const {start,lastOccupied,finish}=exact.window.occupiedContext;
 assert.deepEqual([start.pillars.ilun,lastOccupied.pillars.ilun,finish.pillars.ilun],['Mu Jin','Mu Jin','Gi Sa']);
 assert.equal(Date.parse(finish.utc)-Date.parse(lastOccupied.utc),1);
 assert.deepEqual(start.dayEvidence,lastOccupied.dayEvidence);
 assert.notDeepEqual(finish.dayEvidence,lastOccupied.dayEvidence);
 const after=run(birth,{...opts,windowEnd:'00:01'}).window.occupiedContext;
 assert.equal(after.lastOccupied.pillars.ilun,'Gi Sa');
 assert.deepEqual(after.lastOccupied.dayEvidence,after.finish.dayEvidence);
 assert.ok(!run(null,opts).window.occupiedContext);
});

test('An unresolved end occurrence withholds occupied context, and resolved repeated clocks preserve exact sampling',()=>{
 const input={start:'2024-11-03',end:'2024-11-03',time:'00:45',windowEnd:'01:30',zone:'America/New_York'};
 assert.ok(!run(birth,input).window.occupiedContext);
 const early=run(birth,{...input,endFold:'earlier'}).window.occupiedContext;
 const late=run(birth,{...input,endFold:'later'}).window.occupiedContext;
 assert.equal(Date.parse(late.lastOccupied.utc)-Date.parse(early.lastOccupied.utc),3600000);
 assert.equal(early.lastOccupied.pillars.ilun,late.lastOccupied.pillars.ilun);
});
