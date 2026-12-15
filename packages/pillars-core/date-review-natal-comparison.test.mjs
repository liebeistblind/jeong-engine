import assert from 'node:assert/strict';
import {test} from 'node:test';
import {reviewCandidateDates} from './date-review.mjs';

const birth={birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul'};
const opts={start:'2027-02-01',end:'2027-02-03',zone:'Asia/Seoul',time:'12:00'};
test('Date selection retains both kinds of checked natal cue and uses the candidate Day Stem and hidden stem',()=>{
 const result=reviewCandidateDates(birth,opts);
 const [{saju},,third]=result.rows;
 assert.equal(saju.day.pillar.pillar,'Sin Hae');
 assert.equal(saju.day.structure.pattern,'mixed');
 assert.ok(saju.day.structure.coordination.some(x=>x.position==='day'&&x.id==='half-combination'));
 assert.ok(saju.day.structure.adjustment.some(x=>x.position==='hour'&&x.id==='six-clash'));
 assert.deepEqual(saju.day.emphases.flatMap(x=>x.basis.map(b=>b.slot)).sort(),['principal','visible']);
 assert.notEqual(saju.month.pillar.pillar,saju.day.pillar.pillar);
 assert.equal(third.saju.day.structure.pattern,'adjustment-only');
 assert.equal('score' in saju.day,false);
 assert.ok(reviewCandidateDates(null,opts).rows.every(row=>!row.saju));
});

test('Unknown birth time withholds unresolved signs; scheduling never changes an attained date interpretation',()=>{
 const a=reviewCandidateDates({...birth,birthTime:''},opts);
 assert.ok(a.rows.every(row=>row.saju.day.structure.withheld>0));
 const r=reviewCandidateDates(birth,opts);
 const planned=reviewCandidateDates(birth,{...opts,preferredWeekdays:[1],viewerZone:'UTC',viewerStartFrom:'03:00',viewerStartUntil:'04:00'});
 assert.deepEqual(planned.rows.map(row=>row.saju),r.rows.map(row=>row.saju));
});

test('At the same candidate date the year and month change together across Ipchun without changing the day reading',()=>{
 const setting={...opts,start:'2027-02-04',end:'2027-02-04'};
 const [a,b]=['10:40','10:52'].map(time=>reviewCandidateDates(birth,{...setting,time}).rows[0].saju);
 assert.deepEqual(a.day,b.day);
 for(const period of ['month','year']){
  assert.notEqual(a[period].pillar.pillar,b[period].pillar.pillar);
  for(const row of [a,b])assert.deepEqual(row[period].emphases.flatMap(x=>x.basis.map(basis=>basis.slot)).sort(),['principal','visible']);
 }
});
