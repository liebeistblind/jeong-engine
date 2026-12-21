import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeTimingLayers,comparePersonalTimingObservations} from './timing-analysis.mjs';
import {compareLifeQuestions} from './timing-life-questions.mjs';
const zone='Asia/Seoul',dayRule='midnight';
const birth={birthDate:'1994-03-09',birthTime:'10:10',zone,dayRule};
const at=date=>({date,time:'12:00',zone,dayRule});
const read=(rows,id,level)=>rows.find(row=>row.id===id).byLevel.find(row=>row.level===level);
const career=(r,level)=>read(r,'career-transition',level).endpointPlacementShifts;
const pick=moves=>moves.map(({status,factor,before,after})=>[status,factor,before.slot,after.slot,before.stem,after.stem,before.roleId,after.roleId]);
test('a work factor can appear at both dates while its exact role and placement differ',()=>{
 const a=at('2025-04-03'),b=at('2025-04-05');
 const r=comparePersonalTimingObservations(birth,a,b);
 assert.deepEqual(pick(career(r.lifeQuestionChanges,'wolun')),[
  ['changed-role-basis','resources-for-transition','visible','principal','Gi','Mu','direct-wealth','indirect-wealth'],
 ]);
 const second=analyzeTimingLayers(birth,b).lifeQuestions,first=analyzeTimingLayers(birth,a).lifeQuestions;
 assert.deepEqual(pick(career(compareLifeQuestions(second,first),'wolun')),[
  ['changed-role-basis','resources-for-transition','principal','visible','Mu','Gi','indirect-wealth','direct-wealth'],
 ]);
 const unknown=structuredClone(second);
 unknown.find(r=>r.id==='career-transition').byLevel.find(r=>r.level==='wolun').checkedSlots=['principal'];
 assert.equal(career(compareLifeQuestions(first,unknown),'wolun'),undefined);
 assert.equal(career(compareLifeQuestions(first,first),'wolun'),undefined);
});
test('an exact role can reappear in a different slot without establishing continuous evidence',()=>{
 const r=comparePersonalTimingObservations(birth,at('2025-03-01'),at('2025-03-08'));
 assert.deepEqual(pick(career(r.lifeQuestionChanges,'ilun')),[
  ['same-role-basis','transferable-output','principal','visible','Byeong','Byeong','eating-god','eating-god'],
 ]);
 const noNatal=comparePersonalTimingObservations({...birth,birthDate:'1988-07-01',birthTime:''},at('2025-03-01'),at('2025-03-08'));
 assert.equal(career(noNatal.lifeQuestionChanges,'ilun'),undefined);
});
