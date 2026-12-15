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
