import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeTimingLayers} from './timing-analysis.mjs';

const zone='Asia/Seoul';
const birth={birthDate:'1996-03-18',birthTime:'10:10',zone};
const when={date:'2012-08-11',time:'12:00',zone};
const water=r=>r.groups.find(row=>row.id==='three-harmony'&&row.signs.includes('Ja'));

test('real observation can use either year or day for Jin, never a separately chosen reference decade',()=>{
 const r=analyzeTimingLayers(birth,when).longFlow.observedBranchRoutes;
 const g=water(r);
 assert.deepEqual(r.available,{seun:'Jin',wolun:'Sin',ilun:'Jin'});
 assert.deepEqual(g.anchors,[{position:'year',sign:'Ja'}]);
 assert.deepEqual(g.patterns[0].routes.map(steps=>steps.map(x=>x.level)),[['seun','wolun'],['wolun','ilun']]);
 const x=analyzeTimingLayers(birth,when,{direction:'forward',order:8});
 const actual=x.layers.daeun.observationPeriod;
 assert.equal(x.longFlow.observedBranchRoutes.available.daeun,actual.pillar.branch);
 assert.notEqual(actual.order,8);
});

test('a birth clock is not selected and corrected incompatible candidates cannot be substituted',()=>{
 const unresolved=analyzeTimingLayers({...birth,birthTime:''},when,{direction:'forward'}).longFlow.observedBranchRoutes;
 assert.ok(unresolved.missingLevels.includes('daeun'));
 assert.equal(unresolved.status,'checked');
 const corrected=analyzeTimingLayers({...birth,birthTime:'',birthLongitude:127},when).longFlow.observedBranchRoutes;
 assert.equal(corrected.status,'withheld');
});
