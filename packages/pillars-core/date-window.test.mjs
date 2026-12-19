import test from 'node:test';
import assert from 'node:assert/strict';
import {reviewCandidateDates} from './date-review.mjs';
const birth={birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul'};
const when=(date,opt)=>reviewCandidateDates(birth,{start:date,end:date,...opt}).rows[0];

test('Ipchun moves two timing layers within one window without penalizing practical fit',()=>{
 const date='2024-02-04';
 const r=when(date,{time:'17:26',windowEnd:'17:28',preferredWeekdays:[0]});
 assert.equal(r.fit.status,'preferred-fit');
 assert.equal(r.window.status,'different-at-endpoints');
 assert.deepEqual(r.window.changed.map(x=>x.level),['seun','wolun']);
 assert.deepEqual(r.window.changed.map(x=>x.boundary?.name),['Start of Spring','Start of Spring']);
 const boundary=r.window.changed[0].boundary;
 assert.deepEqual(boundary,r.window.changed[1].boundary);
 assert.equal(boundary.kind,'solar-term');
 assert.ok(Date.parse(boundary.utc)>Date.parse(r.utc)&&Date.parse(boundary.utc)<=Date.parse(r.window.utc));
 assert.equal(r.window.elapsedMinutes,2);
 assert.equal(r.layers.ilun.pillar.pillar,'Mu Sul');
});
test('The declared Late Rat boundary can change Ilun within the same civil date',()=>{
 const r=when('2024-03-05',{time:'22:59',windowEnd:'23:01',dayRule:'late-rat'});
 assert.deepEqual(r.window.changed.map(x=>x.level),['ilun']);
 assert.deepEqual(r.window.changed[0].boundary,{kind:'civil',name:'Late Rat',utc:'2024-03-05T14:00:00.000Z'});
 const same=when('2024-03-05',{time:'22:59',windowEnd:'23:01'});
 assert.equal(same.window.status,'same-at-endpoints');
 assert.deepEqual(same.window.changed,[]);
});
test('An impossible end clock needs a time check even when the start is usable',()=>{
 const date='2024-03-10';
 const r=when(date,{time:'01:30',windowEnd:'02:30',zone:'America/New_York',preferredWeekdays:[0]});
 assert.equal(r.status,'reviewed');
 assert.equal(r.fit.status,'confirm-clock');
 assert.equal(r.window.clockIssue,'end-clock-gap');
 assert.equal(r.window.utc,null);
 const resolved=when(date,{time:'01:30',windowEnd:'03:30',zone:'America/New_York'});
 assert.equal(resolved.fit.status,'possible');
 assert.equal(resolved.window.wallMinutes,120);
 assert.equal(resolved.window.elapsedMinutes,60);
});
test('Clock ambiguity at the end can be resolved explicitly; reversed same-date windows are rejected',()=>{
 const date='2024-11-03';
 const r=when(date,{time:'00:45',windowEnd:'01:30',zone:'America/New_York'});
 assert.equal(r.window.clockIssue,'end-clock-ambiguous');
 assert.equal(r.fit.status,'confirm-clock');
 const earlier=when(date,{time:'00:45',windowEnd:'01:30',zone:'America/New_York',fold:'earlier'});
 const later=when(date,{time:'00:45',windowEnd:'01:30',zone:'America/New_York',fold:'later'});
 assert.equal(later.window.elapsedMinutes-earlier.window.elapsedMinutes,60);
 assert.throws(()=>when(date,{time:'14:00',windowEnd:'13:00'}),/same date after/);
});

test('An ordinary solar month cutover reports one shared instant across local clocks',()=>{
 const seoul=when('2024-04-04',{time:'16:01',windowEnd:'16:03'});
 const utc=when('2024-04-04',{time:'07:01',windowEnd:'07:03',zone:'UTC'});
 assert.deepEqual(seoul.window.changed,utc.window.changed);
 assert.deepEqual(seoul.window.changed.map(x=>x.level),['wolun']);
 assert.equal(seoul.window.changed[0].boundary?.kind,'solar-term');
 assert.ok(Date.parse(seoul.window.changed[0].boundary.utc)>Date.parse(seoul.utc));
 assert.equal(seoul.fit.status,'possible');
});

test('Repeated-start and repeated-end occurrences can be selected independently',()=>{
 const date='2024-11-03',options={time:'01:10',windowEnd:'01:50',zone:'America/New_York'};
 const both=when(date,{...options,fold:'earlier',endFold:'later'});
 assert.equal(both.utc,'2024-11-03T05:10:00.000Z');
 assert.equal(both.window.utc,'2024-11-03T06:50:00.000Z');
 assert.equal(both.window.elapsedMinutes,100);
 assert.equal(both.window.wallMinutes,40);
 assert.equal(both.selectedOccurrence,'earlier');
 assert.equal(both.window.selectedOccurrence,'later');
 assert.equal(when(date,{...options,fold:'earlier'}).window.elapsedMinutes,40);
 assert.equal(when(date,{...options,fold:'earlier',endFold:''}).window.clockIssue,'end-clock-ambiguous');
 assert.equal(when(date,{...options,fold:'later',endFold:'earlier'}).window.clockIssue,'clock-order');
 assert.equal(when(date,{...options,endFold:'later'}).reason,'clock-ambiguous');
 assert.throws(()=>when(date,{...options,endFold:'first'}),/clock setting/);
});

test('An earlier end label only works when the resolved instant really comes later',()=>{
 const options={time:'01:55',windowEnd:'01:05',zone:'America/New_York',fold:'earlier',endFold:'later'};
 const repeated=when('2024-11-03',options);
 assert.equal(repeated.window.elapsedMinutes,10);
 assert.equal(repeated.window.wallMinutes,-50);
 assert.throws(()=>when('2024-11-04',options),/after the start time/);
 const mixed=reviewCandidateDates(null,{...options,start:'2024-11-03',end:'2024-11-04'});
 assert.equal(mixed.rows[0].window.elapsedMinutes,10);
 assert.equal(mixed.rows[1].window.clockIssue,'clock-order');
 assert.equal(mixed.rows[1].fit.status,'confirm-clock');
});

test('Identical repeated clock labels can bracket a solar month cutover',()=>{
 const row=when('2009-04-05',{time:'02:04',windowEnd:'02:04',zone:'Australia/Adelaide',fold:'earlier',endFold:'later'});
 assert.equal(row.utc,'2009-04-04T15:34:00.000Z');
 assert.equal(row.window.utc,'2009-04-04T16:34:00.000Z');
 assert.equal(row.window.elapsedMinutes,60);
 assert.equal(row.window.wallMinutes,0);
 assert.equal(row.window.status,'different-at-endpoints');
 assert.deepEqual(row.window.changed.map(({level,before,after})=>({level,before,after})),[{level:'wolun',before:'Jeong Myo',after:'Mu Jin'}]);
 const boundary=row.window.changed[0].boundary;
 assert.equal(boundary.name,'Clear and Bright');
 assert.ok(Date.parse(row.utc)<Date.parse(boundary.utc)&&Date.parse(boundary.utc)<=Date.parse(row.window.utc));
});

test('Explicit occurrences resolve dates separately within one planning range',()=>{
 const {rows}=reviewCandidateDates(birth,{start:'2024-11-02',end:'2024-11-04',zone:'America/New_York',
  time:'01:55',windowEnd:'01:05',fold:'earlier',endFold:'later',preferredWeekdays:[0,1,6]});
 assert.deepEqual(rows.map(row=>[row.date,row.fit.status,row.window.elapsedMinutes,row.window.clockIssue]),[
  ['2024-11-02','confirm-clock',null,'clock-order'],
  ['2024-11-03','preferred-fit',10,null],
  ['2024-11-04','confirm-clock',null,'clock-order'],
 ]);
});

test('Next-day windows are explicit and preserve the selected civil day convention',()=>{
 const date='2024-03-05',opts={time:'23:30',windowEnd:'00:30',endDayOffset:1,minimumMinutes:60};
 const civil=when(date,opts);
 assert.equal(civil.window.date,'2024-03-06');
 assert.equal(civil.window.utc,'2024-03-05T15:30:00.000Z');
 assert.equal(civil.window.elapsedMinutes,60);
 assert.equal(civil.window.wallMinutes,60);
 assert.equal(civil.fit.status,'possible');
 assert.deepEqual(civil.window.changed.map(x=>x.boundary),[{kind:'civil',name:'Local midnight',utc:'2024-03-05T15:00:00.000Z'}]);
 const late=when(date,{...opts,dayRule:'late-rat'});
 assert.equal(late.window.status,'same-at-endpoints');
 assert.throws(()=>when(date,{...opts,endDayOffset:0}),/same date after/);
 assert.throws(()=>when(date,{...opts,endDayOffset:2}),/same date or next date/);
 assert.throws(()=>when(date,{...opts,time:''}),/Enter both times/);
});

test('The next-day end uses its own clock validity and does not create a date outside the calendar',()=>{
 const zone='America/New_York',opts={time:'22:30',windowEnd:'03:30',endDayOffset:1,zone,minimumMinutes:270};
 const short=when('2024-03-09',opts);
 assert.equal(short.window.wallMinutes,300);
 assert.equal(short.window.elapsedMinutes,240);
 assert.equal(short.fit.needs[0].id,'duration-short');
 const gap=when('2024-03-09',{...opts,windowEnd:'02:30'});
 assert.equal(gap.window.date,'2024-03-10');
 assert.equal(gap.window.clockIssue,'end-clock-gap');
 assert.equal(gap.fit.status,'confirm-clock');
 const edge=when('2099-12-31',opts);
 assert.equal(edge.window.date,'2100-01-01');
 assert.equal(edge.window.clockIssue,'end-date-range');
 assert.equal(edge.fit.status,'confirm-clock');
});

test('An overnight end can repeat independently of the start on the previous date',()=>{
 const opts={time:'23:30',windowEnd:'01:30',zone:'America/New_York',endDayOffset:1,minimumMinutes:150};
 const rows=['','earlier','later'].map(endFold=>when('2024-11-02',{...opts,endFold}));
 assert.deepEqual(rows.map(r=>r.fit.status),['confirm-clock','outside-plan','possible']);
 assert.deepEqual(rows.map(r=>r.window.elapsedMinutes),[null,120,180]);
 assert.deepEqual(rows.map(r=>r.window.selectedOccurrence),[null,'earlier','later']);
 assert.equal(rows[2].window.date,'2024-11-03');
});

test('An overnight end uses its own Seun and Wolun as well as its Ilun',()=>{
 const row=when('2024-02-03',{time:'23:00',windowEnd:'18:00',endDayOffset:1});
 const regions=row.window.changed;
 assert.deepEqual(regions.map(x=>x.level),['seun','wolun','ilun']);
 assert.deepEqual(regions[0].boundary,regions[1].boundary);
 assert.equal(regions[0].boundary.name,'Start of Spring');
 assert.equal(regions[0].boundary.utc,'2024-02-04T08:26:49.630Z');
 assert.equal(regions[2].boundary.utc,'2024-02-03T15:00:00.000Z');
});

test('The right endpoint can show a new pillar without the booked interval crossing the boundary',()=>{
 const date='2024-03-05',base={time:'22:59',dayRule:'late-rat'};
 const atEnd=when(date,{...base,windowEnd:'23:00'});
 const inside=when(date,{...base,windowEnd:'23:01'});
 assert.equal(atEnd.window.status,'different-at-endpoints');
 assert.equal(atEnd.window.changed[0].boundaryPosition,'at-end');
 assert.equal(atEnd.window.changed[0].boundary.utc,atEnd.window.utc);
 assert.equal(atEnd.window.elapsedMinutes,1);
 assert.equal(inside.window.changed[0].boundaryPosition,'within');
 assert.equal(atEnd.fit.status,inside.fit.status);
 const midnight=when(date,{time:'23:59',windowEnd:'00:00',endDayOffset:1});
 assert.equal(midnight.window.occupiesEndDate,false);
 assert.equal(midnight.window.changed[0].boundaryPosition,'at-end');
});

test('A pre-range Late Rat window retains the confirmed day cutover without inventing solar endpoints',()=>{
 const date='1901-02-03',opts={zone:'UTC',time:'22:59',windowEnd:'23:01',dayRule:'late-rat'};
 const r=when(date,opts);
 assert.equal(r.window.status,'timing-unavailable');
 assert.equal(r.window.elapsedMinutes,2);
 assert.deepEqual(r.window.dayEndpoints,{before:'Im Ja',after:'Gye Chuk'});
 assert.deepEqual(r.window.changed,[{level:'ilun',before:'Im Ja',after:'Gye Chuk',
  boundary:{kind:'civil',name:'Late Rat',utc:'1901-02-03T23:00:00.000Z'},boundaryPosition:'within'}]);
 const end=when(date,{...opts,windowEnd:'23:00'});
 assert.equal(end.window.changed[0].boundaryPosition,'at-end');
 const unchanged=when(date,{...opts,dayRule:'midnight'});
 assert.deepEqual(unchanged.window.changed,[]);
 assert.deepEqual(unchanged.window.dayEndpoints,{before:'Im Ja',after:'Im Ja'});
});
test('An overnight Late Rat window can contain one cutoff plus another at its excluded end',()=>{
 const opts={time:'22:59',windowEnd:'23:00',endDayOffset:1,dayRule:'late-rat',zone:'UTC'};
 const row=when('2024-03-05',opts);
 assert.equal(row.fit.status,'possible');
 assert.equal(row.window.elapsedMinutes,1441);
 assert.deepEqual(row.window.changed.map(r=>r.level),['ilun']);
 assert.deepEqual(row.window.changed[0].earlierBoundaries,[{kind:'civil',name:'Late Rat',utc:'2024-03-05T23:00:00.000Z'}]);
 assert.equal(row.window.changed[0].boundary.utc,'2024-03-06T23:00:00.000Z');
 assert.equal(row.window.changed[0].boundaryPosition,'at-end');
 const inside=when('2024-03-05',{...opts,windowEnd:'23:01'});
 assert.deepEqual(inside.window.changed[0].earlierBoundaries,row.window.changed[0].earlierBoundaries);
 assert.equal(inside.window.changed[0].boundaryPosition,'within');
});
test('Local noon is a comparison reference, not an assumed event start',()=>{
 const date='2024-02-04',options={start:date,end:date,zone:'Asia/Seoul'};
 const chart={birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul',dayRule:'midnight'};
 for(const birth of [null,chart]){
  const noon=reviewCandidateDates(birth,options);
  assert.equal(noon.clock.timeMode,'local-noon');
  assert.equal(noon.rows[0].window,null);
  assert.throws(()=>reviewCandidateDates(birth,{...options,windowEnd:'13:00'}),/Enter a start time before adding an end time/);
  const window=reviewCandidateDates(birth,{...options,time:'12:00',windowEnd:'13:00'});
  assert.equal(window.clock.timeMode,'entered');
  assert.equal(window.rows[0].window.elapsedMinutes,60);
 }
});
