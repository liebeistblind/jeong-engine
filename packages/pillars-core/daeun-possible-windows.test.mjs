import assert from 'node:assert/strict';
import {test} from 'node:test';
import {analyzeTimingLayers} from './timing-analysis.mjs';
import {chart,daeunObservationPossibilities,daeunPeriodAtAge,timingAt,utcOptions} from './index.mjs';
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

const scale=365.2425*86400000;
// Solve the same age inequality independently without using the exported window converter.
function boundaryBySearch(birthMs,age){
 let lo=0,hi=Math.ceil((age+1)*scale);
 while(lo<hi){
  const mid=Math.floor((lo+hi)/2);
  if(mid/scale>=age)hi=mid;
  else lo=mid+1;
 }
 return new Date(birthMs+lo).toISOString();
}
function independentLimits(birth,at,direction){
 const map=new Map(),observation=Date.parse(at);
 let count=0;
 for(let m=0;m<1440;m++){
  const birthTime=[Math.floor(m/60),m%60].map(n=>String(n).padStart(2,'0')).join(':');
  const clock=utcOptions(birth.birthDate,birthTime,birth.zone);
  for(const [i,instant] of clock.entries()){
   const fold=clock.length===2?(i?'later':'earlier'):'';
   const result=chart({...birth,birthTime,fold,daeunDirection:direction});
   const age=(observation-instant)/scale;
   const active=age<0?{status:'before-birth',order:null,pillar:null}:daeunPeriodAtAge(result.daeun,age);
   const key=[result.daeun.monthPillar,active.status,active.order,active.pillar?.pillar].join('|');
   if(!map.has(key))map.set(key,null);
   count++;
   if(active.status!=='active')continue;
   const pair={startUtc:boundaryBySearch(instant,active.startAgeYears),endExclusiveUtc:boundaryBySearch(instant,active.endAgeYearsExclusive)};
   assert.ok(pair.startUtc<=at&&at<pair.endExclusiveUtc);
   const limits=map.get(key)??{earliest:pair,latest:pair};
   if(pair.startUtc<limits.earliest.startUtc)limits.earliest=pair;
   if(pair.startUtc>limits.latest.startUtc)limits.latest=pair;
   map.set(key,limits);
  }
 }
 return {map,count};
}
for(const [name,date,zone,observed,direction,minutes] of [
 ['a skipped civil hour','2024-03-10','America/New_York','2038-04-01','forward',1380],
 ['a repeated civil hour','2024-11-03','America/New_York','2033-08-29','reverse',1500],
 ['the same period pillar with two month anchors','1996-03-05','Asia/Seoul','2024-03-05','forward',1440],
 ['remaining within one stable reverse decade','1987-03-18','Asia/Seoul','2024-07-18','reverse',1440],
]){
 test('Paired limits reproduce ordinary timed windows at '+name,()=>{
  const birth={birthDate:date,zone},at=timingAt({date:observed,time:'12:00',zone}).observationUtc;
  const expected=independentLimits(birth,at,direction);
  const actual=daeunObservationPossibilities(birth,at,direction);
  const map=new Map(actual.options.map(({month,status,order,pillar,windowLimits})=>[[month,status,order,pillar].join('|'),windowLimits]));
  assert.equal(expected.count,minutes);
  assert.equal(actual.occurrences,minutes);
  assert.deepEqual(map,expected.map);
 });
}
