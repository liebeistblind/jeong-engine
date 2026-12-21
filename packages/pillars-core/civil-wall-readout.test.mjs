import test from 'node:test';
import assert from 'node:assert/strict';
import {civilWallMilliseconds} from './civil-wall-readout.mjs';
import {utcOptions,civilClockAt} from './index.mjs';
test('compact readouts keep UK day/month order, seconds and spacing',()=>{
 for(const separator of [' ', ', ', ' at ', '\u202f']){
  const text='04/02/2027'+separator+'01:47:05';
  assert.equal(civilWallMilliseconds({format:()=>text,formatToParts:()=>assert.fail('expected compact fields')},0),Date.UTC(2027,1,4,1,47,5));
 }
});
test('an unfamiliar format uses semantic fields, not a guess about day/month order',()=>{
 const fields=[{type:'year',value:'1954'},{type:'literal',value:'年'},{type:'month',value:'03'},
  {type:'day',value:'20'},{type:'hour',value:'23'},{type:'minute',value:'30'},{type:'second',value:'17'}];
 assert.equal(civilWallMilliseconds({format:()=> '1954年03月20日 23:30:17',formatToParts:()=>fields},0),Date.UTC(1954,2,20,23,30,17));
});
test('legacy second offsets and two occurrences are preserved in actual calendar use',()=>{
 const early=utcOptions('1905-01-07','00:00','Asia/Seoul');
 assert.equal(early.length,1);
 const view=civilClockAt(early[0],'Asia/Seoul');
 assert.equal(view.time,'00:00:00');
 assert.equal(view.offsetSeconds,30472);
 const pair=utcOptions('2024-04-07','01:45','Australia/Lord_Howe');
 assert.equal(pair.length,2);
 assert.equal(pair[1]-pair[0],30*60000);
 assert.deepEqual(pair.map(x=>civilClockAt(x,'Australia/Lord_Howe').offsetSeconds),[39600,37800]);
});
