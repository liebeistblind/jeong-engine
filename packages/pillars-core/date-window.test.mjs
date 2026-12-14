import test from 'node:test';
import assert from 'node:assert/strict';
import {reviewCandidateDates} from './date-review.mjs';
const birth={birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul'};
const when=(date,opt)=>reviewCandidateDates(birth,{start:date,end:date,...opt}).rows[0];

test('Ipchun moves two timing layers within one window without penalizing practical fit',()=>{
 const date='2024-02-04';
 const r=when(date,{time:'17:26',windowEnd:'17:28',preferredWeekdays:[0]});
 assert.equal(r.fit.status,'preferred-fit');
 assert.equal(r.window.status,'different-at-endpoints');
 assert.deepEqual(r.window.changed.map(x=>x.level),['seun','wolun']);
 assert.deepEqual(r.window.changed.map(x=>x.boundary?.name),['Start of Spring','Start of Spring']);
 const boundary=r.window.changed[0].boundary;
 assert.deepEqual(boundary,r.window.changed[1].boundary);
 assert.equal(boundary.kind,'solar-term');
 assert.ok(Date.parse(boundary.utc)>Date.parse(r.utc)&&Date.parse(boundary.utc)<=Date.parse(r.window.utc));
 assert.equal(r.window.elapsedMinutes,2);
 assert.equal(r.layers.ilun.pillar.pillar,'Mu Sul');
});
test('The declared Late Rat boundary can change Ilun within the same civil date',()=>{
 const r=when('2024-03-05',{time:'22:59',windowEnd:'23:01',dayRule:'late-rat'});
 assert.deepEqual(r.window.changed.map(x=>x.level),['ilun']);
 assert.deepEqual(r.window.changed[0].boundary,{kind:'civil',name:'Late Rat',utc:'2024-03-05T14:00:00.000Z'});
 const same=when('2024-03-05',{time:'22:59',windowEnd:'23:01'});
 assert.equal(same.window.status,'same-at-endpoints');
 assert.deepEqual(same.window.changed,[]);
});
test('An impossible end clock needs a time check even when the start is usable',()=>{
 const date='2024-03-10';
 const r=when(date,{time:'01:30',windowEnd:'02:30',zone:'America/New_York',preferredWeekdays:[0]});
 assert.equal(r.status,'reviewed');
 assert.equal(r.fit.status,'confirm-clock');
 assert.equal(r.window.clockIssue,'end-clock-gap');
 assert.equal(r.window.utc,null);
 const resolved=when(date,{time:'01:30',windowEnd:'03:30',zone:'America/New_York'});
 assert.equal(resolved.fit.status,'possible');
 assert.equal(resolved.window.wallMinutes,120);
 assert.equal(resolved.window.elapsedMinutes,60);
});
test('Clock ambiguity at the end can be resolved explicitly; reversed same-date windows are rejected',()=>{
 const date='2024-11-03';
 const r=when(date,{time:'00:45',windowEnd:'01:30',zone:'America/New_York'});
 assert.equal(r.window.clockIssue,'end-clock-ambiguous');
 assert.equal(r.fit.status,'confirm-clock');
 const earlier=when(date,{time:'00:45',windowEnd:'01:30',zone:'America/New_York',fold:'earlier'});
 const later=when(date,{time:'00:45',windowEnd:'01:30',zone:'America/New_York',fold:'later'});
 assert.equal(later.window.elapsedMinutes-earlier.window.elapsedMinutes,60);
 assert.throws(()=>when(date,{time:'14:00',windowEnd:'13:00'}),/same date after/);
});

test('An ordinary solar month cutover reports one shared instant across local clocks',()=>{
 const seoul=when('2024-04-04',{time:'16:01',windowEnd:'16:03'});
 const utc=when('2024-04-04',{time:'07:01',windowEnd:'07:03',zone:'UTC'});
 assert.deepEqual(seoul.window.changed,utc.window.changed);
 assert.deepEqual(seoul.window.changed.map(x=>x.level),['wolun']);
 assert.equal(seoul.window.changed[0].boundary?.kind,'solar-term');
 assert.ok(Date.parse(seoul.window.changed[0].boundary.utc)>Date.parse(seoul.utc));
 assert.equal(seoul.fit.status,'possible');
});
