import test from 'node:test';
import assert from 'node:assert/strict';
import {comparePersonalTimingObservations as compare} from './timing-analysis.mjs';
import {coexistingQuestionFactors as coexist} from './timing-question-occupied-evidence.mjs';
const zone='Asia/Seoul',birth={birthDate:'1994-03-09',birthTime:'10:10',zone},at=(date,time)=>({date,time,zone});
const first=at('2025-04-04','01:00'),second=at('2025-05-06','18:00');
const run=(end=second,opts={direction:'reverse'})=>compare(birth,first,end,opts);

test('a long verified path checks three horizons without treating unavailable daily slots as absent',()=>{
 const v=run(),r=v.occupiedLongLifeQuestions.find(q=>q.id==='creative-project');
 assert.equal(v.ilunBetween.reason,'span-too-long');
 assert.equal(r.scope,'without-ilun');
 assert.equal(r.status,'partial');
 assert.equal(v.occupiedLifeQuestions.find(q=>q.id===r.id).status,'path-unavailable');
 assert.deepEqual(r.spans.map(s=>s.startUtc),[...new Set([...v.solarPathBetween.spans,...v.daeunPathBetween.spans].map(s=>s.startUtc))].sort());
 assert.equal(r.spans.reduce((n,s)=>n+s.elapsedMs,0),Date.parse(v.after.utc)-Date.parse(v.before.utc));
 assert.equal(r.factors.some(f=>f.origins.includes('ilun')),false);
 assert.ok(r.spans.every(s=>s.unknown.length===2&&s.unknown.every(x=>x.level==='ilun')));
 const focus=coexist(r,'tools-and-learning','schedule-obligations');
 assert.equal(focus.totals['focus-only'],0);
 assert.ok(focus.totals.unresolved>0);
 assert.ok(focus.totals.together>0);
});

test('no long fallback for unentered time or an unverified Daeun path',()=>{
 assert.deepEqual(run({...second,time:''}).occupiedLongLifeQuestions,[]);
 assert.deepEqual(run(second,{}).occupiedLongLifeQuestions,[]);
 const short=run(at('2025-04-06','18:00'));
 assert.deepEqual(short.occupiedLongLifeQuestions,[]);
 assert.equal(short.occupiedLifeQuestions.find(q=>q.id==='creative-project').status,'checked');
});
