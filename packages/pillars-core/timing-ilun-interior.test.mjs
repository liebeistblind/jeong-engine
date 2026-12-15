import test from 'node:test';
import assert from 'node:assert/strict';
import {comparePersonalTimingObservations as compare} from './timing-analysis.mjs';

const birth={birthDate:'1994-02-17',birthTime:'10:10',zone:'Asia/Seoul',dayRule:'midnight'};
const clock={date:'2010-11-07',zone:'America/St_Johns'};

test('equal day signs conceal an intervening rollback and re-entry in a short comparison',()=>{
 const r=compare(birth,{...clock,time:'00:00',fold:'earlier'},{...clock,time:'00:01',fold:'later'});
 assert.equal(r.layers.ilun.periodStatus,'same-signs');
 assert.equal(r.ilunBetween.status,'checked');
 assert.equal(r.ilunBetween.startPillar,'Sin Yu');
 assert.equal(r.ilunBetween.endPillar,'Sin Yu');
 assert.deepEqual(r.ilunBetween.events.map(({utc,before,after})=>[utc,before,after]),[
  ['2010-11-07T02:31:00.000Z','Sin Yu','Gyeong Sin'],['2010-11-07T03:30:00.000Z','Gyeong Sin','Sin Yu'],
 ]);
 assert.equal(compare({...birth,dayRule:'late-rat'},{...clock,time:'00:00',fold:'earlier'},
  {...clock,time:'00:01',fold:'later'}).ilunBetween.events.length,0);
});

test('explicit interval uses an excluded start and included end; default noon and long intervals stay withheld',()=>{
 const from={date:'2024-06-20',time:'00:00',zone:'Asia/Seoul'};
 const b={...from,date:'2024-06-21'};
 const x=compare(birth,from,b).ilunBetween;
 assert.equal(x.status,'checked');
 assert.deepEqual(x.events.map(({utc})=>utc),[x.endUtc]);
 assert.deepEqual(compare(birth,from,from).ilunBetween.events,[]);
 assert.equal(compare(birth,{...from,time:''},b).ilunBetween.reason,'observation-time-not-entered');
 assert.equal(compare(birth,from,{...b,date:'2024-06-25'}).ilunBetween.reason,'span-too-long');
});
