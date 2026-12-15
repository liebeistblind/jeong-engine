import assert from 'node:assert/strict';
import {test} from 'node:test';
import {analyzeTimingLayers} from './timing-analysis.mjs';
import {DAEUN_ELAPSED_YEAR_MS} from './daeun-windows.mjs';
import {chart,daeunPeriodAtAge} from './index.mjs';

const birth={birthDate:'2000-01-07',birthTime:'12:00',zone:'UTC',dayRule:'midnight'};
const observation={date:'2027-02-04',time:'12:00'};
const run=(direction,order,at=observation)=>analyzeTimingLayers(birth,at,{direction,order});
const clockFor=millis=>{
 const iso=new Date(millis).toISOString();
 return {date:iso.slice(0,10),time:iso.slice(11,16)};
};

test('Daeun looks ahead from the observed order, not the manually selected reference',()=>{
 const forward=run('forward',9);
 const {next}=forward.daeunTransitions;
 assert.deepEqual(forward.daeunTransitions,run('forward',1).daeunTransitions);
 assert.equal(next.atUtc,'2029-05-11T16:29:48.413Z');
 assert.equal(next.atUtc,forward.layers.daeun.observationWindow.endExclusiveUtc);
 assert.deepEqual([next.before.order,next.after.order],[2,3]);
 assert.deepEqual(next.outlookTransition.retained.map(row=>row.id),['allocation']);
 assert.equal(next.outlookTransition.retained[0].sameSlots,false);
 assert.deepEqual(next.outlookTransition.onlyAfter.map(row=>row.id),['constraints']);
 assert.deepEqual(next.outlookTransition.onlyBefore.map(row=>row.id),['shared-capacity']);
 const reverse=run('reverse',9).daeunTransitions.next;
 assert.equal(reverse.atUtc,'2030-07-03T05:52:14.689Z');
 assert.deepEqual([reverse.before.order,reverse.after.order],[3,4]);
 assert.deepEqual(reverse.outlookTransition.onlyAfter.map(row=>row.id),['support','constraints']);
});

test('The same exact Daeun boundary becomes the entered boundary across both directions',()=>{
 for(const direction of ['forward','reverse']){
  const layer=chart({...birth,daeunDirection:direction});
  const boundary=run(direction,5).daeunTransitions.next;
  const at=Date.parse(boundary.atUtc),born=Date.parse(layer.birthClock.utc);
  const periodAt=instant=>daeunPeriodAtAge(layer.daeun,(instant-born)/DAEUN_ELAPSED_YEAR_MS);
  assert.equal(periodAt(at-1).order,boundary.before.order);
  assert.equal(periodAt(at).order,boundary.after.order);
  assert.deepEqual(run(direction,5,clockFor(at-60000)).daeunTransitions.next,boundary);
  assert.deepEqual(run(direction,5,clockFor(at+60000)).daeunTransitions.entered,boundary);
 }
});

test('No adjacent Daeun comparison is invented outside known orders or without resolved inputs',()=>{
 assert.deepEqual(analyzeTimingLayers(birth,observation).daeunTransitions,{status:'not-selected',entered:null,next:null});
 assert.deepEqual(analyzeTimingLayers({...birth,birthTime:''},observation,{direction:'forward',order:2}).daeunTransitions,
  {status:'birth-time-required',entered:null,next:null});
 const at=date=>run('forward',2,{date,time:'12:00'}).daeunTransitions;
 assert.equal(at('1999-01-01').status,'before-birth');
 assert.equal(at('2001-01-01').status,'before-first');
 assert.equal(at('2015-01-01').entered,null);
 const older={...birth,birthDate:'1980-01-07'};
 assert.equal(analyzeTimingLayers(older,{date:'2099-01-01',time:'12:00'},{direction:'forward',order:2}).daeunTransitions.status,'after-coverage');
 assert.equal(at('2099-08-01').next,null);
 assert.equal(at('2099-08-01').entered.after.order,10);
});

test('Known Daeun coverage edges give an instant without inventing adjacent evidence',()=>{
 for(const direction of ['forward','reverse']){
  const old={...birth,birthDate:'1980-01-07'};
  const at=(chart,date)=>analyzeTimingLayers(chart,{date,time:'12:00'},{direction});
  const before=at(old,'1980-02-01'),active=at(old,'1995-01-01');
  assert.equal(before.layers.daeun.coverageEdge.kind,'first-start');
  const start=Date.parse(before.layers.daeun.coverageEdge.utc),born=Date.parse(chart({...old,daeunDirection:direction}).birthClock.utc);
  const sequence=chart({...old,daeunDirection:direction}).daeun;
  const age=ms=>(ms-born)/DAEUN_ELAPSED_YEAR_MS;
  const lookup=ms=>daeunPeriodAtAge(sequence,age(ms));
  assert.equal(lookup(start-1).status,'before-first');
  assert.equal(lookup(start).order,1);
  assert.equal(before.daeunTransitions.next,null);
  assert.equal(active.layers.daeun.coverageEdge,null);
  const after=at(old,'2099-01-01');
  assert.equal(after.layers.daeun.coverageEdge.kind,'coverage-end');
  const end=Date.parse(after.layers.daeun.coverageEdge.utc);
  assert.equal(lookup(end-1).order,10);
  assert.equal(lookup(end).status,'after-coverage');
  assert.equal(after.daeunTransitions.entered,null);
  assert.equal(at({...old,birthTime:''},'1980-02-01').layers.daeun.coverageEdge,null);
  assert.equal(at(old,'1979-01-01').layers.daeun.coverageEdge,null);
 }
});
test('Only the modeled decade boundary compares exact natal pairings',()=>{
 const input={birthDate:'1998-03-18',birthTime:'10:10',zone:'Asia/Seoul'};
 const at={date:'2026-06-03',time:'12:00'};
 const first=analyzeTimingLayers(input,at,{direction:'forward',order:2}).daeunTransitions.next;
 const laterReference=analyzeTimingLayers(input,at,{direction:'forward',order:9}).daeunTransitions.next;
 assert.deepEqual(first,laterReference);
 assert.deepEqual([first.before.order,first.after.order],[3,4]);
 assert.deepEqual(first.positions.day.branch.onlyBefore.map(v=>[v.natal,v.observed,v.id]),[['Ja','O','six-clash']]);
 assert.deepEqual(first.positions.day.branch.onlyAfter.map(v=>[v.natal,v.observed,v.id]),[['Ja','Mi','six-harm']]);
 assert.deepEqual(first.positions.day.branch.retained,[]);
 assert.equal(analyzeTimingLayers({...input,birthTime:''},at,{direction:'forward',order:2}).daeunTransitions.next,null);
});
