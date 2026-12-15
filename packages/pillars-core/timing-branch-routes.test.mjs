import test from 'node:test';
import assert from 'node:assert/strict';
import {minimumObservedBranchRoutes} from './timing-branch-routes.mjs';

const known=[{position:'year',sign:'Ja'}];
const chart=(month,day,hour)=>({year:{branch:'Ja'},month:{branch:month},day:{branch:day},hour:{branch:hour}});
const observed={daeun:'Sin',seun:'Sin',wolun:'Jin',ilun:'Ja'};
const water=view=>view.groups.find(row=>row.signs.toSorted().join('/')==='Ja/Jin/Sin');

test('same observed branch from two active layers gives separate minimal routes, not a double requirement',()=>{
 const r=minimumObservedBranchRoutes(known,[chart('Myo','Su','Sul')],observed);
 const group=water(r);
 assert.equal(r.status,'checked');
 assert.deepEqual(group.patterns.map(p=>p.routes.map(route=>route.map(x=>x.level))),[[['daeun','wolun'],['seun','wolun']]]);
});

test('each possible birth chart is kept whole; no counts or likely clocks are implied',()=>{
 const r=minimumObservedBranchRoutes(known,[chart('Myo','Sin','Sul'),chart('Myo','Sa','Jin'),chart('Myo','Sin','Jin')],observed);
 const group=water(r);
 assert.deepEqual(group.patterns.map(p=>[p.status,p.routes.map(route=>route.map(x=>x.level))]),[
  ['observed-routes',[['wolun']]],['observed-routes',[['daeun'],['seun']]],['already-natal',[[]]],
 ]);
 const partial=minimumObservedBranchRoutes(known,[chart('Myo','Sin','Jin'),chart('Myo','Sa','O')],{seun:'Sin'});
 // An unknown/missing layer is not recruited and the unmatched candidate receives no route.
 assert.deepEqual(partial.missingLevels,['daeun','wolun','ilun']);
 assert.deepEqual(water(partial).patterns.map(p=>p.status),['already-natal','not-established']);
 assert.equal(minimumObservedBranchRoutes([{position:'year',sign:'O'}],[chart('Myo','Sa','O')],observed).status,'withheld');
});
