import test from 'node:test';
import assert from 'node:assert/strict';
import {dateWindowShareCopy,dateWindowSharePercent as format} from './date-window-share-copy.mjs';
test('Date window breakdown is complete in three languages and does not round small shares to zero or near-full shares to complete',()=>{
 assert.deepEqual(Object.keys(dateWindowShareCopy),['en','ko','ja']);
 for(const [locale,copy] of Object.entries(dateWindowShareCopy)){
  assert.deepEqual(Object.keys(copy),['title','language','scope','equal-checked-share','first-larger-share','second-larger-share','ordering-unresolved','range']);
  assert.match(copy.range,/\{min\}.*\{max\}/);
  assert.match(format(0,100000,locale),/^0/);
  assert.match(format(100000,100000,locale),/^100/);
  assert.match(format(1,100000,locale),/^</);
  assert.match(format(99999,100000,locale),/^>/);
 }
 assert.equal(format(1,0,'en'),null);
});
