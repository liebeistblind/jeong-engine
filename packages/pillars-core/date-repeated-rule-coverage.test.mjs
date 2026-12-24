import test from 'node:test';
import assert from 'node:assert/strict';
import {reviewCandidateDates} from './date-review.mjs';
const birth={birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul'};
const options={start:'2010-11-07',end:'2010-11-07',zone:'America/St_Johns',time:'00:00',windowEnd:'00:05',dayRule:'midnight',minimumMinutes:10,fold:'',endFold:''};
const read=(b=birth,o=options)=>reviewCandidateDates(b,o).rows[0];
const rule=(r,id)=>r.repeatedCalendarRules.rules.find(x=>x.id===id);
const values=r=>r.cases.map(c=>[c.pair,c.matchedMs,c.windowMs,c.status]);
test('same exact clash is present in both possible intervals, different actual durations; symbolic markers remain separate',()=>{
 const row=read(),m=row.repeatedCalendarRules;
 assert.equal(m.status,'checked');assert.equal(row.status,'unavailable');assert.equal(row.utc,null);
 assert.deepEqual(values(rule(row,'six-clash')),[['earlier-fixed',360000,3900000,'observed'],['later-fixed',300000,300000,'observed']]);
 assert.equal(rule(row,'six-clash').status,'observed-in-all');assert.equal(rule(row,'six-clash').category,'structural-relation');
 for(const id of ['wonjin','gwimun']){
  const r=rule(row,id);assert.equal(r.category,'symbolic-marker');assert.equal(r.status,'varies-by-candidate');
  assert.deepEqual(values(r),[['earlier-fixed',3540000,3900000,'observed'],['later-fixed',0,300000,'checked-no-match']]);
 }
 assert.deepEqual(row.repeatedWindowPairs.map(x=>x.durationCheck.status),['meets-minimum','below-minimum']);
});
test('a finish-only change does not count as occupied evidence in the short alternative',()=>{
 const row=read(birth,{...options,start:'2004-10-30',end:'2004-10-30',time:'23:59',windowEnd:'00:00',endDayOffset:1,fold:'earlier'});
 const half=rule(row,'half-combination');
 assert.deepEqual(values(half),[['earlier-earlier',0,60000,'checked-no-match'],['earlier-later',60000,3660000,'observed']]);
 const broken=rule(row,'six-break');assert.deepEqual(values(broken),[['earlier-earlier',60000,60000,'observed'],['earlier-later',3600000,3660000,'observed']]);
});
test('readiness exclusions are not zeros and cannot imply that a repeated clock was selected',()=>{
 const row=read(birth,{...options,readyFrom:options.start,readyTime:'00:00',readyFold:'later'});
 assert.equal(row.repeatedCalendarRules.status,'one-candidate');
 assert.deepEqual(values(rule(row,'six-clash')),[['earlier-fixed',null,3900000,'excluded-before-ready'],['later-fixed',300000,300000,'observed']]);
 assert.equal(rule(row,'six-clash').status,'one-candidate');assert.equal(row.utc,null);
});
test('unknown Hour keeps both alternatives explicitly partial; schedule-only does not create natal evidence',()=>{
 const row=read({...birth,birthTime:''},{...options,position:'hour'});
 assert.equal(row.repeatedCalendarRules.status,'partial');assert.deepEqual(row.repeatedCalendarRules.rules,[]);
 assert.deepEqual(row.repeatedCalendarRules.candidates.map(c=>c.unresolved),[{stem:3900000,branch:3900000},{stem:300000,branch:300000}]);
 assert.equal(read(null).repeatedCalendarRules,undefined);
});
