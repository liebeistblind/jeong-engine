import test from 'node:test';
import assert from 'node:assert/strict';
import {compareRelationshipTimingObservations as compare} from './relationship-analysis.mjs';
const zone='Asia/Seoul',a={birthDate:'1994-03-09',birthTime:'10:10',zone},b={birthDate:'1994-03-25',birthTime:'10:10',zone};
const at=date=>({date,time:'12:00',zone});
const cue={aPosition:'day',bPosition:'day',axis:'branch',ruleId:'half-combination',daeunDirections:{a:'reverse',b:'forward'}};
const check=(from,to,options={})=>compare(a,b,{...cue,...options,first:at(from),second:at(to)}).daeunBoundaries;
test('duration groups exact repeats without counting a different partner sign or counting a shared span twice',()=>{
 const r=check('2004-03-18','2028-03-01');
 const checkedMs=Date.parse('2028-03-01T03:00:00.000Z')-Date.parse('2004-03-18T03:00:00.000Z');
 const bOnly=Date.parse(r.concurrent[5].endExclusiveUtc)-Date.parse(r.concurrent[4].startUtc);
 assert.deepEqual(r.exactCueElapsed,{checkedMs,buckets:{both:0,aOnly:0,bOnly,neither:checkedMs-bOnly}});
});
test('time outside shared modeled coverage is not classified as time with no repeat',()=>{
 const r=check('1994-04-01','1998-03-01');
 assert.ok(r.concurrentCoverage.observedMs>r.exactCueElapsed.checkedMs);
 assert.deepEqual(r.exactCueElapsed,{checkedMs:r.concurrentCoverage.coveredMs,buckets:{
  both:0,aOnly:0,bOnly:0,neither:r.concurrentCoverage.coveredMs}});
 assert.equal(check('2004-03-18','2028-03-01',{daeunDirections:{a:'reverse'}}).exactCueElapsed,undefined);
});
test('an exact match on both charts occupies the duration once, not twice',()=>{
 const birth={...a,birthDate:'1994-03-02'};
 const r=compare(birth,birth,{...cue,ruleId:'self-punishment',
  daeunDirections:{a:'forward',b:'forward'},first:at('2005-07-01'),second:at('2086-03-01')}).daeunBoundaries;
 assert.equal(r.exactCueElapsed.buckets.both,315569520000);
 assert.equal(r.exactCueElapsed.buckets.aOnly,0);
 assert.equal(r.exactCueElapsed.buckets.bOnly,0);
 assert.equal(Object.values(r.exactCueElapsed.buckets).reduce((s,n)=>s+n,0),r.exactCueElapsed.checkedMs);
});
