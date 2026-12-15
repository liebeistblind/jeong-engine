import assert from 'node:assert/strict';
import {test} from 'node:test';
import {relationshipTimingContext} from './relationship-analysis.mjs';

const zone='Asia/Seoul';
const birth=(birthDate,birthTime='10:10')=>({birthDate,birthTime,zone});
const first=birth('1994-03-09');
const base={aPosition:'year',bPosition:'month',axis:'branch',ruleId:'six-harmony',
 observation:{date:'2026-03-18',zone},daeunDirections:{a:'forward',b:'reverse'}};
const run=(b,options=base)=>relationshipTimingContext(first,b,options);

test('Two distinct Day Stems may give one observed hidden stem different roles in the same relation',()=>{
 const result=run(birth('1994-03-10'));
 const role=result.roleBetweenPeople.seun;
 assert.equal(role.slot,'principal');
 assert.equal(role.status,'same-relation-different-role');
 assert.deepEqual([role.a.anchor,role.b.anchor],['Gap','Eul']);
 assert.deepEqual([role.a.stem,role.b.stem],['Jeong','Jeong']);
 assert.deepEqual([role.a.role,role.b.role],['hurting-officer','eating-god']);
 assert.deepEqual([role.a.relation,role.b.relation],['day-generates-target','day-generates-target']);
});

test('The same role from two separate decades retains both leads, and missing direction withholds the joint result',()=>{
 const b=birth('1994-03-25'),r=run(b);
 const both=r.roleBetweenPeople.daeun;
 assert.equal(both.status,'same-role-different-basis');
 assert.deepEqual([both.a.anchor,both.b.anchor],['Gap','Gyeong']);
 assert.deepEqual([both.a.stem,both.b.stem],['Jeong','Gye']);
 assert.deepEqual([both.a.role,both.b.role],['hurting-officer','hurting-officer']);
 const reversed=relationshipTimingContext(b,first,{...base,aPosition:'month',bPosition:'year',daeunDirections:{a:'reverse',b:'forward'}});
 assert.deepEqual(reversed.roleBetweenPeople.daeun.a,both.b);
 assert.deepEqual(reversed.roleBetweenPeople.daeun.b,both.a);
 const one=run(b,{...base,daeunDirections:{a:'forward'}}).roleBetweenPeople.daeun;
 assert.equal(one.status,'withheld');
 assert.equal(one.a.role,'hurting-officer');
 assert.equal(one.b.role,null);
 assert.equal(one.b.availability,'period-unavailable');
});
