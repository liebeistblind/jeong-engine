import test from 'node:test';
import assert from 'node:assert/strict';
import {comparePersonalTimingObservations as compare} from './timing-analysis.mjs';
import {occupiedLifeQuestionEvidence as recheck} from './timing-question-occupied-evidence.mjs';
const zone='Asia/Seoul', birth={birthDate:'1994-03-09',birthTime:'10:10',zone};
const first={date:'2025-03-03',time:'01:00',zone},second={date:'2025-03-05',time:'23:00',zone};
const view=()=>compare(birth,first,second,{direction:'reverse'});
const question=v=>v.occupiedLifeQuestions.find(x=>x.id==='creative-project');
const target=q=>q.factors.find(x=>x.id==='schedule-obligations'&&x.role.stem==='Sin'&&x.role.id==='direct-officer');
const h=3600000;

test('exact support counts two separate real spans without turning the gap into evidence',()=>{
 const q=question(view()),r=target(q);
 assert.equal(r.elapsedMs,46*h);
 assert.deepEqual(r.runs,[
  {startUtc:'2025-03-02T16:00:00.000Z',endExclusiveUtc:'2025-03-03T15:00:00.000Z',elapsedMs:23*h},
  {startUtc:'2025-03-04T15:00:00.000Z',endExclusiveUtc:'2025-03-05T14:00:00.000Z',elapsedMs:23*h},
 ]);
 assert.deepEqual(q.spans.map(x=>x.evidence.some(e=>e.role.id==='direct-officer')), [true,false,true,true]);
 assert.ok(q.spans[2].evidence.some(x=>x.role.stem==='Sin'&&x.origins.some(o=>o.slot==='principal')));
 assert.equal(r.runs.reduce((sum,run)=>sum+run.elapsedMs,0),r.elapsedMs);
});

test('a partition inside a verified matching run does not invent an interruption',()=>{
 const v=view(),copy=structuredClone(v.jointPersonalPath),part=copy.spans[0];
 const stamp=new Date(Date.parse(part.startUtc)+h).toISOString();
 copy.spans.splice(0,1,{...part,endExclusiveUtc:stamp,elapsedMs:h},
  {...part,startUtc:stamp,elapsedMs:part.elapsedMs-h});
 assert.deepEqual(target(recheck(copy,'creative-project')).runs,target(question(v)).runs);
});

test('an unverified daily slot never fills in a gap between matching intervals',()=>{
 const v=view(),copy=structuredClone(v.jointPersonalPath);
 copy.spans[1].roles.ilun=null;
 const report=recheck(copy,'creative-project');
 assert.equal(report.status,'partial');
 assert.ok(report.spans[1].unknown.some(s=>s.level==='ilun'));
 assert.deepEqual(target(report).runs,target(question(v)).runs);
});
