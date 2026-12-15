import assert from 'node:assert/strict';
import {test} from 'node:test';
import {analyzeRelationship} from './relationship-analysis.mjs';
import {relationshipReading} from './relationship-reading.mjs';

const a={birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul'};
const b={...a,birthDate:'1994-05-10'};
test('A cross-chart illustration keeps confirmed natal context on each chart and same axis only',()=>{
 const read=(a,b,lens)=>relationshipReading(analyzeRelationship(a,b,lens));
 const result=read(a,b);
 for(const lane of ['warmth','adjustment']){
  const {a:first,b:second}=result.natalPrecedent[lane];
  assert.deepEqual([first.position,first.sign,first.rules],['hour','Sa',[]]);
  assert.deepEqual([second.position,second.sign],['day','Sin']);
  assert.deepEqual(second.rules.map(x=>x.id),['six-harmony','six-break','punishment-pair','six-harmony','six-break','punishment-pair']);
  const swapped=read(b,a);
  assert.deepEqual(swapped.natalPrecedent[lane],{a:second,b:first});
  assert.deepEqual(read(a,b,'family').natalPrecedent[lane],result.natalPrecedent[lane]);
 }
});
test('Removing one birth hour keeps the known natal pair without treating the unchecked pair as absent',()=>{
 const view=relationshipReading(analyzeRelationship(a,{...b,birthTime:''}));
 const partial=view.natalPrecedent.adjustment.b;
 assert.deepEqual(partial.withheld,['hour']);
 assert.deepEqual(partial.rules.map(x=>x.id),['six-harmony','six-break','punishment-pair']);
 assert.ok(partial.rules.every(row=>row.participants.some(x=>x.position==='month')));
});
