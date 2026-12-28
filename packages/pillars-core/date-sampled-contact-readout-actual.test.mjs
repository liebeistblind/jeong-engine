import test from 'node:test';import assert from 'node:assert/strict';
import {dateSampledContactReadout as read} from './date-sampled-contact-readout.mjs';
import {prepareDateSampledVoidContacts as prepare} from './date-sampled-haegong.mjs';
const birth={birthDate:'1994-03-18',birthTime:'',zone:'Asia/Seoul',dayRule:'midnight',daeunDirection:'forward'};
const options={start:'2010-11-07',end:'2010-11-07',zone:'America/St_Johns',time:'00:00',windowEnd:'00:05',minimumMinutes:10};
const questions=[{anchor:'day',target:'hour',scope:'combined',family:'harmony'},{anchor:'day',target:'daeun',scope:'timing',family:'clash'}];
test('against actual repeated-clock booking, every candidate and selected sampled path readout agrees with exact source rows',()=>{
 const prepared=prepare(birth,options);assert.equal(prepared.status,'prepared-date-sampled-void-evidence');const result=prepared.query(0,questions),top=read(result);assert.equal(top.status,'choose-clock');assert.deepEqual(top.clocks.filter(x=>x.available).map(x=>x.elapsedMs),[3900000,300000]);let paths=0,periods=0;
 for(const alt of result.alternatives){if(alt.window?.status!=='compared')continue;const overview=read(result,{clockId:alt.id});assert.equal(overview.status,'compared');assert.deepEqual(overview.joint,alt.window.joint);assert.equal(overview.sampledOccurrences,alt.window.sampledOccurrences);
  for(const chart of overview.charts){const view=read(result,{clockId:alt.id,signature:chart.signature});assert.equal(view.candidateCount,1);assert.equal(view.pathGroupCount,chart.pathGroups);
   for(const opt of view.paths){const one=read(result,{clockId:alt.id,signature:chart.signature,pathIndex:opt.index});assert.equal(one.status,'compared');const actual=alt.window.rows[opt.index];assert.deepEqual(one.selectedPhysicalPath.joint,actual.joint);assert.equal(one.selectedPhysicalPath.periods.reduce((n,p)=>n+p.elapsedMs,0),alt.window.elapsedMs);paths++;periods+=actual.slices.length;}
  }
 }
 assert.ok(paths>0&&periods>0);console.log(JSON.stringify({pathReadouts:paths,checkedPhysicalPeriods:periods,clockAlternatives:top.clocks.length}));
});
