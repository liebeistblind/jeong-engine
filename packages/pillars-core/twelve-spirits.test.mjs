import {test} from 'node:test';
import assert from 'node:assert/strict';
import {chart,twelveSpiritFor,TWELVE_SPIRITS_PROFILE} from './index.mjs';
const ids=['jisal','nyeonsal','wolsal','mangshinsal','jangseongsal','banansal','yeokmasal','yukhaesal','hwagaesal','geopsal','jaesal','cheonsal'];
// Independent branch columns transcribed in Jisal-to-Cheonsal order.
const expected=[
 ['In O Sul','In Myo Jin Sa O Mi Sin Yu Sul Hae Ja Chuk'],
 ['Sin Ja Jin','Sin Yu Sul Hae Ja Chuk In Myo Jin Sa O Mi'],
 ['Sa Yu Chuk','Sa O Mi Sin Yu Sul Hae Ja Chuk In Myo Jin'],
 ['Hae Myo Mi','Hae Ja Chuk In Myo Jin Sa O Mi Sin Yu Sul'],
];
test('all 144 branch pairs match the four reference columns',()=>{
 assert.equal(TWELVE_SPIRITS_PROFILE,'kr-branch-markers@1');
 for(const [anchors, targets] of expected) for(const anchor of anchors.split(' ')){
  const markers=targets.split(' ').map(target=>twelveSpiritFor(anchor,target));
  assert.deepEqual(markers.map(x=>x.id),ids,anchor);
  assert.equal(markers[0].start,anchors.split(' ')[0]);
  assert.deepEqual(markers.map(x=>x.step),ids.map((_,i)=>i));
 }
 assert.throws(()=>twelveSpiritFor('constructor','Ja'),/known/);
});
test('publish two anchor views without guessing an uncertain hour or birth chart',()=>{
 const input={birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul'};
 const result=chart(input);
 assert.equal(result.twelveSpirits.defaultAnchor,'day');
 const {day,year}=result.twelveSpirits.views;
 assert.equal(day.anchor,'Myo');
 assert.equal(year.anchor,'Sul');
 assert.equal(day.byPillar.hour.id,'yeokmasal');
 assert.equal(year.byPillar.hour.id,'mangshinsal');
 assert.equal(day.byPillar.year.id,'cheonsal');
 assert.equal(year.byPillar.year.id,'hwagaesal');
 assert.equal(chart({...input,birthTime:''}).twelveSpirits.views.day.byPillar.hour,null);
 assert.equal(chart({...input,birthDate:'2024-02-04',birthTime:''}).twelveSpirits,null);
});
