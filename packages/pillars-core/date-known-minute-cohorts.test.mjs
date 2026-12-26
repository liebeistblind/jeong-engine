import test from 'node:test';import assert from 'node:assert/strict';
import {prepareKnownMinuteBookingCohorts} from './index.mjs';
const zone='Asia/Seoul',birth={birthDate:'1994-03-09',birthTime:'10:10',zone,dayRule:'midnight',daeunDirection:'reverse'};
const prior=["Gap","hurting-officer-resource","daeun/branch/carryover>year/hidden/intermediate","Gye","Jeong","Chuk","Sul"],incoming=["Gap","hurting-officer-resource","daeun/branch/carryover>year/hidden/intermediate","Im","Jeong","Ja","Sul"],constant=["Gap","direct-officer-resource","year/hidden/carryover>ilun/branch/carryover","Sin","Im","Sul","Ja"];
const make=(id,time,end)=>({id,options:{start:'2015-04-06',end:'2015-04-06',zone,dayRule:'midnight',time,windowEnd:end,endDayOffset:0,minimumMinutes:1}});
const req=(id,path,minutes)=>({id,conditions:[path,constant].map(x=>({path:JSON.stringify(x),minimumMs:minutes*60000})),minimumJointMs:minutes*60000});
test('reviewed same-minute moving windows distinguish separate from common feasible cohorts',()=>{
 const v=prepareKnownMinuteBookingCohorts(birth,[make('A','15:20','16:20'),make('B','14:55','15:55')]);
 assert.equal(v.status,'prepared-known-minute-booking-cohorts');assert.deepEqual(v.windows.map(w=>w.mode),['variable','variable']);
 const q=v.query([req('A',prior,50),req('B',incoming,50)]);assert.equal(q.status,'separate-modeled-cohorts-only');assert.equal(q.commonPossible,false);assert.ok(q.results.every(x=>x.possible&&!x.every));assert.deepEqual(q.results.map(x=>x.fit),['possible','possible']);assert.equal(q.rankingAltered,false);assert.equal(q.selectedClock,null);assert.equal(q.countsAreProbabilities,false);assert.doesNotMatch(JSON.stringify(q),/privateFeasibleCohorts|privateCommonCohorts|birthOffset|birthUtc/);
 const yes=v.query([req('A',prior,5),req('B',incoming,5)]);assert.equal(yes.status,'same-recorded-minute-cohort-possible');
 assert.equal(v.query([req('A',prior,5),req('A',incoming,5)]).status,'withheld');
});
test('stable booking windows use the same recorded-minute basis without inventing a moving boundary',()=>{
 const v=prepareKnownMinuteBookingCohorts(birth,[make('A','13:00','14:00'),make('B','17:00','18:00')]);assert.deepEqual(v.windows.map(w=>w.mode),['stable','stable']);assert.ok(Object.isFrozen(v.windows[0].mechanisms));
 const q=v.query([req('A',prior,60),req('B',incoming,60)]);assert.equal(q.status,'same-recorded-minute-cohort-possible');assert.ok(q.results.every(x=>x.every&&x.sharedBounds.minMs===3600000&&x.sharedBounds.maxMs===3600000));
 const mixed=prepareKnownMinuteBookingCohorts(birth,[make('A','13:00','14:00'),make('B','15:30','16:30')]);assert.deepEqual(mixed.windows.map(w=>w.mode),['stable','variable']);assert.equal(mixed.query([req('A',prior,60),req('B',incoming,30)]).commonPossible,true);
});
test('unresolved birth or nonpositive window remains withheld',()=>{
 const specs=[make('A','13:00','14:00'),make('B','17:00','18:00')];
 assert.equal(prepareKnownMinuteBookingCohorts({...birth,birthTime:''},specs).status,'withheld');
 assert.equal(prepareKnownMinuteBookingCohorts({...birth,daeunDirection:''},specs).status,'withheld');
 assert.equal(prepareKnownMinuteBookingCohorts(birth,[specs[0],make('B','15:30','15:30')]).status,'withheld');
 assert.equal(prepareKnownMinuteBookingCohorts(birth,[specs[0],specs[0]]).status,'withheld');
});

test('second-zone endpoint constraints are not silently bypassed by the modeled comparison',()=>{
 const specs=[make('A','13:00','14:00'),make('B','17:00','18:00')];
 const restricted=specs.map(s=>({...s,options:{...s.options,viewerZone:'UTC',viewerStartFrom:'03:00',viewerStartUntil:'06:00'}}));
 assert.equal(prepareKnownMinuteBookingCohorts(birth,restricted).reason,'outside-viewer-clock-window');
 const inside=specs.map(s=>({...s,options:{...s.options,viewerZone:'UTC',viewerStartFrom:'03:00',viewerStartUntil:'10:00',viewerEndFrom:'04:00',viewerEndUntil:'10:00'}}));
 assert.equal(prepareKnownMinuteBookingCohorts(birth,inside).status,'prepared-known-minute-booking-cohorts');
});
