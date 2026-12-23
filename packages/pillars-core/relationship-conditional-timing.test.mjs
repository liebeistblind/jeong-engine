import assert from 'node:assert/strict';
import test from 'node:test';
import {compareConditionalRelationshipTiming} from './relationship-analysis.mjs';

const zone='Asia/Seoul',dayRule='late-rat',lens='partners-commitment',hour=3600000;
const a={birthDate:'1994-02-12',birthTime:'10:10',zone,dayRule};
const b={...a,birthDate:'1994-11-18'};
const withoutClock=birth=>({...birth,birthTime:''});
const clock=(date,time='12:00')=>({date,time,zone,dayRule});
const args={first:clock('2028-02-13'),second:clock('2028-02-15'),lens};
const summary=result=>result.patterns.map(({cases,totals})=>[cases,totals['both-same-pair']/hour,totals['both-different-pairs']/hour,
 totals['a-only']/hour,totals['b-only']/hour]).sort((a,b)=>b[0]-a[0]);

test('counts feasible whole charts without crossing a scenario between the dates',()=>{
 const ones=compareConditionalRelationshipTiming(withoutClock(a),b,args);
 assert.equal(ones.status,'conditional-patterns');
 assert.deepEqual(ones.counts,{a:13,b:1});
 assert.equal(ones.cases,13);
 assert.equal(ones.elapsedMs,48*hour);
 assert.deepEqual(ones.scales,['seun','wolun','ilun']);
 assert.equal(ones.daeun,'not-evaluated');
 assert.deepEqual(summary(ones),[[12,24,24,0,0],[1,0,0,0,48]]);
 const mixed=ones.patterns.find(p=>p.cases===12);
 assert.ok(mixed.distinctTraces>1,'Separately preserve known position contrasts inside the duration totals');
 assert.equal(mixed.witnesses.length,2);
 for(const {a,b,intervals} of mixed.witnesses){
  assert.equal(a.split('/').length,4);assert.equal(b.split('/').length,4);
  assert.deepEqual(intervals.map(row=>row.elapsedMs/hour),[11,24,13]);
  assert.equal(intervals.filter(row=>row.state==='both-same-pair').length,1);
 }
});

test('matching duration totals expose distinct common-evidence examples without mixing candidate charts',()=>{
 const v=compareConditionalRelationshipTiming(withoutClock(a),b,args);
 const [withShared,withoutShared]=v.patterns;
 const coordinates=({axis,aPosition,bPosition,left,right})=>[axis,aPosition,bPosition,left,right].join(':');
 assert.equal(withShared.cases,12);
 assert.equal(withShared.distinctSharedTraces,2);
 assert.deepEqual(withShared.sharedWitnesses.map(rows=>rows.map(r=>[
  r.startUtc,r.endExclusiveUtc,r.pairs.map(coordinates),
 ])),[
  [['2028-02-13T14:00:00.000Z','2028-02-14T14:00:00.000Z',['branch:day:day:Sa:Sin']]],
  [['2028-02-13T14:00:00.000Z','2028-02-14T14:00:00.000Z',['branch:day:day:Sa:Sin','branch:hour:day:Sa:Sin']]],
 ]);
 assert.equal(withoutShared.distinctSharedTraces,0);
 assert.deepEqual(withoutShared.sharedWitnesses,[]);
 const both=compareConditionalRelationshipTiming(withoutClock(a),withoutClock(b),args).patterns[0];
 assert.equal(both.distinctSharedTraces,4);
 assert.equal(both.sharedWitnesses.length,2);
 assert.ok(!both.sharedWitnesses[0].some(row=>row.pairs.some(p=>p.aPosition==='hour'||p.bPosition==='hour')));
});

test('enumerates 169 chart pairs and swaps the known one-sided direction exactly',()=>{
 const ia=withoutClock(a),ib=withoutClock(b);
 const both=compareConditionalRelationshipTiming(ia,ib,args);
 assert.equal(both.cases,169);
 assert.deepEqual(summary(both),[[144,24,24,0,0],[25,0,0,0,48]]);
 assert.deepEqual(summary(compareConditionalRelationshipTiming(ib,ia,args)),[[144,24,24,0,0],[25,0,0,48,0]]);
 for(const p of both.patterns){
  assert.equal(Object.values(p.totals).reduce((sum,ms)=>sum+ms,0),both.elapsedMs);
  assert.equal(p.totals.unresolved,0);
 }
});

test('holds the result on missing observation time or mismatched clocks and leaves confirmed readings alone',()=>{
 const run=(first=args.first,second=args.second)=>compareConditionalRelationshipTiming(withoutClock(a),b,{first,second,lens});
 assert.equal(compareConditionalRelationshipTiming(a,b,args).status,'already-checked');
 assert.equal(run({...args.first,time:''}).reason,'observation-time-not-entered');
 assert.equal(run(args.first,clock('2028-02-17')).reason,'span-too-long');
 assert.equal(run(args.first,args.first).reason,'no-elapsed-time');
 assert.throws(()=>run(args.second,args.first),/earlier observation/);
 assert.throws(()=>run(args.first,{...args.second,dayRule:'midnight'}),/same observation time zone/);
});

test('compares the question without requiring a particular cue or ignoring actual elapsed DST hours',()=>{
 const first={date:'2024-03-09',time:'12:00',zone:'America/New_York'};
 const second={...first,date:'2024-03-11'};
 const view=compareConditionalRelationshipTiming(withoutClock(a),b,{first,second,lens:'communication'});
 assert.match(view.status,/pattern/);
 assert.equal(view.elapsedMs,47*hour);
 assert.equal(view.patterns.reduce((n,p)=>n+p.cases,0),13);
 for(const p of view.patterns)assert.equal(Object.values(p.totals).reduce((n,x)=>n+x,0),view.elapsedMs);
});
