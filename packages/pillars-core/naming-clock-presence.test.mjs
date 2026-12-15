import test from 'node:test';
import assert from 'node:assert/strict';
import {namingComparisonToNatal,namingNatalContext,summarizeNamingPhasePresence} from './naming-natal-context.mjs';
import {reviewNamingParts} from './naming-review.mjs';
import {natalClockCoverageFor,hiddenStemsFor,natalBasicsFor} from './index.mjs';

const birth={birthDate:'1994-02-17',zone:'Asia/Seoul',dayRule:'midnight'};

test('an unknown hour gives three possible Water outcomes without replacing confirmed evidence',()=>{
 const core=namingNatalContext(birth);
 const review=reviewNamingParts([{kind:'given',onsets:['h']}]);
 const view=namingComparisonToNatal(core,review);
 assert.equal(summarizeNamingPhasePresence(view,view.sounds)[0].status,'unconfirmed');
 assert.equal(core.positions[3].stem,null);
 assert.equal(core.positions[3].branch,null);
 assert.deepEqual(view.phaseClockCoverage.byPhase.Water.map(row=>[row.state,row.example.hour]),[
  ['visible','Gap Ja'],['hidden-only','Eul Chuk'],['not-found','Byeong In'],
 ]);
 assert.deepEqual(view.phaseClockCoverage.byPhase.Metal.map(row=>row.state),['hidden-only','visible']);
 assert.deepEqual(view.phaseClockCoverage.byPhase.Wood.map(row=>row.state),['visible']);
 assert.equal(namingNatalContext({...birth,birthTime:'10:10'}).phaseClockCoverage,undefined);
});

test('each witness comes from a coherent full chart even on a rollback and solar-term day',()=>{
 const input={birthDate:'2010-11-07',zone:'America/St_Johns',dayRule:'midnight'};
 const results=namingNatalContext(input).phaseClockCoverage;
 const possible=natalClockCoverageFor(input).charts;
 assert.ok(new Set(possible.map(p=>p.month.pillar)).size>1);
 assert.equal(results.status,'checked');
 for(const [phase,rows] of Object.entries(results.byPhase)){
  const all=possible.map(pillars=>{
   const view=natalBasicsFor({pillars});
   const names=Object.fromEntries(view.map(v=>[v.position,v.pillar.pillar]));
   const state=view.some(v=>v.stem.element===phase||v.branch.element===phase)?'visible':
    view.some(v=>hiddenStemsFor(v.branch.branch).some(h=>h.element===phase))?'hidden-only':'not-found';
   return {state,names};
  });
  assert.deepEqual(new Set(rows.map(row=>row.state)),new Set(all.map(row=>row.state)));
  for(const {state,example} of rows)
   assert.ok(all.some(row=>row.state===state&&JSON.stringify(row.names)===JSON.stringify(example)));
 }
});
