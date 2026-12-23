import assert from 'node:assert/strict';
import {test} from 'node:test';
import {reviewCandidateDates} from './date-review.mjs';

const birth={birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul'};
const base={start:'2010-11-07',end:'2010-11-07',zone:'America/St_Johns',time:'00:00',windowEnd:'00:05',fold:'earlier',endFold:'later'};
const compare=options=>reviewCandidateDates(birth,options).rows[0];

test('Equal endpoint day pillars can conceal two checked Ilun changes inside the window',()=>{
 const midnight=compare(base);
 assert.equal(midnight.window.status,'same-at-endpoints');
 assert.deepEqual(midnight.window.changed,[]);
 const elapsed=midnight.window.occupiedDaySpans;
 assert.equal(elapsed.elapsedMs,3900000);
 assert.deepEqual(elapsed.spans.map(row=>[row.pillar,row.startUtc,row.endExclusiveUtc,row.elapsedMs]),[
  ['Sin Yu','2010-11-07T02:30:00.000Z','2010-11-07T02:31:00.000Z',60000],
  ['Gyeong Sin','2010-11-07T02:31:00.000Z','2010-11-07T03:30:00.000Z',3540000],
  ['Sin Yu','2010-11-07T03:30:00.000Z','2010-11-07T03:35:00.000Z',300000],
 ]);
 const {start,lastOccupied,finish,cutovers}=midnight.window.occupiedContext;
 assert.equal(start.pillars.ilun,'Sin Yu');
 assert.equal(finish.pillars.ilun,start.pillars.ilun);
 assert.equal(lastOccupied.pillars.ilun,start.pillars.ilun);
 assert.deepEqual(cutovers.map(c=>[c.utc,c.names[0],c.before.pillars.ilun,c.after.pillars.ilun]),[
  ['2010-11-07T02:31:00.000Z','Local clock rolls back','Sin Yu','Gyeong Sin'],
  ['2010-11-07T03:30:00.000Z','Local midnight','Gyeong Sin','Sin Yu'],
 ]);
 assert.ok(cutovers.every(c=>Date.parse(c.after.utc)-Date.parse(c.before.utc)===1));
 const lateRat=compare({...base,dayRule:'late-rat'});
 assert.deepEqual(lateRat.window.occupiedContext.cutovers,[]);
 assert.equal(lateRat.window.occupiedDaySpans,undefined);
 assert.equal(compare({...base,windowEnd:'00:00',endFold:''}).window.occupiedDaySpans,undefined);
 assert.deepEqual(midnight.fit,lateRat.fit);
 assert.deepEqual(midnight.fit,reviewCandidateDates(null,base).rows[0].fit);
});

test('A single overnight window distinguishes separated visits from uninterrupted time and excludes the finish',()=>{
 const settings={...base,start:'2004-10-30',end:'2004-10-30',time:'23:59',windowEnd:'00:01',dayRule:'midnight',endDayOffset:1};
 const long=compare(settings).window;
 const exact=compare({...settings,windowEnd:'00:00'}).window;
 const minutes=view=>view.occupiedDaySpans.spans.map(row=>[row.pillar,row.elapsedMs/60000]);
 assert.deepEqual(minutes(long),[['Im O',1],['Gye Mi',1],['Im O',59],['Gye Mi',1]]);
 assert.deepEqual(minutes(exact),minutes(long).slice(0,3));
 const totals=view=>view.occupiedDaySpans.visitTotals.map(({pillar,elapsedMs,visits,longestMs})=>
  [pillar,elapsedMs/60000,visits,longestMs/60000]);
 assert.deepEqual(totals(long),[['Im O',60,2,59],['Gye Mi',2,2,1]]);
 assert.deepEqual(totals(exact),[['Im O',60,2,59],['Gye Mi',1,1,1]]);
 assert.equal(exact.occupiedContext.lastOccupied.pillars.ilun,'Im O');
 assert.equal(exact.occupiedContext.finish.pillars.ilun,'Gye Mi');
 assert.deepEqual(long.occupiedContext.cutovers.map(x=>x.utc),[
  '2004-10-31T02:30:00.000Z','2004-10-31T02:31:00.000Z','2004-10-31T03:30:00.000Z',
 ]);
 assert.deepEqual(exact.occupiedContext.cutovers.map(x=>x.utc),long.occupiedContext.cutovers.slice(0,2).map(x=>x.utc));
});

test('Exact finish excludes a re-entry while a skipped midnight can still change the day',()=>{
 const exact=compare({...base,windowEnd:'00:00'});
 assert.equal(exact.window.occupiedContext.cutovers.length,1);
 assert.deepEqual(exact.window.occupiedDaySpans.spans.map(row=>[row.pillar,row.elapsedMs]),[
  ['Sin Yu',60000],['Gyeong Sin',3540000],
 ]);
 assert.notEqual(exact.window.occupiedContext.lastOccupied.pillars.ilun,exact.window.occupiedContext.finish.pillars.ilun);
 const gap={start:'2018-11-03',end:'2018-11-03',zone:'America/Sao_Paulo',time:'23:30',windowEnd:'01:30',endDayOffset:1};
 const [cut]=compare(gap).window.occupiedContext.cutovers;
 assert.equal(cut.utc,'2018-11-04T03:00:00.000Z');
 assert.deepEqual(cut.names,['Local clock moves forward']);
 assert.deepEqual([cut.before.pillars.ilun,cut.after.pillars.ilun],['Gi Hae','Gyeong Ja']);
 assert.deepEqual(compare({...gap,dayRule:'late-rat'}).window.occupiedContext.cutovers,[]);
});
