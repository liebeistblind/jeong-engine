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

test('no long fallback for an unentered observation time or a short comparison',()=>{
 assert.deepEqual(run({...second,time:''}).occupiedLongLifeQuestions,[]);
 const short=run(at('2025-04-06','18:00'));
 assert.deepEqual(short.occupiedLongLifeQuestions,[]);
 assert.equal(short.occupiedLifeQuestions.find(q=>q.id==='creative-project').status,'checked');
});


test('skipping Daeun retains only the separately verified two solar horizons',()=>{
 const v=run(second,{}),q=v.occupiedLongLifeQuestions.find(x=>x.id==='creative-project');
 assert.equal(v.daeunPathBetween,null);
 assert.equal(q.scope,'solar-only');
 assert.equal(q.status,'partial');
 assert.deepEqual(q.spans.map(x=>x.startUtc),v.solarPathBetween.spans.map(x=>x.startUtc));
 assert.equal(q.spans.reduce((n,x)=>n+x.elapsedMs,0),Date.parse(v.after.utc)-Date.parse(v.before.utc));
 assert.ok(q.factors.length>0);
 assert.ok(q.factors.every(f=>f.origins.every(level=>['seun','wolun'].includes(level))));
 for(const span of q.spans)
  assert.deepEqual(span.unknown.map(({level})=>level),['daeun','daeun','ilun','ilun']);
 const comparison=coexist(q,'tools-and-learning','schedule-obligations');
 assert.equal(comparison.totals['focus-only'],0);
 assert.equal(comparison.totals['check-only'],0);
 assert.ok(comparison.totals.unresolved>0);
 assert.deepEqual(run({...second,time:''},{}).occupiedLongLifeQuestions,[]);
 const heldDay=compare({...birth,birthTime:''},first,second,{});
 assert.equal(heldDay.occupiedLongLifeQuestions.find(x=>x.id==='creative-project').scope,'solar-only');
 const ambiguous=compare({...birth,birthTime:'',dayRule:'late-rat'},first,second,{});
 assert.equal(ambiguous.solarPathBetween.status,'checked');
 assert.deepEqual(ambiguous.occupiedLongLifeQuestions,[]);
});


test('a short question aligns daily and solar coverage without substituting a decade',()=>{
 const end=at('2025-04-06','18:00');
 const result=run(end,{}),report=result.occupiedLifeQuestions.find(q=>q.id==='creative-project');
 assert.equal(result.jointPersonalPath,null);
 assert.equal(result.daeunPathBetween,null);
 assert.equal(report.scope,'without-daeun');
 assert.equal(report.status,'partial');
 assert.deepEqual(report.spans.map(s=>s.startUtc),[...new Set([...result.solarPathBetween.spans,...result.ilunBetween.occupied.segments].map(s=>s.startUtc))].sort());
 assert.equal(report.spans.reduce((n,s)=>n+s.elapsedMs,0),65*3600000);
 assert.ok(report.spans.every(s=>s.unknown.length===2&&s.unknown.every(v=>v.level==='daeun')));
 const resource=report.factors.find(f=>f.role.id==='direct-resource'&&f.role.stem==='Gye');
 assert.deepEqual(resource.origins,['ilun']);
 assert.ok(resource.elapsedMs>0&&resource.elapsedMs<65*3600000);
 assert.equal(coexist(report,'tools-and-learning','schedule-obligations').totals['focus-only'],0);
 const noBirthStem=compare({...birth,birthTime:'',dayRule:'late-rat'},first,end,{});
 assert.equal(noBirthStem.occupiedLifeQuestions.find(q=>q.id==='creative-project').status,'path-unavailable');
});
