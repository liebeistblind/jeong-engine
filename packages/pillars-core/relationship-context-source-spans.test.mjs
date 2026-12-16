import test from 'node:test';
import assert from 'node:assert/strict';
import {compareRelationshipTimingObservations as compare} from './relationship-analysis.mjs';
const zone='Asia/Seoul',a={birthDate:'1994-03-18',birthTime:'10:10',zone},b={birthDate:'1994-03-24',birthTime:'10:10',zone};
const at=date=>({date,time:'12:00',zone});
const run=(first,second,A=a,B=b)=>compare(A,B,{axis:'branch',aPosition:'day',bPosition:'day',ruleId:'six-clash',contextLens:'partners',first:at(first),second:at(second)}).solarIntervals;
const row=v=>v.context.blocks.flatMap(b=>b.rows).find(r=>r.rule.id==='six-clash');

test('a second scale can begin supporting the same chart while its elapsed time remains continuous',()=>{
 const v=run('2023-03-01','2023-04-01'),r=row(v),s=r.sourceSpans;
 assert.equal(r.union.bOnly,31*86400000);
 assert.equal(s.length,2);
 assert.deepEqual(s.map(x=>x.status),['bOnly','bOnly']);
 assert.deepEqual(s.map(x=>x.origins.b),[['seun'],['seun','wolun']]);
 assert.equal(s[0].endExclusiveUtc,'2023-03-05T20:36:20.289Z');
 assert.equal(s[1].startUtc,s[0].endExclusiveUtc);
 assert.equal(s.reduce((sum,x)=>sum+x.elapsedMs,0),r.union.bOnly);
});

test('an unrelated solar boundary folds into one source span and a genuinely absent stretch stays visible',()=>{
 const stable=run('2023-03-06','2023-06-01'),r=row(stable);
 assert.deepEqual([r.events.length,r.sourceSpans.length],[3,2]);
 assert.equal(r.sourceSpans.reduce((n,x)=>n+x.elapsedMs,0),stable.checkedMs);
 assert.ok(r.sourceSpans.every((x,i)=>i===0||x.startUtc===r.sourceSpans[i-1].endExclusiveUtc));
 const gap=row(run('2024-01-20','2024-03-06'));
 assert.deepEqual(gap.sourceSpans.map(s=>s.status),['bOnly','neither','bOnly']);
 assert.equal(gap.sourceSpans[1].elapsedMs,gap.union.neither);
 const reversed=row(run('2024-01-20','2024-03-06',b,a));
 assert.deepEqual(reversed.sourceSpans.map(x=>x.origins.a),gap.sourceSpans.map(x=>x.origins.b));
});
