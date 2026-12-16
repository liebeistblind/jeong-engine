import test from 'node:test';
import assert from 'node:assert/strict';
import {compareRelationshipTimingObservations as compare} from './relationship-analysis.mjs';
const zone='Asia/Seoul',a={birthDate:'1994-03-18',birthTime:'10:10',zone},b={birthDate:'1994-03-24',birthTime:'10:10',zone};
const cue={axis:'branch',aPosition:'day',bPosition:'day',ruleId:'six-clash'},at=date=>({date,time:'12:00',zone});
const first=at('2024-01-20'),middle=at('2024-02-15'),second=at('2024-03-06');
const run=(contextLens,left=first,right=second,A=a,B=b)=>compare(A,B,{...cue,contextLens,first:left,second:right}).solarIntervals;
const find=(v,id)=>v.context.blocks.flatMap(x=>x.rows).find(x=>x.rule.id===id);

test('elapsed relationship evidence follows the selected context, not the manually opened cue alone',()=>{
 const bond=run('partners'),work=run('collaboration');
 assert.equal(bond.checkedMs,work.checkedMs);
 assert.deepEqual(bond.totals,work.totals);
 const r=find(bond,'six-clash'),w=find(work,'stem-clash');
 assert.deepEqual([r.aPosition,r.bPosition,r.axis],['day','day','branch']);
 assert.deepEqual([w.aPosition,w.bPosition,w.axis],['day','month','stem']);
 assert.equal(find(work,'six-clash'),undefined);
 assert.ok(r.union.bOnly>w.union.bOnly);
 assert.ok(w.union.aOnly>0);
 assert.equal(Object.values(r.union).reduce((a,b)=>a+b,0),bond.checkedMs);
});

test('union lengths are conserved across a split and never add overlapping solar horizons',()=>{
 const view=run('partners'),all=find(view,'six-clash');
 const parts=[run('partners',first,middle),run('partners',middle,second)].map(x=>find(x,'six-clash'));
 for(const bucket of Object.keys(all.union))assert.equal(parts[0].union[bucket]+parts[1].union[bucket],all.union[bucket]);
 const shared=run('partners',at('2023-03-01'),at('2023-04-01'));
 const union=find(shared,'six-clash');
 assert.ok(union.events.some(event=>event.origins.b.join(',')==='seun,wolun'));
 assert.equal(union.union.bOnly,31*86400000);
 assert.ok(union.union.bOnly<shared.totals.seun.bOnly+shared.totals.wolun.bOnly);
 assert.equal(all.events.reduce((n,event)=>n+event.elapsedMs,0),view.checkedMs);
});

test('unavailable observation clock and unresolved Hour do not become checked negatives',()=>{
 const partial=run('partners',first,second,a,{...b,birthTime:''});
 const space=partial.context.blocks.find(x=>x.id==='personal-space');
 assert.equal(space.unconfirmed,1);
 const unavailable=run('partners',first,{...second,time:''});
 assert.notEqual(unavailable.status,'checked');
 assert.equal(unavailable.context,undefined);
});

test('swapping two fully known charts swaps the solo intervals, not their shared duration',()=>{
 const original=find(run('partners'),'six-clash');
 const reversed=find(run('partners',first,second,b,a),'six-clash');
 assert.deepEqual([reversed.left,reversed.right],[original.right,original.left]);
 assert.deepEqual(reversed.union,{aOnly:original.union.bOnly,bOnly:original.union.aOnly,both:original.union.both,neither:original.union.neither});
 assert.deepEqual(reversed.events.map(x=>[x.startUtc,x.endExclusiveUtc,x.origins.a,x.origins.b]),original.events.map(x=>[x.startUtc,x.endExclusiveUtc,x.origins.b,x.origins.a]));
});
