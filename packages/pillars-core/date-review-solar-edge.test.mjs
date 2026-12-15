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