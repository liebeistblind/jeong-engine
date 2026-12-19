import {test} from 'node:test';
import assert from 'node:assert/strict';
import {relationshipTimingContext,compareRelationshipTimingObservations} from './relationship-analysis.mjs';

const zone='Asia/Seoul';
const birth=birthDate=>({birthDate,birthTime:'10:10',zone});
const a=birth('1994-03-09'),b=birth('1994-03-25');
const cue={aPosition:'day',bPosition:'day',axis:'branch',ruleId:'half-combination'};
const date=x=>({date:x,zone});
const directions={a:'reverse',b:'forward'};

test('both people can match exactly at the same clock but on different timing levels',()=>{
 const view=compareRelationshipTimingObservations(a,b,{...cue,daeunDirections:directions,
  first:date('2024-07-05'),second:date('2024-07-09')});
 const {before,after}=view.exactScaleAlignment;
 assert.equal(before.checked,'one-side-in-checked-periods');
 assert.deepEqual(before.b.levels,['daeun','wolun','ilun']);
 assert.deepEqual(after,{checked:'different-checked-levels',coverage:'all-periods-checked',shared:[],
  a:{levels:['ilun'],missing:[]},b:{levels:['daeun'],missing:[]}});
 assert.equal(view.layers.ilun.exactBothSides.scope,'switches-confirmed-side');
});

test('a missing individual decade never becomes a negative, or a match on the other side',()=>{
 const view=relationshipTimingContext(a,b,{...cue,daeunDirections:{a:'reverse'},observation:date('2024-07-09')});
 assert.deepEqual(view.exactScaleAlignment,{checked:'one-side-in-checked-periods',coverage:'partial',shared:[],
  a:{levels:['ilun'],missing:[]},b:{levels:[],missing:['daeun']}});
 assert.equal(view.cueCoverage.b.exactCoverage,'not-seen-in-checked-levels');
 assert.deepEqual(view.cueCoverage.b.notRequested,['daeun']);
});

test('swapping the participants changes side labels and not scale alignment',()=>{
 const view=relationshipTimingContext(b,a,{...cue,daeunDirections:{a:'forward',b:'reverse'},observation:date('2024-07-09')});
 assert.equal(view.exactScaleAlignment.checked,'different-checked-levels');
 assert.deepEqual(view.exactScaleAlignment.a.levels,['daeun']);
 assert.deepEqual(view.exactScaleAlignment.b.levels,['ilun']);
});
test('two exact returns on the same Daeun level can still come from different people’s decades',()=>{
 const view=relationshipTimingContext(birth('1975-06-04'),birth('1982-10-22'),{
  ...cue,ruleId:'six-harm',daeunDirections:{a:'forward',b:'forward'},observation:date('2056-07-09'),
 });
 assert.equal(view.exactScaleAlignment.checked,'same-period-level');
 assert.deepEqual(view.exactScaleAlignment.shared,['daeun']);
 assert.notEqual(view.layers.daeun.periods.a.pillar,view.layers.daeun.periods.b.pillar);
 assert.notEqual(view.layers.daeun.periods.a.window.startUtc,view.layers.daeun.periods.b.window.startUtc);
});
