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
test('A natal rule with a different pair of signs is not an exact echo of the cross-chart cue',()=>{
 const x={...a,birthDate:'1994-01-07'};
 const v=relationshipReading(analyzeRelationship(a,x));
 assert.deepEqual([v.examples.warmth.id,v.examples.warmth.signs],['half-combination',['Sa','Yu']]);
 const row=v.natalPrecedent.warmth.b.rules.find(x=>x.id==='half-combination');
 assert.deepEqual(row.participants.map(p=>p.sign),['Yu','Chuk']);
 assert.equal(row.relationToCue,'same-rule-different-signs');
 const same=relationshipReading(analyzeRelationship(a,b)).natalPrecedent.warmth.b.rules;
 assert.equal(same.filter(r=>r.relationToCue==='same-rule-same-signs').length,2);
 assert.ok(same.filter(r=>r.id!=='six-harmony').every(r=>r.relationToCue==='other-rule'));
});

test('Lexicographic cue grouping does not swap the actual A and B signs',()=>{
 const second={...a,birthDate:'1994-02-05'};
 const original=analyzeRelationship(a,second);
 const view=relationshipReading(original);
 assert.equal(view.connection,'separate-or-single');
 const sample=view.examples.adjustment;
 assert.deepEqual([sample.aPosition,sample.bPosition,sample.axis,sample.signs],['hour','month','branch',['Sa','In']]);
 const {a:left,b:right}=view.natalPrecedent.adjustment;
 assert.deepEqual([left.position,left.sign,left.rules],['hour','Sa',[]]);
 assert.equal(right.sign,'In');
 assert.ok(right.rules.some(x=>x.id==='punishment-pair'&&x.relationToCue==='same-rule-same-signs'));
 const swap=relationshipReading(analyzeRelationship(second,a));
 assert.deepEqual(swap.examples.adjustment.signs,['In','Sa']);
 assert.deepEqual(swap.natalPrecedent.adjustment,{a:right,b:left});
});

test('Removing one birth hour keeps the known natal pair without treating the unchecked pair as absent',()=>{
 const view=relationshipReading(analyzeRelationship(a,{...b,birthTime:''}));
 const partial=view.natalPrecedent.adjustment.b;
 assert.deepEqual(partial.withheld,['hour']);
 assert.deepEqual(partial.rules.map(x=>x.id),['six-harmony','six-break','punishment-pair']);
 assert.ok(partial.rules.every(row=>row.participants.some(x=>x.position==='month')));
});
