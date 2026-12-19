import test from 'node:test';
import assert from 'node:assert/strict';
import {compareTimingEndpoints} from './index.mjs';
import {comparePersonalTimingObservations as compare} from './timing-analysis.mjs';
const zone='Asia/Seoul';
const birth={birthDate:'1994-03-18',birthTime:'',zone,dayRule:'midnight'};
const first={date:'2026-12-01',time:'12:00',zone};
const second={date:'2026-12-03',time:'12:00',zone};
test('Both dates use the same feasible chart; independent endpoints create false differences',()=>{
 const result=compare(birth,first,second).dailyActivationChange;
 assert.equal(result.delta,null);
 assert.deepEqual([result.shared.checked,result.shared.matchedA,result.shared.matchedB],[6,4,2]);
 assert.deepEqual([result.a.possibleScoreRange,result.b.possibleScoreRange],[{min:4,max:6},{min:2,max:4}]);
 assert.deepEqual(result.clockSensitivity.possibleDifferences,[-3,-2,-1]);
 const calculator=compareTimingEndpoints(birth,first,second).dailySignal;
 assert.deepEqual(result.clockSensitivity,calculator.clockSensitivity);
 assert.deepEqual(result.withheldLocationOutcomes,calculator.withheldLocationOutcomes);
 assert.deepEqual(compare(birth,first,first).dailyActivationChange.clockSensitivity.possibleDifferences,[0]);
});
test('Known time is resolved and corrected candidates stay separate from ordinary civil checks',()=>{
 const actual=compare({...birth,birthTime:'10:10'},first,second).dailyActivationChange;
 assert.equal(actual.delta,-2);
 assert.equal(actual.clockSensitivity,undefined);
 const corrected=compare({...birth,birthLongitude:127.5},first,second).dailyActivationChange;
 assert.equal(corrected.delta,null);
 assert.equal(corrected.clockSensitivity.clockBasis,'mean-solar');
 assert.equal(corrected.withheldLocationOutcomes,null);
 assert.deepEqual(corrected.clockSensitivity,compareTimingEndpoints({...birth,birthLongitude:127.5},first,second).dailySignal.clockSensitivity);
});

test('The late-rat boundary produces a discrete extreme without selecting a natal time',()=>{
 const late={...birth,dayRule:'late-rat'};
 const unknown=compare(late,first,second).dailyActivationChange;
 assert.equal(unknown.delta,null);
 assert.deepEqual([unknown.shared.checked,unknown.shared.matchedA,unknown.shared.matchedB],[4,3,1]);
 assert.equal(unknown.clockSensitivity.distinctCharts,13);
 assert.deepEqual(unknown.clockSensitivity.possibleDifferences,[-6,-3,-2,-1]);
 assert.equal(compare({...late,birthTime:'22:59'},first,second).dailyActivationChange.delta,-1);
 assert.equal(compare({...late,birthTime:'23:00'},first,second).dailyActivationChange.delta,-6);
});

test('Zero longitude is explicit and cannot leak ordinary civil deltas into the corrected comparison',()=>{
 const late={...birth,dayRule:'late-rat'};
 const corrected=compare({...late,birthLongitude:0},first,second).dailyActivationChange;
 assert.equal(corrected.delta,null);
 assert.equal(corrected.clockSensitivity.clockBasis,'mean-solar');
 assert.deepEqual(corrected.clockSensitivity.possibleDifferences,[-3,-2,-1,0]);
 assert.equal(corrected.withheldLocationOutcomes,null);
 assert.deepEqual(compare(late,first,second).dailyActivationChange.clockSensitivity.possibleDifferences,[-6,-3,-2,-1]);
 assert.ok(!compare({...late,birthTime:'23:00',birthLongitude:0},first,second).dailyActivationChange.clockSensitivity);
});
