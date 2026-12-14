import test from 'node:test';
import assert from 'node:assert/strict';
import {reviewCandidateDates} from './date-review.mjs';
const birth={birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul'};
test('Hard constraints win, while a preferred weekday is a positive reason, not a rule verdict',()=>{
 const r=reviewCandidateDates(birth,{start:'2024-02-29',end:'2024-03-05',
  availability:'weekdays',readyFrom:'2024-03-04',preferredWeekdays:[1,6]});
 assert.deepEqual(r.rows.map(x=>x.fit.status),['outside-plan','outside-plan','outside-plan','outside-plan','preferred-fit','possible']);
 assert.deepEqual(r.rows[2].fit.needs.map(x=>x.id),['availability','readiness']);
 assert.deepEqual(r.rows[4].fit.reasons.map(x=>x.id),['availability','readiness','preferred-weekday']);
 assert.equal(r.rows[2].layers,null);
 assert.ok(r.rows[5].layers.ilun);
 assert.ok(r.purpose.checklist.some(x=>x.includes('backup')));
});
test('A missing clock can block a preferred date; an unavailable symbolic overlay cannot do so',()=>{
 const r=reviewCandidateDates(birth,{start:'2024-03-10',end:'2024-03-10',
  zone:'America/New_York',time:'02:30',preferredWeekdays:[0]});
 assert.equal(r.rows[0].fit.status,'confirm-clock');
 assert.ok(r.rows[0].fit.needs.some(x=>x.id==='clock-gap'));
 const days=reviewCandidateDates(birth,{start:'1901-01-01',end:'1901-01-01',preferredWeekdays:[2]});
 assert.equal(days.rows[0].fit.status,'preferred-fit');
 assert.equal(days.rows[0].reason,'solar-cycle-range');
});
test('The plan is independent of chart and rule changes where their civil inputs are the same',()=>{
 const options={start:'2024-02-04',end:'2024-02-05',preferredWeekdays:[0],position:'year'};
 const a=reviewCandidateDates(birth,{...options,time:'17:26'});
 const b=reviewCandidateDates(birth,{...options,time:'17:28'});
 assert.deepEqual(a.rows.map(r=>r.fit),b.rows.map(r=>r.fit));
 assert.notDeepEqual(a.rows[0].layers.seun,b.rows[0].layers.seun);
 assert.throws(()=>reviewCandidateDates(birth,{...options,preferredWeekdays:['0']}),/preferred weekdays/);
 assert.throws(()=>reviewCandidateDates(birth,{...options,readyFrom:'2024-02-30'}),/date does not exist/);
});

test('An explicitly unavailable date cannot be recommended by a weekday preference or a chart match',()=>{
 const opts={start:'2024-02-29',end:'2024-03-02',availability:'weekdays',preferredWeekdays:[5,6],
  unavailableDates:['2024-03-02','2024-03-01','2024-03-01']};
 const r=reviewCandidateDates(birth,opts);
 assert.deepEqual(r.plan.unavailableDates,['2024-03-01','2024-03-02']);
 assert.equal(r.rows[0].status,'reviewed');
 assert.equal(r.rows[1].reason,'unavailable-date');
 assert.deepEqual(r.rows[1].fit.reasons.map(x=>x.id),['availability','preferred-weekday']);
 assert.equal(r.rows[1].utc,null);
 assert.equal(r.rows[1].layers,null);
 assert.deepEqual(r.rows[2].fit.needs.map(x=>x.id),['availability','unavailable-date']);
 assert.throws(()=>reviewCandidateDates(birth,{...opts,unavailableDates:['2024-02-30']}),/date does not exist/);
 assert.throws(()=>reviewCandidateDates(birth,{...opts,unavailableDates:'2024-03-01'}),/unavailable dates/);
});
