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

test('simultaneous exact solar evidence can come from different scales',()=>{
 const r=row(run('2005-03-01','2005-09-01'));
 assert.deepEqual(r.simultaneousScales,{sharedMs:0,disjointMs:2609349478});
 assert.equal(r.union.both,2609349478);
 const both=r.sourceSpans.filter(span=>span.status==='both');
 assert.equal(both.length,1);
 assert.deepEqual(both[0].origins,{a:['seun'],b:['wolun']});
 assert.deepEqual(both[0].sharedLevels,[]);
 assert.equal(both[0].startUtc,'2005-03-05T11:45:12.781Z');
 assert.equal(both[0].endExclusiveUtc,'2005-04-04T16:34:22.259Z');
 const reverse=row(run('2005-03-01','2005-09-01',b,a));
 assert.deepEqual(reverse.simultaneousScales,r.simultaneousScales);
 assert.deepEqual(reverse.sourceSpans.find(span=>span.status==='both').origins,{a:['wolun'],b:['seun']});
 const absent=row(run('2024-01-20','2024-03-06'));
 assert.deepEqual(absent.simultaneousScales,{sharedMs:0,disjointMs:0});
 assert.equal(absent.union.both,0);
});

test('several shared solar scales do not multiply a simultaneous exact interval',()=>{
 const [x,y]=['1994-03-02','1994-03-14'].map(birthDate=>({birthDate,birthTime:'10:10',zone}));
 const v=compare(x,y,{axis:'branch',aPosition:'day',bPosition:'day',ruleId:'self-punishment',
  contextLens:'partners',first:at('2007-10-01'),second:at('2007-12-31')}).solarIntervals;
 const r=v.context.blocks.flatMap(b=>b.rows).find(r=>r.rule.id==='self-punishment'&&r.aPosition==='day'&&r.bPosition==='day');
 assert.equal(r.union.both,91*86400000);
 assert.deepEqual(r.simultaneousScales,{sharedMs:r.union.both,disjointMs:0});
 assert.deepEqual(r.sourceSpans.map(span=>span.sharedLevels),[['seun'],['seun','wolun'],['seun']]);
 assert.equal(r.sourceSpans.reduce((sum,span)=>sum+span.elapsedMs,0),r.union.both);
});
