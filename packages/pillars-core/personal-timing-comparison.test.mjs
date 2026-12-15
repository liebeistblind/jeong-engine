import test from 'node:test';
import assert from 'node:assert/strict';
import {comparePersonalTimingObservations as compare} from './timing-analysis.mjs';

const birth={birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul'};
const first={date:'2024-07-05'},second={date:'2024-07-07'};
const opts={direction:'forward'};

test('Different natal Day Stems produce different reviewed themes across the same actual horizon changes',()=>{
 const a=compare(birth,first,second,opts);
 const b=compare({...birth,birthDate:'1994-03-19'},first,second,opts);
 assert.deepEqual(a.changedHorizons,['wolun','ilun']);
 assert.deepEqual(b.changedHorizons,a.changedHorizons);
 assert.deepEqual(a.uncheckedHorizons,[]);
 assert.equal(a.layers.daeun.intervalStatus,'same-window');
 assert.equal(a.layers.seun.intervalStatus,'same-window');
 assert.equal(a.layers.wolun.intervalStatus,'different-windows');
 assert.equal(a.layers.ilun.intervalStatus,'different-windows');
 assert.equal(a.themes.find(x=>x.id==='shared-capacity').status,'only-after');
 assert.equal(b.themes.find(x=>x.id==='support').status,'only-after');
 for(const row of a.themes){
  for(const add of row.added)assert.equal(a.layers[add.level].slots[add.slot].after.roleId,add.roleId);
  for(const remove of row.removed)assert.equal(a.layers[remove.level].slots[remove.slot].before.roleId,remove.roleId);
 }
});

test('Missing Daeun holds absence claims even when the two short periods are fully known',()=>{
 const r=compare(birth,first,second);
 assert.deepEqual(r.uncheckedHorizons,['daeun']);
 assert.equal(r.layers.daeun.slots.visible.status,'withheld');
 assert.equal(r.themes.find(x=>x.id==='shared-capacity').status,'seen-after-other-side-partial');
 assert.equal(r.themes.find(x=>x.id==='allocation').status,'seen-before-other-side-partial');
 assert.ok(!r.themes.some(x=>x.status==='only-before'||x.status==='only-after'));
});

test('The engine rejects backwards observations and holds uncertainty in the natal anchor',()=>{
 assert.throws(()=>compare(birth,second,first,opts),/precede/);
 const r=compare({...birth,birthTime:'',dayRule:'late-rat'},first,second,opts);
 assert.equal(r.layers.seun.slots.visible.status,'withheld');
 assert.deepEqual(r.themes,[]);
 assert.deepEqual(r.changedHorizons,['wolun','ilun']);
});
