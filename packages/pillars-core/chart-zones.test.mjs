import {execFileSync} from 'node:child_process';
import {readFile} from 'node:fs/promises';
import test from 'node:test';
import assert from 'node:assert/strict';
import {CHART_ZONE_GROUPS,CHART_ZONE_IDS,DEFAULT_CHART_ZONE} from './chart-zones.mjs';
import {chart,ZONES,utcOptions} from './index.mjs';

test('The city catalogue starts with the United States and retains existing chart IDs',()=>{
 assert.equal(CHART_ZONE_GROUPS[0].label,'United States');
 assert.equal(CHART_ZONE_GROUPS[0].locations[0].value,'America/New_York');
 assert.equal(DEFAULT_CHART_ZONE,'Asia/Seoul');
 assert.equal(new Set(CHART_ZONE_IDS).size,CHART_ZONE_IDS.length);
 for(const old of ['Asia/Seoul','Asia/Tokyo','Asia/Shanghai','Asia/Kolkata','Asia/Kathmandu','Australia/Adelaide','Europe/London','America/New_York','America/Los_Angeles','UTC']){
  assert.ok(CHART_ZONE_IDS.includes(old),old);
 }
 assert.deepEqual(ZONES,CHART_ZONE_IDS);
 for(const id of ZONES)assert.doesNotThrow(()=>new Intl.DateTimeFormat('en-GB',{timeZone:id}),id);
 assert.equal(chart({birthDate:'1994-03-18',birthTime:'10:10'}).zone,'Asia/Seoul');
});

test('Geographically close cities can still use different seasonal rules',()=>{
 const utc=(date,time,zone)=>new Date(utcOptions(date,time,zone)[0]).toISOString();
 assert.equal(utc('2024-07-01','12:00','America/Phoenix'),'2024-07-01T19:00:00.000Z');
 assert.equal(utc('2024-07-01','12:00','America/Denver'),'2024-07-01T18:00:00.000Z');
 assert.equal(utc('2024-01-01','12:00','Australia/Brisbane'),'2024-01-01T02:00:00.000Z');
 assert.equal(utc('2024-01-01','12:00','Australia/Sydney'),'2024-01-01T01:00:00.000Z');
 assert.equal(utc('2024-01-01','12:00','America/St_Johns'),'2024-01-01T15:30:00.000Z');
 assert.equal(utc('2024-07-01','12:00','Pacific/Chatham'),'2024-06-30T23:15:00.000Z');
});

test('The generated calculator uses the same ordered country groups, values and Seoul default as the engine',async()=>{
 const html=await readFile(new URL('../../docs/calculator.html',import.meta.url),'utf8');
 const guide=await readFile(new URL('../../docs/ilun.html',import.meta.url),'utf8');
 const select=html.match(/<select name="zone" id="birth-time-zone">([\s\S]*?)<\/select>/)?.[1];
 assert.ok(select);
 assert.deepEqual([...select.matchAll(/<optgroup label="([^"]+)">/g)].map(m=>m[1]),CHART_ZONE_GROUPS.map(g=>g.label));
 assert.deepEqual([...select.matchAll(/<option value="([^"]+)"/g)].map(m=>m[1]),CHART_ZONE_IDS);
 assert.deepEqual([...select.matchAll(/<option value="([^"]+)" selected>/g)].map(m=>m[1]),[DEFAULT_CHART_ZONE]);
 assert.ok(html.includes('ilun.html#city-clock'));
 assert.ok(guide.includes('id="city-clock"'));
});

test('Multi-zone country selections are not collapsed into one capital rule',()=>{
 const utc=(zone)=>new Date(utcOptions('2024-07-01','12:00',zone)[0]).toISOString();
 const mexico=CHART_ZONE_GROUPS.find(g=>g.label==='Mexico');
 assert.deepEqual(mexico.locations.map(l=>utc(l.value)),['2024-07-01T18:00:00.000Z','2024-07-01T17:00:00.000Z','2024-07-01T19:00:00.000Z']);
 const indonesia=CHART_ZONE_GROUPS.find(g=>g.label==='Indonesia');
 assert.deepEqual(indonesia.locations.map(l=>utc(l.value)),['2024-07-01T05:00:00.000Z','2024-07-01T04:00:00.000Z','2024-07-01T03:00:00.000Z']);
});


test('Civil-clock formatters are initialized only for supported zones actually used and then reused',()=>{
 const code=`
  import assert from 'node:assert/strict';
  const original=Intl.DateTimeFormat;
  const seen=[];
  Intl.DateTimeFormat=new Proxy(original,{construct(target,args,newTarget){
   const opts=args[1];
   if(opts?.calendar==='gregory'&&opts.numberingSystem==='latn'&&opts.hourCycle==='h23'&&opts.second==='2-digit')seen.push(opts.timeZone);
   return Reflect.construct(target,args,newTarget);
  }});
  const {utcOptions,civilClockAt,civilDateAt,ChartInputError}=await import(${JSON.stringify(new URL('./index.mjs',import.meta.url).href)});
  const at=Date.parse('2024-04-06T16:00:00Z');
  assert.deepEqual(seen,[]);
  for(const f of [()=>utcOptions('2024-04-07','02:30','Asia/Narnia'),()=>civilClockAt(at,'Asia/Narnia'),()=>civilDateAt(at,'Asia/Narnia')])
   assert.throws(f,e=>e instanceof ChartInputError&&e.message==='Select a supported time zone.');
  assert.deepEqual(seen,[]);
  assert.deepEqual(utcOptions('2024-04-07','02:30','Australia/Adelaide').map(x=>new Date(x).toISOString()),[
   '2024-04-06T16:00:00.000Z','2024-04-06T17:00:00.000Z']);
  assert.equal(civilClockAt(at,'Australia/Adelaide').offsetSeconds,37800);
  assert.equal(civilDateAt(at,'Australia/Adelaide'),'2024-04-07');
  assert.equal(civilClockAt(at,'Asia/Kathmandu').offsetSeconds,20700);
  assert.equal(civilClockAt(at,'Australia/Adelaide').offsetSeconds,37800);
  assert.deepEqual(seen,['Australia/Adelaide','Asia/Kathmandu']);
 `;
 execFileSync(process.execPath,['--input-type=module','-e',code],{stdio:'pipe'});
});
