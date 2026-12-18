import test from 'node:test';
import assert from 'node:assert/strict';
import {chart, daeunObservationPossibilities, ilunPillarAtInstant, solarTerms} from './index.mjs';
import {DAEUN_ELAPSED_YEAR_MS, modeledDaeunCalendarWindow} from './daeun-windows.mjs';
import {currentCalendarPeriods,currentDaeunOptions} from './current-calendar-periods.mjs';

const base={birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul',dayRule:'late-rat'};
const now=Date.parse('2026-12-18T14:00:00Z');

test('current periods share the exact current instant; Ilun changes at the chart-specific cutoff',()=>{
 const result=chart({...base,daeunSex:'male'});
 const before=currentCalendarPeriods(result,now-1);
 const current=currentCalendarPeriods(result,now);
 assert.equal(before.clock.date,current.clock.date);
 assert.equal(before.clock.time,'22:59:59');
 assert.equal(current.clock.time,'23:00:00');
 assert.equal(current.observationUtc,'2026-12-18T14:00:00.000Z');
 assert.equal(current.clock.offsetSeconds,32400);
 assert.notEqual(before.ilun.pillar.pillar,current.ilun.pillar.pillar);
 assert.equal(before.ilun.date,'2026-12-18');
 assert.equal(before.ilun.pillarDate,'2026-12-18');
 assert.equal(current.ilun.date,'2026-12-18');
 assert.equal(current.ilun.pillarDate,'2026-12-19');
 assert.equal(currentCalendarPeriods(chart({...base,dayRule:'midnight'}),now).ilun.pillarDate,'2026-12-18');
 assert.deepEqual(current.ilun.pillar,ilunPillarAtInstant(now,base));
 assert.equal(before.seun.pillar.pillar,current.seun.pillar.pillar);
 assert.equal(before.wolun.pillar.pillar,current.wolun.pillar.pillar);
 assert.equal(current.daeun.status,'current');
 assert.ok(current.daeun.order>1);
 assert.ok(Date.parse(current.daeun.startUtc)<=now&&now<Date.parse(current.daeun.endExclusiveUtc));

 const other=currentCalendarPeriods(chart({...base,zone:'America/Los_Angeles'}),now);
 assert.equal(other.clock.time,'06:00:00');
 assert.equal(other.ilun.pillarDate,other.clock.date);
 assert.equal(other.seun.pillar.pillar,current.seun.pillar.pillar);
 assert.equal(other.wolun.pillar.pillar,current.wolun.pillar.pillar);
 assert.notEqual(other.ilun.pillar.pillar,current.ilun.pillar.pillar);
 assert.equal(other.daeun.status,'direction-not-selected');
});

test('Ipchun changes the yearly and monthly pillars at the exact instant, independently of the daily pillar',()=>{
 const result=chart(base);
 const at=solarTerms(2024).find(term=>term.cycleYear===2024&&term.index===0).at;
 const before=currentCalendarPeriods(result,at-1);
 const after=currentCalendarPeriods(result,at);
 assert.equal(before.seun.year,2023);
 assert.equal(before.wolun.ordinal,12);
 assert.equal(after.seun.year,2024);
 assert.equal(after.wolun.ordinal,1);
 assert.equal(before.seun.endExclusiveUtc,after.seun.startUtc);
 assert.equal(before.wolun.endExclusiveUtc,after.wolun.startUtc);
 assert.equal(before.ilun.pillar.pillar,after.ilun.pillar.pillar);
});

test('solar and civil supported ranges are independent',()=>{
 const result=chart(base);
 const early=currentCalendarPeriods(result,Date.parse('1901-01-02T12:00:00Z'));
 assert.equal(early.seun.status,'outside-supported-range');
 assert.equal(early.wolun.status,'outside-supported-range');
 assert.equal(early.ilun.status,'current');
 const late=currentCalendarPeriods(result,Date.parse('2100-01-08T12:00:00Z'));
 assert.equal(late.seun.status,'current');
 assert.equal(late.seun.year,2099);
 assert.equal(late.wolun.status,'current');
 assert.deepEqual(late.ilun,{status:'outside-supported-range',pillar:null});
});

test('Daeun does not infer a direction or a birth time, and distinguishes the end of model coverage',()=>{
 const absent=chart(base);
 const untimed=chart({...base,birthTime:'',daeunDirection:'forward'});
 assert.equal(currentCalendarPeriods(absent,now).daeun.status,'direction-not-selected');
 assert.equal(currentCalendarPeriods(untimed,now).daeun.status,'birth-time-required');

 // The untimed Ipchun date can give distinct birth-month anchors.
 const unresolved=chart({...base,birthDate:'2024-02-04',birthTime:'',daeunDirection:'forward'});
 assert.equal(unresolved.daeun.status,'chart-unresolved');
 assert.equal(currentCalendarPeriods(unresolved,now).daeun.status,'birth-month-unresolved');

 const directed=chart({...base,daeunDirection:'forward'});
 const utc=Date.parse(directed.birthClock.utc);
 assert.equal(currentCalendarPeriods(directed,utc-1).daeun.status,'before-birth');
 assert.equal(currentCalendarPeriods(directed,utc).daeun.status,'before-first');
 const order=directed.daeun.periods[0];
 const window=modeledDaeunCalendarWindow({status:'active',order:1,startAgeYears:order.startsAtAgeYears,
  endAgeYearsExclusive:order.startsAtAgeYears+10},utc);
 assert.equal(currentCalendarPeriods(directed,Date.parse(window.startUtc)-1).daeun.status,'before-first');
 assert.equal(currentCalendarPeriods(directed,Date.parse(window.startUtc)).daeun.order,1);
 assert.equal(currentCalendarPeriods(directed,Date.parse(window.endExclusiveUtc)).daeun.order,2);
 const outside=utc+Math.ceil((order.startsAtAgeYears+100)*DAEUN_ELAPSED_YEAR_MS)+1;
 assert.deepEqual(currentCalendarPeriods(directed,outside).daeun,{status:'after-coverage',pillar:null});
});

test('an optional current Daeun review keeps all viable conditions separate from the exact current result',()=>{
 const birth={birthDate:'2024-02-04',birthTime:'',zone:'Asia/Seoul',daeunSex:'male'};
 const at=Date.parse('2034-01-01T12:00:00Z');
 const checked=currentCalendarPeriods(chart(birth),at);
 assert.equal(checked.daeun.status,'birth-month-unresolved');
 const candidates=currentDaeunOptions(birth,checked);
 assert.equal(candidates.status,'multiple-modeled-outcomes');
 assert.equal(candidates.observationUtc,checked.observationUtc);
 assert.deepEqual(candidates.options.map(({month,direction,status,pillar})=>[month,direction,status,pillar]),[
  ['Eul Chuk','reverse','active','Gap Ja'],['Byeong In','forward','before-first',null],['Byeong In','forward','active','Jeong Myo'],
 ]);
 const manual={...birth,daeunDirection:'forward'};
 const manualResult=currentDaeunOptions(manual,currentCalendarPeriods(chart(manual),at));
 assert.ok(manualResult.options.every(row=>row.direction==='forward'));
 assert.equal(currentDaeunOptions({...birth,daeunSex:''},checked),null);
 assert.equal(currentDaeunOptions({...birth,birthTime:'10:10'},checked),null);
});

test('Current Daeun bounds preserve paired dates for each birth-rule branch without confirming an age',()=>{
 const birth={birthDate:'2024-02-04',birthTime:'',zone:'Asia/Seoul',daeunSex:'male'};
 const at=Date.parse('2034-01-01T12:00:00Z');
 const periods=currentCalendarPeriods(chart(birth),at);
 const {options}=currentDaeunOptions(birth,periods);
 assert.deepEqual(periods.daeun,{status:'birth-month-unresolved',pillar:null});
 assert.equal(options[1].windowLimits,null);
 for(const row of [options[0],options[2]]){
  const manual=daeunObservationPossibilities(birth,periods.observationUtc,row.direction);
  const same=manual.options.find(x=>x.month===row.month&&x.pillar===row.pillar&&x.order===row.order);
  assert.deepEqual(row.windowLimits,same.windowLimits);
  const {earliest,latest}=row.windowLimits;
  assert.ok(earliest.startUtc<latest.startUtc);
  for(const {startUtc,endExclusiveUtc} of [earliest,latest]){
   assert.ok(Date.parse(startUtc)<=at&&Date.parse(endExclusiveUtc)>at);
   assert.ok(Math.abs(Date.parse(endExclusiveUtc)-Date.parse(startUtc)-10*DAEUN_ELAPSED_YEAR_MS)<=1);
  }
 }
 assert.throws(()=>daeunObservationPossibilities({...birth,daeunSex:''},periods.observationUtc,'birth-rule'),/traditional Daeun rule input/);
});

test('a selected traditional sex changes the Daeun without changing current calendar pillars',()=>{
 const male=chart({...base,daeunSex:'male'});
 const female=chart({...base,daeunSex:'female'});
 const a=currentCalendarPeriods(male,now), b=currentCalendarPeriods(female,now);
 assert.notEqual(a.daeun.direction,b.daeun.direction);
 assert.notEqual(a.daeun.pillar.pillar,b.daeun.pillar.pillar);
 assert.deepEqual(a.seun,b.seun);
 assert.deepEqual(a.wolun,b.wolun);
 assert.deepEqual(a.ilun,b.ilun);
 assert.ok(Object.isFrozen(a)&&Object.isFrozen(a.clock)&&Object.isFrozen(a.daeun.pillar));
 assert.ok(!Object.isFrozen(male.daeun.periods[0].pillar));
 assert.throws(()=>currentCalendarPeriods(male,now+.5), /exact UTC/);
});


test('Calculator defaults its three detailed overlays from the same exact instant as the summary',()=>{
 const term=Date.parse('2024-02-04T08:26:49.630Z');
 for(const [instant,year,ordinal] of [[term-1,2023,12],[term,2024,1],[now,2026,11]]){
  for(const birthTime of ['10:10','']){
   const {daeun,seun,wolun,ilun,birthClock,zone,dayRule}=chart({...base,birthTime,daeunSex:'male'},{currentInstant:instant});
   const summary=currentCalendarPeriods({daeun,birthClock,zone,dayRule},instant);
   assert.equal(seun.year,year);assert.equal(wolun.ordinal,ordinal);
   assert.deepEqual(seun.pillar,summary.seun.pillar);assert.deepEqual(wolun.pillar,summary.wolun.pillar);
   assert.deepEqual(ilun.pillar,summary.ilun.pillar);
   assert.equal(ilun.observationUtc,summary.observationUtc);assert.equal(ilun.timeMode,'current');
   assert.equal(ilun.date,summary.clock.date);
  }
 }
 const omitted=chart(base);
 assert.deepEqual([omitted.seun,omitted.wolun,omitted.ilun],[null,null,null]);
 const manual=chart({...base,seunYear:'2024',wolunYear:'2025',wolunOrdinal:'2',ilunDate:'2024-03-05'},{currentInstant:now});
 assert.equal(manual.seun.year,2024);assert.equal(manual.wolun.cycleYear,2025);assert.equal(manual.wolun.ordinal,2);
 assert.equal(manual.ilun.date,'2024-03-05');assert.equal(manual.ilun.timeMode,'local-noon');
 const repeat=chart({...base,zone:'America/St_Johns',dayRule:'midnight'},{currentInstant:Date.parse('2010-11-07T03:30:00Z')});
 assert.equal(repeat.ilun.observationUtc,'2010-11-07T03:30:00.000Z');assert.equal(repeat.ilun.time,'00:00:00');
});
