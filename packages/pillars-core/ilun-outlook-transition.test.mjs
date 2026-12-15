import assert from 'node:assert/strict';
import {test} from 'node:test';
import {ilunClockBoundaries,ilunFor} from './index.mjs';
import {analyzeTimingLayers,summarizeStructuralCutover} from './timing-analysis.mjs';

test('The day-rule boundary moves from midnight to 23:00 without moving the birth anchor',()=>{
 const date='2027-02-04',zone='UTC';
 const before=ilunClockBoundaries({date,time:'22:59',zone,dayRule:'late-rat'});
 const after=ilunClockBoundaries({date,time:'23:00',zone,dayRule:'late-rat'});
 assert.deepEqual(before.next,after.entered);
 assert.equal(before.next.atUtc,'2027-02-04T23:00:00.000Z');
 assert.equal(before.next.before.pillar,ilunFor(date,'22:59',zone,'late-rat').pillar.pillar);
 assert.equal(before.next.after.pillar,ilunFor(date,'23:00',zone,'late-rat').pillar.pillar);
 assert.equal(ilunClockBoundaries({date,time:'23:00',zone,dayRule:'midnight'}).next.atUtc,'2027-02-05T00:00:00.000Z');
 const birth={birthDate:'2000-01-07',birthTime:'12:00',zone,dayRule:'late-rat'};
 const first=analyzeTimingLayers(birth,{date,time:'22:59'}).ilunTransitions.next;
 const second=analyzeTimingLayers(birth,{date,time:'23:00'}).ilunTransitions.entered;
 assert.deepEqual(first,second);
 assert.equal(first.roleTransition.dayStem,'Gap');
 assert.equal(first.outlookTransition.status,'compared');
 assert.equal(analyzeTimingLayers({...birth,birthTime:''},{date,time:'22:59'}).ilunTransitions.next.outlookTransition.status,'ambiguous-day-stem');
});

test('Civil day intervals account for spring and autumn clock changes',()=>{
 const zone='America/New_York';
 const locate=date=>ilunClockBoundaries({date,time:'12:00',zone,dayRule:'midnight'});
 const spring=locate('2024-03-10'),autumn=locate('2024-11-03');
 assert.equal(spring.entered.atUtc,'2024-03-10T05:00:00.000Z');
 assert.equal(spring.next.atUtc,'2024-03-11T04:00:00.000Z');
 assert.equal(Date.parse(spring.next.atUtc)-Date.parse(spring.entered.atUtc),23*3600000);
 assert.equal(Date.parse(autumn.next.atUtc)-Date.parse(autumn.entered.atUtc),25*3600000);
});

test('An absent or repeated named cutoff is not reported as a unique transition',()=>{
 const gap=ilunClockBoundaries({date:'1986-01-01',time:'12:00',zone:'Asia/Kathmandu',dayRule:'midnight'});
 assert.equal(gap.entered.status,'clock-gap');
 assert.equal(gap.entered.atUtc,null);
 assert.equal(gap.next.atUtc,'1986-01-01T18:15:00.000Z');
 const repeated=ilunClockBoundaries({date:'2018-02-17',time:'12:00',zone:'America/Sao_Paulo',dayRule:'late-rat'});
 assert.equal(repeated.next.status,'clock-repeated');
 assert.equal(repeated.next.atUtc,null);
 assert.equal(repeated.next.before,null);
 assert.equal(ilunClockBoundaries({date:'2099-12-31',zone:'UTC'}).next.status,'outside-supported-range');
});

test('The observed day reports elapsed clock time only between two resolved cutoffs',()=>{
 const birth={birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul'};
 const at=(date,zone,dayRule='midnight')=>analyzeTimingLayers({...birth,dayRule},{date,zone});
 const a=at('2024-03-10','America/New_York'),b=at('2024-11-03','America/New_York');
 assert.deepEqual(a.ilunWindow,{startUtc:'2024-03-10T05:00:00.000Z',endExclusiveUtc:'2024-03-11T04:00:00.000Z',elapsedMs:23*3600000});
 assert.equal(b.ilunWindow.elapsedMs,25*3600000);
 assert.equal(at('2024-03-10','Asia/Seoul').ilunWindow.elapsedMs,24*3600000);
 assert.equal(at('1986-01-01','Asia/Kathmandu').ilunWindow,null);
 assert.equal(at('2018-02-17','America/Sao_Paulo','late-rat').ilunWindow,null);
 assert.equal(at('2099-12-31','UTC').ilunWindow,null);
});
test('A daily cutoff separates an exact branch loss from a clash at a different natal location',()=>{
 const date='2026-06-03',birth={birthDate:'1998-03-18',birthTime:'10:10',zone:'Asia/Seoul'};
 const first=analyzeTimingLayers(birth,{date,time:'12:00'}).ilunTransitions.next;
 const entered=analyzeTimingLayers(birth,{date:'2026-06-04',time:'00:00'}).ilunTransitions.entered;
 assert.deepEqual(first.positions,entered.positions);
 const evidence=({id,natal,observed})=>[id,natal,observed];
 assert.deepEqual(first.positions.year.branch.onlyBefore.map(evidence),[
  ['six-clash','In','Sin'],['punishment-pair','In','Sin'],
 ]);
 assert.deepEqual(first.positions.month.branch.onlyAfter.map(evidence),[['six-clash','Myo','Yu']]);
 const grouped=summarizeStructuralCutover(first.positions).sameRuleDifferentPair.find(x=>x.id==='six-clash');
 assert.deepEqual(grouped.before.map(row=>[row.position,...evidence(row)]),[['year','six-clash','In','Sin']]);
 assert.deepEqual(grouped.after.map(row=>[row.position,...evidence(row)]),[['month','six-clash','Myo','Yu']]);
 assert.ok(!summarizeStructuralCutover(first.positions).retained.some(x=>x.id==='six-clash'));
 assert.deepEqual(first.positions.hour.branch.onlyAfter.map(evidence),[['half-combination','Sa','Yu']]);
 assert.deepEqual(analyzeTimingLayers({...birth,birthTime:''},{date}).ilunTransitions.next.positions.hour.branch,{status:'unknown'});
 const gap=analyzeTimingLayers(birth,{date:'1986-01-01',time:'12:00',zone:'Asia/Kathmandu'}).ilunTransitions.entered;
 assert.equal(gap.status,'clock-gap');assert.equal(gap.positions,null);
});
