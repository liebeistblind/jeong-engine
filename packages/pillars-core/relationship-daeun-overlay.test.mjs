import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeRelationship,relationshipTimingContext} from './relationship-analysis.mjs';

const birth=birthDate=>({birthDate,birthTime:'10:10',zone:'Asia/Seoul'});
const a=birth('1994-03-09'),b=birth('1994-03-25');
const cue={aPosition:'day',bPosition:'day',axis:'branch',ruleId:'half-combination'};
const at=(date,daeunDirections)=>({...cue,observation:{date,zone:'Asia/Seoul'},daeunDirections});

test('Daeun observed periods are person-specific and do not replace the shared solar context',()=>{
 const options=at('2024-07-05',{a:'forward',b:'reverse'});
 const r=relationshipTimingContext(a,b,options);
 const s=relationshipTimingContext(b,a,{...options,daeunDirections:{a:'reverse',b:'forward'}});
 assert.equal(r.layers.daeun.periods.a.pillar,'Gyeong O');
 assert.equal(r.layers.daeun.periods.b.pillar,'Gap Ja');
 assert.notDeepEqual(r.layers.daeun.periods.a.window,r.layers.daeun.periods.b.window);
 assert.deepEqual(r.layers.daeun.periods.a,s.layers.daeun.periods.b);
 assert.deepEqual(r.layers.daeun.a,s.layers.daeun.b);
 assert.deepEqual(r.layers.daeun.b,s.layers.daeun.a);
 const without=relationshipTimingContext(a,b,at('2024-07-05'));
 assert.ok(!Object.hasOwn(without.layers,'daeun'));
 for(const level of ['seun','wolun','ilun'])assert.deepEqual(r.layers[level],without.layers[level]);
});

test('Changing date can advance one modeled decade without selecting a period for the other chart',()=>{
 const choices={a:'reverse',b:''};
 const start=relationshipTimingContext(a,b,at('2024-07-05',choices)).layers.daeun;
 const later=relationshipTimingContext(a,b,at('2028-03-01',choices)).layers.daeun;
 assert.equal(start.periods.a.order,3);
 assert.equal(later.periods.a.order,4);
 assert.equal(start.periods.a.window.endExclusiveUtc,later.periods.a.window.startUtc);
 assert.equal(start.a.status,'different-rule');
 assert.equal(later.a.status,'no-supported-match');
 assert.equal(later.periods.b.status,'direction-not-selected');
 assert.equal(later.b.status,'period-unavailable');
});

test('Missing birth clock, pre-birth and invalid direction stay distinct',()=>{
 const missing=relationshipTimingContext({...a,birthTime:''},b,at('2024-07-05',{a:'forward',b:'reverse'})).layers.daeun;
 assert.equal(missing.periods.a.status,'birth-time-required');
 assert.equal(missing.periods.b.status,'active');
 const before=relationshipTimingContext(a,b,at('1994-01-01',{a:'forward',b:'reverse'})).layers.daeun;
 assert.equal(before.periods.a.status,'before-birth');
 assert.equal(before.periods.b.status,'before-birth');
 assert.throws(()=>relationshipTimingContext(a,b,at('2024-07-05',{a:'automatic'})),/valid Daeun direction/);
});
