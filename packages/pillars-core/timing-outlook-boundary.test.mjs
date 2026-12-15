import assert from 'node:assert/strict';
import {test} from 'node:test';
import {analyzeTimingLayers,summarizeStructuralCutover} from './timing-analysis.mjs';
import {timingOutlookBoundaryFor} from './timing-outlook.mjs';
const input={birthDate:'2000-01-07',birthTime:'12:00',zone:'UTC',dayRule:'midnight'};
const ids=rows=>rows.map(r=>r.id);
test('The modeled Ipchun transition holds the annual output emphasis and adds resource allocation',()=>{
 const prior=analyzeTimingLayers(input,{date:'2027-02-04',time:'01:40'});
 const observed=analyzeTimingLayers(input,{date:'2027-02-04',time:'01:52'});
 const next=prior.nextSolarTransitions.seun;
 assert.deepEqual(observed.enteredSolarTransitions.seun.outlookTransition,next.outlookTransition);
 assert.equal(next.atUtc,observed.outlook.at.seun.bounds.startUtc);
 const {retained,onlyAfter,onlyBefore}=next.outlookTransition;
 assert.deepEqual(ids(retained),['output']);
 assert.deepEqual(retained[0].before.map(x=>x.slot),['visible','principal']);
 assert.deepEqual(retained[0].after.map(x=>x.slot),['visible']);
 assert.equal(retained[0].sameSlots,false);
 assert.deepEqual(ids(onlyAfter),['allocation']);
 assert.deepEqual(ids(onlyBefore),[]);
 assert.deepEqual(ids(prior.nextSolarTransitions.wolun.outlookTransition.onlyBefore),['constraints','allocation']);
 assert.deepEqual(ids(prior.nextSolarTransitions.wolun.outlookTransition.onlyAfter),['support','shared-capacity']);
});
test('An unsettled anchor and unavailable role slots are distinguishable from a checked zero-change boundary',()=>{
 const result=analyzeTimingLayers({...input,birthTime:'',dayRule:'late-rat'},{date:'2027-02-04',time:'01:40'}).nextSolarTransitions.seun.outlookTransition;
 assert.equal(result.status,'ambiguous-day-stem');
 assert.equal(result.onlyAfter,null);
 const role=(relation,id)=>({relation,id,label:id,stem:'Byeong'});
 const a=role('day-generates-target','eating-god'),b=role('day-generates-target','hurting-officer');
 const known=timingOutlookBoundaryFor({status:'compared',slots:{visible:{before:a,after:b},principal:{before:null,after:null}}});
 assert.deepEqual(known.withheldSlots,['principal']);
 assert.deepEqual(known.onlyBefore,[]);
 assert.deepEqual(known.onlyAfter,[]);
 assert.equal(known.retained[0].sameSlots,true);
 assert.notEqual(known.retained[0].before[0].roleId,known.retained[0].after[0].roleId);
});

test('Year and month cutovers keep changed pairings with their own horizon and sign locations',()=>{
 const birth={birthDate:'1998-03-18',birthTime:'10:10',zone:'Asia/Seoul'};
 const result=analyzeTimingLayers(birth,{date:'2026-06-03',time:'12:00'});
 const changed=level=>summarizeStructuralCutover(result.nextSolarTransitions[level].positions).sameRuleDifferentPair;
 const shape=rows=>rows.map(row=>[row.id,row.before.map(x=>[x.position,x.observed]),row.after.map(x=>[x.position,x.observed])]);
 assert.deepEqual(shape(changed('seun')),[['half-combination',[['year','O']],[['month','Mi']]]]);
 assert.deepEqual(shape(changed('wolun')),[['stem-combination',[['year','Gye']],[['hour','Gap']]]]);
 const partial=analyzeTimingLayers({...birth,birthTime:''},{date:'2026-06-03',time:'12:00'});
 const month=summarizeStructuralCutover(partial.nextSolarTransitions.wolun.positions);
 assert.ok(!month.sameRuleDifferentPair.some(x=>x.id==='stem-combination'));
 assert.ok(month.withheld.some(row=>row.position==='hour'&&row.axis==='stem'));
});
