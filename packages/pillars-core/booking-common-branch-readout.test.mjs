import test from 'node:test';
import assert from 'node:assert/strict';
import {bookingBranchCatalogueReadout as catalogue,bookingBranchResultReadout as readout} from './booking-common-branch-readout.mjs';
import {prepareSampledBookingBranchComparison as prepare} from './booking-common-branch-calendar.mjs';
const req={kind:'family-positions',id:'six-harmony/day/daeun'};
const repeatedBirth={birthDate:'1994-03-18',birthTime:'',zone:'Asia/Seoul',dayRule:'midnight',daeunDirection:'forward'};
const repeatedOptions={start:'2010-11-07',end:'2010-11-07',zone:'America/St_Johns',time:'00:00',windowEnd:'00:05',minimumMinutes:10};
const lateBirth={...repeatedBirth,birthDate:'1905-03-18'};
const lateOptions={start:'2025-07-06',end:'2025-07-06',time:'12:00',windowEnd:'13:00',zone:'Asia/Seoul'};
const fields=['totalLowerMs','totalUpperMs','continuousLowerMs','continuousUpperMs'];
function compareView(v,r){
 for(const k of fields){
  assert.deepEqual(v.joint[k],{min:Math.min(...r.map(p=>p.joint[k])),max:Math.max(...r.map(p=>p.joint[k]))});
  v.individual.forEach((x,i)=>assert.deepEqual(x[k],{min:Math.min(...r.map(p=>p.individual[i][k])),max:Math.max(...r.map(p=>p.individual[i][k]))}));
 }
 assert.equal(v.sampledOccurrences,r.reduce((n,p)=>n+p.occurrences,0));assert.equal(v.pathCount,r.length);assert.equal(v.countsAreProbabilities,false);assert.equal(v.rankingAltered,false);
}
test('a repeated booking clock has no automatic choice, and physical chart and path filters preserve exact interval bounds',()=>{
 const model=prepare(repeatedBirth,repeatedOptions),c=model.catalog(0,'all'),q=model.query(0,[req]);
 assert.equal(catalogue(c).status,'choose-clock');assert.equal(readout(q).status,'choose-clock');assert.equal(readout(q,{clockId:'bogus'}).status,'withheld');
 let groups=0,paths=0;
 for(const a of q.alternatives.filter(x=>x.window?.status==='compared-fixed-booking-paths')){
  const co=catalogue(c,{clockId:a.id}),exact=catalogue(c,{clockId:a.id,kind:'exact-witness'}),raw=a.window;
  assert.equal(co.status,'catalogue');assert.equal(exact.status,'catalogue');assert.equal(co.selectedClock,a.id);assert.equal(exact.relaxedRosters,0);
  const whole=readout(q,{clockId:a.id});assert.equal(whole.selectedPhysicalPath,null);compareView(whole,raw.rows);
  for(const ch of whole.charts){const subset=raw.rows.filter(p=>p.signature===ch.signature);const v=readout(q,{clockId:a.id,signature:ch.signature});compareView(v,subset);assert.equal(v.selectedPhysicalPath,null);groups++;
   for(const p of subset){const detail=readout(q,{clockId:a.id,signature:ch.signature,pathKey:p.key});compareView(detail,[p]);assert.equal(detail.selectedPhysicalPath.slices,p.slices);paths++;}
  }
  assert.equal(readout(q,{clockId:a.id,pathKey:raw.rows[0].key}).status,'withheld');
 }
 console.log({groups,paths});assert.ok(groups>1&&paths>=groups);
});
test('hypothetical post-coverage decade choices are never promoted to checked duration or a natal probability',()=>{
 const m=prepare(lateBirth,lateOptions),c=m.catalog(0,'all'),q=m.query(0,[req]),v=readout(q),options=catalogue(c);
 assert.equal(options.status,'catalogue');assert.equal(options.actualRosters,0);assert.ok(options.relaxedRosters>0);assert.equal(options.options.find(x=>x.id===req.id).state,'hypothetical-optimal');
 compareView(v,q.rows);assert.equal(v.joint.totalLowerMs.max,0);assert.ok(v.joint.totalUpperMs.max>0);assert.equal(v.afterCoveragePathCount,q.rows.length);assert.ok(v.relaxedPathCount>0);
 const observed=catalogue(m.catalog(0,'natal'));assert.equal(observed.relaxedRosters,0);assert.ok(observed.actualRosters>0);assert.ok(observed.options.every(x=>x.state.startsWith('checked-')));
 const invalid=structuredClone(q);invalid.candidateCount++;assert.equal(readout(invalid).status,'withheld');const wrong=structuredClone(q);wrong.rows[0].joint.totalLowerMs=wrong.elapsedMs+1;assert.equal(readout(wrong).status,'withheld');
 const bad=structuredClone(c);bad.families[0].observedOptimal=true;bad.families[0].observedDetected=false;assert.equal(catalogue(bad).status,'withheld');
});
