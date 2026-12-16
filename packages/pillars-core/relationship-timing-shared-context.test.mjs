import test from 'node:test';
import assert from 'node:assert/strict';
import {relationshipTimingContext,compareRelationshipTimingObservations} from './relationship-analysis.mjs';
const zone='Asia/Seoul';
const a={birthDate:'1994-03-09',birthTime:'10:10',zone};
const b={birthDate:'1994-03-25',birthTime:'10:10',zone};
const cue={aPosition:'day',bPosition:'day',axis:'branch',ruleId:'half-combination'};
const first={date:'2024-07-05',time:'12:00',zone};
const second={date:'2028-03-01',time:'12:00',zone};

test('one comparison preserves the same results as the two independent observations',()=>{
 const cfg={...cue,daeunDirections:{a:'reverse',b:'forward'}};
 const pair=compareRelationshipTimingObservations(a,b,{...cfg,first,second});
 const before=relationshipTimingContext(a,b,{...cfg,observation:first});
 const after=relationshipTimingContext(a,b,{...cfg,observation:second});
 assert.deepEqual(pair.exactScaleAlignment,{before:before.exactScaleAlignment,after:after.exactScaleAlignment});
 assert.deepEqual(pair.cueCoverage,{before:before.cueCoverage,after:after.cueCoverage});
 for(const level of Object.keys(pair.layers))for(const person of ['a','b']){
  assert.deepEqual(pair.layers[level][person].before,before.layers[level][person]);
  assert.deepEqual(pair.layers[level][person].after,after.layers[level][person]);
 }
 assert.equal(pair.daeunBoundaries.events.length,2);
});

test('separate comparisons retain unknown natal anchors and choose directions independently',()=>{
 const forward=compareRelationshipTimingObservations(a,b,{...cue,daeunDirections:{a:'reverse',b:'forward'},first,second});
 const withheld=compareRelationshipTimingObservations({...a,birthTime:''},b,{...cue,aPosition:'hour',first,second});
 assert.equal(withheld.status,'birth-sign-unresolved');
 assert.equal(withheld.layers,null);
 const later=compareRelationshipTimingObservations(a,b,{...cue,daeunDirections:{a:'reverse'},first,second});
 assert.equal(later.daeunBoundaries.events.length,1);
 assert.equal(later.daeunBoundaries.sides.b.status,'withheld');
 assert.equal(forward.daeunBoundaries.events.length,2);
});