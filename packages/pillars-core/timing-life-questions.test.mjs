import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeTimingLayers} from './timing-analysis.mjs';

const zone='Asia/Seoul',birth={birthDate:'1994-03-09',birthTime:'10:10',zone};
const at=date=>({date,time:'12:00',zone});
const read=(result,id,level)=>result.lifeQuestions.find(row=>row.id===id).byLevel.find(row=>row.level===level);

test('same chart and period yields different evidence for career change, team roles and resource decisions',()=>{
 const result=analyzeTimingLayers(birth,at('2025-04-05'),{direction:'reverse',order:9});
 const career=read(result,'career-transition','wolun');
 const team=read(result,'team-responsibility','wolun');
 const money=read(result,'resource-commitment','wolun');
 assert.equal(career.pillar,team.pillar);
 assert.equal(team.pillar,money.pillar);
 assert.deepEqual(career.checks.map(x=>x.factor),['new-requirements','resources-for-transition']);
 assert.deepEqual(team.leads.map(x=>x.factor),['clear-roles']);
 assert.deepEqual(money.leads.map(x=>x.factor),['resource-allocation']);
 assert.deepEqual(money.checks.map(x=>x.factor),['fixed-obligations']);
 assert.deepEqual([read(result,'shared-commitments','wolun').anchor.position,career.anchor.position,
  read(result,'family-boundaries','wolun').anchor.position],['day','month','year']);
 for(const id of ['shared-commitments','career-transition','team-responsibility','resource-commitment','study-direction','family-boundaries']){
  assert.ok(result.lifeQuestions.some(question=>question.id===id));
 }
});

test('a selected study reference cannot enter a topic and missing Daeun stays unmeasured',()=>{
 const r=order=>analyzeTimingLayers(birth,at('2025-04-05'),{direction:'reverse',order});
 assert.deepEqual(r(9).lifeQuestions,r(2).lifeQuestions);
 assert.equal(read(r(9),'career-transition','daeun').pillar,'Gap Ja');
 assert.equal(read(analyzeTimingLayers(birth,at('2025-04-05')),'career-transition','daeun').status,'period-unavailable');
 const unknown=analyzeTimingLayers({...birth,birthTime:''},at('2025-04-05'),{direction:'reverse'});
 assert.equal(read(unknown,'career-transition','daeun').status,'period-unavailable');
});

test('moving the observation changes the topic-specific evidence without relabeling the birth anchor',()=>{
 const run=date=>read(analyzeTimingLayers(birth,at(date),{direction:'reverse'}),'career-transition','wolun');
 const before=run('2025-04-03'),after=run('2025-04-05');
 assert.notEqual(before.pillar,after.pillar);
 assert.equal(before.anchor.natal,after.anchor.natal);
 assert.deepEqual(after.checks.map(row=>row.factor),['new-requirements','resources-for-transition']);
 assert.notDeepEqual(before.checks,after.checks);
});
