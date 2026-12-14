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
