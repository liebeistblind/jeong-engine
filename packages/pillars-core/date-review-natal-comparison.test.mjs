import assert from 'node:assert/strict';
import {test} from 'node:test';
import {reviewCandidateDates} from './date-review.mjs';

const birth={birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul'};
const opts={start:'2027-02-01',end:'2027-02-03',zone:'Asia/Seoul',time:'12:00'};
test('Date selection retains both kinds of checked natal cue and uses the candidate Day Stem and hidden stem',()=>{
 const result=reviewCandidateDates(birth,opts);
 const [{saju},,third]=result.rows;
 assert.equal(saju.day.pillar.pillar,'Sin Hae');
 assert.equal(saju.day.structure.pattern,'mixed');
 assert.ok(saju.day.structure.coordination.some(x=>x.position==='day'&&x.id==='half-combination'));
 assert.ok(saju.day.structure.adjustment.some(x=>x.position==='hour'&&x.id==='six-clash'));
 assert.deepEqual(saju.day.emphases.flatMap(x=>x.basis.map(b=>b.slot)).sort(),['principal','visible']);
 assert.notEqual(saju.month.pillar.pillar,saju.day.pillar.pillar);
 assert.equal(third.saju.day.structure.pattern,'adjustment-only');
 assert.equal('score' in saju.day,false);
 assert.ok(reviewCandidateDates(null,opts).rows.every(row=>!row.saju));
});

test('Unknown birth time withholds unresolved signs; scheduling never changes an attained date interpretation',()=>{
 const a=reviewCandidateDates({...birth,birthTime:''},opts);
 assert.ok(a.rows.every(row=>row.saju.day.structure.withheld>0));
 const r=reviewCandidateDates(birth,opts);
 const planned=reviewCandidateDates(birth,{...opts,preferredWeekdays:[1],viewerZone:'UTC',viewerStartFrom:'03:00',viewerStartUntil:'04:00'});
 assert.deepEqual(planned.rows.map(row=>row.saju),r.rows.map(row=>row.saju));
});

test('At the same candidate date the year and month change together across Ipchun without changing the day reading',()=>{
 const setting={...opts,start:'2027-02-04',end:'2027-02-04'};
 const [a,b]=['10:40','10:52'].map(time=>reviewCandidateDates(birth,{...setting,time}).rows[0].saju);
 assert.deepEqual(a.day,b.day);
 for(const period of ['month','year']){
  assert.notEqual(a[period].pillar.pillar,b[period].pillar.pillar);
  for(const row of [a,b])assert.deepEqual(row[period].emphases.flatMap(x=>x.basis.map(basis=>basis.slot)).sort(),['principal','visible']);
 }
});

test('A date reading keeps coincident chart cues distinct from practical availability',()=>{
 const input={birthDate:'1998-03-18',birthTime:'10:10',zone:'Asia/Seoul'};
 const options={start:'2026-06-03',end:'2026-06-03',zone:'Asia/Seoul',time:'12:00'};
 const [personal]=reviewCandidateDates(input,options).rows;
 const [calendar]=reviewCandidateDates(null,options).rows;
 assert.deepEqual(personal.fit,calendar.fit);
 assert.equal('saju' in calendar,false);
 const place=personal.saju.day.structure.overlap.find(x=>x.position==='hour'&&x.axis==='branch');
 assert.deepEqual([place.natal,place.observed],['Sa','Sin']);
 assert.deepEqual(place.coordination.map(x=>x.id),['six-harmony']);
 assert.deepEqual(place.adjustment.map(x=>x.id),['six-break','punishment-pair']);
 const [partial]=reviewCandidateDates({...input,birthTime:''},options).rows;
 assert.ok(!partial.saju.day.structure.overlap.some(x=>x.position==='hour'));
});

test('Personal Daeun changes at its modeled candidate instant while the shorter timing and logistics remain the same',()=>{
 const natal={birthDate:'1994-03-09',birthTime:'10:10',zone:'Asia/Seoul',daeunDirection:'reverse'};
 const candidate={start:'2015-04-06',end:'2015-04-06',zone:'Asia/Seoul'};
 const [before,after]=['14:54','14:55'].map(time=>reviewCandidateDates(natal,{...candidate,time}).rows[0]);
 assert.deepEqual(before.saju,after.saju);
 assert.deepEqual(before.fit,after.fit);
 assert.deepEqual([before.personalDaeun.order,after.personalDaeun.order],[2,3]);
 assert.deepEqual([before.personalDaeun.pillar.pillar,after.personalDaeun.pillar.pillar],['Eul Chuk','Gap Ja']);
 assert.equal(before.personalDaeun.endExclusiveUtc,'2015-04-06T05:54:41.317Z');
 assert.equal(after.personalDaeun.startUtc,before.personalDaeun.endExclusiveUtc);
 const roles=x=>x.personalDaeun.outlook.emphases.flatMap(e=>e.basis.map(b=>[b.slot,b.roleId]));
 assert.deepEqual(roles(before),[['visible','rival'],['principal','direct-wealth']]);
 assert.deepEqual(roles(after),[['visible','peer'],['principal','direct-resource']]);
 for(const row of [before,after]){
  assert.equal(row.personalDaeun.observationUtc,row.utc);
  assert.ok(row.personalDaeun.layer.evidence.branch);
  assert.ok(Array.isArray(row.personalDaeun.layer.contextualRoles));
  assert.deepEqual(Object.keys(row.layers),['seun','wolun','ilun']);
 }
 const auto=reviewCandidateDates({...natal,daeunDirection:'',daeunSex:'female'},{...candidate,time:'14:55'}).rows[0];
 assert.deepEqual(auto.personalDaeun,after.personalDaeun);
 const unknown=reviewCandidateDates({...natal,birthTime:''},{...candidate,time:'14:55'}).rows[0];
 assert.equal(unknown.personalDaeun.status,'birth-time-required');
 assert.equal(unknown.personalDaeun.pillar,null);
 assert.equal('outlook' in unknown.personalDaeun,false);
 const none=reviewCandidateDates({...natal,daeunDirection:''},{...candidate,time:'14:55'}).rows[0];
 assert.equal('personalDaeun' in none,false);
 assert.deepEqual(none.saju,after.saju);
 const scheduleOnly=reviewCandidateDates(null,{...candidate,time:'14:55'}).rows[0];
 assert.equal('personalDaeun' in scheduleOnly,false);
 assert.deepEqual(scheduleOnly.fit,after.fit);
 const tooEarly=reviewCandidateDates(natal,{start:'1994-03-08',end:'1994-03-08',time:'12:00',zone:natal.zone}).rows[0];
 assert.equal(tooEarly.personalDaeun.status,'before-birth');
});
