import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {reviewCandidateDates} from './date-review.mjs';

const fixture=JSON.parse(readFileSync(new URL('../../verification/fixtures/date-review-solar-edge.v1.json',import.meta.url),'utf8'));

test('Date review replays day-only coverage at the solar boundary without moving the practical shortlist',()=>{
 const review=reviewCandidateDates(fixture.birth,fixture.options);
 assert.equal(review.profile,fixture.profile);
 assert.deepEqual(review.rows.map(row=>({
  date:row.date,utc:row.utc,status:row.status,reason:row.reason??null,fit:row.fit.status,
  day:row.saju.day.pillar.pillar,month:row.saju.month?.pillar.pillar??null,year:row.saju.year?.pillar.pillar??null,
  minutes:row.window.elapsedMinutes,window:row.window.status,
 })),fixture.expected);
 const schedule=reviewCandidateDates(null,fixture.options);
 assert.deepEqual(schedule.shortlist,review.shortlist);
 assert.deepEqual(schedule.rows.map(row=>row.fit),review.rows.map(row=>row.fit));
 assert.ok(schedule.rows.every(row=>row.layers===null));
});
test('The birth minute can change chart evidence without changing a fixed practical date review',()=>{
 const zone='Asia/Seoul';
 const options={start:'2027-02-10',end:'2027-02-10',zone,dayRule:'midnight',time:'10:00',windowEnd:'11:00',minimumMinutes:60,position:'month'};
 const get=birthTime=>reviewCandidateDates({birthDate:'2024-02-04',birthTime,zone,dayRule:'midnight'},options);
 const prior=get('17:25'),at=get('17:26'),after=get('17:27'),schedule=reviewCandidateDates(null,options);
 assert.equal(prior.natalSolarMinute,undefined);
 assert.equal(after.natalSolarMinute,undefined);
 assert.equal(schedule.natalSolarMinute,undefined);
 assert.equal(get('').natalSolarMinute,undefined);
 assert.deepEqual(at.natalSolarMinute,{
  utc:'2024-02-04T08:26:49.630Z',before:{year:'Gye Myo',month:'Eul Chuk'},
  after:{year:'Gap Jin',month:'Byeong In'},zone,civilTime:'17:26',
 });
 assert.deepEqual(at.rows[0].layers,prior.rows[0].layers);
 const role=(row,level)=>row.layers[level].evidence.branch;
 const m=at.rows[0],n=after.rows[0];
 assert.deepEqual([role(m,'seun').natal,role(n,'seun').natal],['Chuk','In']);
 assert.ok(role(m,'seun').matches.some(x=>x.id==='six-clash'));
 assert.ok(!role(n,'seun').matches.some(x=>x.id==='six-clash'));
 assert.ok(role(n,'ilun').matches.some(x=>x.id==='six-clash'));
 for(const r of [prior,at,after,schedule]){
  assert.deepEqual(r.shortlist,schedule.shortlist);
  assert.deepEqual(r.rows[0].fit,schedule.rows[0].fit);assert.equal(r.rows[0].window.elapsedMinutes,60);
 }
 for(const r of [prior,after])assert.deepEqual(Object.values(r.rows[0].layers).map(x=>x.pillar),Object.values(m.layers).map(x=>x.pillar));
});
