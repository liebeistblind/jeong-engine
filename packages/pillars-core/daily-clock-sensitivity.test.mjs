import {test} from 'node:test';
import assert from 'node:assert/strict';
import {chart,compareTimingEndpoints,natalClockCoverageFor} from './index.mjs';
import {dailyDifferenceAcrossClocks,dailySignalFor} from './daily-signal.mjs';

const birth={birthDate:'1994-03-18',zone:'Asia/Seoul'};
const a={date:'2024-02-01'},b={date:'2024-02-04'},c={date:'2024-02-02'};

test('Two observations pair each candidate with itself, not different unknown birth times',()=>{
 const r=compareTimingEndpoints(birth,a,b).dailySignal;
 assert.equal(r.delta,null);
 assert.equal(r.a.score,null);
 assert.equal(r.b.score,null);
 assert.deepEqual(r.a.possibleScoreRange,{min:3,max:5});
 assert.deepEqual(r.b.possibleScoreRange,{min:3,max:5});
 assert.deepEqual(r.clockSensitivity,{
  profile:'jeong-ilun-clock-sensitivity@1',possibleDifferences:[-1,0,1],
  distinctCharts:12,clockBasis:'civil',validClockLabels:1440,clockOccurrences:1440
 });
 assert.deepEqual(compareTimingEndpoints(birth,a,c).dailySignal.clockSensitivity.possibleDifferences,[-4,-3,-2]);
 assert.deepEqual(compareTimingEndpoints(birth,c,a).dailySignal.clockSensitivity.possibleDifferences,[2,3,4]);
 assert.deepEqual(compareTimingEndpoints(birth,a,a).dailySignal.clockSensitivity.possibleDifferences,[0]);
 assert.equal(compareTimingEndpoints({...birth,birthTime:'10:10'},a,b).dailySignal.clockSensitivity,null);
});

test('Late Rat reevaluates both the day and hour and still withholds the actual difference',()=>{
 const reading=compareTimingEndpoints({...birth,dayRule:'late-rat'},a,c).dailySignal;
 assert.equal(reading.shared.checked,4);
 assert.equal(reading.delta,null);
 assert.equal(reading.clockSensitivity.distinctCharts,13);
 assert.deepEqual(reading.clockSensitivity.possibleDifferences,[-4,-3,-2]);
});

test('Sensitivity preserves discrete results and never fills a candidate missing signs',()=>{
 const day1={stem:'Gi',branch:'Mi'},day2={stem:'Gyeong',branch:'Sin'};
 const p={stem:'Gap',branch:'Ja'},q={stem:'Byeong',branch:'In'};
 const chart=p=>({year:p,month:p,day:p,hour:p});
 assert.equal(dailyDifferenceAcrossClocks({charts:[]},day1,day2),null);
 assert.equal(dailyDifferenceAcrossClocks({charts:[{day:p}]},day1,day2),null);
 assert.equal(dailyDifferenceAcrossClocks({charts:[chart(p)]},day1,null),null);
 const result=dailyDifferenceAcrossClocks({charts:[chart(p),chart(q)]},day1,day2);
 // The first chart matches at both endpoints; the second matches only B.
 assert.deepEqual(result.possibleDifferences,[0,4]);
});

// Check against the normal known-time chart path, including both fold choices.
for(const scenario of [
 {name:'solar term with Late Rat and Seoul longitude',
  birth:{birthDate:'2024-03-05',zone:'Asia/Seoul',dayRule:'late-rat',birthLongitude:126.978},
  a:{date:'2024-02-01'},b:{date:'2024-02-04'},labels:1440,occurrences:1440,charts:14,differences:[0,1,2,3]},
 {name:'the New York fall fold with longitude',
  birth:{birthDate:'2024-11-03',zone:'America/New_York',birthLongitude:-74},
  a:{date:'2024-11-03'},b:{date:'2024-11-04'},labels:1440,occurrences:1500,charts:14,differences:[-2,-1,0]},
]){
 test('Paired clock sensitivity agrees with each known birth minute through '+scenario.name,()=>{
  const {birth,a,b,labels,occurrences,charts,differences}=scenario;
  const result=compareTimingEndpoints(birth,a,b);
  const {a:periodA,b:periodB}=result.layers.ilun;
  const expectedCharts=new Set(),expectedDifferences=new Set();
  const key=row=>['year','month','day','hour'].map(position=>row[position].pillar).join('|');
  let counts=0;
  for(let m=0;m<1440;m++){
   const birthTime=[Math.floor(m/60),m%60].map(v=>String(v).padStart(2,'0')).join(':');
   for(const fold of ['earlier','later']){
    let direct;
    try{direct=chart({...birth,birthTime,fold});}
    catch(error){if(error.code==='clock-gap')break;throw error;}
    counts++;
    expectedCharts.add(key(direct.pillars));
    expectedDifferences.add(dailySignalFor(direct.pillars,periodB).score-dailySignalFor(direct.pillars,periodA).score);
    if(direct.birthClock.selectedOccurrence===null)break;
   }
  }
  const coverage=natalClockCoverageFor(birth), observed=result.dailySignal.clockSensitivity;
  assert.equal(counts,occurrences);
  assert.equal(expectedCharts.size,charts);
  assert.deepEqual(new Set(coverage.charts.map(key)),expectedCharts);
  assert.equal(observed.validClockLabels,labels);
  assert.equal(observed.clockOccurrences,counts);
  assert.deepEqual([...expectedDifferences].sort((x,y)=>x-y),differences);
  assert.deepEqual(observed.possibleDifferences,differences);
  assert.equal(result.dailySignal.delta,null);
 });
}
