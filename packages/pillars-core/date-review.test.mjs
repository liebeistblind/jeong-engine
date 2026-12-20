import test from 'node:test';
import assert from 'node:assert/strict';
import {candidateRepeatScope,reviewCandidateDates} from './date-review.mjs';
import {ilunFor} from './index.mjs';
const birth={birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul'};
const one=(date,extra={})=>({start:date,end:date,...extra});

test('Calendar order and declared availability survive a leap-day month rollover',()=>{
 const r=reviewCandidateDates(birth,{start:'2024-02-29',end:'2024-03-04',availability:'weekdays',purpose:'conversation'});
 assert.deepEqual(r.rows.map(p=>[p.date,p.weekday,p.status]),[
  ['2024-02-29',4,'reviewed'],['2024-03-01',5,'reviewed'],['2024-03-02',6,'excluded'],
  ['2024-03-03',0,'excluded'],['2024-03-04',1,'reviewed'],
 ]);
 assert.equal(r.rows[2].reason,'availability');
 assert.equal(r.rows[2].layers,null);
 assert.equal(r.clock.timeMode,'local-noon');
 assert.equal(r.rows[0].utc,'2024-02-29T03:00:00.000Z');
 assert.match(r.purpose.question,/privacy/);
});

test('Two references on the same day reveal a real Ipchun change without changing Ilun',()=>{
 const a=reviewCandidateDates(birth,one('2024-02-04',{time:'17:26',position:'year'})).rows[0];
 const b=reviewCandidateDates(birth,one('2024-02-04',{time:'17:28',position:'year'})).rows[0];
 assert.deepEqual(a.layers.ilun,b.layers.ilun);
 assert.notEqual(a.layers.wolun.pillar.pillar,b.layers.wolun.pillar.pillar);
 assert.ok(a.layers.seun.evidence.branch.matches.some(x=>x.id==='six-harmony'));
 assert.ok(b.layers.seun.evidence.branch.matches.some(x=>x.id==='six-clash'));
});

test('Observation time zone and DST can withhold a date without discarding other rows',()=>{
 const r=reviewCandidateDates(birth,{start:'2024-03-09',end:'2024-03-11',zone:'America/New_York',time:'02:30'});
 assert.deepEqual(r.rows.map(x=>x.status),['reviewed','unavailable','reviewed']);
 assert.equal(r.rows[1].reason,'clock-gap');
 const choices=one('2024-11-03',{zone:'America/New_York',time:'01:30'});
 assert.equal(reviewCandidateDates(birth,choices).rows[0].reason,'clock-ambiguous');
 const {rows:[a]}=reviewCandidateDates(birth,{...choices,fold:'earlier'});
 const {rows:[b]}=reviewCandidateDates(birth,{...choices,fold:'later'});
 assert.equal(Date.parse(b.utc)-Date.parse(a.utc),3600000);
});

test('Unknown birth Hour remains unknown, not excluded or no-match',()=>{
 const r=reviewCandidateDates({...birth,birthTime:''},one('2024-02-04',{position:'hour'})).rows[0];
 assert.equal(r.status,'reviewed');
 assert.ok(Object.values(r.layers).every(l=>l.evidence.branch.status==='unknown'&&l.evidence.stem.status==='unknown'));
});

test('Invalid or oversize ranges are rejected and the ephemeris edge stays explicit',()=>{
 assert.throws(()=>reviewCandidateDates(birth,{start:'2024-03-06',end:'2024-03-05'}),/last date/);
 assert.throws(()=>reviewCandidateDates(birth,{start:'2024-03-01',end:'2024-03-15'}),/at most 14/);
 assert.throws(()=>reviewCandidateDates(birth,one('2024-02-30')),/does not exist/);
 assert.throws(()=>reviewCandidateDates(birth,one('2024-03-04',{zone:'Mars/Olympus'})),/time zone/);
 const r=reviewCandidateDates(birth,one('1901-01-01'));
 assert.equal(r.rows[0].reason,'solar-cycle-range');
});

test('Outside a solar cycle keep exact day and schedule comparisons without inventing year or month',()=>{
 const opts={start:'1901-02-04',end:'1901-02-05',time:'12:00'};
 const [partial,full]=reviewCandidateDates(birth,opts).rows;
 assert.equal(partial.status,'partial-timing');
 assert.deepEqual(partial.layers.ilun.pillar,ilunFor(opts.start,opts.time,'Asia/Seoul').pillar);
 assert.equal(partial.saju.day.pillar.pillar,partial.layers.ilun.pillar.pillar);
 assert.equal(partial.saju.year,null);assert.equal(partial.saju.month,null);
 assert.equal(full.status,'reviewed');assert.ok(full.saju.year&&full.saju.month);
 const practical=reviewCandidateDates(null,opts);
 assert.equal(practical.rows[0].saju,undefined);
 assert.equal(practical.rows[0].status,'reviewed');
 assert.deepEqual(partial.fit,practical.rows[0].fit);
});
test('Repeated local start and finish offsets are shown without selecting a window',()=>{
 const date='2024-11-03',zone='America/New_York';
 const offsets=row=>row.repeatedLocalClocks.choices.map(x=>[x.occurrence,x.offsetSeconds]);
 const start=reviewCandidateDates(null,one(date,{zone,time:'01:15'})).rows[0];
 assert.equal(start.reason,'clock-ambiguous');
 assert.equal(start.utc,null);
 assert.equal(start.repeatedLocalClocks.endpoint,'start');
 assert.deepEqual(offsets(start),[['earlier',-14400],['later',-18000]]);
 const end=reviewCandidateDates(birth,one(date,{zone,time:'00:30',windowEnd:'01:30',endFold:''})).rows[0];
 assert.equal(end.window.clockIssue,'end-clock-ambiguous');
 assert.equal(end.window.utc,null);
 assert.equal(end.repeatedLocalClocks.endpoint,'end');
 assert.deepEqual(offsets(end),offsets(start));
 const selected=reviewCandidateDates(null,one(date,{zone,time:'00:30',windowEnd:'01:30',endFold:'later'})).rows[0];
 assert.equal(selected.window.elapsedMinutes,120);
 assert.equal(selected.repeatedLocalClocks,undefined);
 const skipped=reviewCandidateDates(null,one('2024-03-10',{zone,time:'02:30'})).rows[0];
 assert.equal(skipped.reason,'clock-gap');
 assert.equal(skipped.repeatedLocalClocks,undefined);
});

test('A repeated finish that falls before the chosen start has no elapsed window',()=>{
 const date='2024-11-03',zone='America/New_York';
 const row=reviewCandidateDates(null,one(date,{zone,time:'01:10',fold:'later',windowEnd:'01:30',endFold:''})).rows[0];
 assert.equal(row.fit.status,'confirm-clock');
 assert.equal(row.window.clockIssue,'end-clock-ambiguous');
 assert.equal(row.window.utc,null);
 assert.deepEqual(row.repeatedLocalClocks.choices.map(({occurrence,offsetSeconds,startsBeforeFinish,elapsedMinutes})=>[
  occurrence,offsetSeconds,startsBeforeFinish,elapsedMinutes,
 ]),[['earlier',-14400,false,null],['later',-18000,true,20]]);
});

test('A nominally earlier finish can wait for a real rollback occurrence',()=>{
 const zone='America/New_York',date='2024-11-03';
 const options={zone,time:'01:50',fold:'earlier',windowEnd:'01:10',endFold:''};
 const row=reviewCandidateDates(null,one(date,options)).rows[0];
 assert.equal(row.window.clockIssue,'end-clock-ambiguous');
 assert.equal(row.window.elapsedMinutes,null);
 assert.deepEqual(row.repeatedLocalClocks.choices.map(x=>[x.occurrence,x.elapsedMinutes]),[['earlier',null],['later',20]]);
 assert.throws(()=>reviewCandidateDates(null,one('2024-11-04',options)),/after the start time/);
 assert.throws(()=>reviewCandidateDates(null,one(date,{...options,fold:'later'})),/after the start time/);
 const selected=reviewCandidateDates(null,one(date,{...options,endFold:'later'})).rows[0];
 assert.equal(selected.window.elapsedMinutes,20);
 assert.equal(selected.window.wallMinutes,-40);
 // Explicit occurrence selections are meaningful only on a day with a real repeat.
 const explicit={...options,endFold:'later'};
 assert.throws(()=>reviewCandidateDates(null,one('2024-11-04',explicit)),/after the start time/);
 assert.throws(()=>reviewCandidateDates(birth,one('2024-11-04',explicit)),/after the start time/);
 const range=reviewCandidateDates(null,{...one(date,explicit),end:'2024-11-04'});
 assert.equal(range.rows[0].window.elapsedMinutes,20);
 assert.equal(range.rows[1].window.clockIssue,'clock-order');
 assert.equal(range.rows[1].window.elapsedMinutes,null);
});

test('Repeated start choices compare elapsed time with an independently resolved finish',()=>{
 const zone='America/New_York',date='2024-11-03';
 const choices={zone,time:'01:30',windowEnd:'01:45',endFold:'earlier'};
 const row=reviewCandidateDates(null,one(date,choices)).rows[0];
 assert.equal(row.reason,'clock-ambiguous');
 assert.equal(row.window,null);
 assert.deepEqual(row.repeatedLocalClocks.choices.map(x=>[x.occurrence,x.startsBeforeFinish,x.elapsedMinutes]),[
  ['earlier',true,15],['later',false,null],
 ]);
 const bothOpen=reviewCandidateDates(null,one(date,{...choices,endFold:''})).rows[0];
 assert.equal(bothOpen.repeatedLocalClocks.choices[0].elapsedMinutes,undefined);
 assert.equal(bothOpen.fit.status,'confirm-clock');
 assert.equal(bothOpen.utc,null);
 assert.equal(bothOpen.layers,null);
 assert.deepEqual(bothOpen.repeatedWindowPairs.map(({start,end,elapsedMinutes})=>[start.occurrence,end.occurrence,start.offsetSeconds,end.offsetSeconds,elapsedMinutes]),[
  ['earlier','earlier',-14400,-14400,15],['earlier','later',-14400,-18000,75],
  ['later','earlier',-18000,-14400,null],['later','later',-18000,-18000,15],
 ]);
 assert.deepEqual(row.repeatedWindowPairs.map(({start,end,elapsedMinutes})=>[start.occurrence,end.occurrence,elapsedMinutes]),[
  ['earlier','earlier',15],['later','earlier',null],
 ]);
 const selected=reviewCandidateDates(null,one(date,{...choices,fold:'earlier'})).rows[0];
 assert.equal(selected.window.elapsedMinutes,15);
 assert.equal(selected.repeatedWindowPairs,undefined);
});

test('Joint repeated window alternatives match explicit instants without using birth data',()=>{
 const zone='America/New_York',date='2024-11-03';
 const choices={zone,time:'01:20',windowEnd:'01:20',endFold:''};
 const options=reviewCandidateDates(birth,one(date,choices)).rows[0];
 assert.equal(options.saju,undefined);
 assert.deepEqual(options.repeatedWindowPairs.map(x=>x.elapsedMinutes),[null,60,null,null]);
 assert.equal(reviewCandidateDates(null,one(date,{...choices,fold:'earlier',endFold:'later'})).rows[0].window.elapsedMinutes,60);
 const fixedFinish=reviewCandidateDates(null,one(date,{...choices,windowEnd:'02:20'})).rows[0];
 assert.deepEqual(fixedFinish.repeatedWindowPairs.map(({start,end,elapsedMinutes})=>[start.occurrence,end.occurrence,elapsedMinutes]),[
  ['earlier',null,120],['later',null,60],
 ]);
});

test('A repeated Seoul window can meet a duration minimum without becoming a selected date',()=>{
 const date='1954-03-20',zone='Asia/Seoul',base={zone,time:'23:35',windowEnd:'23:50',fold:'',endFold:''};
 const active=reviewCandidateDates(null,one(date,{...base,minimumMinutes:30}));
 const row=active.rows[0];
 assert.equal(active.mode,'schedule-only');
 assert.equal(row.fit.status,'confirm-clock');
 assert.deepEqual(active.shortlist['confirm-clock'],[date]);
 assert.deepEqual(active.shortlist['preferred-fit'],[]);
 assert.equal(row.window,null);assert.equal(row.utc,null);
 assert.deepEqual(row.repeatedWindowPairs.map(x=>[x.elapsedMinutes,x.durationCheck?.status??null]),[
  [15,'below-minimum'],[45,'meets-minimum'],[null,null],[15,'below-minimum'],
 ]);
 const equal=reviewCandidateDates(null,one(date,{...base,minimumMinutes:45})).rows[0];
 assert.equal(equal.repeatedWindowPairs[1].durationCheck.status,'meets-minimum');
 assert.ok(reviewCandidateDates(null,one(date,base)).rows[0].repeatedWindowPairs.every(x=>!x.durationCheck));
});

test('Each feasible repeated-clock pair checks readiness against its own start, not the longest interval',()=>{
 const date='1954-03-20',zone='Asia/Seoul';
 const input={zone,time:'23:35',windowEnd:'23:50',fold:'',endFold:'',minimumMinutes:30,
  readyFrom:date,readyTime:'23:40',readyFold:'earlier'};
 const row=reviewCandidateDates(null,one(date,input)).rows[0];
 assert.equal(row.fit.status,'confirm-clock');
 assert.equal(row.window,null);assert.equal(row.utc,null);
 assert.deepEqual(row.repeatedWindowPairs.map(x=>[x.elapsedMinutes,x.durationCheck?.status??null,x.readyCheck?.status??null]),[
  [15,'below-minimum','before-ready'],[45,'meets-minimum','before-ready'],[null,null,null],[15,'below-minimum','at-or-after-ready'],
 ]);
 assert.deepEqual(row.repeatedPairPlan,{usable:3,ready:1,duration:1,both:0});
 const equal=reviewCandidateDates(null,one(date,{...input,readyTime:'23:35'})).rows[0];
 assert.equal(equal.repeatedWindowPairs[1].readyCheck.status,'at-or-after-ready');
 assert.deepEqual(equal.repeatedPairPlan,{usable:3,ready:3,duration:1,both:1});
 assert.equal(equal.fit.status,'confirm-clock');
 const noReady=reviewCandidateDates(null,one(date,{...input,readyTime:''})).rows[0];
 assert.equal(noReady.repeatedPairPlan,undefined);
});

test('The second zone displays possible intervals independently without resolving a repeated start or finish',()=>{
 const date='1954-03-20',zone='Asia/Seoul',viewerZone='America/Los_Angeles';
 const input={zone,viewerZone,time:'23:35',windowEnd:'23:50',fold:'',endFold:''};
 const row=reviewCandidateDates(null,one(date,input)).rows[0];
 assert.equal(row.viewerClock,null);assert.equal(row.utc,null);assert.equal(row.window,null);assert.equal(row.fit.status,'confirm-clock');
 assert.deepEqual(row.repeatedWindowPairs.map(({viewerClock:x})=>x?[x.zone,x.start.date,x.start.time,x.end.time]:null),[
  [viewerZone,date,'06:35:00','06:50:00'],[viewerZone,date,'06:35:00','07:20:00'],null,[viewerZone,date,'07:05:00','07:20:00'],
 ]);
 assert.ok(reviewCandidateDates(null,one(date,{...input,viewerZone:''})).rows[0].repeatedWindowPairs.every(x=>!x.viewerClock));
});

test('Separate second-zone labels cannot turn an impossible New York rollback pair into a window',()=>{
 const date='2024-11-03';
 const input={zone:'America/New_York',viewerZone:'Asia/Seoul',time:'01:30',windowEnd:'01:45',
  viewerStartFrom:'15:25',viewerStartUntil:'15:35',viewerEndFrom:'14:40',viewerEndUntil:'14:50'};
 for(const extra of [{},{viewerEndFrom:'15:40',viewerEndUntil:'15:50'}]){
  const row=reviewCandidateDates(null,one(date,{...input,...extra})).rows[0];
  assert.equal(row.fit.status,'confirm-clock');
  assert.deepEqual([row.viewerStartFit.status,row.viewerEndFit.status],['unresolved','unresolved']);
  assert.equal(row.viewerClock,null);
  assert.deepEqual(row.repeatedWindowPairs.map(({viewerClock:x})=>x?[x.start.time,x.end.time]:null),[
   ['14:30:00','14:45:00'],['14:30:00','15:45:00'],null,['15:30:00','15:45:00'],
  ]);
 }
});

test('Both second-zone windows must be satisfied by the same feasible rollback interval',()=>{
 const date='2024-11-03';
 const input={zone:'America/New_York',viewerZone:'Asia/Seoul',time:'01:30',windowEnd:'01:45',
  viewerStartFrom:'15:25',viewerStartUntil:'15:35',viewerEndFrom:'14:40',viewerEndUntil:'14:50'};
 const miss=reviewCandidateDates(null,one(date,input)).rows[0];
 const hit=reviewCandidateDates(null,one(date,{...input,viewerEndFrom:'15:40',viewerEndUntil:'15:50'})).rows[0];
 assert.deepEqual(miss.repeatedViewerWindows,{usable:3,both:0});
 assert.deepEqual(hit.repeatedViewerWindows,{usable:3,both:1});
 assert.equal(miss.repeatedWindowPairs[2].viewerStartCheck,undefined);
 assert.equal(miss.repeatedWindowPairs[2].viewerEndCheck,undefined);
 assert.equal(hit.repeatedWindowPairs[3].viewerStartCheck.status,'inside-start-window');
 assert.equal(hit.repeatedWindowPairs[3].viewerEndCheck.status,'inside-end-window');
 for(const row of [miss,hit]){
  assert.equal(row.fit.status,'confirm-clock');assert.equal(row.utc,null);assert.equal(row.window,null);assert.equal(row.viewerClock,null);
 }
});

test('Repeated-clock scopes use actual start or next-day finish instants',()=>{
 const scope=(start,end,dayOffset=0)=>candidateRepeatScope({start,end,time:'01:30',zone:'America/New_York',dayOffset});
 const ny=scope('2024-11-03','2024-11-03');
 assert.equal(ny,[Date.parse('2024-11-03T05:30Z'),Date.parse('2024-11-03T06:30Z')].join(','));
 assert.equal(scope('2024-11-02','2024-11-04'),ny);
 assert.equal(scope('2024-11-02','2024-11-02',1),ny);
 assert.equal(scope('2024-11-04','2024-11-04'),'');
 assert.notEqual(scope('2025-11-02','2025-11-02'),ny);
 assert.equal(scope('2025-11-02','2024-11-04'),null);
});

test('one repeated booking endpoint keeps readiness and duration tied to the same real interval',()=>{
 const date='2024-11-03',zone='America/New_York';
 const result=reviewCandidateDates(null,one(date,{zone,time:'01:15',windowEnd:'02:00',
  minimumMinutes:60,readyFrom:date,readyTime:'01:00',readyFold:'later'}));
 const [row]=result.rows;
 assert.equal(row.utc,null);
 assert.equal(row.window,null);
 assert.equal(row.fit.status,'confirm-clock');
 assert.deepEqual(result.shortlist['confirm-clock'],[date]);
 assert.deepEqual(row.repeatedWindowPairs.map(({start,end,elapsedMinutes,readyCheck,durationCheck})=>[
  start.occurrence,end.occurrence,elapsedMinutes,readyCheck.status,durationCheck.status,
 ]),[['earlier',null,105,'before-ready','meets-minimum'],['later',null,45,'at-or-after-ready','below-minimum']]);
 assert.deepEqual(row.repeatedPairPlan,{usable:2,ready:1,duration:1,both:0});
});

test('a single confirmed start retains independent finish candidates without selecting one',()=>{
 const date='2024-11-03',zone='America/New_York';
 const row=reviewCandidateDates(null,one(date,{zone,time:'00:55',windowEnd:'01:20',
  minimumMinutes:60})).rows[0];
 assert.equal(row.window.utc,null);
 assert.equal(row.fit.status,'confirm-clock');
 assert.deepEqual(row.repeatedWindowPairs.map(({start,end,elapsedMinutes,durationCheck})=>[
  start.occurrence,end.occurrence,elapsedMinutes,durationCheck.status,
 ]),[[null,'earlier',25,'below-minimum'],[null,'later',85,'meets-minimum']]);
});
