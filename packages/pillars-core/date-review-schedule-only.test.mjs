import assert from 'node:assert/strict';
import {test} from 'node:test';
import {reviewCandidateDates} from './date-review.mjs';

test('Planning works without a birth chart and keeps the same practical constraints',()=>{
 const settings={start:'2024-02-01',end:'2024-02-02',zone:'Asia/Seoul',time:'00:30',windowEnd:'01:15',
  viewerZone:'America/New_York',viewerStartFrom:'10:30',viewerStartUntil:'10:45',
  viewerEndFrom:'11:15',viewerEndUntil:'11:30',unavailableDates:['2024-02-02']};
 const birth={birthDate:'2000-01-07',birthTime:'12:00',zone:'UTC'};
 const empty=reviewCandidateDates(null,settings),withBirth=reviewCandidateDates(birth,settings);
 assert.equal(empty.mode,'schedule-only');
 assert.equal(withBirth.mode,'with-birth-evidence');
 assert.equal(empty.rows[0].layers,null);
 assert.ok(withBirth.rows[0].layers?.ilun);
 assert.equal(empty.rows[0].window.elapsedMinutes,45);
 for(const key of ['fit','viewerStartFit','viewerEndFit'])assert.deepEqual(empty.rows[0][key],withBirth.rows[0][key]);
 assert.equal(empty.rows[1].status,'excluded');
});
