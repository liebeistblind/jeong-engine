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

test('a continuing work factor records a different Ten God at the same occupied slot',()=>{
 const report=view().occupiedLifeQuestions.find(x=>x.id==='career-transition');
 const utc='2025-03-04T15:00:00.000Z';
 assert.deepEqual(report.roleHandoffs.filter(x=>x.utc===utc).map(x=>
  [x.factorId,x.lane,x.level,x.slot,x.before.id,x.after.id]),[
  ['preparation','relevant','ilun','visible','indirect-resource','direct-resource'],
  ['new-requirements','check','ilun','principal','seven-killings','direct-officer'],
 ]);
 const clip=compare(birth,first,{date:'2025-03-05',time:'00:00',zone},{direction:'reverse'});
 assert.ok(!clip.occupiedLifeQuestions.find(x=>x.id==='career-transition').roleHandoffs.some(x=>x.utc===utc));
 const missing=structuredClone(view().jointPersonalPath);
 const after=missing.spans.find(x=>x.startUtc===utc);
 after.roles.ilun.visible=null;
 const partial=recheck(missing,'career-transition');
 assert.ok(!partial.roleHandoffs.some(x=>x.utc===utc&&x.slot==='visible'));
 assert.ok(partial.roleHandoffs.some(x=>x.utc===utc&&x.slot==='principal'));
});

test('the same continuity logic treats an annual solar cutover as a boundary, not a clock guess',()=>{
 const input={...birth,birthDate:'1994-03-18'};
 const a={date:'2027-02-03',time:'21:00',zone},b={date:'2027-02-05',time:'02:00',zone};
 const out=compare(input,a,b,{direction:'reverse'}).occupiedLifeQuestions.find(x=>x.id==='career-transition');
 const annual=out.roleHandoffs.find(x=>x.level==='seun'&&x.factorId==='resources-for-transition');
 assert.ok(annual);
 assert.deepEqual([annual.utc,annual.slot,annual.before.id,annual.after.id],
  ['2027-02-04T01:46:24.431Z','visible','direct-wealth','indirect-wealth']);
 assert.ok(out.roleHandoffs.some(x=>x.level==='ilun'&&x.utc==='2027-02-04T15:00:00.000Z'));
});
