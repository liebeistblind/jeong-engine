import {test} from 'node:test';
import assert from 'node:assert/strict';
import {reviewCandidateDates} from './date-review.mjs';
import {resolvePlannerReadyClock,dateFitForClockReadiness} from './date-ready-clock.mjs';

const d={date:'2024-11-03',time:'01:20',zone:'America/New_York'};
const fit={status:'possible',needs:[],reasons:[]};
test('Separate ready-clock occurrences give different planning decisions at the same start',()=>{
 const earlier=resolvePlannerReadyClock({...d,fold:'earlier'}),later=resolvePlannerReadyClock({...d,fold:'later'});
 assert.equal(earlier.utc,'2024-11-03T05:20:00.000Z');
 assert.equal(later.utc,'2024-11-03T06:20:00.000Z');
 assert.equal(dateFitForClockReadiness(fit,earlier,'2024-11-03T06:10:00Z').status,'possible');
 assert.equal(dateFitForClockReadiness(fit,later,'2024-11-03T06:10:00Z').status,'outside-plan');
 assert.equal(dateFitForClockReadiness(fit,later,later.utc).status,'possible');
 assert.throws(()=>resolvePlannerReadyClock(d),/occurred twice/);
 assert.throws(()=>resolvePlannerReadyClock({...d,date:'2024-03-10',time:'02:30'}),/did not occur/);
});
test('Earlier ready date and candidate date labels do not override a real overnight rollback',()=>{
 const ready=resolvePlannerReadyClock({date:'2010-11-07',time:'00:00',fold:'earlier',zone:'America/St_Johns'});
 assert.equal(ready.utc,'2010-11-07T02:30:00.000Z');
 assert.equal(dateFitForClockReadiness(fit,ready,'2010-11-07T03:00:00Z').status,'possible');
 assert.equal(dateFitForClockReadiness(fit,ready,'2010-11-07T02:00:00Z').status,'outside-plan');
});


const birth={birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul'};
const repeated={start:'2024-11-03',end:'2024-11-03',zone:'America/New_York',
 time:'01:10',fold:'later',readyFrom:'2024-11-03',readyTime:'01:20'};

test('Candidate review resolves readiness independently, without using the viewer zone or implicit noon',()=>{
 const rejected=reviewCandidateDates(birth,{...repeated,readyFold:'later',viewerZone:'Asia/Seoul'});
 const accepted=reviewCandidateDates(birth,{...repeated,readyFold:'earlier',viewerZone:'Asia/Seoul'});
 const plain=reviewCandidateDates(birth,{...repeated,readyTime:'',viewerZone:'Asia/Seoul'});
 assert.equal(accepted.plan.readyClock.offsetSeconds,-14400);
 assert.equal(rejected.plan.readyClock.offsetSeconds,-18000);
 assert.equal(accepted.rows[0].utc,rejected.rows[0].utc);
 assert.equal(rejected.rows[0].status,'excluded');
 assert.equal(rejected.rows[0].reason,'readiness-before-time');
 assert.equal(rejected.rows[0].layers,null);
 assert.equal(rejected.rows[0].excludedStartClock.offsetSeconds,-18000);
 assert.equal(rejected.rows[0].excludedStartClock.time,'01:10:00');
 assert.equal(rejected.rows[0].viewerClock,null);
 assert.deepEqual(accepted.rows[0].viewerClock,plain.rows[0].viewerClock);
 assert.deepEqual(accepted.rows[0].layers,plain.rows[0].layers);
 assert.equal(plain.plan.readyClock,undefined);
 assert.deepEqual(plain.rows[0].fit.reasons.map(x=>x.id),['readiness']);
 assert.equal(accepted.rows[0].fit.reasons[0].id,'readiness-after-time');
 assert.throws(()=>reviewCandidateDates(birth,{...repeated,time:''}),/Enter a candidate start time/);
 assert.throws(()=>reviewCandidateDates(birth,{...repeated,readyFrom:''}),/Enter an earliest ready date/);
 assert.throws(()=>reviewCandidateDates(birth,repeated),/occurred twice/);
 assert.throws(()=>reviewCandidateDates(birth,{...repeated,readyFrom:'2024-03-10',readyTime:'02:30'}),/did not occur/);
});
test('Date-only cutoff and resolved cutoff differ when the organizer clock rolls back a date',()=>{
 const options={start:'2010-11-06',end:'2010-11-06',time:'23:30',zone:'America/St_Johns',
  readyFrom:'2010-11-07',fold:'later'};
 const [coarse]=reviewCandidateDates(birth,options).rows;
 const withClock={...options,readyTime:'00:00',readyFold:'earlier'};
 const [exact]=reviewCandidateDates(birth,withClock).rows;
 const [closed]=reviewCandidateDates(birth,{...withClock,unavailableDates:['2010-11-06']}).rows;
 assert.equal(coarse.reason,'readiness');
 assert.equal(exact.status,'reviewed');
 assert.equal(exact.utc,'2010-11-07T03:00:00.000Z');
 assert.equal(closed.reason,'unavailable-date');
});
test('A historical fifteen-minute advance still compares adjacent actual instants',()=>{
 const zone='Asia/Kathmandu',readyFrom='1986-01-01',readyTime='00:15';
 const run=(day,time)=>reviewCandidateDates(birth,{start:day,end:day,time,zone,readyFrom,readyTime});
 const before=run('1985-12-31','23:59'),at=run(readyFrom,readyTime),after=run(readyFrom,'00:16');
 assert.equal(before.rows[0].reason,'readiness-before-time');
 assert.equal(before.rows[0].utc,'1985-12-31T18:29:00.000Z');
 assert.equal(before.rows[0].excludedStartClock.offsetSeconds,19800);
 assert.equal(at.plan.readyClock.utc,'1985-12-31T18:30:00.000Z');
 assert.equal(at.plan.readyClock.offsetSeconds,20700);
 assert.equal(at.rows[0].utc,at.plan.readyClock.utc);
 assert.equal(at.rows[0].status,'reviewed');
 assert.equal(after.rows[0].utc,'1985-12-31T18:31:00.000Z');
 assert.equal(after.rows[0].status,'reviewed');
 const gap=reviewCandidateDates(birth,{start:readyFrom,end:readyFrom,time:'00:14',zone,readyFrom,readyTime});
 assert.equal(gap.rows[0].reason,'clock-gap');
 assert.throws(()=>reviewCandidateDates(birth,{start:readyFrom,end:readyFrom,time:'00:15',zone,readyFrom,readyTime:'00:14'}),/ready time did not occur/);
});

test('A known too-early start is not held open by an unknown end occurrence',()=>{
 const common={...repeated,time:'00:30',windowEnd:'01:50',endFold:'',readyFold:'earlier'};
 const [unready]=reviewCandidateDates(birth,common).rows;
 assert.equal(unready.reason,'readiness-before-time');
 assert.equal(unready.fit.status,'outside-plan');
 const [unknownEnd]=reviewCandidateDates(birth,{...common,readyTime:'00:30'}).rows;
 assert.equal(unknownEnd.fit.status,'confirm-clock');
 assert.deepEqual(unknownEnd.fit.needs.map(item=>item.id),['end-clock-ambiguous']);
 assert.equal(unknownEnd.fit.reasons[0].id,'readiness-after-time');
});
