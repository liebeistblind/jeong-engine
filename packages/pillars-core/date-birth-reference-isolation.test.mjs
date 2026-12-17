import test from 'node:test';
import assert from 'node:assert/strict';
import {chart} from './index.mjs';
import {reviewCandidateDates,compareReviewedDateEvidence} from './date-review.mjs';

const zone='Asia/Seoul';
const birth={zone,dayRule:'late-rat',birthDate:'1994-03-18',birthTime:'23:15'};
const opts={zone,dayRule:'late-rat',position:'hour',start:'2024-07-16',end:'2024-07-17',time:'12:00',windowEnd:'13:00'};
const compare=source=>compareReviewedDateEvidence(reviewCandidateDates(source,opts),opts.start,opts.end);

test('birth-only mean solar reference changes the exact Hour clash without moving candidate windows',()=>{
 const correctedBirth={...birth,birthLongitude:126.978};
 const civil=chart(birth),solar=chart(correctedBirth);
 assert.equal(civil.birthClock.utc,'1994-03-18T14:15:00.000Z');
 assert.equal(solar.birthClock.utc,civil.birthClock.utc);
 assert.equal(solar.birthClock.pillarReferenceTime,'1994-03-18T22:42:55');
 assert.deepEqual([civil.pillars.hour.pillar,solar.pillars.hour.pillar],['Gap Ja','Gye Hae']);
 const a=compare(birth),b=compare(correctedBirth);
 const raw=p=>[p.first.utc,p.second.utc,p.layers.ilun.firstPillar,p.layers.ilun.secondPillar,p.occupiedDays.elapsed];
 assert.deepEqual(raw(a),raw(b));
 const pick=(p,natal,observed)=>p.occupiedDateRuleDurations.rules.find(row=>row.id==='six-clash'&&row.natal===natal&&row.observed===observed);
 const check=(p,natal,observed,side,day)=>{
  const rule=pick(p,natal,observed);
  assert.equal(rule[side].elapsedMs,3600000);
  assert.equal(rule[side==='first'?'second':'first'].elapsedMs,0);
  assert.deepEqual(rule[side].spans,[{startUtc:day+'T03:00:00.000Z',endExclusiveUtc:day+'T04:00:00.000Z',elapsedMs:3600000,levels:['ilun']}]);
 };
 check(a,'Ja','O','second','2024-07-17');
 check(b,'Hae','Sa','first','2024-07-16');
});
