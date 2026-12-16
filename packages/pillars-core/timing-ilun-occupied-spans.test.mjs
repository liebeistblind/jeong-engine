import test from 'node:test';
import assert from 'node:assert/strict';
import {comparePersonalTimingObservations as compare} from './timing-analysis.mjs';
import {tenGodFor} from './index.mjs';
const birth={birthDate:'1994-02-17',birthTime:'10:10',zone:'Asia/Seoul',dayRule:'midnight'};
const stJohn={date:'2010-11-07',zone:'America/St_Johns'};
const a={...stJohn,time:'00:00',fold:'earlier'},b={...stJohn,time:'00:01',fold:'later'};
test('an intervening different pillar carries only its own exact elapsed time and two natal roles',()=>{
 const {occupied}=compare(birth,a,b).ilunBetween;
 assert.equal(occupied.roleStatus,'confirmed-day-stem');
 assert.deepEqual(occupied.segments.map(({pillar,elapsedMs})=>[pillar,elapsedMs]),
  [['Sin Yu',60000],['Gyeong Sin',3540000],['Sin Yu',60000]]);
 const middle=occupied.segments[1];
 assert.equal(middle.startUtc,'2010-11-07T02:31:00.000Z');
 assert.equal(middle.endExclusiveUtc,'2010-11-07T03:30:00.000Z');
 assert.equal(middle.visible.stem,'Gyeong');
 assert.equal(middle.principal.stem,'Gyeong');
 assert.equal(middle.visible.id,tenGodFor(occupied.dayStem,'Gyeong').id);
 assert.deepEqual(occupied.segments[0].visible,occupied.segments[2].visible);
 assert.equal(occupied.segments.reduce((n,r)=>n+r.elapsedMs,0),Date.parse('2010-11-07T03:31:00Z')-Date.parse('2010-11-07T02:30:00Z'));
});
test('a switch right on the endpoint enters the second snapshot without adding elapsed time',()=>{
 const start={date:'2024-06-20',time:'23:00',zone:'Asia/Seoul'},end={...start,date:'2024-06-21',time:'00:00'};
 const r=compare(birth,start,end).ilunBetween;
 assert.equal(r.events.length,1);
 assert.equal(r.occupied.segments.length,1);
 assert.equal(r.occupied.segments[0].pillar,r.startPillar);
 assert.notEqual(r.occupied.segments[0].pillar,r.endPillar);
 assert.equal(r.occupied.segments[0].elapsedMs,3600000);
 assert.deepEqual(compare(birth,start,start).ilunBetween.occupied.segments,[]);
});
test('unknown natal Day Stem withholds roles, not an independently observed day interval',()=>{
 const r=compare({...birth,birthTime:'',dayRule:'late-rat'},a,b).ilunBetween;
 assert.equal(r.status,'checked');
 assert.equal(r.occupied.roleStatus,'ambiguous-day-stem');
 assert.equal(r.occupied.dayStem,null);
 assert.ok(r.occupied.segments.length);
 assert.ok(r.occupied.segments.every(row=>!row.visible&&!row.principal));
 assert.equal(compare(birth,a,{...b,time:''}).ilunBetween.occupied,undefined);
});
