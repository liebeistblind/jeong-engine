import {test} from 'node:test';
import assert from 'node:assert/strict';
import {compareChartsAtObservation,timingAt,chart} from './index.mjs';

const a={birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul'};
const b={birthDate:'2024-03-05',zone:'Asia/Seoul'};
const clock={date:'2024-02-04',time:'17:28',zone:'Asia/Seoul'};

test('Two natal records are kept separate against one annual, monthly and daily observation',()=>{
 const result=compareChartsAtObservation(a,b,clock);
 assert.deepEqual(result.timing,timingAt(clock));
 assert.equal(result.timing.seun.pillar.pillar,'Gap Jin');
 assert.equal(result.timing.ilun.pillar.pillar,'Mu Sul');
 assert.deepEqual(result.a.layers.seun.year.relations.map(rule=>rule.id),['six-clash']);
 assert.deepEqual(result.b.layers.seun.year.relations.map(rule=>rule.id),['self-punishment']);
 assert.equal(result.a.layers.ilun.hour.status,'no-supported-match');
 assert.equal(result.b.layers.ilun.hour.status,'unknown');
 for(const layer of ['seun','wolun','ilun']){
  assert.deepEqual(result.a.layers[layer].day.natalPillar,chart(a).pillars.day);
  assert.equal(result.b.layers[layer].month.status,'withheld');
  assert.deepEqual(result.b.layers[layer].month.candidates,['Byeong In','Jeong Myo']);
  assert.deepEqual(result.b.layers[layer].hour.candidates,[]);
  assert.equal(result.b.layers[layer].hour.status,'unknown');
  assert.deepEqual(result.b.layers[layer].month.relations,[]);
 }
 const swap=compareChartsAtObservation(b,a,clock);
 assert.deepEqual(swap.a,result.b);
 assert.deepEqual(swap.b,result.a);
 assert.deepEqual(swap.timing,result.timing);
});

test('Birth zones do not alter the single observed clock, and repeated clock times are explicit',()=>{
 const otherZone={...a,zone:'America/New_York'};
 const result=compareChartsAtObservation(otherZone,a,clock);
 assert.equal(result.timing.observationUtc,'2024-02-04T08:28:00.000Z');
 assert.equal(result.timing.zone,'Asia/Seoul');
 const repeated={date:'2009-04-05',time:'02:04',zone:'Australia/Adelaide'};
 assert.throws(()=>compareChartsAtObservation(a,b,repeated));
 assert.notEqual(compareChartsAtObservation(a,b,{...repeated,fold:'earlier'}).timing.observationUtc,
  compareChartsAtObservation(a,b,{...repeated,fold:'later'}).timing.observationUtc);
});

test('One clock keeps common, chart-specific and withheld evidence separate',()=>{
 const report=compareChartsAtObservation(a,b,clock).comparisons;
 const ids=rows=>rows.map(row=>row.id);
 assert.equal(report.seun.year.status,'compared');
 assert.deepEqual(report.seun.year.common,[]);
 assert.deepEqual(ids(report.seun.year.onlyA),['six-clash']);
 assert.deepEqual(ids(report.seun.year.onlyB),['self-punishment']);
 assert.deepEqual(report.seun.month,{status:'withheld',aStatus:'matched',bStatus:'withheld',
  common:null,onlyA:null,onlyB:null});
 assert.equal(report.ilun.hour.bStatus,'unknown');
 const second={birthDate:'1994-03-12',birthTime:'10:10',zone:'Asia/Seoul'};
 const same=compareChartsAtObservation(a,second,clock).comparisons;
 assert.deepEqual(ids(same.seun.year.common),['six-clash']);
 assert.deepEqual(same.seun.year.onlyA,[]);
 assert.deepEqual(same.seun.year.onlyB,[]);
 assert.deepEqual(same.ilun.hour,{status:'compared',aStatus:'no-supported-match',
  bStatus:'no-supported-match',common:[],onlyA:[],onlyB:[]});
});

test('Each disputed position keeps only its own real calendrical boundary',()=>{
 const month=compareChartsAtObservation(a,b,clock).b.layers.seun;
 assert.equal(month.month.candidateBoundaries.length,1);
 const term=month.month.candidateBoundaries[0];
 assert.equal(term.kind,'solar-term');
 assert.equal(term.zone,'Asia/Seoul');
 assert.match(term.atUtc,/^2024-03-05T/);
 assert.deepEqual(month.hour.candidateBoundaries,[]);
 assert.deepEqual(month.year.candidateBoundaries,[]);
 const late=compareChartsAtObservation(a,{birthDate:'1994-03-18',zone:'Asia/Seoul',dayRule:'late-rat'},clock).b.layers.ilun;
 assert.deepEqual(late.day.candidateBoundaries,[{kind:'late-rat',label:'23:00 day boundary',atUtc:'1994-03-18T14:00:00.000Z',zone:'Asia/Seoul'}]);
 assert.deepEqual(late.month.candidateBoundaries,[]);
});
