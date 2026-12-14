import {test} from 'node:test';
import assert from 'node:assert/strict';
import {natalClockCoverageFor} from './index.mjs';
import {namedNeedsForClockCandidates} from './timing-named-needs.mjs';

const anchors=[{position:'year',sign:'Ja'},{position:'month',sign:'Myo'}];
const observed={seun:'Jin',wolun:'Sin'};
const group=['Sin','Ja','Jin'];
const source=birthDate=>({birthDate,zone:'Asia/Seoul',dayRule:'late-rat'});
const candidates=birthDate=>natalClockCoverageFor(source(birthDate)).charts;

test('Named timing possibilities differ even when the simple count bound is the same',()=>{
 for(const [date,expected] of [
  ['1996-03-18',[['seun'],['wolun'],['seun','wolun']]],
  ['1996-03-20',[[],['wolun'],['seun','wolun']]],
  ['1996-03-24',[[],['seun'],['seun','wolun']]],
 ]){
  const cases=candidates(date);
  assert.equal(cases.length,13);
  assert.deepEqual(namedNeedsForClockCandidates(cases,anchors,observed,group),expected);
  assert.deepEqual(namedNeedsForClockCandidates([...cases,...cases].reverse(),anchors,observed,group),expected);
 }
});

test('Named timing possibilities remain withheld if the candidates or evidence do not support the comparison',()=>{
 const cases=candidates('1996-03-20');
 assert.equal(namedNeedsForClockCandidates([],anchors,observed,group),null);
 assert.equal(namedNeedsForClockCandidates(cases,[],observed,group),null);
 assert.equal(namedNeedsForClockCandidates(cases,[...anchors,{position:'day',sign:'Sa'}],observed,group),null);
 assert.equal(namedNeedsForClockCandidates(cases,anchors,{seun:'Jin',wolun:'Jin'},group),null);
 assert.equal(namedNeedsForClockCandidates(cases,anchors,observed,['Myo','Yu','Sul']),null);
 assert.equal(namedNeedsForClockCandidates(cases,anchors,observed,['Ja','Ja','Sin']),null);
});
