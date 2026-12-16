import test from 'node:test';
import assert from 'node:assert/strict';
import {compareRelationshipTimingObservations as compare} from './relationship-analysis.mjs';
const zone='Asia/Seoul',a={birthDate:'1994-03-09',birthTime:'10:10',zone},b={birthDate:'1994-03-25',birthTime:'10:10',zone};
const at=date=>({date,time:'12:00',zone});
const run=(begin,finish,daeunDirections={a:'reverse',b:'forward'})=>compare(a,b,{
 aPosition:'day',bPosition:'day',axis:'branch',ruleId:'half-combination',first:at(begin),second:at(finish),daeunDirections,
}).daeunBoundaries;
test('different verified boundaries produce three actual paired decades including the in-between pair',()=>{
 const r=run('2024-07-05','2028-03-01');
 assert.deepEqual(r.concurrent.map(x=>[x.periods.a.pillar,x.periods.b.pillar]),[
  ['Gap Ja','Gyeong O'],['Gye Hae','Gyeong O'],['Gye Hae','Sin Mi'],
 ]);
 assert.equal(r.concurrent[1].startUtc,r.events[0].utc);
 assert.equal(r.concurrent[1].endExclusiveUtc,r.events[1].utc);
 assert.equal(r.concurrent.reduce((ms,r)=>ms+r.elapsedMs,0),Date.parse('2028-03-01T03:00:00Z')-Date.parse('2024-07-05T03:00:00Z'));
});
test('a long shared interval covers each actual transition without inventing extra pairs',()=>{
 const r=run('2004-03-18','2028-03-01');
 assert.deepEqual(r.concurrent.map(x=>[x.periods.a.order,x.periods.b.order]),[[1,1],[2,1],[2,2],[3,2],[3,3],[4,3],[4,4]]);
 assert.equal(run('2024-07-05','2028-03-01',{a:'reverse'}).concurrent,undefined);
 const held=run('2024-07-05','2024-07-06');
 assert.deepEqual(held.events,[]);
 assert.deepEqual(held.concurrent.map(x=>[x.periods.a.pillar,x.periods.b.pillar,x.elapsedMs]),[['Gap Ja','Gyeong O',86400000]]);
});

test('shared coverage starts only after the second verified first decade',()=>{
 const r=run('1994-04-01','1998-03-01');
 assert.deepEqual(r.events.map(event=>[event.changes[0].person,event.changes[0].kind]),
  [['a','entered-coverage'],['b','entered-coverage']]);
 assert.equal(r.concurrent.length,1);
 assert.equal(r.concurrent[0].startUtc,r.events[1].utc);
 assert.deepEqual(r.concurrent[0].periods,{a:{order:1,pillar:'Byeong In'},b:{order:1,pillar:'Mu Jin'}});
 assert.equal(r.concurrentCoverage.status,'partial-modeled-coverage');
 assert.equal(r.concurrentCoverage.coveredMs,r.concurrent[0].elapsedMs);
 assert.ok(r.concurrentCoverage.observedMs>r.concurrentCoverage.coveredMs);
 assert.equal(run('1994-04-01','1996-01-01').concurrent,undefined);
});
test('shared coverage stops at the first verified end; an unchecked side is still withheld',()=>{
 const r=run('2090-01-01','2099-01-01');
 assert.deepEqual(r.events.map(event=>[event.changes[0].person,event.changes[0].kind]),
  [['a','left-coverage'],['b','left-coverage']]);
 assert.equal(r.concurrent.length,1);
 assert.equal(r.concurrent[0].endExclusiveUtc,r.events[0].utc);
 assert.equal(r.concurrent[0].periods.a.order,10);
 assert.equal(r.concurrent[0].periods.b.order,10);
 assert.equal(r.concurrentCoverage.coveredMs,r.concurrent[0].elapsedMs);
 assert.equal(run('2086-01-01','2099-01-01').concurrent,undefined);
});
