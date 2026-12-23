import test from 'node:test';
import assert from 'node:assert/strict';
import {reviewCandidateDates} from './date-review.mjs';
const birth={birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul'};
test('Hard constraints win, while a preferred weekday is a positive reason, not a rule verdict',()=>{
 const r=reviewCandidateDates(birth,{start:'2024-02-29',end:'2024-03-05',
  availability:'weekdays',readyFrom:'2024-03-04',preferredWeekdays:[1,6]});
 assert.deepEqual(r.rows.map(x=>x.fit.status),['outside-plan','outside-plan','outside-plan','outside-plan','preferred-fit','possible']);
 assert.deepEqual(r.rows[2].fit.needs.map(x=>x.id),['availability','readiness']);
 assert.deepEqual(r.rows[4].fit.reasons.map(x=>x.id),['availability','readiness','preferred-weekday']);
 assert.equal(r.rows[2].layers,null);
 assert.ok(r.rows[5].layers.ilun);
 assert.ok(r.purpose.checklist.some(x=>x.includes('backup')));
});
test('A missing clock can block a preferred date; an unavailable symbolic overlay cannot do so',()=>{
 const r=reviewCandidateDates(birth,{start:'2024-03-10',end:'2024-03-10',
  zone:'America/New_York',time:'02:30',preferredWeekdays:[0]});
 assert.equal(r.rows[0].fit.status,'confirm-clock');
 assert.ok(r.rows[0].fit.needs.some(x=>x.id==='clock-gap'));
 const days=reviewCandidateDates(birth,{start:'1901-01-01',end:'1901-01-01',preferredWeekdays:[2]});
 assert.equal(days.rows[0].fit.status,'preferred-fit');
 assert.equal(days.rows[0].reason,'solar-cycle-range');
});
test('The plan is independent of chart and rule changes where their civil inputs are the same',()=>{
 const options={start:'2024-02-04',end:'2024-02-05',preferredWeekdays:[0],position:'year'};
 const a=reviewCandidateDates(birth,{...options,time:'17:26'});
 const b=reviewCandidateDates(birth,{...options,time:'17:28'});
 assert.deepEqual(a.rows.map(r=>r.fit),b.rows.map(r=>r.fit));
 assert.notDeepEqual(a.rows[0].layers.seun,b.rows[0].layers.seun);
 assert.throws(()=>reviewCandidateDates(birth,{...options,preferredWeekdays:['0']}),/preferred weekdays/);
 assert.throws(()=>reviewCandidateDates(birth,{...options,readyFrom:'2024-02-30'}),/date does not exist/);
});

test('An explicitly unavailable date cannot be recommended by a weekday preference or a chart match',()=>{
 const opts={start:'2024-02-29',end:'2024-03-02',availability:'weekdays',preferredWeekdays:[5,6],
  unavailableDates:['2024-03-02','2024-03-01','2024-03-01']};
 const r=reviewCandidateDates(birth,opts);
 assert.deepEqual(r.plan.unavailableDates,['2024-03-01','2024-03-02']);
 assert.equal(r.rows[0].status,'reviewed');
 assert.equal(r.rows[1].reason,'unavailable-date');
 assert.deepEqual(r.rows[1].fit.reasons.map(x=>x.id),['availability','preferred-weekday']);
 assert.equal(r.rows[1].utc,null);
 assert.equal(r.rows[1].layers,null);
 assert.deepEqual(r.rows[2].fit.needs.map(x=>x.id),['availability','unavailable-date']);
 assert.throws(()=>reviewCandidateDates(birth,{...opts,unavailableDates:['2024-02-30']}),/date does not exist/);
 assert.throws(()=>reviewCandidateDates(birth,{...opts,unavailableDates:'2024-03-01'}),/unavailable dates/);
});

test('A minimum duration uses actual elapsed time without changing traditional layers',()=>{
 const settings={start:'2024-03-09',end:'2024-03-11',time:'01:30',windowEnd:'03:30',zone:'America/New_York',
  preferredWeekdays:[0],minimumMinutes:'90'};
 const r=reviewCandidateDates(birth,settings);
 assert.equal(r.plan.minimumMinutes,90);
 assert.deepEqual(r.rows.map(x=>[x.fit.status,x.window.elapsedMinutes]),[['possible',120],['outside-plan',60],['possible',120]]);
 const daylight=r.rows[1];
 assert.equal(daylight.fit.needs[0].id,'duration-short');
 assert.ok(daylight.fit.reasons.some(x=>x.id==='preferred-weekday'));
 assert.ok(r.rows[0].fit.reasons.some(x=>x.id==='duration-fit'));
 assert.deepEqual(r.rows.map(x=>x.layers),reviewCandidateDates(birth,{...settings,minimumMinutes:''}).rows.map(x=>x.layers));
 assert.equal(reviewCandidateDates(birth,{...settings,minimumMinutes:60}).rows[1].fit.status,'preferred-fit');
});

test('Duration never guesses a gap or missing endpoint and does not replace known exclusions',()=>{
 const opts={start:'2024-03-10',end:'2024-03-10',time:'01:30',windowEnd:'02:30',
  zone:'America/New_York',minimumMinutes:90};
 const pending=reviewCandidateDates(birth,opts).rows[0];
 assert.equal(pending.fit.status,'confirm-clock');
 assert.deepEqual(pending.fit.needs.map(x=>x.id),['end-clock-gap']);
 const closed=reviewCandidateDates(birth,{...opts,unavailableDates:['2024-03-10']}).rows[0];
 assert.deepEqual(closed.fit.needs.map(x=>x.id),['unavailable-date']);
 assert.equal(closed.window,null);
 for(const field of ['time','windowEnd'])assert.throws(()=>reviewCandidateDates(birth,{...opts,[field]:''}),/Enter a start and end/);
 for(const v of ['0','4.5','-1','1e3',1441,null,true])assert.throws(()=>reviewCandidateDates(birth,{...opts,minimumMinutes:v}),/whole minutes/);
});

test('A repeated end changes shortlist eligibility without changing the starting traditional reading',()=>{
 const opts={start:'2024-11-03',end:'2024-11-03',time:'01:10',windowEnd:'01:50',
  zone:'America/New_York',fold:'earlier',minimumMinutes:90};
 const [short,long,pending]=['earlier','later',''].map(endFold=>reviewCandidateDates(birth,{...opts,endFold}).rows[0]);
 assert.deepEqual([short,long,pending].map(r=>r.fit.status),['outside-plan','possible','confirm-clock']);
 assert.deepEqual([short,long,pending].map(r=>r.window.elapsedMinutes),[40,100,null]);
 assert.deepEqual(short.layers,long.layers);
 assert.deepEqual(pending.layers,long.layers);
});

test('A duration requirement remains practical outside the traditional solar range',()=>{
 const opts={start:'1901-01-01',end:'1901-01-01',time:'10:00',windowEnd:'12:00'};
 const [enough,short]=[90,121].map(minimumMinutes=>reviewCandidateDates(birth,{...opts,minimumMinutes}).rows[0]);
 for(const row of [enough,short]){
  assert.equal(row.reason,'solar-cycle-range');
  assert.equal(row.window.elapsedMinutes,120);
  assert.deepEqual(Object.keys(row.layers),['ilun']);
 }
 assert.equal(enough.fit.status,'possible');
 assert.equal(short.fit.status,'outside-plan');
 assert.equal(short.fit.needs[0].id,'duration-short');
});

test('An explicitly unavailable following date blocks occupied time but not an end at midnight',()=>{
 const opts={start:'2024-03-08',end:'2024-03-08',time:'23:30',windowEnd:'00:30',endDayOffset:1,
  availability:'weekdays',preferredWeekdays:[5],unavailableDates:['2024-03-09']};
 const row=reviewCandidateDates(birth,opts).rows[0];
 assert.equal(row.fit.status,'outside-plan');
 assert.equal(row.fit.needs[0].id,'unavailable-end-date');
 assert.ok(row.layers.ilun);
 const atMidnight=reviewCandidateDates(birth,{...opts,windowEnd:'00:00'}).rows[0];
 assert.equal(atMidnight.fit.status,'preferred-fit');
 assert.equal(atMidnight.window.elapsedMinutes,30);
});

test('A skipped midnight uses the actual first instant of an unavailable following date',()=>{
 const opts={start:'2018-11-03',end:'2018-11-03',zone:'America/Sao_Paulo',time:'23:30',
  endDayOffset:1,unavailableDates:['2018-11-04']};
 const [gap,boundary,occupied]=['00:00','01:00','01:01'].map(windowEnd=>reviewCandidateDates(birth,{...opts,windowEnd}).rows[0]);
 assert.deepEqual([gap,boundary,occupied].map(r=>r.fit.status),['confirm-clock','possible','outside-plan']);
 assert.deepEqual([gap,boundary,occupied].map(r=>r.window.occupiesEndDate),[null,false,true]);
 assert.equal(gap.fit.needs[0].id,'end-clock-gap');
 assert.equal(boundary.window.utc,'2018-11-04T03:00:00.000Z');
 assert.equal(boundary.window.elapsedMinutes,30);
 assert.equal(occupied.window.elapsedMinutes,31);
 assert.equal(occupied.fit.needs[0].id,'unavailable-end-date');
 assert.deepEqual(boundary.layers,occupied.layers);
});

test('Repeated midnight blocks only the window that actually occupied the unavailable date',()=>{
 const opts={start:'2010-11-06',end:'2010-11-06',zone:'America/St_Johns',time:'23:30',windowEnd:'00:00',
  endDayOffset:1,unavailableDates:['2010-11-07']};
 const [first,cross,second,pending]=[['earlier','earlier'],['earlier','later'],['later','later'],['earlier','']]
  .map(([fold,endFold])=>reviewCandidateDates(birth,{...opts,fold,endFold}).rows[0]);
 assert.deepEqual([first,cross,second,pending].map(r=>r.fit.status),['possible','outside-plan','possible','confirm-clock']);
 assert.deepEqual([first,cross,second,pending].map(r=>r.window.elapsedMinutes),[30,90,30,null]);
 assert.deepEqual([first,cross,second,pending].map(r=>r.window.occupiesEndDate),[false,true,false,null]);
 assert.equal(first.window.utc,'2010-11-07T02:30:00.000Z');
 assert.equal(cross.window.utc,'2010-11-07T03:30:00.000Z');
 assert.equal(second.utc,'2010-11-07T03:00:00.000Z');
 assert.deepEqual(cross.fit.needs.map(r=>r.id),['unavailable-end-date']);
 assert.equal(pending.fit.needs[0].id,'end-clock-ambiguous');
});

test('A rollback can visit an unavailable previous date even when the endpoint dates match',()=>{
 const opts={start:'2010-11-07',end:'2010-11-07',zone:'America/St_Johns',time:'00:00',windowEnd:'00:00',
  fold:'earlier',endFold:'later',unavailableDates:['2010-11-06']};
 const crossing=reviewCandidateDates(birth,opts).rows[0];
 assert.equal(crossing.window.elapsedMinutes,60);
 assert.equal(crossing.window.rollbackDate,'2010-11-06');
 assert.deepEqual(crossing.fit.needs.map(r=>r.id),['unavailable-rollback-date']);
 assert.equal(crossing.fit.status,'outside-plan');
 const unblocked=reviewCandidateDates(birth,{...opts,unavailableDates:[]}).rows[0];
 const later=reviewCandidateDates(birth,{...opts,fold:'later',windowEnd:'00:30'}).rows[0];
 const unresolved=reviewCandidateDates(birth,{...opts,fold:'',windowEnd:'00:30'}).rows[0];
 assert.equal(unblocked.fit.status,'possible');
 assert.deepEqual(unblocked.layers,crossing.layers);
 assert.equal(later.window.rollbackDate,null);
 assert.equal(later.fit.status,'possible');
 assert.equal(unresolved.window,null);
 assert.equal(unresolved.fit.status,'confirm-clock');
});

test('A window can occupy both a rollback date and a following date without merging the reasons',()=>{
 const opts={start:'2010-11-07',end:'2010-11-07',zone:'America/St_Johns',time:'00:00',windowEnd:'00:20',
  fold:'earlier',endDayOffset:1,unavailableDates:['2010-11-06','2010-11-08']};
 const r=reviewCandidateDates(birth,opts).rows[0];
 assert.equal(r.window.rollbackDate,'2010-11-06');
 assert.equal(r.window.occupiesEndDate,true);
 assert.equal(r.window.elapsedMinutes,1520);
 assert.deepEqual(r.fit.needs.map(need=>need.id),['unavailable-rollback-date','unavailable-end-date']);
 const endingAtBoundary=reviewCandidateDates(birth,{...opts,windowEnd:'00:00'}).rows[0];
 assert.equal(endingAtBoundary.window.occupiesEndDate,false);
 assert.deepEqual(endingAtBoundary.fit.needs.map(r=>r.id),['unavailable-rollback-date']);
});

test('A repeated clock within the same local date does not create a previous-date blackout',()=>{
 const date='2024-11-03';
 const r=reviewCandidateDates(birth,{start:date,end:date,zone:'America/New_York',time:'01:15',windowEnd:'01:30',
  fold:'earlier',endFold:'later',unavailableDates:['2024-11-02']}).rows[0];
 assert.equal(r.window.elapsedMinutes,75);
 assert.equal(r.window.rollbackDate,null);
 assert.equal(r.fit.status,'possible');
 assert.deepEqual(r.fit.needs,[]);
});

test('A hard weekday restriction applies to every occupied date, but not the excluded end',()=>{
 for(const [date,availability] of [['2024-03-08','weekdays'],['2024-03-10','weekend']]){
  const options={start:date,end:date,time:'23:30',windowEnd:'00:30',endDayOffset:1,availability};
  const after=reviewCandidateDates(birth,options).rows[0];
  const boundary=reviewCandidateDates(birth,{...options,windowEnd:'00:00'}).rows[0];
  assert.equal(after.fit.status,'outside-plan');
  assert.deepEqual(after.fit.needs.map(x=>x.id),['availability-end-date']);
  assert.equal(boundary.fit.status,'possible');
  assert.equal(boundary.window.occupiesEndDate,false);
  assert.deepEqual(after.layers,boundary.layers);
 }
 const rollback=reviewCandidateDates(null,{
  start:'2010-11-07',end:'2010-11-07',zone:'America/St_Johns',time:'00:00',windowEnd:'00:00',
  fold:'earlier',endFold:'later',availability:'weekend',
 }).rows[0];
 assert.equal(rollback.window.rollbackDate,'2010-11-06');
 assert.equal(rollback.fit.status,'possible');
});

test('A repeated-clock preview marks blocked days on each actual interval without selecting an occurrence',()=>{
 const date='2010-11-07', zone='America/St_Johns';
 const bases=[
  {start:date,end:date,zone,time:'00:00',windowEnd:'00:30',unavailableDates:['2010-11-06']},
  {start:'2010-11-06',end:'2010-11-06',zone,time:'23:30',windowEnd:'00:00',fold:'earlier',endFold:'',endDayOffset:1,unavailableDates:[date]},
  {start:'2024-11-03',end:'2024-11-03',zone:'America/New_York',time:'01:10',windowEnd:'01:30',availability:'weekend'},
 ];
 const known=[
  [[true,90,['unavailable-rollback-date']],[true,30,[]]],
  [[true,30,[]],[true,90,['unavailable-end-date']]],
  [[true,20,[]],[true,80,[]],[false,null,null],[true,20,[]]],
 ];
 for(const [i,options] of bases.entries()){
  const [pending]=reviewCandidateDates(birth,options).rows;
  assert.equal(pending.fit.status,'confirm-clock');
  assert.equal(pending.fit.needs.some(n=>n.id.startsWith('unavailable-')),false);
  const values=pending.repeatedWindowPairs.map(pair=>{
   const {start,end,elapsedMinutes,occupiedDateCheck}=pair;
   if(elapsedMinutes===null){assert.equal(occupiedDateCheck,undefined);return [false,null,null];}
   const [resolved]=reviewCandidateDates(birth,{...options,fold:start.occurrence??'',endFold:end.occurrence??''}).rows;
   const instant=clock=>new Date(Date.parse(clock.date+'T'+clock.time+'Z')-clock.offsetSeconds*1000).toISOString();
   assert.equal(resolved.utc,instant(start));
   assert.equal(resolved.window.utc,instant(end));
   assert.equal(resolved.window.elapsedMinutes,elapsedMinutes);
   const reasons=resolved.fit.needs.map(need=>need.id);
   assert.deepEqual(occupiedDateCheck,{status:reasons.length?'blocked':'clear',reasons});
   return [true,elapsedMinutes,reasons];
  });
  assert.deepEqual(values,known[i]);
 }
});

test('the permitted date and duration must be satisfied by the same unresolved clock choice',()=>{
 const options={start:'2010-11-07',end:'2010-11-07',zone:'America/St_Johns',time:'00:00',windowEnd:'00:30',
  unavailableDates:['2010-11-06'],minimumMinutes:60};
 const review=(patch={},withBirth=null)=>reviewCandidateDates(withBirth,{...options,...patch}).rows[0];
 const pending=review();
 assert.deepEqual(pending.repeatedSchedulingFit,{usable:2,counts:{'occupied-dates':1,duration:1},all:0});
 assert.equal(pending.fit.status,'confirm-clock');
 assert.deepEqual(pending.repeatedWindowPairs.map(({start,elapsedMinutes,durationCheck,occupiedDateCheck})=>
  [start.occurrence,elapsedMinutes,durationCheck.status,occupiedDateCheck.status]),
  [['earlier',90,'meets-minimum','blocked'],['later',30,'below-minimum','clear']]);
 assert.deepEqual([review({fold:'earlier'}).reason,review({fold:'later'}).fit.needs[0].id],
  [undefined,'duration-short']);
 assert.equal(review({fold:'earlier'}).fit.needs[0].id,'unavailable-rollback-date');
 assert.deepEqual(review({minimumMinutes:30}).repeatedSchedulingFit,{usable:2,counts:{'occupied-dates':1,duration:2},all:1});
 assert.equal(review({minimumMinutes:30,fold:'later'}).fit.status,'possible');
 assert.deepEqual(review({minimumMinutes:30,viewerZone:'Asia/Seoul',viewerStartFrom:'11:00',viewerStartUntil:'12:00'}).repeatedSchedulingFit,
  {usable:2,counts:{'occupied-dates':1,duration:2,'viewer-start':1},all:0});
 assert.deepEqual(review({readyFrom:'2010-11-07',readyTime:'00:00',readyFold:'later',minimumMinutes:30}).repeatedSchedulingFit,
  {usable:2,counts:{'occupied-dates':1,duration:2,ready:1},all:1});
 assert.equal(review({unavailableDates:[]}).repeatedSchedulingFit,undefined);
 assert.equal(review({minimumMinutes:''}).repeatedSchedulingFit,undefined);
 assert.deepEqual(review({},birth).repeatedSchedulingFit,pending.repeatedSchedulingFit);
});


test('the viewer start and minimum duration must be satisfied by the same repeated-clock choice',()=>{
 const options={start:'2024-11-03',end:'2024-11-03',zone:'America/New_York',time:'01:10',windowEnd:'02:00',
  viewerZone:'UTC',viewerStartFrom:'06:00',viewerStartUntil:'06:30',minimumMinutes:60};
 const review=patch=>reviewCandidateDates(null,{...options,...patch}).rows[0];
 const result=review({});
 assert.equal(result.status,'unavailable');
 assert.equal(result.fit.status,'confirm-clock');
 assert.deepEqual(result.repeatedSchedulingFit,{usable:2,counts:{duration:1,'viewer-start':1},all:0});
 assert.deepEqual(result.repeatedWindowPairs.map(row=>[row.start.occurrence,row.elapsedMinutes,row.viewerStartCheck.status]),
  [['earlier',110,'outside-start-window'],['later',50,'inside-start-window']]);
 assert.deepEqual(review({minimumMinutes:45}).repeatedSchedulingFit,{usable:2,counts:{duration:2,'viewer-start':1},all:1});
 assert.equal(review({viewerStartFrom:'',viewerStartUntil:''}).repeatedSchedulingFit,undefined);
 assert.equal(review({minimumMinutes:''}).repeatedSchedulingFit,undefined);
 assert.equal(review({fold:'earlier'}).viewerStartFit.status,'outside-start-window');
 assert.equal(review({fold:'later'}).fit.needs[0].id,'duration-short');
});


test('duration shortfall follows the checked clock choice and equality is enough',()=>{
 const options={start:'2024-11-03',end:'2024-11-03',zone:'America/New_York',time:'01:10',windowEnd:'02:00',
  viewerZone:'UTC',viewerStartFrom:'06:00',viewerStartUntil:'06:30'};
 const review=minimumMinutes=>reviewCandidateDates(null,{...options,minimumMinutes}).rows[0];
 const [early,late]=review(60).repeatedWindowPairs;
 assert.equal(early.durationCheck.shortfallMs,undefined);
 assert.equal(late.durationCheck.shortfallMs,600000);
 assert.equal(review(60).repeatedSchedulingFit.all,0);
 assert.equal(review(50).repeatedSchedulingFit.all,1);
 assert.equal(review(50).repeatedWindowPairs[1].durationCheck.shortfallMs,undefined);
});
