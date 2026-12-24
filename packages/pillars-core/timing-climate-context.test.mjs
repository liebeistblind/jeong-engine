import assert from 'node:assert/strict';
import test from 'node:test';
import {analyzeTimingLayers,comparePersonalTimingObservations} from './timing-analysis.mjs';
import {timingClimateContextFor,compareTimingClimateContexts} from './timing-climate-context.mjs';
const b={birthDate:'2000-01-11',birthTime:'10:10',zone:'Asia/Seoul'};
const o={date:'2024-07-05',time:'12:00'};
test('same natal month and incoming signs can have different physical climate witnesses, not a universal favorable answer',()=>{
 const a=analyzeTimingLayers(b,o),c=analyzeTimingLayers({...b,birthDate:'2000-01-12'},o);
 const x=a.climateContext,y=c.climateContext;
 assert.deepEqual(x.natalMonth,y.natalMonth);
 assert.equal(x.at.seun.pillar,y.at.seun.pillar);
 const first=x.at.seun.slots.stem.axes.thermal,second=y.at.seun.slots.stem.axes.thermal;
 assert.equal(first.monthRelation,'opposite');assert.equal(second.monthRelation,'opposite');
 assert.ok(first.same.includes('day/stem'));assert.ok(second.opposite.includes('day/stem'));
 assert.ok(first.unassigned.includes('day/branch'));assert.ok(second.same.includes('day/branch'));
 assert.equal(first.sameStatus,'present');assert.equal(second.sameStatus,'present');
 assert.equal(new Set([...first.same,...first.opposite,...first.unassigned,...first.withheld,...first.notCompared]).size,8);
});
test('a selected reference decade never substitutes for the modeled actual Daeun',()=>{
 const r=analyzeTimingLayers(b,o,{direction:'forward',order:1});
 assert.equal(r.layers.daeun.pillar.pillar,'Mu In');
 assert.equal(r.climateContext.at.daeun.pillar,'Gi Myo');
 assert.equal(r.climateContext.at.daeun.status,'at-observation');
 assert.deepEqual(analyzeTimingLayers(b,o).climateContext.at.daeun,{status:'not-selected',pillar:null,slots:null});
});
test('branch climate evidence and its principal hidden-stem Ten God remain separate, including equal thermal categories',()=>{
 const c=comparePersonalTimingObservations(b,o,{date:'2024-07-06',time:'12:00'}).climateChanges;
 const stem=c.at.ilun.slots.stem,branch=c.at.ilun.slots.branch;
 assert.equal(stem.status,'changed-sign');assert.equal(stem.axes.thermal.status,'same-membership');
 assert.equal(stem.beforeRole.id,'eating-god');assert.equal(stem.afterRole.id,'hurting-officer');
 assert.equal(stem.beforeRole.basis,'visible-stem');
 assert.equal(branch.beforeRole.basis,'principal-hidden-stem');
 assert.equal(branch.axes.thermal.status,'same-membership');
 assert.equal(branch.axes.moisture.status,'same-membership');
 assert.equal(c.at.daeun.status,'withheld');assert.equal(c.at.daeun.slots,null);
});
test('unassigned categories, unavailable natal hours and uncertain birth month are not negatives',()=>{
 const x=analyzeTimingLayers({...b,birthTime:''},o).climateContext;
 assert.equal(x.natalSlots.filter(r=>r.position==='hour'&&r.status==='withheld').length,2);
 const u=x.at.seun.slots.stem.axes.moisture;
 assert.equal(u.sameStatus,'unassigned');assert.deepEqual(u.same,[]);
 assert.equal(u.withheld.length,2);assert.equal(u.notCompared.length,6);
 const edge=analyzeTimingLayers({birthDate:'1994-04-05',birthTime:'09:31',zone:'Asia/Seoul'},o,{direction:'forward'}).climateContext;
 assert.equal(edge.natalMonth.status,'withheld');
 assert.equal(edge.at.seun.slots.stem.axes.thermal.monthRelation,'withheld');
 assert.equal(edge.at.daeun.status,'birth-minute-conditional');
 assert.equal(edge.at.daeun.slots,null);
});
test('confirmed absence differs from a category that could occur in unresolved slots',()=>{
 const slots=['year','month','day','hour'].flatMap(position=>['stem','branch'].map(axis=>({position,axis,sign:'Myo',status:'checked',thermal:'warm',moisture:null})));
 const layer={status:'at-observation',pillar:{pillar:'Gyeong O',stem:'Gyeong',branch:'O'}};
 const all={month:slots[3],slots};
 const first=timingClimateContextFor(all,{seun:layer},null).at.seun.slots.stem.axes.thermal;
 assert.equal(first.sameStatus,'checked-absent');assert.deepEqual(first.same,[]);
 const partial={...all,slots:slots.map(r=>r.position==='hour'?{...r,status:'withheld',sign:null,thermal:null}:r)};
 const second=timingClimateContextFor(partial,{seun:layer},null).at.seun.slots.stem.axes.thermal;
 assert.equal(second.sameStatus,'unresolved');assert.equal(second.withheld.length,2);
});

test('Jin and Sul both lack thermal assignment but change from moist to dry across real timing dates',()=>{
 const c=comparePersonalTimingObservations(b,{date:'2024-07-03',time:'12:00'},{date:'2024-07-09',time:'12:00'}).climateChanges;
 const d=c.at.ilun.slots.branch;
 assert.deepEqual([d.before,d.after],['Jin','Sul']);
 assert.equal(d.axes.thermal.status,'both-unassigned');
 assert.equal(d.axes.moisture.status,'changed-membership');
 assert.deepEqual([d.axes.moisture.before.category,d.axes.moisture.after.category],['moist','dry']);
 assert.deepEqual([d.axes.moisture.before.monthRelation,d.axes.moisture.after.monthRelation],['same','opposite']);
});
test('an incompatible natal basis cannot silently produce a combined endpoint comparison',()=>{
 const a=analyzeTimingLayers(b,o).climateContext;
 const c=analyzeTimingLayers({...b,birthDate:'2000-01-12'},o).climateContext;
 const d=compareTimingClimateContexts(a,c);
 assert.equal(d.status,'incompatible-natal-basis');assert.equal(d.at,null);
});
