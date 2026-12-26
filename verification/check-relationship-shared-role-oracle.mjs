import assert from 'node:assert/strict';
import {dayPillarReferenceFor,hiddenStemsFor} from '../packages/pillars-core/index.mjs';
import {prepareRelationshipSharedRoleWindow as prepare} from '../packages/pillars-core/relationship-shared-role-window.mjs';
import {prepareKnownMinuteMonthlyRoleBasis as raw} from '../packages/pillars-core/timing-known-minute-role-basis.mjs';
const zone='Asia/Seoul',birth=(birthDate,birthTime='10:10',z=zone)=>({birthDate,birthTime,zone:z,dayRule:'midnight'}),obs=(date,time='12:00',z=zone)=>({date,time,zone:z,dayRule:'midnight'});
const cases=[
 [birth('1994-03-09'),birth('1994-03-18'),obs('2015-03-25'),obs('2015-04-10'),'reverse','reverse'],
 [birth('1994-03-09'),birth('1994-03-18'),obs('1995-04-05'),obs('1995-04-08'),'reverse','forward'],
 [birth('1994-03-09'),birth('1994-03-18'),obs('2095-04-04'),obs('2095-04-07'),'reverse','forward'],
 [birth('1990-06-15','15:25','America/New_York'),birth('1993-01-15','18:05','Europe/London'),obs('2024-03-09','06:00','America/New_York'),obs('2024-03-12','06:00','America/New_York'),'forward','reverse'],
 [birth('1990-06-15','15:25','America/New_York'),birth('1993-01-15','18:05','Europe/London'),obs('2024-11-02','06:00','America/New_York'),obs('2024-11-05','06:00','America/New_York'),'',''],
];
// Independent physical-roster oracle: construct the fixed calendar endpoint inventory.
const fixedRosters=new WeakMap();
function intervals(r,path,upper){
 const [,,position,fromStem,toStem,fromBranch,toBranch]=JSON.parse(path),endpoints=position.split('>'),isD=endpoints.some(x=>x.startsWith('daeun/'));
 return r.slices.filter(slice=>{
  if(slice.pathKeys.includes(path))return true;
  if(!upper||!isD||['stable','before-first'].includes(slice.daeunStatus))return false;
  let roster=fixedRosters.get(slice);
  if(!roster){roster=new Set();
  for(const level of ['seun','wolun','ilun']){
   const [stem,branch]=slice.checked[level].split(' '),p=dayPillarReferenceFor(stem,branch);
   assert.ok(p);
   roster.add(JSON.stringify([level+'/stem/visible',p.stem,null]));
   for(const h of hiddenStemsFor(p.branch))roster.add(JSON.stringify([level+'/branch/'+h.role,h.stem,p.branch]));
  }
  fixedRosters.set(slice,roster);}
  return endpoints.every((id,i)=>!['seun','wolun','ilun'].includes(id.split('/')[0])||roster.has(JSON.stringify([id,i?toStem:fromStem,i?toBranch:fromBranch])));
 }).map(s=>[Date.parse(s.startUtc),Date.parse(s.endExclusiveUtc)]);
}

function duration(rows){const sorted=rows.slice().sort((a,b)=>a[0]-b[0]),merged=[];for(const [a,b] of sorted){const x=merged.at(-1);if(x&&a<=x[1])x[1]=Math.max(x[1],b);else merged.push([a,b]);}return [merged.reduce((n,[a,b])=>n+b-a,0),Math.max(0,...merged.map(([a,b])=>b-a))];}
const overlap=(xs,ys)=>xs.flatMap(([a,b])=>ys.flatMap(([c,d])=>Math.max(a,c)<Math.min(b,d)?[[Math.max(a,c),Math.min(b,d)]]:[]));
let domains=0,queries=0,intersections=0,thresholdChecks=0;const byStatus={};
for(const [a,b,first,second,directionA,directionB] of cases){
 const v=prepare(a,b,first,second,{directionA,directionB});assert.equal(v.status,'prepared-relationship-shared-role-window');
 const x=raw(a,first,second,{direction:directionA}),y=raw(b,first,second,{direction:directionB});assert.equal(v.elapsedMs,x.elapsedMs);assert.equal(x.elapsedMs,y.elapsedMs);
 const pick=(r)=>{const all=[...new Set(r.slices.flatMap(s=>s.pathKeys))],ds=all.filter(k=>k.includes('daeun/')),cs=all.filter(k=>!k.includes('daeun/')),sample=(ys,n)=>Array.from({length:Math.min(n,ys.length)},(_,i)=>ys[Math.floor(i*ys.length/Math.min(n,ys.length))]);return [...sample(cs,14),...sample(ds,6)];};
 for(const pathA of pick(x))for(const pathB of pick(y)){
  const rows=[false,true].map(bound=>{const aa=intervals(x,pathA,bound),bb=intervals(y,pathB,bound);intersections+=aa.length*bb.length;return [duration(aa),duration(bb),duration(overlap(aa,bb))];});
  const expectations=[0,1,2].map(i=>({minMs:rows[0][i][0],maxMs:rows[1][i][0],longestMinMs:rows[0][i][1],longestMaxMs:rows[1][i][1]}));
  const thresholds=[1,Math.max(1,Math.min(v.elapsedMs,expectations[2].minMs+1)),Math.max(1,Math.min(v.elapsedMs,expectations[2].maxMs+1)),Math.max(1,Math.min(v.elapsedMs,expectations[2].longestMinMs+1))];
  for(const [i,t] of thresholds.entries()){
   const minimumA=1,minimumB=1,minimumJoint=i===3?1:t,minimumContinuous=i===3?t:1;
   const q=v.query({pathA,pathB,minimumA,minimumB,minimumJoint,minimumContinuous});assert.deepEqual([q.individualA,q.individualB,q.shared],expectations);const lower=[expectations[0].minMs,expectations[1].minMs,expectations[2].minMs,expectations[2].longestMinMs],upper=[expectations[0].maxMs,expectations[1].maxMs,expectations[2].maxMs,expectations[2].longestMaxMs],requirements=[minimumA,minimumB,minimumJoint,minimumContinuous];assert.equal(q.confirmed,lower.every((d,j)=>d>=requirements[j]));assert.equal(q.excluded,upper.some((d,j)=>d<requirements[j]));assert.equal(q.temperatureAltered,false);assert.equal(q.birthSecondSelected,false);byStatus[q.status]=(byStatus[q.status]??0)+1;thresholdChecks++;
  }queries++;
 }domains++;
}
console.log(JSON.stringify({domains,queries,intersections,thresholdChecks,byStatus},null,2));
