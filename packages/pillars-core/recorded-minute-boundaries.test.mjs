import test from 'node:test';
import assert from 'node:assert/strict';
import {partitionRecordedMinute} from './recorded-minute-boundaries.mjs';
const DAY=86400000,HOUR=3600000,M=60000;
const label=(wall,rule)=>[Math.floor((wall+(rule==='late-rat'?HOUR:0))/DAY),Math.floor((wall+HOUR)/(2*HOUR))];
// Independent point oracle enumerates at one-second increments plus exact
// millisecond edges; it does not reuse the partition implementation.
test('half-open partitions retain strictly positive exact time and simultaneous causes',()=>{
 let cases=0,checked=0,both=0;
 for(const anchor of [0,HOUR,23*HOUR,DAY,-DAY])for(const d of [-60000,-59999,-1000,-1,0,1,1000])for(const rule of ['midnight','late-rat'])for(const term of [0,1,999,1000,29999,59999,60000]){
  const start=1700000000000,pillarWall=anchor+d,at=start+term;
  const got=partitionRecordedMinute({start,pillarWall,dayRule:rule,solarEdges:[at,at]});assert.equal(got.status,'checked-recorded-minute-partition');assert.equal(got.rows.reduce((n,r)=>n+r.elapsedMs,0),M);
  const points=[...new Set([0,M-1,term-1,term,term+1,...got.rows.flatMap(r=>[r.start-start-1,r.start-start,r.endExclusive-start-1]),...Array.from({length:60},(_,n)=>n*1000)])].filter(t=>t>=0&&t<M).sort((a,b)=>a-b);
  const expected=t=>[...label(pillarWall+t,rule),t>=term];
  for(const t of points){const r=got.rows.find(r=>start+t>=r.start&&start+t<r.endExclusive);assert.ok(r);assert.deepEqual(expected(t),expected(r.start-start));checked++;}
  for(const r of got.rows.slice(1)){const t=r.start-start,before=expected(t-1),after=expected(t);assert.notDeepEqual(before,after);const causes=[];if(before[0]!==after[0])causes.push('day-rollover');if(before[1]!==after[1])causes.push('hour-rollover');if(before[2]!==after[2])causes.push('solar-term');assert.deepEqual(r.startCauses,causes.sort());if(causes.length>1)both++;}
  assert.equal(got.selectedBirthSecond,null);assert.equal(got.countsAreProbabilities,false);cases++;
 }
 assert.ok(both>0);console.log({cases,checked,both});
});
test('rejects malformed boundaries and non-resolved inputs',()=>{
 for(const x of [{},{start:0,pillarWall:0,dayRule:'unknown'},{start:0,pillarWall:0,dayRule:'midnight',solarEdges:[NaN]}])assert.equal(partitionRecordedMinute(x).status,'withheld');
});
