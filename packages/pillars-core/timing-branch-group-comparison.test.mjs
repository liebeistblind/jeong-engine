import assert from 'node:assert/strict';
import {test} from 'node:test';
import {analyzeTimingLayers,comparePersonalTimingObservations} from './timing-analysis.mjs';
import {compareObservedTimingBranchGroups} from './timing-branch-group-comparison.mjs';
const birth={birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul'};
const analyze=(b,date,order=1)=>analyzeTimingLayers(b,{date},{direction:'forward',order});
const compare=(b,start,finish,order=1)=>compareObservedTimingBranchGroups(analyze(b,start,order),analyze(b,finish,order)).comparisons;

test('A seasonal group can appear where the modeled decade and month both contribute, without counting the yearly layer',()=>{
 const covered=compare(birth,'2024-07-05','2024-07-07');
 assert.deepEqual(covered,compare(birth,'2024-07-05','2024-07-07',8));
 const [group]=covered.decadeAndMonth.groups;
 assert.equal(group.status,'later-only');
 assert.deepEqual(group.signs,['Sa','O','Mi']);
 assert.deepEqual(group.later.addedBy,['daeun','wolun']);
 assert.deepEqual(group.later.neededPeriodSigns,{minimum:2,maximum:2});
 assert.equal(covered.decadeAndYear.groups.length,0);
 assert.equal(covered.yearAndMonth.groups.length,0);
 assert.equal(compare(birth,'2024-07-07','2024-07-08').decadeAndMonth.groups[0].status,'retained');
 const publicComparison=comparePersonalTimingObservations(birth,{date:'2024-07-05'},{date:'2024-07-07'},{direction:'forward'});
 assert.deepEqual(publicComparison.branchGroupChanges.comparisons,covered);
});

test('Unknown birth Hour permits a checked group at a confirmed anchor but not a claim that it was absent on the earlier date',()=>{
 const timed=compare(birth,'2024-02-04','2024-02-05').yearAndMonth;
 assert.equal(timed.groups[0].status,'later-only');
 const unknown=compare({...birth,birthTime:''},'2024-02-04','2024-02-05');
 assert.deepEqual(unknown.yearAndMonth.coverage,{earlier:'partial',later:'partial'});
 assert.equal(unknown.yearAndMonth.groups[0].status,'later-observed-earlier-partial');
 assert.equal(unknown.yearAndMonth.groups[0].later.status,'natal-completeness-unknown');
 assert.deepEqual(unknown.decadeAndMonth.coverage,{earlier:'unavailable',later:'unavailable'});
});

test('An already established natal group does not appear newly formed when its observed month and day pair changes',()=>{
 const existing=compare({...birth,birthDate:'1985-09-07'},'2024-06-01','2024-06-02').monthAndDay.groups
  .find(group=>group.id==='three-harmony');
 assert.equal(existing.status,'existing-natal-group-different-observed-pair');
 assert.equal(existing.later.status,'already-natal');
 assert.deepEqual(existing.later.addedBy,[]);
});
