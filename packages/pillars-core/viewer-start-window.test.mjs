import {test} from 'node:test';
import assert from 'node:assert/strict';
import {reviewCandidateDates} from './date-review.mjs';
import {viewerStartWindowFor,viewerStartFits} from './viewer-start-window.mjs';

const birth={birthDate:'2000-01-07',birthTime:'12:00',zone:'Asia/Seoul',dayRule:'midnight'};
const array=(date,params)=>reviewCandidateDates(birth,{start:date,end:date,...params}).rows[0];

test('A second-zone start window uses the projected previous date and leaves Saju evidence unchanged',()=>{
 const options={time:'00:30',windowEnd:'01:15',viewerZone:'America/New_York'};
 const row=array('2024-02-01',{...options,viewerStartFrom:'10:30',viewerStartUntil:'10:45'});
 const {viewerStartFit,...remaining}=row;
 assert.deepEqual(remaining,array('2024-02-01',options));
 assert.deepEqual(viewerStartFit,{status:'inside-start-window',clock:{date:'2024-01-31',time:'10:30:00',offsetSeconds:-18000}});
 assert.equal(row.viewerClock.end.time,'11:15:00'); // The start-only result says nothing about this end.
 const excluded=array('2024-02-01',{...options,viewerStartFrom:'09:30',viewerStartUntil:'10:30'});
 assert.equal(excluded.viewerStartFit.status,'outside-start-window'); // The end bound is excluded.
 assert.deepEqual(excluded.layers,row.layers);
 assert.equal(excluded.fit.status,row.fit.status);
});

test('The same projected fold label can pass for both distinct UTC starts without changing offsets',()=>{
 const options={viewerZone:'America/New_York',viewerStartFrom:'01:15',viewerStartUntil:'02:00'};
 const a=array('2024-11-03',{...options,time:'14:30'});
 const b=array('2024-11-03',{...options,time:'15:30'});
 assert.equal(a.viewerStartFit.status,'inside-start-window');
 assert.equal(b.viewerStartFit.status,'inside-start-window');
 assert.equal(a.viewerStartFit.clock.time,b.viewerStartFit.clock.time);
 assert.deepEqual([a.viewerStartFit.clock.offsetSeconds,b.viewerStartFit.clock.offsetSeconds],[-14400,-18000]);
 const skipped=array('2024-03-10',{zone:'America/New_York',time:'02:30',viewerZone:'Asia/Seoul',viewerStartFrom:'09:00',viewerStartUntil:'18:00'});
 assert.equal(skipped.status,'unavailable');
 assert.deepEqual(skipped.viewerStartFit,{status:'unresolved',clock:null});
});

test('Overnight bounds, historical seconds, and incomplete configuration stay explicit',()=>{
 const w=viewerStartWindowFor('22:30','02:00','Asia/Seoul');
 assert.equal(w.overnight,true);
 for(const [time,status] of [['22:29:59','outside-start-window'],['22:30:00','inside-start-window'],['00:15:03','inside-start-window'],['02:00:00','outside-start-window']]){
  assert.equal(viewerStartFits(w,{time}).status,status);
 }
 const options={time:'06:39',zone:'UTC',viewerZone:'Asia/Kolkata',viewerStartFrom:'12:00',viewerStartUntil:'12:01'};
 const row=array('1901-06-01',options);
 assert.equal(row.viewerStartFit.clock.time,'12:00:10');
 assert.equal(row.viewerStartFit.status,'inside-start-window');
 assert.throws(()=>viewerStartWindowFor('10:00','10:00','UTC'),/different/);
 assert.throws(()=>viewerStartWindowFor('10:00','','UTC'),/both/);
 assert.throws(()=>viewerStartWindowFor('10:00','11:00',''),/second time zone/);
});
