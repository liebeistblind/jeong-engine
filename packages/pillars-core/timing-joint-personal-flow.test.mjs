import test from 'node:test';
import assert from 'node:assert/strict';
import {comparePersonalTimingObservations as compare} from './timing-analysis.mjs';
const zone='Asia/Seoul',birth={birthDate:'1994-03-09',birthTime:'10:10',zone};
const at=(date,time)=>({date,time,zone});
const first=at('2025-04-04','01:00'),later=at('2025-04-06','18:00');
const run=(options={direction:'reverse'},a=first,b=later)=>compare(birth,a,b,options);

test('short observations separate the decade, solar month and two civil day cutovers',()=>{
 const result=run({direction:'reverse',order:9});
 const data=result.jointPersonalPath;
 assert.deepEqual(data.events.map(({levels})=>levels),[['wolun'],['ilun'],['ilun'],['daeun']]);
 assert.deepEqual(data.spans.map(({daeun})=>daeun.order),[3,3,3,3,4]);
 assert.deepEqual(data.spans.map(({ilun})=>ilun),['Gye Myo','Gye Myo','Gap Jin','Eul Sa','Eul Sa']);
 assert.deepEqual(new Set(data.spans.map(s=>s.seun)),new Set(['Eul Sa']));
 assert.equal(data.spans.reduce((sum,row)=>sum+row.elapsedMs,0),65*3600000);
 assert.equal(data.spans[1].roles.ilun.visible.id,'direct-resource');
 assert.equal(data.spans[2].roles.ilun.visible.id,'peer');
 assert.deepEqual(data,run({direction:'reverse',order:2}).jointPersonalPath);
});

test('Ipchun remains one event for two long levels while the actual decade is held',()=>{
 const result=run({direction:'reverse'},at('2024-02-03','23:00'),at('2024-02-04','23:00'));
 assert.equal(result.jointLongPath,null);
 assert.deepEqual(result.jointPersonalPath.events.map(row=>[row.utc,row.levels]),[
  ['2024-02-03T15:00:00.000Z',['ilun']],
  ['2024-02-04T08:26:49.630Z',['seun','wolun']],
 ]);
 assert.deepEqual(result.jointPersonalPath.spans.map(s=>s.daeun.order),[3,3,3]);
});

test('terminal Ilun, blank clocks and omitted decades do not allocate extra elapsed time',()=>{
 const data=run({direction:'reverse'},first,at('2025-04-05','00:00')).jointPersonalPath;
 assert.deepEqual(data.events.at(-1),{utc:'2025-04-04T15:00:00.000Z',levels:['ilun'],terminal:true});
 assert.deepEqual(data.spans.map(s=>s.ilun),['Gye Myo','Gye Myo']);
 assert.equal(run({}).jointPersonalPath,null);
 assert.equal(run({direction:'reverse'},first,at('2025-04-06','')).jointPersonalPath,null);
 assert.equal(run({direction:'reverse'},first,at('2025-04-08','18:00')).jointPersonalPath,null);
});
