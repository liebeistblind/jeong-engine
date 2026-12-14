import test from 'node:test';
import assert from 'node:assert/strict';
import {todayIlunAt} from './index.mjs';

test('The same instant can give different local-noon Ilun dates across the leap-day boundary',()=>{
 const now=Date.parse('2024-03-01T00:30:00Z');
 const east=todayIlunAt(now,{zone:'Asia/Seoul'});
 const west=todayIlunAt(now,{zone:'America/New_York'});
 assert.deepEqual([east.date,east.time,east.timeMode],['2024-03-01','12:00','local-noon']);
 assert.deepEqual([west.date,west.time,west.timeMode],['2024-02-29','12:00','local-noon']);
 assert.notEqual(east.pillar.pillar,west.pillar.pillar);
});

test('Today’s Ilun does not require its date to fit the annual and lunar-calendar ranges',()=>{
 const first=todayIlunAt(Date.parse('1901-01-01T02:00:00Z'),{zone:'Asia/Seoul'});
 assert.equal(first.date,'1901-01-01');
 assert.ok(first.pillar.pillar);
 const late=todayIlunAt(Date.parse('2099-12-30T23:00:00Z'),{zone:'Asia/Seoul',dayRule:'late-rat'});
 assert.equal(late.date,'2099-12-31');
 assert.equal(late.dayRule,'late-rat');
 assert.throws(()=>todayIlunAt(Date.parse('1901-01-01T02:00:00Z'),{zone:'America/New_York'}),/1901 through 2099/);
});
