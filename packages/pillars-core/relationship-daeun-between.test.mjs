import test from 'node:test';
import assert from 'node:assert/strict';
import {compareRelationshipTimingObservations as compare} from './relationship-analysis.mjs';
const zone='Asia/Seoul';
const a={birthDate:'1994-03-09',birthTime:'10:10',zone};
const b={birthDate:'1994-03-25',birthTime:'10:10',zone};
const at=date=>({date,time:'12:00',zone});
const rule={aPosition:'day',bPosition:'day',axis:'branch',ruleId:'half-combination'};
const direction={a:'reverse',b:'forward'};
const run=(first,second,daeunDirections=direction)=>compare(a,b,{...rule,first:at(first),second:at(second),daeunDirections});

test('two adjacent personal decade transitions keep their own date and evidence',()=>{
 const v=run('2024-07-05','2028-03-01').daeunBoundaries;
 assert.deepEqual(v.events,[
  {utc:'2025-04-05T16:06:41.317Z',changes:[{person:'a',kind:'changed-period',earlier:'Gap Ja',later:'Gye Hae'}]},
  {utc:'2027-11-20T07:43:22.101Z',changes:[{person:'b',kind:'changed-period',earlier:'Gyeong O',later:'Sin Mi'}]},
 ]);
 assert.equal(v.sides.a.orderSpan,1);
 assert.equal(v.sides.b.orderSpan,1);
});

test('coverage entry and departure are not transitions between two known pillars',()=>{
 const begin=run('1994-04-01','1998-03-01').daeunBoundaries;
 assert.deepEqual(begin.events.map(e=>e.changes[0].kind),['entered-coverage','entered-coverage']);
 assert.ok(begin.events.every(e=>e.changes[0].earlier===null));
 const end=run('2091-03-01','2098-03-01').daeunBoundaries;
 assert.deepEqual(end.events.map(e=>e.changes[0].kind),['left-coverage','left-coverage']);
 assert.ok(end.events.every(e=>e.changes[0].later===null));
});

test('multiple periods and an unchecked personal direction do not fabricate exact changes',()=>{
 const long=run('2004-03-18','2028-03-01').daeunBoundaries;
 assert.equal(long.sides.b.status,'multiple-periods-between');
 assert.equal(long.sides.b.orderSpan,3);
 assert.deepEqual(long.events,[]);
 const partial=run('2024-07-05','2028-03-01',{a:'reverse'}).daeunBoundaries;
 assert.deepEqual(partial.events.map(e=>e.changes[0].person),['a']);
 assert.equal(partial.sides.b.status,'withheld');
 assert.equal(partial.sides.b.later,'direction-not-selected');
});