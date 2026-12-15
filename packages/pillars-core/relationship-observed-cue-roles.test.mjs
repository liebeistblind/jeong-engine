import assert from 'node:assert/strict';
import {test} from 'node:test';
import {relationshipTimingContext as read,compareRelationshipTimingObservations as compare} from './relationship-analysis.mjs';

const birth=(birthDate,birthTime='10:10',dayRule='midnight')=>({birthDate,birthTime,zone:'Asia/Seoul',dayRule});
const a=birth('1994-03-09'),b=birth('1994-03-25');
const when=date=>({date,zone:'Asia/Seoul'});
const cue={aPosition:'day',bPosition:'day',axis:'branch',ruleId:'half-combination'};

test('A matching principal Ten God does not change the evidence for the selected branch rule',()=>{
 const exact=read(a,b,{...cue,observation:when('2024-07-09')});
 const sameRole=read(a,b,{...cue,observation:when('2024-07-15')});
 assert.equal(exact.layers.ilun.a.status,'same-sign-and-rule');
 assert.equal(sameRole.layers.ilun.a.status,'no-supported-match');
 assert.equal(sameRole.layers.ilun.a.observed,'Jin');
 assert.equal(exact.layers.ilun.a.observed,'Sul');
 assert.deepEqual(exact.cueRoleTiming.ilun.a,sameRole.cueRoleTiming.ilun.a);
 assert.deepEqual(sameRole.cueRoleTiming.ilun.a,{
  anchor:'Gap',slot:'principal',originalRole:'indirect-wealth',status:'same-ten-god',originalStem:'Mu',observedStem:'Mu',
  originalRelation:'day-restrains-target',observedRelation:'day-restrains-target',observedRole:'indirect-wealth',
 });
 assert.equal(sameRole.cueRoleTiming.ilun.b.status,'different-phase-direction');
 const later=compare(a,b,{...cue,first:when('2024-07-09'),second:when('2024-07-15')});
 assert.equal(later.layers.ilun.a.status,'exact-match-ended');
 assert.deepEqual(later.cueRoleTiming.before.ilun.a,later.cueRoleTiming.after.ilun.a);
});

test('Chart reversal swaps role directions; unresolved Day Stem withholds only that person’s role',()=>{
 const observation=when('2024-07-15');
 assert.deepEqual(read(a,b,{...cue,observation}).cueRoleTiming.ilun.a,read(b,a,{...cue,observation}).cueRoleTiming.ilun.b);
 const role=read(birth('1994-03-09','','late-rat'),b,{...cue,aPosition:'month',ruleId:'six-harmony',observation});
 assert.equal(role.status,'compared');
 assert.equal(role.cueRoleTiming.ilun.a.status,'birth-role-unavailable');
 assert.equal(role.cueRoleTiming.ilun.a.observedRole,null);
 assert.notEqual(role.cueRoleTiming.ilun.b.status,'birth-role-unavailable');
});

test('Pair comparison separates an unchanged Ten God, a changed Ten God in one direction, and withheld evidence',()=>{
 const two=(date,other=b,settings={})=>compare(a,other,{...cue,first:when('2024-07-09'),second:when(date),...settings});
 const stable=two('2024-07-15');
 assert.equal(stable.layers.ilun.a.status,'exact-match-ended');
 assert.equal(stable.layers.ilun.roleChanges.a.status,'same-ten-god');
 assert.equal(stable.layers.ilun.roleChanges.a.after.observedRole,'indirect-wealth');
 const near=two('2024-07-12');
 assert.equal(near.layers.ilun.roleChanges.a.status,'same-phase-direction');
 assert.equal(near.layers.ilun.roleChanges.a.after.observedRole,'direct-wealth');
 assert.equal(two('2024-07-13').layers.ilun.roleChanges.a.status,'different-phase-direction');
 const withOne=two('2024-07-15',b,{daeunDirections:{a:'forward',b:''}});
 assert.notEqual(withOne.layers.daeun.roleChanges.a.status,'withheld');
 assert.equal(withOne.layers.daeun.roleChanges.b.status,'withheld');
 assert.equal(withOne.layers.daeun.roleChanges.b.after.status,'period-unavailable');
 assert.equal(withOne.layers.daeun.roleChanges.b.after.observedRole,null);
});
