import assert from 'node:assert/strict';
import {test} from 'node:test';
import {relationshipNatalCuePossibilities as possible} from './relationship-analysis.mjs';
const b={birthDate:'1994-05-10',zone:'Asia/Seoul',dayRule:'midnight'};
const cue={position:'day',axis:'branch',sign:'Sin',counterpart:'Sa',ruleId:'six-harmony'};

test('An exact natal pair can have a known Month and two different possibilities for Hour',()=>{
 const partial=possible(b,cue);
 assert.equal(partial.status,'conditional');
 assert.deepEqual(partial.verified,['month']);
 assert.deepEqual(partial.unchecked,['hour']);
 assert.deepEqual(partial.additional,[[],['hour']]);
 const timed=possible({...b,birthTime:'10:10'},cue);
 assert.equal(timed.status,'confirmed');
 assert.deepEqual(timed.verified,['month','hour']);
 assert.deepEqual(timed.additional,[]);
});

test('The function requires a confirmed anchor and a real supported pair, and refuses a changed clock basis',()=>{
 const unresolved=possible(b,{...cue,position:'hour',sign:'Sa',counterpart:'Sin'});
 assert.equal(unresolved.status,'anchor-not-confirmed');
 assert.deepEqual(unresolved.additional,[]);
 assert.throws(()=>possible(b,{...cue,ruleId:'half-combination'}),/supported structural rule/);
 const incompatible=possible({...b,birthLongitude:0},cue);
 assert.equal(incompatible.status,'withheld');
 assert.equal(incompatible.blockers[0].reason,'confirmed-signs-would-change');
 assert.deepEqual(incompatible.additional,[]);
});
