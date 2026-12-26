import assert from 'node:assert/strict';
import {prepareKnownMinuteBookingCohorts as prepare} from '../packages/pillars-core/date-known-minute-cohorts.mjs';
import {prepareKnownMinuteMonthlyRoleBasis as raw} from '../packages/pillars-core/timing-known-minute-role-basis.mjs';
const birth={birthDate:'1994-03-09',birthTime:'10:10',zone:'Asia/Seoul',dayRule:'midnight',daeunDirection:'reverse'};
const book=(id,date,zone,time,end,fold='',endFold='')=>({id,options:{start:date,end:date,zone,dayRule:'midnight',time,windowEnd:end,fold,endFold,endDayOffset:0,minimumMinutes:1}});
const cases=[
 [book('A','2010-11-07','America/St_Johns','00:00','00:05','earlier','later'),book('B','2010-11-07','America/St_Johns','00:00','00:05','later','later')],
 [book('A','2010-11-07','America/St_Johns','00:00','01:15','earlier'),book('B','2010-11-07','America/St_Johns','00:00','01:15','later')],
 [book('A','2018-11-04','America/Sao_Paulo','01:00','05:00'),book('B','2018-11-04','America/Sao_Paulo','03:00','06:00')],
 [book('A','2024-11-03','America/New_York','01:00','01:45','earlier','later'),book('B','2024-11-03','America/New_York','01:00','01:45','later','later')],
 [book('A','2015-04-06','Asia/Seoul','13:00','14:00'),book('B','2015-04-06','Asia/Seoul','17:00','18:00')]
];
const intersects=(a,b)=>a.flatMap(([s,e])=>b.flatMap(([t,u])=>Math.max(s,t)<Math.min(e,u)?[[Math.max(s,t),Math.min(e,u)]]:[]));
const summary=xs=>{const merged=[];for(const [s,e] of xs.slice().sort((a,b)=>a[0]-b[0])){const old=merged.at(-1);if(old&&s<=old[1])old[1]=Math.max(old[1],e);else merged.push([s,e]);}return {total:merged.reduce((n,[s,e])=>n+e-s,0),longest:Math.max(0,...merged.map(([s,e])=>e-s))};};
const exact=n=>({minMs:n,maxMs:n});let domains=0,queries=0,thresholdChecks=0,fragmented=0;
for(const specs of cases){
 const v=prepare(birth,specs);assert.equal(v.status,'prepared-known-minute-booking-cohorts',JSON.stringify(v));assert.ok(v.windows.every(x=>x.mode==='stable'));
 const domainsRaw=specs.map(({options:o})=>raw(birth,{date:o.start,time:o.time,zone:o.zone,dayRule:o.dayRule,fold:o.fold},{date:o.end,time:o.windowEnd,zone:o.zone,dayRule:o.dayRule,fold:o.endFold},{direction:'reverse'}));
 const choices=domainsRaw.map(r=>{const all=[...new Set(r.slices.flatMap(s=>s.pathKeys))];const sparse=all.filter(k=>r.slices.filter(s=>s.pathKeys.includes(k)).length<r.slices.length);const sample=(xs,n)=>Array.from({length:Math.min(n,xs.length)},(_,i)=>xs[Math.floor(i*xs.length/Math.min(n,xs.length))]);const ks=[...new Set([...sample(all,16),...sample(sparse,16)])];return ks.map((k,i)=>[k,ks[(i+1)%ks.length]]);});
 const stats=(r,paths)=>{const spans=paths.map(p=>r.slices.filter(s=>s.pathKeys.includes(p)).map(s=>[Date.parse(s.startUtc),Date.parse(s.endExclusiveUtc)]));return {individual:spans.map(summary),joint:summary(spans.reduce(intersects))};};
 for(const pa of choices[0])for(const pb of choices[1]){
  const e=[stats(domainsRaw[0],pa),stats(domainsRaw[1],pb)];if(e.some(r=>r.joint.total>r.joint.longest))fragmented++;
  for(const thresholds of [[1,1],[Math.max(1,Math.min(v.windows[0].elapsedMs,e[0].joint.longest+1)),1],[1,Math.max(1,Math.min(v.windows[1].elapsedMs,e[1].joint.longest+1))]]){
   const q=v.query([pa,pb].map((paths,i)=>({id:specs[i].id,conditions:paths.map(path=>({path,minimumMs:1})),minimumJointMs:1,minimumContinuousMs:thresholds[i]})));assert.notEqual(q.status,'withheld',JSON.stringify(q));
   const possible=e.map((r,i)=>r.joint.total>=1&&r.joint.longest>=thresholds[i]);
   assert.deepEqual(q.results.map(r=>r.possible),possible);assert.equal(q.commonPossible,possible.every(Boolean));assert.deepEqual(q.results.map(r=>r.sharedBounds),e.map(r=>exact(r.joint.total)));assert.deepEqual(q.results.map(r=>r.sharedContinuousBounds),e.map(r=>exact(r.joint.longest)));assert.deepEqual(q.results.map(r=>r.individualContinuousBounds),e.map(r=>r.individual.map(x=>exact(x.longest))));assert.equal(q.rankingAltered,false);thresholdChecks++;
  }queries++;
 }domains++;
}
assert.ok(fragmented>0);console.log(JSON.stringify({domains,queries,thresholdChecks,fragmented},null,2));
