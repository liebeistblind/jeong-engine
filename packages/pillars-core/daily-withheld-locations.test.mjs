import {test} from 'node:test';
import assert from 'node:assert/strict';
import {compareTimingEndpoints,chart,natalClockCoverageFor} from './index.mjs';
import {dailyDetailsAcrossClocks,dailyDifferenceAcrossClocks,dailySignalFor} from './daily-signal.mjs';

const birth={birthDate:'1996-03-20',zone:'Asia/Seoul',dayRule:'late-rat'};
const first={date:'2024-02-01'},second={date:'2024-02-04'};
const report=compareTimingEndpoints(birth,first,second);
const {a,b}=report.layers.ilun;
const natal=chart(birth);
const partial=Object.fromEntries(Object.entries(natal.candidateAgreement.signs).map(([position,axes])=>[
 position,Object.fromEntries(Object.entries(axes).map(([axis,item])=>[axis,item.value])),
]));
const checks=period=>dailySignalFor(partial,period).checks;

test('Conditional location results preserve the aggregate and can rule out a specific paired state',()=>{
 const coverage=natalClockCoverageFor(birth);
 const r=dailyDetailsAcrossClocks(coverage,a,b,checks(a),checks(b));
 assert.deepEqual(r.clockSensitivity,dailyDifferenceAcrossClocks(coverage,a,b));
 assert.deepEqual(r.withheldLocationOutcomes,[
  {position:'day',axis:'stem',possible:['neither']},
  {position:'day',axis:'branch',possible:['neither','only-b']},
  {position:'hour',axis:'stem',possible:['neither','only-a','only-b']},
  {position:'hour',axis:'branch',possible:['neither','only-a','only-b','at-both']},
 ]);
 const reverse=dailyDetailsAcrossClocks(coverage,b,a,checks(b),checks(a));
 assert.deepEqual(reverse.withheldLocationOutcomes[1].possible,['neither','only-a']);
 const identical=dailyDetailsAcrossClocks(coverage,a,a,checks(a),checks(a));
 assert.ok(identical.withheldLocationOutcomes.every(row=>row.possible.every(x=>x==='neither'||x==='at-both')));
});

test('Incompatible or absent known signs withhold details without rewriting the clock sensitivity',()=>{
 const coverage=natalClockCoverageFor(birth);
 const one=checks(a),two=checks(b),unknown=one.map(row=>({...row,natal:null,status:'withheld'}));
 const wrong=one.map(row=>row.position==='year'&&row.axis==='branch'?{...row,natal:'Sin'}:row);
 const ordinary=dailyDifferenceAcrossClocks(coverage,a,b);
 for(const [left,right] of [[unknown,unknown],[wrong,wrong],[one,wrong]]){
  assert.deepEqual(dailyDetailsAcrossClocks(coverage,a,b,left,right),{clockSensitivity:ordinary,withheldLocationOutcomes:null});
 }
 const corrected={...coverage,clockBasis:'mean-solar'};
 assert.equal(dailyDetailsAcrossClocks(corrected,a,b,one,two).withheldLocationOutcomes,null);
 assert.equal(dailyDetailsAcrossClocks({...coverage,charts:[]},a,b,one,two).clockSensitivity,null);
});

test('Endpoint comparison only adds withheld-location cases when both observations share a compatible civil birth chart',()=>{
 const actual=compareTimingEndpoints(birth,first,second).dailySignal;
 assert.deepEqual(actual.withheldLocationOutcomes,[
  {position:'day',axis:'stem',possible:['neither']},
  {position:'day',axis:'branch',possible:['neither','only-b']},
  {position:'hour',axis:'stem',possible:['neither','only-a','only-b']},
  {position:'hour',axis:'branch',possible:['neither','only-a','only-b','at-both']},
 ]);
 assert.equal(actual.a.score,null);
 assert.equal(actual.b.score,null);
 assert.equal(actual.delta,null);
 assert.equal(actual.shared.checked,4);
 const timed=compareTimingEndpoints({...birth,birthTime:'10:10'},first,second).dailySignal;
 assert.equal(timed.withheldLocationOutcomes,null);
 assert.equal(timed.clockSensitivity,null);
 const longitude=compareTimingEndpoints({...birth,birthLongitude:127},first,second).dailySignal;
 assert.equal(longitude.withheldLocationOutcomes,null);
 assert.equal(longitude.clockSensitivity.clockBasis,'mean-solar');
 assert.equal(compareTimingEndpoints({...birth,birthLongitude:0},first,second).dailySignal.withheldLocationOutcomes,null);
});

test('Usual unknown Hour compares only the two withheld Hour locations',()=>{
 const r=compareTimingEndpoints({birthDate:'1994-03-18',zone:'Asia/Seoul'},first,second).dailySignal;
 assert.deepEqual(r.withheldLocationOutcomes.map(({position,axis})=>[position,axis]),[['hour','stem'],['hour','branch']]);
 assert.equal(r.shared.checked,6);
 assert.ok(r.positions.filter(row=>row.position==='hour').every(row=>row.status==='withheld'));
});
