import test from 'node:test';
import assert from 'node:assert/strict';
import {comparePersonalTimingObservations as compare} from './timing-analysis.mjs';
import {coexistingQuestionBranchRule as overlap} from './timing-question-branch-coexistence.mjs';
const zone='Asia/Seoul',birth={birthDate:'1994-03-18',birthTime:'',zone,dayRule:'late-rat'};
const first={date:'2027-02-07',time:'21:00',zone};
const run=(date,time='02:00')=>compare(birth,first,{date,time,zone});
const factor='relocation-capacity',rule='seun:Mi:six-break';
const moving=option=>option.questions.find(row=>row.id==='moving-home');
test('a confirmed year branch can remain fixed while the short role provenance changes by Day Stem',()=>{
 const out=run('2027-02-08').conditionalShortTiming;
 const by=Object.fromEntries(out.alternatives.map(row=>[row.dayStem,moving(row)]));
 const [gye,gap]=[by.Gye,by.Gap];
 assert.equal(gye.branchEvidence.natal,'Sul');
 assert.deepEqual(gye.branchEvidence,gap.branchEvidence);
 assert.deepEqual(gye.branchEvidence.spans.map(r=>[r.levels.seun.branch,r.levels.ilun.branch,r.elapsedMs]),[
  ['Mi','Sa',7200000],['Mi','O',10800000],
 ]);
 const a=overlap(gye,factor,rule,'year-month-day'),b=overlap(gap,factor,rule,'year-month-day');
 assert.deepEqual([a.totals['same-horizon'],a.totals['both-horizons'],b.totals['same-horizon'],b.totals['both-horizons']],
  [0,18000000,7200000,10800000]);
 assert.deepEqual(out.alternatives.map(option=>option.questions.find(r=>r.id==='creative-project').branchEvidence.status),
  ['anchor-unconfirmed','anchor-unconfirmed']);
 assert.equal(run('2027-02-08','').conditionalShortTiming,null);
});
test('a long conditional comparison retains only independently checked annual and monthly branch evidence',()=>{
 const view=run('2027-02-12').conditionalLongSolarTiming;
 assert.equal(view.scope,'solar-only');
 const rows=view.alternatives.map(moving);
 assert.deepEqual(rows[0].branchEvidence,rows[1].branchEvidence);
 for(const report of rows){
  assert.ok(report.branchEvidence.spans.every(r=>r.levels.daeun.branch===null&&r.levels.ilun.branch===null));
  assert.equal(overlap(report,factor,rule,'year-month').totals['same-horizon'],363600000);
  assert.equal(overlap(report,factor,'ilun:O:half-combination','year-month'),null);
 }
});
