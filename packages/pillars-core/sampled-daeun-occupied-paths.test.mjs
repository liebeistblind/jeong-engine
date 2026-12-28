import test from 'node:test';import assert from 'node:assert/strict';
import {daeunSampledOccupiedPaths as sampled,chart,utcOptions,civilClockAt,daeunCandidateObservationPossibilities} from './index.mjs';
import {checkedDateDaeunWindow} from './date-daeun-window.mjs';
const positions=['year','month','day','hour'],sig=p=>positions.map(k=>p[k].pillar).join('|');
const normalizeState=p=>({status:p.status==='current'?'active':p.status,order:p.order??null,pillar:p.pillar?.pillar??null});
const key=r=>JSON.stringify([r.signature,r.direction,r.spans,r.endObservation]);
function independent(birth,start,end,direction,birthUtc){
 const clock=civilClockAt(birthUtc,birth.zone),time=clock.time.slice(0,5),options=utcOptions(birth.birthDate,time,birth.zone);
 assert.ok(options.includes(birthUtc));const fold=options.length>1?(options[0]===birthUtc?'earlier':'later'):'';
 const r=chart({...birth,birthTime:time,fold,daeunDirection:direction==='birth-rule'?'':direction,daeunSex:direction==='birth-rule'?birth.daeunSex:''});
 assert.equal(r.birthClock.utc,new Date(birthUtc).toISOString());
 const path=checkedDateDaeunWindow(r.daeun,r.birthClock,start,end);assert.ok(path);
 const convert=s=>({startUtc:s.startUtc,endExclusiveUtc:s.endExclusiveUtc,elapsedMs:s.elapsedMs,...normalizeState(s.period)});
 return {signature:sig(r.pillars),direction:r.daeun.direction,spans:path.spans.map(convert),endObservation:normalizeState(path.endObservation)};
}
const birth={birthDate:'1994-01-07',birthTime:'',zone:'Asia/Seoul',dayRule:'late-rat'};
const cases=[
 [birth,'2024-07-06T03:00:00.000Z','2024-07-07T03:00:00.000Z','forward'],
 [{...birth,birthDate:'1994-04-05',birthLongitude:127.47},'2026-12-27T00:00:00.000Z','2026-12-28T00:00:00.000Z','reverse'],
 [{...birth,birthDate:'2010-11-07',zone:'America/St_Johns',daeunSex:'female'},'2024-06-05T00:00:00.000Z','2024-06-06T00:00:00.000Z','birth-rule'],
 [{...birth,birthDate:'2024-07-06'},'2024-07-05T14:00:00.000Z','2024-07-06T14:00:00.000Z','forward']
];
function summary(rows,side){const map=new Map();for(const row of rows){const p=side==='start'?row.spans[0]:row.endObservation,k=JSON.stringify([row.signature,row.direction,p.status,p.order,p.pillar]);map.set(k,(map.get(k)??0)+row.occurrences);}return [...map].sort();}
function oracleSummary(rows){const map=new Map();for(const r of rows){const k=JSON.stringify([r.signature,r.direction,r.status,r.order??null,r.pillar??null]);map.set(k,(map.get(k)??0)+r.occurrences);}return [...map].sort();}
test('same recorded birth minute and actual Daeun path through occupied half-open interval, independent chart/booking oracle',()=>{
 let groups=0,checks=0,transitions=0,full=0;
 for(const [i,[b,start,end,direction]] of cases.entries()){
  const x=sampled(b,start,end,direction);assert.equal(x.status,'sampled-recorded-minute-paths');assert.equal(x.countsAreProbabilities,false);assert.equal(x.continuousBirthSeconds,'unresolved');
  assert.equal(x.rows.reduce((a,r)=>a+r.occurrences,0),x.occurrences);
  groups+=x.rows.length;assert.deepEqual(summary(x.rows,'start'),oracleSummary(daeunCandidateObservationPossibilities(b,start,direction).options));
  assert.deepEqual(summary(x.rows,'end'),oracleSummary(daeunCandidateObservationPossibilities(b,end,direction).options));
  for(const row of x.rows){
   if(row.spans.length>1)transitions++;
   assert.equal(row.spans[0].startUtc,start);assert.equal(row.spans.at(-1).endExclusiveUtc,end);assert.equal(row.spans.reduce((n,r)=>n+r.elapsedMs,0),x.elapsedMs);
   for(let k=1;k<row.spans.length;k++)assert.equal(row.spans[k-1].endExclusiveUtc,row.spans[k].startUtc);
   // Both observed sample endpoints must be a whole actual chart and exact path, not interpolated.
   for(const u of new Set([row.firstSampleUtc,row.lastSampleUtc])){assert.equal(key(independent(b,start,end,direction,Date.parse(u))),key(row));checks++;}
  }
  // Enumerate every actual recorded-minute sample independently in the primary fixture.
  if(i===0){const map=new Map();for(let m=0;m<1440;m++){const t=[m/60|0,m%60].map(v=>String(v).padStart(2,'0')).join(':');for(const u of utcOptions(b.birthDate,t,b.zone)){const k=key(independent(b,start,end,direction,u));map.set(k,(map.get(k)??0)+1);full++;}}
  assert.deepEqual([...map].sort(),x.rows.map(r=>[key(r),r.occurrences]).sort());}
 }
 assert.ok(groups&&checks&&transitions&&full===1440);console.log(JSON.stringify({groups,checks,transitions,full}));
});
test('invalid or known clock does not manufacture sampled support',()=>{
 assert.equal(sampled({...birth,birthTime:'10:10'},cases[0][1],cases[0][2],'forward'),null);
 assert.throws(()=>sampled(birth,cases[0][2],cases[0][1],'forward'));
 assert.throws(()=>sampled(birth,cases[0][1],cases[0][2],'birth-rule'));
});
