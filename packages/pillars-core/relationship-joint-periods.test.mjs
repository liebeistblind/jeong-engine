import test from 'node:test';
import assert from 'node:assert/strict';
import {compareRelationshipTimingObservations as compare} from './relationship-analysis.mjs';
const zone='Asia/Seoul',born=(birthDate,birthTime='10:10')=>({birthDate,birthTime,zone});
const at=(date,time='12:00')=>({date,time,zone});
const a=born('1994-03-09'),b=born('1994-03-25');
const cue={aPosition:'day',bPosition:'day',axis:'branch',ruleId:'half-combination',daeunDirections:{a:'reverse',b:'forward'}};
const run=(first,second,options={})=>compare(a,b,{...cue,...options,first:at(first),second:at(second)});
const utc=date=>Date.parse(date);

test('a month on Chart A and an already active decade on Chart B overlap only until the earlier cutoff',()=>{
 const x=run('2027-10-15','2028-03-01').jointPeriodEvidence;
 assert.deepEqual(x.spans.map(s=>[s.endExclusiveUtc,s.kind,s.origins]),[
  ['2027-11-07T15:38:35.026Z','both',{a:['wolun'],b:['daeun']}],
  ['2027-11-20T07:43:22.101Z','bOnly',{a:[],b:['daeun']}],
  ['2028-03-01T03:00:00.000Z','neither',{a:[],b:[]}],
 ]);
 assert.equal(x.buckets.both,utc(x.spans[0].endExclusiveUtc)-utc(x.startUtc));
 assert.equal(x.checkedMs,utc(x.endUtc)-utc(x.startUtc));
 assert.equal(x.uncheckedMs,0);
 assert.equal(Object.values(x.buckets).reduce((s,n)=>s+n,0),x.checkedMs);
 const y=compare(b,a,{...cue,daeunDirections:{a:'forward',b:'reverse'},first:at('2027-10-15'),second:at('2028-03-01')}).jointPeriodEvidence;
 assert.equal(x.buckets.bOnly,y.buckets.aOnly);
 assert.equal(x.buckets.both,y.buckets.both);
});
test('coexisting solar and decade roles on the same chart occupy each checked instant once',()=>{
 const x=run('2027-06-01','2027-07-20').jointPeriodEvidence;
 assert.deepEqual(x.spans.map(s=>[s.kind,s.origins.b]),[
  ['bOnly',['daeun']],['bOnly',['daeun','wolun']],['bOnly',['daeun']],
 ]);
 assert.equal(x.buckets.bOnly,x.checkedMs);
 assert.equal(x.checkedMs,49*86400000);
});
test('the unchecked portion before both people enter the model is not counted as neither',()=>{
 const r=run('1997-01-01','1998-01-01'),x=r.jointPeriodEvidence;
 assert.equal(x.checkedMs,r.daeunBoundaries.concurrentCoverage.coveredMs);
 assert.equal(x.uncheckedMs,31536000000-x.checkedMs);
 assert.equal(Object.values(x.buckets).reduce((s,n)=>s+n,0),x.checkedMs);
 assert.equal(run('1996-01-01','1997-01-01').jointPeriodEvidence,null);
});
test('no clock or skipped decade does not invent a fully checked absence',()=>{
 assert.equal(run('2027-10-15','2028-03-01',{daeunDirections:{a:'reverse'}}).jointPeriodEvidence,null);
 const x=compare(a,b,{...cue,first:at('2027-10-15',''),second:at('2028-03-01')});
 assert.equal(x.jointPeriodEvidence,null);
 assert.equal(x.solarIntervals.status,'withheld');
});
