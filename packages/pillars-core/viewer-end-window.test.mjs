import {test} from 'node:test';
import assert from 'node:assert/strict';
import {reviewCandidateDates} from './date-review.mjs';

const birth={birthDate:'2000-01-07',birthTime:'12:00',zone:'Asia/Seoul',dayRule:'midnight'};
const row=(date,params)=>reviewCandidateDates(birth,{start:date,end:date,...params}).rows[0];
test('A projected end can fail when the projected start independently passes',()=>{
 const opts={time:'00:30',windowEnd:'01:15',viewerZone:'America/New_York',viewerStartFrom:'10:30',viewerStartUntil:'10:45'};
 const done=row('2024-02-01',{...opts,viewerEndFrom:'10:55',viewerEndUntil:'11:15'});
 const {viewerEndFit,...unchanged}=done;
 assert.deepEqual(unchanged,row('2024-02-01',opts));
 assert.equal(done.viewerStartFit.status,'inside-start-window');
 assert.deepEqual(viewerEndFit,{status:'outside-end-window',clock:{date:'2024-01-31',time:'11:15:00',offsetSeconds:-18000}});
 assert.equal(row('2024-02-01',{...opts,viewerEndFrom:'11:15',viewerEndUntil:'11:30'}).viewerEndFit.status,'inside-end-window');
});
test('A skipped or repeated organizer end is not projected or inferred',()=>{
 const opts={zone:'America/New_York',viewerZone:'Asia/Seoul',viewerEndFrom:'14:00',viewerEndUntil:'18:00'};
 const gap=row('2024-03-10',{...opts,time:'01:30',windowEnd:'02:30'});
 assert.equal(gap.window.clockIssue,'end-clock-gap');
 assert.deepEqual(gap.viewerEndFit,{status:'unresolved',clock:null});
 const fold=row('2024-11-03',{...opts,time:'00:30',windowEnd:'01:30'});
 assert.equal(fold.window.clockIssue,'end-clock-ambiguous');
 assert.deepEqual(fold.viewerEndFit,{status:'unresolved',clock:null});
 assert.throws(()=>row('2024-02-01',{...opts,time:'13:00'}),/Enter an event end/);
});
