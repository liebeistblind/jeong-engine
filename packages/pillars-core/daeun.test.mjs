import test from 'node:test';
import assert from 'node:assert/strict';
import {chart,DAEUN_PROFILE} from './index.mjs';
const input={birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul'};

test('Daeun direction steps away from the month anchor without changing the natal chart',()=>{
 const f=chart({...input,daeunDirection:'forward'}),r=chart({...input,daeunDirection:'reverse'});
 assert.deepEqual(f.pillars,r.pillars);
 assert.equal(f.daeun.profile,DAEUN_PROFILE);
 assert.equal(f.daeun.monthPillar,'Jeong Myo');
 assert.deepEqual(f.daeun.periods.slice(0,2).map(x=>x.pillar.pillar),['Mu Jin','Gi Sa']);
 assert.deepEqual(r.daeun.periods.slice(0,2).map(x=>x.pillar.pillar),['Byeong In','Eul Chuk']);
 assert.equal(f.daeun.boundary.name,'Clear and Bright');
 assert.equal(r.daeun.boundary.name,'Awakening of Insects');
 assert.ok(Math.abs(f.daeun.firstAgeYears-6.0)<0.1);
 assert.ok(Math.abs(r.daeun.firstAgeYears-4.1)<0.1);
 assert.equal(f.daeun.periods[1].startsAtAgeYears-f.daeun.firstAgeYears,10);
 assert.equal(chart(input).daeun,null);
});

test('Daeun withholds a start age for blank hours and an entire sequence for an unresolved chart',()=>{
 const s=chart({...input,birthTime:'',daeunDirection:'forward'}).daeun;
 assert.equal(s.status,'sequence-only');
 assert.equal(s.firstAgeYears,null);
 assert.ok(s.periods.every(p=>p.startsAtAgeYears===null));
 const a=chart({...input,birthDate:'2024-02-04',birthTime:'',daeunDirection:'forward'}).daeun;
 assert.equal(a.status,'chart-unresolved');
 assert.deepEqual(a.periods,[]);
 assert.throws(()=>chart({...input,daeunDirection:'guess'}),/Choose forward or reverse/);
});

test('Daeun stepping wraps both components of the sexagenary cycle',()=>{
 const f=chart({birthDate:'2027-03-18',birthTime:'12:00',daeunDirection:'forward'}).daeun;
 assert.equal(f.monthPillar,'Gye Myo');
 assert.equal(f.periods[0].pillar.pillar,'Gap Jin');
 const r=chart({birthDate:'2027-04-18',birthTime:'12:00',daeunDirection:'reverse'}).daeun;
 assert.equal(r.monthPillar,'Gap Jin');
 assert.equal(r.periods[0].pillar.pillar,'Gye Myo');
});

test('When only the day is ambiguous, retain the shared Daeun sequence without birth-dependent claims',()=>{
 for(const daeunDirection of ['forward','reverse']){
  const opts={...input,dayRule:'late-rat',daeunDirection};
  const unknown=chart({...opts,birthTime:''});
  assert.equal(unknown.pillars,null);
  assert.equal(unknown.natalInteractions,null);
  assert.equal(unknown.alternatives.length,2);
  const d=unknown.daeun;
  assert.equal(d.status,'sequence-only');
  assert.equal(d.monthPillar,'Jeong Myo');
  assert.equal(d.firstAgeYears,null);
  assert.equal(d.boundary,null);
  assert.equal(d.dayStemUnavailable,true);
  const asNames=r=>r.daeun.periods.map(p=>p.pillar.pillar);
  assert.equal(d.periods.length,10);
  assert.ok(d.periods.every(p=>p.startsAtAgeYears===null&&p.cheonbok===null));
  for(const birthTime of ['22:59','23:00']){
   const timed=chart({...opts,birthTime});
   assert.deepEqual(asNames(unknown),asNames(timed));
   assert.equal(timed.daeun.dayStemUnavailable,false);
  }
 }
});

test('A possible month change still withholds Daeun even if the birth day is shared',()=>{
 const r=chart({birthDate:'2024-03-05',birthTime:'',zone:'Asia/Seoul',daeunDirection:'forward'});
 assert.equal(r.unknownClock.changes[0].kind,'solar-term');
 assert.equal(new Set(r.alternatives.map(p=>p.month)).size,2);
 assert.equal(new Set(r.alternatives.map(p=>p.day)).size,1);
 assert.equal(r.daeun.status,'chart-unresolved');
 assert.deepEqual(r.daeun.periods,[]);
});

test('Daeun keeps the selected period and natal positions distinct without a net score',()=>{
 const opts={...input,daeunDirection:'forward'};
 const periods=chart(opts).daeun.periods;
 const ids=(period,position)=>period.byPillar[position].relations.map(x=>x.id).sort();
 assert.deepEqual(ids(periods[0],'year'),['six-clash']);
 assert.deepEqual(ids(periods[0],'month'),['six-harm']);
 assert.deepEqual(ids(periods[0],'day'),['six-harm','stem-combination']);
 assert.deepEqual(ids(periods[0],'hour'),[]);
 assert.deepEqual(ids(periods[1],'year'),['stem-combination']);
 for(const p of ['month','day','hour'])assert.deepEqual(ids(periods[1],p),[]);
 assert.deepEqual(periods[0].byPillar.year.relations.map(x=>[x.natalSign,x.periodSign]),[['Sul','Jin']]);
 assert.equal(chart({...opts,birthTime:''}).daeun.periods[0].byPillar.hour,null);
 const ambiguous=chart({...opts,birthTime:'',dayRule:'late-rat'}).daeun;
 assert.ok(ambiguous.periods.every(p=>p.byPillar===null));
});

test('Daeun bounds unknown start age by selectable endpoints without choosing an exact age',()=>{
 const near=(a,b)=>assert.ok(Math.abs(a-b)<1e-9);
 for(const [birthDate,zone,dayRule,minutes] of [
  ['1994-03-18','Asia/Seoul','late-rat',1439],
  ['2024-03-10','America/New_York','midnight',1379],
  ['2024-11-03','America/New_York','midnight',1499],
 ]){
  for(const daeunDirection of ['forward','reverse']){
   const opts={birthDate,zone,dayRule,daeunDirection};
   const unknown=chart(opts).daeun;
   const first=chart({...opts,birthTime:'00:00'}).daeun;
   const last=chart({...opts,birthTime:'23:59'}).daeun;
   const forward=daeunDirection==='forward';
   const window=unknown.firstAgeRange;
   assert.equal(unknown.status,'sequence-only');
   assert.equal(unknown.firstAgeYears,null);
   assert.equal(unknown.boundary,null);
   assert.equal(window.clockPrecision,'minute');
   assert.deepEqual(window.boundary,{name:first.boundary.name,utc:first.boundary.utc});
   near(window.minYears,(forward?last:first).firstAgeYears);
   near(window.maxYears,(forward?first:last).firstAgeYears);
   near(window.maxYears-window.minYears,minutes/1440/3);
   assert.equal(first.firstAgeRange,undefined);
   assert.ok(unknown.periods.every(row=>row.startsAtAgeYears===null));
  }
 }
 for(const daeunDirection of ['forward','reverse']){
  const blocked=chart({birthDate:'2024-03-05',zone:'Asia/Seoul',daeunDirection}).daeun;
  assert.equal(blocked.status,'chart-unresolved');
  assert.equal(blocked.firstAgeRange,undefined);
 }
});

test('A solar cutover gives two conditional Daeun sequences, not one blended start age',()=>{
 const input={birthDate:'2024-03-05',zone:'Asia/Seoul',dayRule:'late-rat'};
 const toClock=utc=>new Intl.DateTimeFormat('en-GB',{
  timeZone:input.zone,hour:'2-digit',minute:'2-digit',hourCycle:'h23',
 }).format(new Date(utc));
 for(const daeunDirection of ['forward','reverse']){
  const opts={...input,daeunDirection};
  const d=chart(opts).daeun;
  assert.equal(d.status,'chart-unresolved');
  assert.equal(d.firstAgeRange,undefined);
  assert.deepEqual(d.periods,[]);
  assert.equal(d.cutover.name,'Awakening of Insects');
  const [before,after]=d.conditionalSequences;
  assert.deepEqual([before.condition,after.condition],['before','on-or-after']);
  assert.notEqual(before.monthPillar,after.monthPillar);
  assert.ok(Date.parse(before.lastClockUtc)<Date.parse(d.cutover.utc));
  assert.ok(Date.parse(after.firstClockUtc)>=Date.parse(d.cutover.utc));
  assert.equal(Date.parse(after.firstClockUtc)-Date.parse(before.lastClockUtc),60000);
  for(const row of [before,after]){
   const start=chart({...opts,birthTime:toClock(row.firstClockUtc)}).daeun;
   const end=chart({...opts,birthTime:toClock(row.lastClockUtc)}).daeun;
   for(const timed of [start,end]){
    assert.equal(row.monthPillar,timed.monthPillar);
    assert.deepEqual(row.periods.map(p=>p.pillar),timed.periods.map(p=>p.pillar));
   }
   assert.equal(row.firstAgeRange.minYears,Math.min(start.firstAgeYears,end.firstAgeYears));
   assert.equal(row.firstAgeRange.maxYears,Math.max(start.firstAgeYears,end.firstAgeYears));
   assert.ok(row.periods.every(p=>p.cheonbok===null&&p.byPillar===null&&p.startsAtAgeYears===null));
  }
 }
});

test('Repeated Adelaide clock labels can belong to opposite Daeun cutover conditions',()=>{
 // The civil clock repeats 02:04 around this real term. Comparing clock
 // labels instead of instant offsets would put both readings on one side.
 const base={birthDate:'2009-04-05',zone:'Australia/Adelaide'};
 const close=(x,y)=>assert.ok(Math.abs(x-y)<1e-9);
 for(const daeunDirection of ['forward','reverse']){
  const input={...base,daeunDirection};
  assert.throws(()=>chart({...input,birthTime:'02:04'}),/occurred twice/);
  const {conditionalSequences:[before,after],cutover}=chart(input).daeun;
  assert.equal(cutover.name,'Clear and Bright');
  for(const [fold,alternative] of [['earlier',before],['later',after]]){
   const dated=chart({...input,birthTime:'02:04',fold}).daeun;
   assert.equal(dated.monthPillar,alternative.monthPillar);
   assert.equal(dated.boundary.name,alternative.firstAgeRange.boundary.name);
   const {minYears,maxYears}=alternative.firstAgeRange;
   assert.ok(minYears-1e-9<=dated.firstAgeYears&&dated.firstAgeYears<=maxYears+1e-9);
  }
  assert.notEqual(before.monthPillar,after.monthPillar);
  close((Date.parse(after.lastClockUtc)-Date.parse(before.firstClockUtc))/60000,1499);
  close((Date.parse(after.firstClockUtc)-Date.parse(before.lastClockUtc))/60000,1);
 }
});

test('Daeun can compare agreed natal positions without settling the birth day',()=>{
 for(const daeunDirection of ['forward','reverse']){
  const input={birthDate:'1994-03-18',zone:'Asia/Seoul',dayRule:'late-rat',daeunDirection};
  const d=chart(input).daeun;
  assert.deepEqual(d.positionStatus,{year:'confirmed',month:'confirmed',day:'ambiguous',hour:'unknown'});
  const both=['22:59','23:00'].map(birthTime=>chart({...input,birthTime}).daeun);
  for(const [i,row] of d.periods.entries()){
   assert.equal(row.byPillar,null);
   assert.deepEqual(Object.keys(row.confirmedByPillar),['year','month']);
   for(const position of ['year','month'])for(const timed of both){
    assert.deepEqual(row.confirmedByPillar[position],timed.periods[i].byPillar[position]);
   }
   assert.equal(row.cheonbok,null);
  }
  const split=chart({...input,birthDate:'2024-03-05'}).daeun;
  assert.equal(split.positionStatus,undefined);
  assert.ok(split.conditionalSequences.every(candidate=>candidate.periods.every(p=>!p.confirmedByPillar)));
 }
});
