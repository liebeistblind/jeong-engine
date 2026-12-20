import {test} from 'node:test';
import assert from 'node:assert/strict';
import {compareTimingEndpoints,chart,natalClockCoverageFor,utcOptions} from './index.mjs';
import {natalInteractionRulesFor} from './natal-interactions.mjs';
import {compareDailySignals,dailyDetailsAcrossClocks,dailyDifferenceAcrossClocks,dailySignalFor} from './daily-signal.mjs';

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

const ordinaryLocationMatch=(position,axis,pillars,period)=>natalInteractionRulesFor(axis,pillars[position][axis],period[axis])
 .some(rule=>rule.category==='structural-relation'&&rule.id!=='hidden-combination');

for(const fixture of [
 {name:'spring gap',birth:{birthDate:'2024-03-10',zone:'America/New_York'},a:'2024-03-15',b:'2024-03-19',minutes:1380,positions:['hour']},
 {name:'fall repeat',birth:{birthDate:'2024-11-03',zone:'America/New_York'},a:'2024-11-12',b:'2024-11-13',minutes:1500,positions:['hour']},
 {name:'solar term and Late Rat',birth:{birthDate:'1996-03-05',zone:'Asia/Seoul',dayRule:'late-rat'},a:'2024-02-01',b:'2024-02-04',minutes:1440,positions:['month','day','hour']},
]){
 test('Withheld positions match every accepted timed chart through '+fixture.name,()=>{
  const result=compareTimingEndpoints(fixture.birth,{date:fixture.a},{date:fixture.b});
  const {a,b}=result.layers.ilun;
  const locations=result.dailySignal.withheldLocationOutcomes;
  assert.deepEqual(locations.map(r=>r.position+':'+r.axis),fixture.positions.flatMap(p=>[p+':stem',p+':branch']));
  const choices=locations.map(()=>new Set());
  let count=0;
  for(let minute=0;minute<1440;minute++){
   const birthTime=[Math.floor(minute/60),minute%60].map(x=>String(x).padStart(2,'0')).join(':');
   const valid=utcOptions(fixture.birth.birthDate,birthTime,fixture.birth.zone);
   for(const fold of valid.length===2?['earlier','later']:valid.length?['']:[]){
    const recorded=chart({...fixture.birth,birthTime,fold}).pillars;
    for(const [i,{position,axis}] of locations.entries()){
     const hasA=ordinaryLocationMatch(position,axis,recorded,a);
     const hasB=ordinaryLocationMatch(position,axis,recorded,b);
     choices[i].add(hasA?(hasB?'at-both':'only-a'):(hasB?'only-b':'neither'));
    }
    count++;
   }
  }
  assert.equal(count,fixture.minutes);
  assert.equal(result.dailySignal.clockSensitivity.clockOccurrences,count);
  assert.deepEqual(locations.map(x=>new Set(x.possible)),choices);
  assert.ok(locations.every(item=>result.dailySignal.positions.some(row=>
   row.position===item.position&&row.axis===item.axis&&row.status==='withheld')));
 });
}

test('The worked guide distinguishes outcomes at a position from outcomes of one chart',()=>{
 const branches=time=>compareTimingEndpoints({...birth,birthTime:time},first,second).dailySignal.positions
  .filter(row=>['day','hour'].includes(row.position)&&row.axis==='branch').map(row=>row.status);
 assert.deepEqual(branches('23:00'),['neither','only-a']);
 assert.deepEqual(branches('01:00'),['only-b','at-both']);
 const coverage=natalClockCoverageFor(birth).charts;
 const possible=coverage.map(pillars=>{
  const found=compareDailySignals(dailySignalFor(pillars,a),dailySignalFor(pillars,b));
  return found.positions.filter(row=>['day','hour'].includes(row.position)&&row.axis==='branch').map(row=>row.status);
 });
 assert.ok(possible.some(([day])=>day==='neither'));
 assert.ok(possible.some(([,hour])=>hour==='at-both'));
 assert.ok(!possible.some(([day,hour])=>day==='neither'&&hour==='at-both'));
});

test('Both-day examples retain their actual rules under one compatible natal sign',()=>{
 const coverage=natalClockCoverageFor(birth);
 const old=dailyDetailsAcrossClocks(coverage,a,b,checks(a),checks(b));
 const added=dailyDetailsAcrossClocks(coverage,a,b,checks(a),checks(b),{includeWitnesses:true});
 const {withheldLocationWitnesses:examples,...unchanged}=added;
 assert.deepEqual(unchanged,old);
 for(const [i,location] of examples.entries()){
  const {position,axis}=location;
  assert.deepEqual(location.examples.map(x=>x.outcome),old.withheldLocationOutcomes[i].possible);
  for(const row of location.examples){
   assert.ok(coverage.charts.some(chart=>chart[position][axis]===row.natal&&
    [a,b].every((p,j)=>{
     const found=dailySignalFor(chart,p).checks.find(q=>q.position===position&&q.axis===axis);
     const expected=j===0?row.first:row.second;
     return found.observed===expected.observed&&JSON.stringify(found.matches)===JSON.stringify(expected.rules);
    })));
  }
 }
 const example=examples.find(x=>x.position==='hour'&&x.axis==='branch').examples.find(x=>x.outcome==='at-both');
 assert.equal(example.natal,'Chuk');
 assert.deepEqual(example.first.rules.map(x=>x.id),['six-clash','punishment-pair']);
 assert.deepEqual(example.second.rules.map(x=>x.id),['punishment-pair']);
 assert.deepEqual(report.dailySignal.withheldLocationWitnesses,examples);
 assert.equal(report.dailySignal.delta,null);
 assert.equal(dailyDetailsAcrossClocks({...coverage,clockBasis:'mean-solar'},a,b,checks(a),checks(b),{includeWitnesses:true}).withheldLocationWitnesses,undefined);
});

test('A both-day match can rest on different rules without changing the count or picking a birth time',()=>{
 const coverage=natalClockCoverageFor(birth);
 const run=(start,end)=>dailyDetailsAcrossClocks(coverage,start,end,checks(start),checks(end),{includeWitnesses:true});
 const {withheldLocationWitnesses,clockSensitivity,withheldLocationOutcomes}=run(a,b);
 const hour=withheldLocationWitnesses.find(row=>row.position==='hour'&&row.axis==='branch');
 const primary=hour.examples.find(row=>row.outcome==='at-both');
 const ids=(row,side)=>row[side].rules.map(rule=>rule.id);
 assert.equal(primary.natal,'Chuk');
 const alternate=hour.bothDayContrast;
 assert.equal(alternate.natal,'Myo');
 assert.deepEqual([ids(alternate,'first'),ids(alternate,'second')],[['half-combination'],['six-harmony']]);
 assert.notDeepEqual([ids(primary,'first'),ids(primary,'second')],[ids(alternate,'first'),ids(alternate,'second')]);
 for(const example of [primary,alternate]){
  assert.ok(coverage.charts.some(candidate=>candidate.hour.branch===example.natal&&
   [a,b].every((day,i)=>JSON.stringify(dailySignalFor(candidate,day).checks.find(row=>row.position==='hour'&&row.axis==='branch').matches)===
    JSON.stringify(example[i===0?'first':'second'].rules))));
 }
 const reverse=run(b,a).withheldLocationWitnesses.find(row=>row.position==='hour'&&row.axis==='branch').bothDayContrast;
 assert.deepEqual(reverse,{...alternate,first:alternate.second,second:alternate.first});
 assert.deepEqual(clockSensitivity,dailyDifferenceAcrossClocks(coverage,a,b));
 assert.deepEqual(withheldLocationOutcomes.find(row=>row.position==='hour'&&row.axis==='branch').possible,['neither','only-a','only-b','at-both']);
 assert.ok(withheldLocationWitnesses.filter(row=>row!==hour).every(row=>!row.bothDayContrast));
 const onlyChuk={...coverage,charts:coverage.charts.filter(candidate=>candidate.hour.branch==='Chuk')};
 const noAlternative=dailyDetailsAcrossClocks(onlyChuk,a,b,checks(a),checks(b),{includeWitnesses:true});
 assert.equal(noAlternative.withheldLocationWitnesses.find(row=>row.position==='hour'&&row.axis==='branch').bothDayContrast,undefined);
});
