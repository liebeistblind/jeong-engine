import test from 'node:test';
import assert from 'node:assert/strict';
import {chart} from './index.mjs';
import {reviewCandidateDates} from './date-review.mjs';
import {checkedDateDaeunWindow} from './date-daeun-window.mjs';
const zone='Asia/Seoul',natal={birthDate:'1994-03-09',birthTime:'10:10',zone,daeunDirection:'reverse'};
const request={start:'2015-04-06',end:'2015-04-06',zone,time:'14:54',windowEnd:'14:55'};
const roleIds=span=>span.outlook.emphases.flatMap(e=>e.basis.map(b=>[b.slot,b.roleId]));
test('a one-minute booking can straddle two checked personal decades without changing its shorter timing or scheduling',()=>{
 const row=reviewCandidateDates(natal,request).rows[0],other=reviewCandidateDates({...natal,daeunDirection:''},request).rows[0];
 const path=row.personalDaeunWindow;
 assert.equal(path.status,'checked');assert.equal(path.elapsedMs,60000);assert.equal(path.activeMs,60000);
 assert.deepEqual(path.spans.map(x=>[x.period.order,x.period.pillar.pillar,x.elapsedMs]),[[2,'Eul Chuk',41317],[3,'Gap Ja',18683]]);
 assert.deepEqual(path.spans.map(roleIds),[[['visible','rival'],['principal','direct-wealth']],[['visible','peer'],['principal','direct-resource']]]);
 assert.deepEqual(path.boundaries.map(x=>[x.utc,x.atEnd]),[['2015-04-06T05:54:41.317Z',false]]);
 assert.equal(path.endObservation.order,3);
 assert.equal(row.personalDaeun.order,2);assert.deepEqual(row.fit,other.fit);assert.deepEqual(row.saju,other.saju);
 assert.equal('personalDaeunWindow' in other,false);
 const stable=reviewCandidateDates(natal,{...request,time:'14:55',windowEnd:'14:56'}).rows[0].personalDaeunWindow;
 assert.equal(stable.spans.length,1);assert.equal(stable.spans[0].period.order,3);assert.deepEqual(stable.boundaries,[]);
});

test('the exact finish boundary is an incoming observation with zero elapsed booking time',()=>{
 const {daeun,birthClock}=chart(natal),edge='2015-04-06T05:54:41.317Z';
 const path=checkedDateDaeunWindow(daeun,birthClock,'2015-04-06T05:54:00.000Z',edge);
 assert.deepEqual(path.spans.map(x=>[x.period.order,x.elapsedMs]),[[2,41317]]);
 assert.equal(path.endObservation.order,3);
 assert.deepEqual(path.boundaries.map(x=>[x.utc,x.atEnd,x.before.order,x.after.order]),[[edge,true,2,3]]);
 const first=checkedDateDaeunWindow(daeun,birthClock,'1995-04-06T09:30:40.317Z','1995-04-06T09:30:42.317Z');
 assert.equal(first.status,'partial');assert.equal(first.activeMs,1000);
 assert.deepEqual(first.spans.map(x=>[x.period.status,x.elapsedMs]),[['before-first',1000],['current',1000]]);
 assert.equal(first.boundaries[0].after.order,1);
});

test('unresolved birth hour never gains a booking decade and unresolved clocks never invent a booking interval',()=>{
 const row=reviewCandidateDates({...natal,birthTime:''},request).rows[0];
 assert.equal(row.personalDaeunWindow.status,'unconfirmed');assert.equal(row.personalDaeunWindow.activeMs,0);
 assert.equal(row.personalDaeunWindow.spans[0].period.status,'birth-time-required');
 assert.equal('outlook' in row.personalDaeunWindow.spans[0],false);
 assert.equal('personalDaeunWindow' in reviewCandidateDates(natal,{...request,windowEnd:''}).rows[0],false);
 assert.equal('personalDaeunWindow' in reviewCandidateDates(null,request).rows[0],false);
 const repeated=reviewCandidateDates(natal,{start:'2024-11-03',end:'2024-11-03',zone:'America/New_York',time:'00:30',windowEnd:'01:30'}).rows[0];
 assert.equal(repeated.window.clockIssue,'end-clock-ambiguous');
 assert.equal('personalDaeunWindow' in repeated,false);
});
