import assert from 'node:assert/strict';
import {test} from 'node:test';
import {birthHourPossibilitiesFor,chart,natalClockCoverageFor} from './index.mjs';
const sample=(birthDate,zone='UTC',dayRule='midnight')=>({birthDate,zone,dayRule});
const all=q=>q.candidates.flatMap(c=>c.windows);

test('Clock possibilities retain all consistent hour signs but never fill the natal chart',()=>{
 const input=sample('2000-01-07');
 const ordinary=birthHourPossibilitiesFor(input);
 assert.equal(ordinary.profile,'jeong-feasible-birth-hour@1');
 assert.equal(ordinary.validLabels,1440);
 assert.equal(ordinary.occurrences,1440);
 assert.equal(ordinary.candidates.length,12);
 const rat=ordinary.candidates.find(c=>c.hour.branch==='Ja');
 assert.deepEqual(rat.windows.map(row=>[row.first,row.last,row.samples]),[['00:00','00:59',60],['23:00','23:59',60]]);
 assert.equal(chart(input).pillars.hour,null);
 assert.equal('selected' in ordinary,false);
 assert.equal('hourWindows' in natalClockCoverageFor(input),false);
 assert.throws(()=>birthHourPossibilitiesFor({...input,birthTime:'12:00'}),/recorded/);
 const late=birthHourPossibilitiesFor({...input,dayRule:'late-rat'});
 assert.equal(late.candidates.length,13);
 const head=all(late).find(r=>r.first==='00:00'),tail=all(late).find(r=>r.first==='23:00');
 assert.notEqual(tail.pillars.day.pillar,head.pillars.day.pillar);
 assert.notEqual(tail.pillars.hour.pillar,head.pillars.hour.pillar);
});

test('Gaps do not create candidate minutes and repeated labels retain both offsets',()=>{
 const gap=birthHourPossibilitiesFor(sample('2024-03-10','America/New_York'));
 assert.equal(gap.validLabels,1380);
 assert.equal(gap.occurrences,1380);
 assert.ok(all(gap).every(r=>r.last<'02:00'||r.first>='03:00'));
 const repeated=birthHourPossibilitiesFor(sample('2024-11-03','America/New_York'));
 assert.equal(repeated.validLabels,1440);
 assert.equal(repeated.occurrences,1500);
 assert.deepEqual(all(repeated).filter(r=>r.fold).map(r=>[r.first,r.last,r.fold,r.offsetSeconds]),[
  ['01:00','01:59','earlier',-14400],['01:00','01:59','later',-18000],
 ]);
 assert.equal(all(repeated).reduce((sum,r)=>sum+r.samples,0),1500);
});

test('With a declared longitude, sample bounds remain on the recorded clock',()=>{
 const input={...sample('2000-01-07'),birthLongitude:15};
 const alt=birthHourPossibilitiesFor(input);
 assert.equal(alt.clockBasis,'mean-solar');
 const first=all(alt).find(r=>r.first==='00:00');
 const timed=chart({...input,birthTime:'00:00'});
 assert.equal(first.pillars.hour.pillar,timed.pillars.hour.pillar);
 assert.equal(first.offsetSeconds,0);
 assert.equal(alt.occurrences,1440);
});

test('Lord Howe has a half-hour repeated window and a half-hour skipped window',()=>{
 const zone='Australia/Lord_Howe';
 // NSW daylight-saving rule: https://dcj.nsw.gov.au/about-us/daylight-saving.html
 const fold=birthHourPossibilitiesFor(sample('2024-04-07',zone));
 assert.deepEqual([fold.validLabels,fold.occurrences],[1440,1470]);
 assert.deepEqual(all(fold).filter(row=>row.fold).map(row=>[row.first,row.last,row.offsetSeconds]),[
  ['01:30','01:59',39600],['01:30','01:59',37800],
 ]);
 const gap=birthHourPossibilitiesFor(sample('2024-10-06',zone));
 assert.deepEqual([gap.validLabels,gap.occurrences],[1410,1410]);
 assert.ok(all(gap).every(row=>row.last<'02:00'||row.first>='02:30'));
 assert.throws(()=>chart({...sample('2024-10-06',zone),birthTime:'02:15'}),/did not occur/);
 assert.doesNotThrow(()=>chart({...sample('2024-10-06',zone),birthTime:'02:30'}));
});

test('One Hour Pillar can straddle Ipchun while Year and Month are unresolved',()=>{
 const natal=sample('2027-02-04');
 const result=birthHourPossibilitiesFor(natal);
 const chuk=result.candidates.find(c=>c.hour.pillar==='Eul Chuk');
 assert.deepEqual(chuk.varyingPillars,['year','month']);
 assert.deepEqual(chuk.windows.map(({first,last,pillars})=>[first,last,pillars.year.pillar,pillars.month.pillar]),[
  ['01:00','01:46','Byeong O','Sin Chuk'],['01:47','02:59','Jeong Mi','Im In'],
 ]);
 assert.equal(chart(natal).pillars,null);
 assert.ok(birthHourPossibilitiesFor(sample('2000-01-07')).candidates.every(c=>c.varyingPillars.length===0));
});

test('Seoul standard-time rollback is not a DST event and only the selected clock basis changes Late Rat results',()=>{
 // IANA Asia/Seoul standard offsets: https://github.com/eggert/tz/blob/main/asia#L2577-L2582
 const natal={...sample('1954-03-20','Asia/Seoul','late-rat'),birthTime:'23:30'};
 const sides=['earlier','later'];
 const civil=sides.map(fold=>chart({...natal,fold}));
 assert.deepEqual(civil.map(x=>[x.birthClock.utcOffsetSeconds,x.birthClock.utc,x.pillars.day.pillar,x.pillars.hour.pillar]),[
  [32400,'1954-03-20T14:30:00.000Z','Byeong Ja','Mu Ja'],
  [30600,'1954-03-20T15:00:00.000Z','Byeong Ja','Mu Ja'],
 ]);
 assert.ok(civil.every(x=>x.note.includes('No longitude adjustment')));
 const solar={...natal,birthLongitude:126.978};
 const resolved=sides.map(fold=>chart({...solar,fold}));
 assert.deepEqual(resolved.map(x=>[x.birthClock.pillarReferenceTime,x.pillars.day.pillar,x.pillars.hour.pillar]),[
  ['1954-03-20T22:57:55','Eul Hae','Jeong Hae'],['1954-03-20T23:27:55','Byeong Ja','Mu Ja'],
 ]);
 assert.ok(resolved.every((x,i)=>x.note.startsWith('Mean solar time applied')&&
  x.pillars.year.pillar===civil[i].pillars.year.pillar&&x.pillars.month.pillar===civil[i].pillars.month.pillar));
 const unknown={...solar,birthTime:''};
 assert.equal(chart(unknown).birthClock.utc,null);
 assert.deepEqual(all(birthHourPossibilitiesFor(unknown)).filter(x=>x.fold)
  .map(x=>[x.first,x.last,x.fold,x.offsetSeconds,x.pillars.hour.pillar]).sort(),[
  ['23:30','23:32','earlier',32400,'Jeong Hae'],['23:30','23:59','later',30600,'Mu Ja'],
  ['23:33','23:59','earlier',32400,'Mu Ja'],
 ]);
});

test('unknown-clock windows agree with explicitly timed charts at year, solar-term and clock rollback edges',()=>{
 const examples=[
  [sample('2027-02-04'),[['01:46',null],['01:47',null],['02:59',null]]],
  [{...sample('2027-01-05','Asia/Seoul','late-rat'),birthLongitude:126.978},[['22:59',null],['23:10',null],['23:11',null]]],
  [sample('1901-01-01','Pacific/Honolulu'),[['00:00',null],['12:00',null],['23:59',null]]],
  [{...sample('2024-04-07','Australia/Lord_Howe','late-rat'),birthLongitude:159.08},
   [['01:30','earlier'],['01:30','later'],['01:59','earlier'],['01:59','later'],['02:00',null]]],
 ];
 for(const [input,clocks] of examples){
  const coverage=natalClockCoverageFor(input,{hourWindows:true});
  assert.equal(coverage.hourWindows.reduce((sum,row)=>sum+row.samples,0),coverage.occurrences);
  for(const [birthTime,fold] of clocks){
   const window=coverage.hourWindows.find(row=>row.fold===fold&&row.first<=birthTime&&birthTime<=row.last);
   assert.ok(window,JSON.stringify({input,birthTime,fold}));
   const known=chart({...input,birthTime,...(fold?{fold}:{})});
   assert.deepEqual(window.pillars,known.pillars);
   assert.equal(window.offsetSeconds,known.birthClock.utcOffsetSeconds);
  }
 }
});
