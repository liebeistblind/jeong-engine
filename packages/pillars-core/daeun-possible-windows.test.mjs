import assert from 'node:assert/strict';
import {test} from 'node:test';
import {analyzeTimingLayers} from './timing-analysis.mjs';
import {daeunObservationPossibilities,timingAt} from './index.mjs';
const zone='Asia/Seoul';
const asPair=({startUtc,endExclusiveUtc})=>({startUtc,endExclusiveUtc});
function delimited(birthDate,date,direction){
 const birth={birthDate,zone},observation={date,time:'12:00'};
 const at=timingAt({...observation,zone}).observationUtc;
 const combos=daeunObservationPossibilities(birth,at,direction);
 const witness=birthTime=>asPair(analyzeTimingLayers({...birth,birthTime},observation,{direction,order:1}).layers.daeun.observationWindow);
 return {at,rows:combos.options,witness};
}
test('Forward and Reverse preserve the actual paired limits rather than swapping ends',()=>{
 const a=delimited('1998-03-18','2024-07-18','forward');
 assert.equal(a.rows[0].order,3);
 assert.deepEqual(a.rows[0].windowLimits,{
  earliest:{startUtc:'2023-12-31T15:22:57.861Z',endExclusiveUtc:'2033-12-31T01:34:57.861Z'},
  latest:{startUtc:'2024-04-30T07:18:37.011Z',endExclusiveUtc:'2034-04-30T17:30:37.011Z'},
 });
 assert.deepEqual(a.rows[0].windowLimits.earliest,a.witness('23:59'));
 assert.deepEqual(a.rows[0].windowLimits.latest,a.witness('00:00'));
 const b=delimited('1987-03-18','2024-07-18','reverse');
 assert.equal(b.rows[0].order,4);
 assert.deepEqual(b.rows[0].windowLimits.earliest,b.witness('00:00'));
 assert.deepEqual(b.rows[0].windowLimits.latest,b.witness('23:59'));
});
test('Each active row uses only windows that really include the selected instant',()=>{
 const c=delimited('1998-03-18','2024-03-10','forward');
 assert.deepEqual(c.rows.map(x=>x.order),[2,3]);
 assert.deepEqual(c.rows[0].windowLimits.earliest,c.witness('10:10'));
 assert.deepEqual(c.rows[1].windowLimits.latest,c.witness('10:11'));
 for(const row of c.rows) for(const range of Object.values(row.windowLimits)){
  assert.ok(range.startUtc<=c.at&&c.at<range.endExclusiveUtc);
 }
 const before=delimited('1998-03-18','1998-03-18','forward');
 assert.deepEqual(before.rows.map(x=>x.status),['before-birth','before-first']);
 assert.ok(before.rows.every(x=>x.windowLimits===null));
});
