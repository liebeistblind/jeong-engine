import {test} from 'node:test';
import assert from 'node:assert/strict';
import {compareReviewedDateEvidence,reviewCandidateDates} from './date-review.mjs';

const birth={birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul'};
const options={start:'2010-11-06',end:'2010-11-07',zone:'America/St_Johns',time:'00:00',
 windowEnd:'00:05',fold:'earlier',endFold:'later'};
const compare=overrides=>{
 const o={...options,...overrides};
 return compareReviewedDateEvidence(reviewCandidateDates(birth,o),o.start,o.end).occupiedDays;
};

test('the same civil time labels occupy different elapsed durations after a rollback',()=>{
 const {elapsed}=compare();
 assert.deepEqual(elapsed.first,{elapsedMs:300000,byPillar:[{pillar:'Gyeong Sin',elapsedMs:300000}]});
 assert.deepEqual(elapsed.second,{elapsedMs:3900000,byPillar:[
  {pillar:'Sin Yu',elapsedMs:360000},{pillar:'Gyeong Sin',elapsedMs:3540000},
 ]});
});

test('an unresolved finish remains unknown, while an exact finish excludes the new day',()=>{
 const unresolved=compare({time:'23:30',windowEnd:'00:00',endDayOffset:1,endFold:''});
 assert.equal(unresolved.elapsed.first,null);
 assert.deepEqual(unresolved.elapsed.second.byPillar,[{pillar:'Sin Yu',elapsedMs:1800000}]);
 const exact=compare({start:'2024-06-19',end:'2024-06-20',zone:'Asia/Seoul',time:'23:55',
  windowEnd:'00:00',endDayOffset:1,fold:'',endFold:''});
 assert.equal(exact.elapsed.first.byPillar.length,1);
 assert.equal(exact.elapsed.second.byPillar.length,1);
 assert.equal(exact.elapsed.first.elapsedMs,300000);
});
