import test from 'node:test';
import assert from 'node:assert/strict';
import {dateWindowShareCopy,dateWindowSharePercent as format,pairedDateWindowShareLabels as pairLabels} from './date-window-share-copy.mjs';
test('Date window breakdown is complete in three languages and does not round small shares to zero or near-full shares to complete',()=>{
 assert.deepEqual(Object.keys(dateWindowShareCopy),['en','ko','ja']);
 for(const [locale,copy] of Object.entries(dateWindowShareCopy)){
  assert.deepEqual(Object.keys(copy),['title','scope','equal-checked-share','first-larger-share','second-larger-share','ordering-unresolved','range']);
  assert.match(copy.range,/\{min\}.*\{max\}/);
  assert.match(format(0,100000,locale),/^0/);
  assert.match(format(100000,100000,locale),/^100/);
  assert.match(format(1,100000,locale),/^</);
  assert.match(format(99999,100000,locale),/^>/);
 }
 assert.equal(format(1,0,'en'),null);
});


test('Only display extra percentage digits when a real order would look like a tie',()=>{
 for(const locale of ['en','ko','ja']){
  const a={firstMs:86400000,secondMs:90000000,order:'second'};
  const windows={firstWindowMs:86460000,secondWindowMs:90060000};
  assert.equal(format(a.firstMs,windows.firstWindowMs,locale),'99.93%');
  assert.equal(format(a.secondMs,windows.secondWindowMs,locale),'99.93%');
  assert.deepEqual(pairLabels(a,windows,locale),{first:'99.931%',second:'99.933%',precision:3,sameDisplay:false});
  const changed=pairLabels({firstMs:a.secondMs,secondMs:a.firstMs,order:'first'},
   {firstWindowMs:windows.secondWindowMs,secondWindowMs:windows.firstWindowMs},locale);
  assert.deepEqual(changed,{first:'99.933%',second:'99.931%',precision:3,sameDisplay:false});
  assert.deepEqual(pairLabels({firstMs:2,secondMs:1,order:'equal'},{firstWindowMs:4,secondWindowMs:2},locale),
   {first:'50%',second:'50%',precision:2,sameDisplay:false});
  assert.deepEqual(pairLabels({firstMs:0,secondMs:0,order:'equal'},windows,locale),
   {first:'0%',second:'0%',precision:2,sameDisplay:false});
  assert.equal(pairLabels({firstMs:null,secondMs:1,order:'unresolved'},windows,locale).first,null);
  assert.equal(pairLabels({firstMs:1,secondMs:2,order:'second'},{firstWindowMs:1e10,secondWindowMs:1e10},locale).sameDisplay,true);
 }
});
