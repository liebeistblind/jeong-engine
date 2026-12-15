import test from 'node:test';
import assert from 'node:assert/strict';
import {compareReviewedDateEvidence as compare,reviewCandidateDates as review} from './date-review.mjs';

const birth={birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul'};
const dates={start:'2024-07-01',end:'2024-07-07',position:'hour'};
const [a,b]=[dates.start,dates.end];

test('At one confirmed birth position keep a changed sign pair separate from unchanged yearly evidence',()=>{
 const inspected=review(birth,dates),view=compare(inspected,a,b),reversed=compare(inspected,b,a);
 assert.equal(view.status,'compared');
 assert.equal(view.position,'hour');
 assert.deepEqual(view.layers.ilun.branch.sameRuleDifferentSign,[
  {id:'punishment-pair',label:'Pair within a punishment trio',first:'In',second:'Sin'},
 ]);
 assert.ok(view.layers.seun.branch.shared.some(x=>x.id==='earthly-net'));
 assert.ok(!view.layers.ilun.branch.shared.some(x=>x.id==='punishment-pair'));
 assert.deepEqual(view.layers.ilun.branch.firstOnly,reversed.layers.ilun.branch.secondOnly);
 assert.deepEqual(view.layers.ilun.branch.secondOnly,reversed.layers.ilun.branch.firstOnly);
 assert.equal(view.first.planStatus,inspected.rows[0].fit.status);
 assert.deepEqual(inspected.rows.map(x=>x.fit.status),review(birth,dates).rows.map(x=>x.fit.status));
});

test('A rejected date is never interpreted as a checked negative, and schedule-only adds no reading',()=>{
 const skipped=compare(review(birth,{...dates,unavailableDates:[b]}),a,b);
 assert.equal(skipped.status,'withheld');
 assert.equal(skipped.second.status,'excluded');
 assert.equal(skipped.layers.ilun.branch.status,'period-not-available');
 assert.ok(skipped.layers.ilun.branch.first.matches.length);
 assert.equal(skipped.layers.ilun.branch.second,null);
 assert.deepEqual(skipped.layers.ilun.branch.firstOnly,[]);
 assert.equal(compare(review(null,dates),a,b).status,'schedule-only');
 assert.throws(()=>compare(review(birth,dates),a,a),/different/);
 assert.throws(()=>compare(review(birth,dates),a,'2024-07-09'),/same review/);
});

test('Unsettled Hour signs and unavailable solar ranges retain independent availability',()=>{
 const noHour=compare(review({...birth,birthTime:''},dates),a,b);
 assert.equal(noHour.status,'withheld');
 assert.equal(noHour.layers.ilun.branch.status,'unconfirmed-birth-sign');
 assert.deepEqual(noHour.layers.ilun.branch.shared,[]);
 const early={start:'1901-01-10',end:'1901-01-11'};
 const partial=compare(review(birth,early),early.start,early.end);
 assert.equal(partial.status,'partial');
 assert.equal(partial.layers.seun.branch.status,'period-not-available');
 assert.equal(partial.layers.ilun.branch.status,'checked');
});

test('At the solar support edge retain one checked side without claiming a difference',()=>{
 const start='1901-02-04',end='1901-02-05';
 const source=review(birth,{start,end,zone:'Asia/Seoul'});
 const forward=compare(source,start,end),reverse=compare(source,end,start);
 for(const level of ['seun','wolun']){
  assert.equal(forward.layers[level].branch.status,'period-not-available');
  assert.equal(forward.layers[level].branch.first,null);
  assert.equal(forward.layers[level].branch.second.observed,source.rows[1].layers[level].pillar.branch);
  assert.deepEqual(forward.layers[level].branch.second,reverse.layers[level].branch.first);
  assert.deepEqual(forward.layers[level].branch.secondOnly,[]);
 }
 assert.equal(forward.layers.ilun.branch.status,'checked');
 assert.equal(forward.status,'partial');
});
