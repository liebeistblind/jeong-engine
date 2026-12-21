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

test('An omitted decade allows absence only within the three requested periods',()=>{
 const r=compare(birth,first,second);
 assert.deepEqual(r.uncheckedHorizons,['daeun']);
 assert.equal(r.layers.daeun.slots.visible.status,'withheld');
 assert.deepEqual(r.themeCoverage,{scope:['seun','wolun','ilun'],omitted:['daeun'],unresolved:{before:[],after:[]}});
 assert.equal(r.themes.find(x=>x.id==='shared-capacity').status,'only-after-in-scope');
 assert.equal(r.themes.find(x=>x.id==='allocation').status,'only-before-in-scope');
 assert.ok(!r.themes.some(x=>x.status==='only-before'||x.status==='only-after'));
});

test('The engine rejects backwards observations and holds uncertainty in the natal anchor',()=>{
 assert.throws(()=>compare(birth,second,first,opts),/precede/);
 const r=compare({...birth,birthTime:'',dayRule:'late-rat'},first,second,opts);
 assert.equal(r.layers.seun.slots.visible.status,'withheld');
 assert.deepEqual(r.themes,[]);
 assert.deepEqual(r.changedHorizons,['wolun','ilun']);
});

test('Daily support can change at the same checked location without changing the count',()=>{
 const a={date:'2024-02-01'},b={date:'2024-02-10'};
 const daily=compare(birth,a,b).dailyActivationChange;
 assert.deepEqual([daily.a.score,daily.b.score,daily.shared.both,daily.delta],[3,3,3,0]);
 const month=daily.changedAtBoth.find(row=>row.position==='month'&&row.axis==='branch');
 assert.deepEqual(month.a.rules.map(rule=>rule.id),['half-combination']);
 assert.deepEqual(month.b.rules.map(rule=>rule.id),['six-harm']);
 const partial=compare({...birth,birthTime:''},a,b).dailyActivationChange;
 assert.deepEqual([partial.a.score,partial.b.score,partial.delta],[null,null,null]);
 assert.equal(partial.shared.checked,6);
});

test('A requested but unresolved decade still holds absence claims',()=>{
 const r=compare({...birth,birthTime:''},first,second,opts);
 assert.deepEqual(r.themeCoverage,{scope:['daeun','seun','wolun','ilun'],omitted:[],unresolved:{before:['daeun'],after:['daeun']}});
 assert.equal(r.themes.find(x=>x.id==='shared-capacity').status,'seen-after-other-side-partial');
 assert.equal(r.themes.find(x=>x.id==='allocation').status,'seen-before-other-side-partial');
});

test('A later St. John’s observation may display the preceding date after midnight rolls back',()=>{
 const zone='America/St_Johns';
 const person={birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul',dayRule:'midnight'};
 const a={date:'2010-11-07',time:'00:00',zone,fold:'earlier'};
 const b={date:'2010-11-06',time:'23:35',zone};
 assert.throws(()=>compare(person,a,{...b,fold:'earlier'}),/cannot precede/i);
 const view=compare(person,a,{...b,fold:'later'});
 assert.deepEqual([view.before.date,view.before.utc,view.after.date,view.after.utc],
  ['2010-11-07','2010-11-07T02:30:00.000Z','2010-11-06','2010-11-07T03:05:00.000Z']);
 assert.deepEqual(view.ilunBetween.events.map(x=>[x.kind,x.utc,x.before,x.after]),
  [['clock-change','2010-11-07T02:31:00.000Z','Sin Yu','Gyeong Sin']]);
 assert.deepEqual(view.ilunBetween.occupied.segments.map(x=>x.elapsedMs),[60000,2040000]);
});
