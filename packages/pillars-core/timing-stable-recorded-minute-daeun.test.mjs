import test from 'node:test';import assert from 'node:assert/strict';
import {daeunStableRecordedMinuteIntervals as intervals,daeunCandidateObservationPossibilities as sampled,chart,daeunPeriodAtAge,utcOptions} from './index.mjs';
import {currentDaeun} from './current-calendar-periods.mjs';import {dateDaeunMinuteModel} from './date-daeun-window.mjs';import {DAEUN_ELAPSED_YEAR_MS} from './daeun-windows.mjs';
const b={birthDate:'1994-03-18',birthTime:'',zone:'Asia/Seoul',dayRule:'late-rat'},at='2020-03-14T02:06:10.101Z';
const k=r=>[r.status==='current'?'active':r.status,r.order??null,r.pillar?.pillar??r.pillar??null].join('|');
test('direct birth-minute bounds and exhaustive millisecond arithmetic agree at one Daeun boundary within the same whole chart',()=>{
 const v=intervals(b,at,'forward');assert.equal(v.coveredMinutes,1440);assert.equal(v.withheld.length,0);assert.ok(v.splitCount>0);
 const row=v.rows.find(x=>x.signature==='Gap Sul|Jeong Myo|Gye Myo|Jeong Sa');assert.equal(row.minuteOccurrences,120);assert.equal(row.modeledMs,7200000);
 const obs=Date.parse(at),totals=new Map();let exhaustive=0,split=0;
 const add=(r,ms)=>totals.set(k(r),(totals.get(k(r))??0)+ms);
 for(let min=9*60;min<11*60;min++){
  const time=String(Math.floor(min/60)).padStart(2,'0')+':'+String(min%60).padStart(2,'0'),reading=chart({...b,birthTime:time,daeunDirection:'forward'}),clock=reading.birthClock,model=dateDaeunMinuteModel(reading.daeun,clock);
  assert.ok(model);
  const start=Date.parse(clock.utc),first=currentDaeun(reading.daeun,clock,obs),last=currentDaeun(model.lateDaeun,model.lateClock,obs);
  if(k(first)===k(last)){add(first,60000);continue;}
  split++;const term=Date.parse(reading.daeun.boundary.utc);
  for(let ms=0;ms<60000;ms++){
   const birth=start+ms,firstAge=Math.abs(term-birth)/86400000/3;
   const periods=reading.daeun.periods.map((p,i)=>({...p,startsAtAgeYears:firstAge+10*i}));
   add(daeunPeriodAtAge({periods},(obs-birth)/DAEUN_ELAPSED_YEAR_MS),1);exhaustive++;
  }
 }
 assert.ok(split>0&&exhaustive>=60000);assert.deepEqual([...totals].sort(),row.periods.map(p=>[k(p),p.modeledMs]).sort());
 assert.equal(v.continuousDateCoverage,'not-asserted');assert.equal(v.minuteStabilityBasis,'same-checked-endpoints-under-fixed-term-and-offset');assert.equal(v.countsAreProbabilities,false);console.log({covered:v.coveredMinutes,split,exhaustive,signature:row.signature,periods:row.periods});
});
test('partial and repeated clock domains retain known minute evidence and withhold term, longitude and local discontinuities',()=>{
 const obs='2026-12-27T01:00:00.000Z';
 const fixtures=[[{...b,birthDate:'1994-04-05'},'forward',obs],[{...b,birthDate:'1994-04-05',birthLongitude:127.47},'reverse',obs],[{...b,birthDate:'1988-10-30',zone:'America/St_Johns'},'forward',obs],[{...b,birthDate:'2018-11-04',zone:'America/Sao_Paulo'},'reverse',obs],[{...b,birthDate:'2000-02-04',daeunSex:'female'},'birth-rule',obs],[{...b,birthDate:'2027-01-01'},'forward','2027-01-01T01:10:30.000Z']];
 let withheld=0,covered=0,split=0,before=0;
 for(const [birth,direction,observation] of fixtures){
  const v=intervals(birth,observation,direction),old=sampled(birth,observation,direction);
  assert.equal(v.occurrences,old.occurrences);assert.deepEqual(v.sampledOptions,old.options);assert.equal(v.coveredMinutes+v.withheld.length,v.occurrences);assert.equal(v.coveredMs,v.coveredMinutes*60000);
  assert.equal(v.rows.reduce((n,r)=>n+r.modeledMs,0),v.coveredMs);assert.equal(v.rows.reduce((n,r)=>n+r.minuteOccurrences,0),v.coveredMinutes);
  for(const row of v.rows){assert.equal(row.periods.reduce((n,r)=>n+r.modeledMs,0),row.modeledMs);assert.ok(old.options.some(x=>x.signature===row.signature));}
  assert.equal(v.selectedBirthClock,null);assert.equal(v.continuousDateCoverage,'not-asserted');
  if(birth.birthDate==='2027-01-01'){const q=v.rows.flatMap(r=>r.periods);assert.ok(q.some(x=>x.status==='before-birth')&&q.some(x=>x.status==='before-first'));before++;}
  console.log({date:birth.birthDate,zone:birth.zone,longitude:birth.birthLongitude??null,occurrences:v.occurrences,covered:v.coveredMinutes,withheld:v.withheld.length,split:v.splitCount});
  withheld+=v.withheld.length;covered+=v.coveredMs;split+=v.splitCount;
 }
 assert.ok(withheld>=2&&covered>0&&split>0&&before===1);console.log({withheld,covered,split,before});
});
