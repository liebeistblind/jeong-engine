import test from 'node:test';
import assert from 'node:assert/strict';
import {reviewCandidateDates as review} from './date-review.mjs';

const birth={birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul'};
const clocks={start:'2010-11-07',end:'2010-11-07',zone:'America/St_Johns',time:'00:00',windowEnd:'00:05',dayRule:'midnight',minimumMinutes:10,fold:'',endFold:''};
const row=(natal,opt)=>review(natal,opt).rows[0];
const conditional=p=>p.conditionalCalendarWindow;
const cuts=w=>w.occupiedContext.cutovers.map(c=>[c.utc,c.before.pillars.ilun,c.after.pillars.ilun]);
const spans=w=>w.occupiedDaySpans?.spans.map(s=>[s.pillar,s.elapsedMs]);
function sameResolved(natal,opt,p){
 if(p.elapsedMinutes===null||!natal){assert.equal(conditional(p),undefined);return;}
 const x=row(natal,{...opt,fold:p.start.occurrence??'',endFold:p.end.occurrence??''});
 if(x.reason==='readiness-before-time'){
  assert.equal(conditional(p).status,'excluded-before-ready');assert.equal(conditional(p).occupiedContext,undefined);return;
 }
 assert.deepEqual(conditional(p),x.window);
 assert.equal(conditional(p).elapsedMinutes,p.elapsedMinutes);
}
test('an unresolved first midnight can have two actual returns despite identical endpoint signs',()=>{
 const r=row(birth,clocks);
 assert.equal(r.utc,null);assert.equal(r.layers,null);assert.equal(r.window,null);assert.equal(r.reason,'clock-ambiguous');
 const [early,late]=r.repeatedWindowPairs;assert.deepEqual([early.elapsedMinutes,late.elapsedMinutes],[65,5]);
 const e=conditional(early),l=conditional(late);
 assert.deepEqual(cuts(e),[['2010-11-07T02:31:00.000Z','Sin Yu','Gyeong Sin'],['2010-11-07T03:30:00.000Z','Gyeong Sin','Sin Yu']]);
 assert.deepEqual(spans(e),[['Sin Yu',60000],['Gyeong Sin',3540000],['Sin Yu',300000]]);
 assert.equal(e.occupiedContext.cutovers[0].before.dayEvidence.branch.matches[0].id,'six-clash');
 assert.deepEqual(e.occupiedContext.cutovers[0].after.dayEvidence.branch.matches.map(x=>x.id),['wonjin','gwimun']);
 assert.deepEqual(cuts(l),[]);assert.equal(l.occupiedContext.start.pillars.ilun,'Sin Yu');
 assert.equal(l.occupiedContext.lastOccupied.pillars.ilun,'Sin Yu');
 assert.equal(early.durationCheck.status,'meets-minimum');assert.equal(late.durationCheck.status,'below-minimum');
 for(const p of r.repeatedWindowPairs)sameResolved(birth,clocks,p);
});
test('earlier start and unresolved end distinguish finish-only from occupied return',()=>{
 const opt={...clocks,start:'2004-10-30',end:'2004-10-30',time:'23:59',windowEnd:'00:00',endDayOffset:1,fold:'earlier'};
 const r=row(birth,opt);assert.equal(r.window.clockIssue,'end-clock-ambiguous');
 const [e,l]=r.repeatedWindowPairs;
 assert.deepEqual([e.elapsedMinutes,l.elapsedMinutes],[1,61]);
 assert.deepEqual(cuts(conditional(e)),[]);assert.equal(conditional(e).occupiedContext.lastOccupied.pillars.ilun,'Im O');assert.equal(conditional(e).occupiedContext.finish.pillars.ilun,'Gye Mi');
 assert.deepEqual(cuts(conditional(l)),[['2004-10-31T02:30:00.000Z','Im O','Gye Mi'],['2004-10-31T02:31:00.000Z','Gye Mi','Im O']]);
 assert.deepEqual(spans(conditional(l)),[['Im O',60000],['Gye Mi',60000],['Im O',3540000]]);
 for(const p of r.repeatedWindowPairs)sameResolved(birth,opt,p);
 const both={...opt,fold:''};for(const p of row(birth,both).repeatedWindowPairs)sameResolved(birth,both,p);
});
test('late-rat and unknown Hour only use checked routes, and schedule-only has no natal context',()=>{
 const opt={...clocks,dayRule:'late-rat',position:'hour'};
 const untimed={...birth,birthTime:''};
 for(const p of row(untimed,opt).repeatedWindowPairs){
  sameResolved(untimed,opt,p);
  const w=conditional(p);assert.deepEqual(cuts(w),[]);assert.equal(w.occupiedContext.start.dayEvidence.branch.status,'unknown');
 }
 for(const p of row(null,opt).repeatedWindowPairs)sameResolved(null,opt,p);
});
test('before-ready start is separately excluded and cannot lend context to a feasible later fold',()=>{
 const opt={...clocks,readyFrom:clocks.start,readyTime:'00:00',readyFold:'later'};
 const [e,l]=row(birth,opt).repeatedWindowPairs;
 assert.equal(e.readyCheck.status,'before-ready');assert.equal(conditional(e).status,'excluded-before-ready');
 assert.equal(l.readyCheck.status,'at-or-after-ready');assert.equal(conditional(l).occupiedContext.start.pillars.ilun,'Sin Yu');
 for(const p of [e,l])sameResolved(birth,opt,p);
});
