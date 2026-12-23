import {execFileSync} from 'node:child_process';
import test from 'node:test';
import assert from 'node:assert/strict';
import {ChartInputError,CivilClockError,compareTimingEndpoints} from './index.mjs';
const birth={birthDate:'1994-03-18',birthTime:'10:10',zone:'America/New_York'};
const opts=(date,time,fold='')=>({date,time,fold});

test('Adjacent daily comparisons identify a skipped time and let the reader correct it',()=>{
 const a=opts('2024-03-09','02:30');
 assert.throws(()=>compareTimingEndpoints(birth,a,opts('2024-03-10','02:30')),
  error=>error instanceof CivilClockError&&error instanceof ChartInputError&&error.code==='clock-gap');
 const result=compareTimingEndpoints(birth,a,opts('2024-03-10','03:30'));
 assert.equal(result.b.utc,'2024-03-10T07:30:00.000Z');
 assert.equal(result.a.utc,'2024-03-09T07:30:00.000Z');
});

test('A repeated time asks which occurrence to use and does not infer one from its neighbor',()=>{
 const a=opts('2024-11-02','01:30');
 assert.throws(()=>compareTimingEndpoints(birth,a,opts('2024-11-03','01:30')),
  error=>error instanceof CivilClockError&&error.code==='clock-ambiguous');
 const first=compareTimingEndpoints(birth,a,opts('2024-11-03','01:30','earlier'));
 const later=compareTimingEndpoints(birth,a,opts('2024-11-03','01:30','later'));
 assert.equal(Date.parse(later.b.utc)-Date.parse(first.b.utc),3600000);
 assert.equal(first.a.utc,later.a.utc);
});


test('exact civil-clock lookup reuses checked offsets, isolates zones and evicts old lookups',()=>{
 const code=`
  import assert from 'node:assert/strict';
  let reads=0;
  const F=Intl.DateTimeFormat;
  Intl.DateTimeFormat=new Proxy(F,{construct(target,args,newTarget){
   const format=Reflect.construct(target,args,newTarget);
   if(args[1]?.hourCycle==='h23'&&args[1]?.numberingSystem==='latn'){
    const original=format.format;
    Object.defineProperty(format,'format',{value(ms){reads++;return original(ms);}});
   }
   return format;
  }});
  const {utcOptions}=await import(${JSON.stringify(new URL('./index.mjs',import.meta.url).href)});
  const t=(date,time,zone='America/New_York')=>utcOptions(date,time,zone);
  const rollback=t('2024-11-03','01:30'),before=reads;
  assert.equal(rollback.length,2);
  const expected=rollback.slice();rollback.reverse().push(123);
  assert.deepEqual(t('2024-11-03','01:30'),expected);
  assert.equal(reads,before);
  assert.deepEqual(t('2024-11-03','01:30','UTC'),[Date.parse('2024-11-03T01:30:00Z')]);
  assert.ok(reads>before);
  const gap=t('2024-03-10','02:30'),after=reads;
  assert.deepEqual(gap,[]);gap.push(1);
  assert.deepEqual(t('2024-03-10','02:30'),[]);assert.equal(reads,after);
  assert.throws(()=>t('2024-02-30','00:00'),/does not exist/);assert.equal(reads,after);
  for(let minute=0;minute<520;minute++){
   const time=String(Math.floor(minute/60)).padStart(2,'0')+':'+String(minute%60).padStart(2,'0');
   t('2024-02-01',time,'UTC');
  }
  const prior=reads;assert.deepEqual(t('2024-11-03','01:30'),expected);assert.ok(reads>prior);
 `;
 execFileSync(process.execPath,['--input-type=module','-e',code],{stdio:'pipe'});
});


test('enumerating a cold birth-date grid does not displace a warm repeated-time lookup',()=>{
 const code=`
  import assert from 'node:assert/strict';
  let reads=0;
  const F=Intl.DateTimeFormat;
  Intl.DateTimeFormat=new Proxy(F,{construct(target,args,newTarget){
   const format=Reflect.construct(target,args,newTarget);
   if(args[1]?.timeZone==='America/New_York'&&args[1]?.hourCycle==='h23'){
    const original=format.format;
    Object.defineProperty(format,'format',{value(ms){reads++;return original(ms);}});
   }
   return format;
  }});
  const {utcOptions,natalClockCoverageFor}=await import(${JSON.stringify(new URL('./index.mjs',import.meta.url).href)});
  const t=()=>utcOptions('2024-11-03','01:30','America/New_York');
  const repeated=t(),initial=reads;
  assert.equal(repeated.length,2);assert.ok(initial>0);
  const normal=natalClockCoverageFor({birthDate:'1990-04-14',zone:'Asia/Seoul'});
  assert.equal(normal.validLabels,1440);
  assert.equal(normal.occurrences,1440);
  assert.equal(reads,initial);
  assert.deepEqual(t(),repeated);
  assert.equal(reads,initial);
  const ambiguous=natalClockCoverageFor({birthDate:'2024-11-03',zone:'America/New_York'});
  assert.equal(ambiguous.validLabels,1440);
  assert.equal(ambiguous.occurrences,1500);
  const after=reads;assert.deepEqual(t(),repeated);
  assert.equal(reads,after);
  repeated.reverse();assert.notDeepEqual(t(),repeated);
 `;
 execFileSync(process.execPath,['--input-type=module','-e',code],{stdio:'pipe'});
});
