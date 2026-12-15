import assert from 'node:assert/strict';
import {test} from 'node:test';
import {analyzeRelationship} from './relationship-analysis.mjs';
import {relationshipTemperature} from './relationship-temperature.mjs';

const birth=(birthDate,birthTime='10:10')=>({birthDate,birthTime,zone:'Asia/Seoul'});
const a=birth('1994-03-09'),b=birth('1994-03-25');
const matching=(r,id)=>r.markerPairOrigins.find(row=>row.id===id&&row.signs.join('/')==='Sa/Sul');

test('Wonjin and Gwimun keep separate rule labels and exact natal positions for the same signs',()=>{
 const r=analyzeRelationship(a,b);
 for(const id of ['wonjin','gwimun']){
  assert.equal(r.pairOrigins.some(row=>row.id===id),false);
  const group=matching(r,id);
  assert.equal(group.status,'already-in-both');
  assert.equal(group.cross.length,3);
  assert.deepEqual(group.natal.a.positions.map(row=>row.map(v=>v.position)),[['year','hour']]);
  assert.deepEqual(group.natal.b.positions.map(row=>row.map(v=>v.position)),[['year','hour'],['day','hour']]);
 }
 const structuralOnly=r.pairs.map(row=>({...row,branch:{...row.branch,symbolic:[]},stem:{...row.stem,symbolic:[]}}));
 assert.deepEqual(r.temperature,relationshipTemperature(structuralOnly));
});

test('An unconfirmed hour withholds its marker origin while the other chart stays confirmed',()=>{
 const result=analyzeRelationship({...a,birthTime:''},b);
 const w=matching(result,'wonjin');
 assert.equal(w.status,'already-in-b');
 assert.equal(w.natal.a.status,'unchecked');
 assert.equal(w.natal.a.possibility.status,'some-modeled-charts');
 assert.ok(w.natal.a.possibility.supported.every(row=>row.pillars.hour.endsWith(' Sa')));
 assert.equal(w.natal.b.status,'observed');
 assert.equal(w.cross.length,1);
});
