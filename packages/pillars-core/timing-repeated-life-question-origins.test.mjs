import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeTimingLayers} from './timing-analysis.mjs';

const zone='Asia/Seoul';
const birth={birthDate:'1994-03-09',birthTime:'10:10',zone};
const at=date=>({date,time:'12:00',zone});
const work=(date,options)=>analyzeTimingLayers(birth,at(date),options).lifeQuestions.find(row=>row.id==='career-transition');
const lead=date=>work(date).sharedOrigins.find(row=>row.stem==='Byeong'&&row.factor==='transferable-output');

test('repeated Timing evidence preserves hidden and visible placements across layers',()=>{
 const first=lead('2025-04-06'), second=lead('2025-04-07');
 assert.equal(first.roleId,'eating-god');
 assert.equal(second.roleId,first.roleId);
 assert.deepEqual(second.levels,['seun','ilun']);
 assert.deepEqual(first.origins,[
  {level:'seun',pillar:'Eul Sa',slot:'principal'},
  {level:'ilun',pillar:'Eul Sa',slot:'principal'},
 ]);
 assert.deepEqual(second.origins,[
  {level:'seun',pillar:'Eul Sa',slot:'principal'},
  {level:'ilun',pillar:'Byeong O',slot:'visible'},
 ]);
});

test('repeated check is still a check and excludes unavailable or reference decades',()=>{
 const when='2025-04-05';
 const read=options=>work(when,options).sharedOrigins.find(row=>row.stem==='Mu');
 const found=read();
 assert.equal(found.lane,'checks');
 assert.equal(found.factor,'resources-for-transition');
 assert.deepEqual(found.origins,[
  {level:'wolun',pillar:'Gyeong Jin',slot:'principal'},
  {level:'ilun',pillar:'Gap Jin',slot:'principal'},
 ]);
 assert.deepEqual(read({direction:'reverse',order:9}),read({direction:'reverse',order:2}));
});
