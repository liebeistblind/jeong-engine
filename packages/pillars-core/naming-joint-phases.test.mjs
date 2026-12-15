import test from 'node:test';
import assert from 'node:assert/strict';
import {namingNatalContext,namingComparisonToNatal,namingJointPhasePresence} from './naming-natal-context.mjs';
import {reviewNamingParts} from './naming-review.mjs';
import {natalClockCoverageFor,natalBasicsFor,hiddenStemsFor} from './index.mjs';

const input={birthDate:'1990-01-04',zone:'Asia/Seoul'};
const parts=[{kind:'given',onsets:['k','s']}];

test('two name phases can each be visible, but not together in any one checked chart',()=>{
 const natal=namingNatalContext(input);
 const view=namingComparisonToNatal(natal,reviewNamingParts(parts));
 const result=namingJointPhasePresence(view,view.sounds);
 assert.deepEqual(result.variable,['Wood','Metal']);
 assert.deepEqual(result.separatelyVisible,['Wood','Metal']);
 assert.equal(result.jointVisible,false);
 assert.ok(result.records.some(row=>row.states.Wood==='visible'));
 assert.ok(result.records.some(row=>row.states.Metal==='visible'));
 assert.ok(result.records.every(row=>!(row.states.Wood==='visible'&&row.states.Metal==='visible')));
 assert.equal(natal.positions.find(row=>row.position==='hour').branch,null);
});

test('every joint witness comes from a single actual candidate, not combinations of independent totals',()=>{
 const natal=namingNatalContext(input);
 const view=namingComparisonToNatal(natal,reviewNamingParts(parts));
 const {records}=namingJointPhasePresence(view,view.sounds);
 const possible=natalClockCoverageFor(input).charts.map(pillars=>natalBasicsFor({pillars}));
 for(const record of records){
  const candidate=possible.find(rows=>rows.every(x=>record.example[x.position]===x.pillar.pillar));
  assert.ok(candidate);
  for(const [phase,state] of Object.entries(record.states)){
   const expected=candidate.some(x=>x.stem.element===phase||x.branch.element===phase)?'visible':
    candidate.some(x=>hiddenStemsFor(x.branch.branch).some(row=>row.element===phase))?'hidden-only':'not-found';
   assert.equal(state,expected);
  }
 }
 assert.equal(namingJointPhasePresence(view,[view.sounds[0],view.sounds[0],{phase:null}]),null);
 assert.equal(namingJointPhasePresence(view,view.meanings),null);
});

test('a fixed birth time does not display feasible patterns; a joint visible example is not discarded when present',()=>{
 const fixed=namingComparisonToNatal(namingNatalContext({...input,birthTime:'10:10'}),reviewNamingParts(parts));
 assert.equal(namingJointPhasePresence(fixed,fixed.sounds),null);
 const another=namingComparisonToNatal(namingNatalContext({...input,birthDate:'1994-02-17'}),
  reviewNamingParts([{kind:'given',onsets:['h','s']}]));
 assert.equal(namingJointPhasePresence(another,another.sounds).jointVisible,true);
});