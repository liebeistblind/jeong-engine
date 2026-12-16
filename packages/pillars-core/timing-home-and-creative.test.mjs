import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeTimingLayers} from './timing-analysis.mjs';
import {lifeQuestionAtObservation} from './timing-life-questions.mjs';
import {relationshipQuestionEvidence} from './relationship-question-evidence.mjs';
const zone='Asia/Seoul',birth={birthDate:'1994-03-09',birthTime:'10:10',zone};
const at={date:'2025-04-05',time:'12:00',zone},options={direction:'reverse'};
const month=(view,id)=>view.lifeQuestions.find(x=>x.id===id).byLevel.find(x=>x.level==='wolun');
test('the same month checks different anchors and factors for a move and creative work',()=>{
 const view=analyzeTimingLayers(birth,at,options);
 const home=month(view,'moving-home'),creative=month(view,'creative-project');
 assert.equal(home.pillar,creative.pillar);
 assert.equal(home.anchor.position,'year');
 assert.equal(creative.anchor.position,'hour');
 assert.deepEqual(home.leads.map(x=>x.factor),['relocation-capacity']);
 assert.deepEqual(home.checks.map(x=>x.factor),['external-conditions']);
 assert.deepEqual(creative.checks.map(x=>x.factor),['schedule-obligations','project-resources']);
 assert.deepEqual(creative.leads,[]);
});
test('unknown birth hour withholds creative branch evidence while leaving known role evidence available',()=>{
 const view=analyzeTimingLayers({...birth,birthTime:''},at,options);
 const creative=month(view,'creative-project'),home=month(view,'moving-home');
 assert.equal(creative.anchor,null);
 assert.equal(creative.status,'partial');
 assert.deepEqual(creative.checks.map(x=>x.factor),['schedule-obligations','project-resources']);
 assert.notEqual(home.anchor,null);
});
test('unrecognized question ids are rejected, not treated as named evidence routes',()=>{
 for(const id of ['missing','constructor','toString','__proto__']){
  assert.throws(()=>lifeQuestionAtObservation({},null,id),/supported life question/);
  assert.throws(()=>relationshipQuestionEvidence([],id),/relationship question/);
 }
});
