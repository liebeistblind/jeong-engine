import test from 'node:test';
import assert from 'node:assert/strict';
import {chart} from './index.mjs';
import {reviewCandidateDates} from './date-review.mjs';
import {checkedDateDaeunWindow,dateDaeunMinuteModel,dateDaeunMinuteSensitivity} from './date-daeun-window.mjs';
const zone='Asia/Seoul',natal={birthDate:'1994-03-09',birthTime:'10:10',zone,daeunDirection:'reverse'};
const request={start:'2015-04-06',end:'2015-04-06',zone,time:'14:54',windowEnd:'14:55'};
test('a recorded stable birth minute does not make the nominal reverse split exact to the actual birth',()=>{
 const result=reviewCandidateDates(natal,request),row=result.rows[0],path=row.personalDaeunWindow;
 assert.equal('natalSolarMinute' in result,false);
 assert.deepEqual(path.spans.map(x=>[x.period.order,x.elapsedMs]),[[2,41317],[3,18683]]);
 assert.deepEqual(path.minuteSensitivity,{
  status:'conditional-within-recorded-minute',earliestBirthUtc:'1994-03-09T01:10:00.000Z',latestBirthUtc:'1994-03-09T01:10:59.999Z',termUtc:'1994-03-05T19:37:34.709Z',occupiedMayDiffer:true,finishMayDiffer:true});
 const stable=reviewCandidateDates(natal,{...request,time:'18:00',windowEnd:'18:01'}).rows[0].personalDaeunWindow;
 assert.equal('minuteSensitivity' in stable,false);
 const next=reviewCandidateDates(natal,{...request,time:'14:55',windowEnd:'14:56'}).rows[0].personalDaeunWindow;
 assert.deepEqual(next.spans.map(x=>[x.period.order,x.elapsedMs]),[[3,60000]]);assert.equal(next.minuteSensitivity.occupiedMayDiffer,true);
 const otherwise=reviewCandidateDates({...natal,daeunDirection:''},request).rows[0];
 assert.deepEqual(row.fit,otherwise.fit);assert.deepEqual(row.saju,otherwise.saju);
});
test('forward direction can alter an occupied split even when the finish observation agrees',()=>{
 const birth={...natal,daeunDirection:'forward'};
 const row=reviewCandidateDates(birth,{start:'2023-03-06',end:'2023-03-06',zone,time:'05:33',windowEnd:'05:34'}).rows[0];
 const path=row.personalDaeunWindow;
 assert.deepEqual(path.spans.map(x=>[x.period.order,x.elapsedMs]),[[2,46101],[3,13899]]);
 assert.equal(path.minuteSensitivity.occupiedMayDiffer,true);
 assert.equal(path.minuteSensitivity.finishMayDiffer,false);
});
test('an exact finish can differ even while the occupied interval is unchanged, including final coverage',()=>{
 const {daeun,birthClock}=chart(natal),model=dateDaeunMinuteModel(daeun,birthClock);
 const path=checkedDateDaeunWindow(daeun,birthClock,'2015-04-06T05:54:00.000Z','2015-04-06T05:54:41.317Z');
 assert.deepEqual(path.spans.map(x=>[x.period.order,x.elapsedMs]),[[2,41317]]);
 assert.equal(path.endObservation.order,3);
 const change=dateDaeunMinuteSensitivity(model,path);
 assert.equal(change.occupiedMayDiffer,false);assert.equal(change.finishMayDiffer,true);
 const last=checkedDateDaeunWindow(daeun,birthClock,'2095-04-05T15:30:00.000Z','2095-04-05T15:30:41.317Z');
 assert.equal(last.endObservation.status,'after-coverage');
 assert.equal(last.boundaries[0].after.status,'after-coverage');assert.equal(dateDaeunMinuteSensitivity(model,last).occupiedMayDiffer,false);
});
test('unresolved birth clocks or different natal term anchors do not produce a same-term minute conclusion',()=>{
 const unknown=reviewCandidateDates({...natal,birthTime:''},request);
 assert.equal('minuteSensitivity' in unknown.rows[0].personalDaeunWindow,false);
 const edge=reviewCandidateDates({birthDate:'2024-02-04',birthTime:'17:26',zone,daeunDirection:'forward'},{start:'2027-02-10',end:'2027-02-10',zone,time:'14:00',windowEnd:'15:00'});
 assert.ok(edge.natalSolarMinute);assert.equal('minuteSensitivity' in edge.rows[0].personalDaeunWindow,false);
});
