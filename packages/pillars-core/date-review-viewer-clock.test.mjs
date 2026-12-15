import {test} from 'node:test';
import assert from 'node:assert/strict';
import {reviewCandidateDates} from './date-review.mjs';
const birth={birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul'};
const forDate=(date,options)=>({start:date,end:date,...options});

test('A second clock is read-only and can be on the previous date',()=>{
 const options=forDate('2024-02-01',{time:'00:30',windowEnd:'01:15',minimumMinutes:45,
  preferredWeekdays:[4],unavailableDates:['2024-01-31']});
 const view=reviewCandidateDates(birth,{...options,viewerZone:'America/New_York'});
 const {viewerClock,...row}=view.rows[0];
 assert.deepEqual(viewerClock,{start:{date:'2024-01-31',time:'10:30:00',offsetSeconds:-18000},
  end:{date:'2024-01-31',time:'11:15:00',offsetSeconds:-18000}});
 const base=reviewCandidateDates(birth,options);
 const {viewerClock:absent,...original}=base.rows[0];
 assert.equal(absent,null);
 assert.equal(base.clock.viewerZone,null);
 assert.equal(view.clock.viewerZone,'America/New_York');
 assert.deepEqual(row,original);
 assert.equal(row.fit.status,original.fit.status);
 assert.equal(row.status,'reviewed');
});

test('A projected fold can show the same label at both ends without shortening the real window',()=>{
 const options=forDate('2024-11-03',{time:'14:30',windowEnd:'15:30',viewerZone:'America/New_York'});
 const [row]=reviewCandidateDates(birth,options).rows;
 assert.deepEqual(row.viewerClock,{start:{date:'2024-11-03',time:'01:30:00',offsetSeconds:-14400},
  end:{date:'2024-11-03',time:'01:30:00',offsetSeconds:-18000}});
 assert.equal(row.window.elapsedMinutes,60);
});

test('No second clock is invented for a skipped or unresolved organizer time',()=>{
 const [skipped]=reviewCandidateDates(birth,forDate('2024-03-10',{
  zone:'America/New_York',viewerZone:'Asia/Seoul',time:'02:30'})).rows;
 assert.equal(skipped.status,'unavailable');
 assert.equal(skipped.viewerClock,null);
 const [ambiguous]=reviewCandidateDates(birth,forDate('2024-11-03',{
  zone:'America/New_York',viewerZone:'Asia/Seoul',time:'01:30'})).rows;
 assert.equal(ambiguous.viewerClock,null);
 const [missingEnd]=reviewCandidateDates(birth,forDate('2024-11-03',{
  zone:'America/New_York',viewerZone:'Asia/Seoul',time:'00:30',windowEnd:'01:30'})).rows;
 assert.deepEqual(missingEnd.viewerClock,{start:{date:'2024-11-03',time:'13:30:00',offsetSeconds:32400},end:null});
 assert.throws(()=>reviewCandidateDates(birth,forDate('2024-11-03',{viewerZone:'Asia/Seoul'})),/Enter a start time/);
 assert.throws(()=>reviewCandidateDates(birth,forDate('2024-11-03',{time:'12:00',viewerZone:'Not/AZone'})),/supported second time zone/);
});

test('Second-zone spring skip does not create or remove elapsed meeting minutes',()=>{
 const [row]=reviewCandidateDates(birth,forDate('2024-10-05',{
  time:'16:00',windowEnd:'17:00',zone:'UTC',viewerZone:'Australia/Adelaide',minimumMinutes:61
 })).rows;
 assert.deepEqual(row.viewerClock,{
  start:{date:'2024-10-06',time:'01:30:00',offsetSeconds:34200},
  end:{date:'2024-10-06',time:'03:30:00',offsetSeconds:37800}
 });
 assert.equal(row.window.elapsedMinutes,60);
 assert.ok(row.fit.needs.some(f=>f.id==='duration-short'));
});

test('Second-zone output preserves historical seconds and works when the chosen zone is the same',()=>{
 const [historic]=reviewCandidateDates(birth,forDate('1901-06-01',{
  time:'06:39',zone:'UTC',viewerZone:'Asia/Kolkata'
 })).rows;
 assert.deepEqual(historic.viewerClock,{start:{date:'1901-06-01',time:'12:00:10',offsetSeconds:19270},end:null});
 const [same]=reviewCandidateDates(birth,forDate('2024-02-01',{
  time:'00:30',windowEnd:'01:15',zone:'Asia/Seoul',viewerZone:'Asia/Seoul'
 })).rows;
 assert.deepEqual(same.viewerClock,{
  start:{date:same.date,time:'00:30:00',offsetSeconds:32400},
  end:{date:same.window.date,time:'01:15:00',offsetSeconds:32400}
 });
 assert.equal(same.window.elapsedMinutes,45);
});

test('Dates outside both second-zone windows count once, after organizer checks',()=>{
 const options={start:'2024-02-01',end:'2024-02-02',time:'00:30',windowEnd:'01:15',
  zone:'Asia/Seoul',viewerZone:'America/New_York',viewerStartFrom:'12:00',viewerStartUntil:'14:00',
  viewerEndFrom:'12:00',viewerEndUntil:'14:00',unavailableDates:['2024-02-02']};
 const withBirth=reviewCandidateDates(birth,options);
 const schedule=reviewCandidateDates(null,options);
 assert.deepEqual(withBirth.shortlist,schedule.shortlist);
 assert.deepEqual(Object.values(schedule.shortlist).flat().sort(),['2024-02-01','2024-02-02']);
 assert.deepEqual(schedule.shortlist['viewer-both'],['2024-02-01']);
 assert.deepEqual(schedule.shortlist['outside-plan'],['2024-02-02']);
 assert.deepEqual(schedule.shortlist['viewer-start'],[]);
 assert.deepEqual(schedule.shortlist['viewer-end'],[]);
 assert.equal(withBirth.rows[0].fit.status,'possible');
 assert.ok(withBirth.rows[0].saju.day.pillar);
});
