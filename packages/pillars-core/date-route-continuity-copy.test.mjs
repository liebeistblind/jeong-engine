import test from 'node:test';import assert from 'node:assert/strict';
import {reviewCandidateDates} from './date-review.mjs';
import {restoreOccupiedGroupWindow} from './date-occupied-group-collector.mjs';
import {occupiedGroupNecessity} from './date-occupied-group-necessity.mjs';
import {dateRouteContinuityPresentation as display,dateRouteContinuityCopy as copies} from './date-route-continuity-copy.mjs';
const cert=(birthDate,birthTime,dayRule,date,id,phase)=>{const b={birthDate,birthTime,dayRule,zone:'Asia/Seoul',daeunDirection:'forward'},r=reviewCandidateDates(b,{start:date,end:date,zone:'Asia/Seoul',time:'22:00',windowEnd:'02:00',endDayOffset:1}),w=restoreOccupiedGroupWindow(r.rows[0].occupiedGroupWindow,r.occupiedGroupEvidence),s=occupiedGroupNecessity(w);return s.groups.find(x=>x.id===id&&x.phase===phase);};
const fixture=(date,id,phase)=>cert('1994-03-18','10:10','midnight',date,id,phase);
test('pure already-natal group has no required timing route without being unconfirmed',()=>{const g=cert('1994-01-07','00:10','midnight','2024-06-01','three-harmony','Metal');assert.equal(g.unchangedCheckedRouteThroughout,null);assert.equal(display(g),'natal');assert.equal(g.levelDurations.ilun.natalCompleteMs,14400000);});
test('checked full and partial absence have different headline even with same null route flag',()=>{const a=fixture('2024-06-01','three-harmony','Wood'),b=fixture('2024-07-01','three-harmony','Fire');assert.equal(a.unchangedCheckedRouteThroughout,null);assert.equal(b.unchangedCheckedRouteThroughout,null);assert.equal(display(a),'absent');assert.equal(display(b),'partialAbsent');assert.equal(b.levelDurations.ilun.groupAbsentMs,7200000);});
test('the existing true and false route continuity meanings are preserved',()=>{assert.equal(display(fixture('2024-07-06','seasonal-meeting','Fire')),'changed');assert.equal(display(fixture('2024-07-07','seasonal-meeting','Fire')),'continuous');});
test('unknown whole-booking route remains unconfirmed rather than incorrectly asserting absence',()=>{const g=cert('1994-03-18','','late-rat','2024-06-01','three-harmony','Wood');assert.equal(display(g),'partial');assert.equal(g.levelDurations.ilun.unresolvedMs,14400000);});
test('inconsistent duration buckets fail conservatively and actual engine certificate remains immutable',()=>{const g=fixture('2024-06-01','three-harmony','Wood'),prev=JSON.stringify(g);assert.equal(display(g),'absent');assert.equal(JSON.stringify(g),prev);const bad=structuredClone(g);bad.levelDurations.ilun.groupAbsentMs--;assert.equal(display(bad),'partial');bad.unchangedCheckedRouteThroughout=true;assert.equal(display(bad),'partial');});
test('three locales distinguish no timing route needed, known absence and uncertainty',()=>{for(const c of Object.values(copies)){assert.equal(new Set(Object.values(c)).size,6);}assert.match(copies.ko.natal,/별도의 운이 필요하지/);assert.match(copies.ko.partialAbsent,/일부 시간/);assert.match(copies.ja.natal,/補完は不要/);assert.match(copies.en.absent,/not complete/);});

import {dateNamedRolePresentation,dateNamedRoleContinuityCopy} from './date-route-continuity-copy.mjs';
test('named role copy separates checked absence, partial unconfirmed and continuous path substitution',()=>{
 const build=(observed,absent,withheld,common=null)=>({durations:{observed,'checked-absent':absent,withheld},observedThroughout:absent===0&&withheld===0,commonExactPathThroughout:common});
 assert.equal(dateNamedRolePresentation(build(60,0,0,[])),'allChanged');assert.equal(dateNamedRolePresentation(build(60,0,0,['path'])),'allCommon');
 assert.equal(dateNamedRolePresentation(build(0,60,0)),'absent');assert.equal(dateNamedRolePresentation(build(0,0,60)),'unconfirmed');
 assert.equal(dateNamedRolePresentation(build(30,30,0)),'partialObserved');assert.equal(dateNamedRolePresentation(build(30,0,30)),'partialUnconfirmed');
 assert.equal(dateNamedRolePresentation(build(0,30,30)),'mixedAbsence');assert.equal(dateNamedRolePresentation(build(60,0,0,null)),'unconfirmed');
 for(const c of Object.values(dateNamedRoleContinuityCopy))assert.equal(new Set(Object.values(c)).size,7);
});
