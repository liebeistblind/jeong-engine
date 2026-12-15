
import assert from 'node:assert/strict';
import {test} from 'node:test';
import {analyzeRelationship} from './relationship-analysis.mjs';
const first={birthDate:'1994-03-09',zone:'Asia/Seoul'};
const second={birthDate:'1998-03-18',birthTime:'10:10',zone:'Asia/Seoul'};
const pick=(result,id,signs)=>result.pairOrigins.find(row=>row.id===id&&row.signs.join('/')===signs);
test('Conditional pairs retain their own fully specified possible charts without ranking a clock',()=>{
 const r=analyzeRelationship(first,second);
 const clash=pick(r,'six-clash','Ja/O'), half=pick(r,'half-combination','In/O');
 assert.equal(clash.status,'natal-origin-unresolved');
 assert.equal(clash.natal.a.possibility.status,'some-modeled-charts');
 assert.equal(clash.natal.a.possibility.candidateCharts,12);
 assert.deepEqual(clash.natal.a.possibility.supported.map(x=>x.pillars.hour),['Gap Ja']);
 assert.deepEqual(half.natal.a.possibility.supported.map(x=>x.pillars.hour),['Byeong In']);
 assert.ok(clash.natal.a.possibility.supported[0].positions.some(x=>x.includes('hour')));
 assert.equal(clash.natal.b.possibility,null);
 assert.equal(pick(analyzeRelationship({...first,birthTime:'10:10'},second),'six-clash','Ja/O').natal.a.possibility,null);
});
test('Switching relationship sides moves the conditional evidence unchanged to the other chart',()=>{
 const r=pick(analyzeRelationship(first,second),'six-clash','Ja/O');
 const reverse=pick(analyzeRelationship(second,first),'six-clash','Ja/O');
 assert.deepEqual(r.natal.a.possibility,reverse.natal.b.possibility);
 assert.equal(reverse.natal.a.possibility,null);
});
