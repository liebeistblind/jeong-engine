import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeTimingLayers} from './timing-analysis.mjs';
const birth={birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul'};
const date='2024-02-04';

test('Four layers retain their own evidence and the Daeun order is a chosen reference',()=>{
 const r=analyzeTimingLayers(birth,{date,time:'17:26'},{direction:'forward',order:3});
 assert.deepEqual(Object.keys(r.layers),['daeun','seun','wolun','ilun']);
 assert.equal(r.layers.daeun.status,'selected-reference');
 assert.equal(r.layers.daeun.order,3);
 assert.equal(r.layers.daeun.direction,'forward');
 assert.equal(r.observation.utc,'2024-02-04T08:26:00.000Z');
 assert.ok(r.layers.seun.positions.year.branch.matches.some(x=>x.id==='six-harmony'));
 assert.equal(r.layers.seun.positions.year.branch.natal,'Sul');
 assert.equal(r.layers.seun.positions.year.branch.observed,'Myo');
 assert.equal(r.layers.daeun.positions.year.branch.natal,'Sul');
 assert.deepEqual(Object.keys(r.byPosition.year.branch.checks),['daeun','seun','wolun','ilun']);
});

test('A term boundary can change the Year and Month without changing the Day',()=>{
 const a=analyzeTimingLayers(birth,{date,time:'17:26'}),b=analyzeTimingLayers(birth,{date,time:'17:28'});
 assert.equal(a.layers.daeun.status,'not-selected');
 assert.equal(a.layers.daeun.positions,null);
 assert.deepEqual(a.layers.ilun,b.layers.ilun);
 assert.notEqual(a.layers.wolun.pillar.pillar,b.layers.wolun.pillar.pillar);
 assert.ok(a.layers.seun.positions.year.branch.matches.some(x=>x.id==='six-harmony'));
 assert.ok(b.layers.seun.positions.year.branch.matches.some(x=>x.id==='six-clash'));
 assert.ok(b.byPosition.year.branch.rules.some(x=>x.id==='six-clash'&&x.evidence.some(e=>e.levels.includes('seun')&&e.observed==='Jin')));
});

test('An ambiguous Day and unknown Hour are not treated as no-match at local noon',()=>{
 const r=analyzeTimingLayers({...birth,birthTime:'',dayRule:'late-rat'},{date},{direction:'reverse',order:1});
 assert.equal(r.layers.daeun.status,'selected-reference');
 assert.equal(r.observation.timeMode,'local-noon');
 assert.equal(r.observation.utc,'2024-02-04T03:00:00.000Z');
 assert.equal(r.layers.seun.positions.day.branch.status,'ambiguous');
 assert.equal(r.layers.seun.positions.hour.stem.status,'unknown');
 assert.equal(r.layers.seun.positions.year.branch.status,'matched');
 const monthCutover=analyzeTimingLayers({...birth,birthDate:'2024-03-05',birthTime:''},{date},{direction:'forward',order:2});
 assert.equal(monthCutover.layers.daeun.status,'withheld');
 assert.equal(monthCutover.layers.daeun.positions,null);
 assert.equal(monthCutover.layers.ilun.status,'at-observation');
 assert.throws(()=>analyzeTimingLayers(birth,{date},{direction:'forward'}),/direction and an order/);
});

test('Visible rule families are not summed and structural and symbolic matches stay separate',()=>{
 const r=analyzeTimingLayers({birthDate:'1997-06-18',birthTime:'10:10',zone:'Asia/Seoul'},{date:'2014-07-01'});
 const groups=r.byPosition.year.branch.rules;
 const expected=[['six-harm','structural-relation'],['wonjin','symbolic-marker'],['gwimun','symbolic-marker']];
 for(const [id,category] of expected){
  const g=groups.find(x=>x.id===id);
  assert.equal(g.category,category);
  assert.ok(g.evidence.some(row=>row.observed==='O'&&row.levels.includes('seun')));
 }
});


test('A repeated exact branch pair is not confused with the same label on a different pair',()=>{
 const b={birthDate:'1998-03-18',birthTime:'10:10',zone:'Asia/Seoul'};
 const r=analyzeTimingLayers(b,{date:'2024-04-14'},{direction:'forward',order:3});
 assert.equal(r.layers.seun.positions.day.branch.natal,'Ja');
 assert.deepEqual(r.byPosition.day.branch.rules.find(x=>x.id==='half-combination').evidence,[
  {observed:'Jin',levels:['seun','wolun']},{observed:'Sin',levels:['ilun']},
 ]);
});
