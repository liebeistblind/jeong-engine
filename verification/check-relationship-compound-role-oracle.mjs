import assert from 'node:assert/strict';
import {dayPillarReferenceFor,dayPillarReferenceAt,hiddenStemsFor} from '../packages/pillars-core/index.mjs';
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

// Independently enumerate one legal Daeun pillar roster per person's group.
const legalDecadeRosters=Array.from({length:60},(_,i)=>{
 const p=dayPillarReferenceAt(i+1),keys=[JSON.stringify(['daeun/stem/visible',p.stem,null])];
 for(const h of hiddenStemsFor(p.branch))keys.push(JSON.stringify(['daeun/branch/'+h.role,h.stem,p.branch]));
 return new Set(keys);
});
function coherent(paths){
 const demands=paths.flatMap(path=>{const [,,positions,fs,ts,fb,tb]=JSON.parse(path);return positions.split('>').flatMap((id,i)=>id.startsWith('daeun/')?[JSON.stringify([id,i?ts:fs,i?tb:fb])]:[]);});
 return legalDecadeRosters.some(roster=>demands.every(d=>roster.has(d)));
}
function groupIntervals(r,paths,bound){return coherent(paths)?paths.map(p=>intervals(r,p,bound)).reduce(overlap):[];}

const summarize=(low,high)=>{const [minMs,longestMinMs]=duration(low),[maxMs,longestMaxMs]=duration(high);return {minMs,maxMs,longestMinMs,longestMaxMs};};
let domains=0,queries=0,thresholdChecks=0,individualEvidence=0,byStatus={};
for(const [a,b,first,second,directionA,directionB] of cases){
 const v=prepare(a,b,first,second,{directionA,directionB}),x=raw(a,first,second,{direction:directionA}),y=raw(b,first,second,{direction:directionB});
 assert.equal(v.status,'prepared-relationship-shared-role-window');
 const pick=r=>{
  const all=[...new Set(r.slices.flatMap(s=>s.pathKeys))],d=all.filter(k=>k.includes('daeun/')),c=all.filter(k=>!k.includes('daeun/'));
  const sample=(xs,n)=>Array.from({length:Math.min(n,xs.length)},(_,i)=>xs[Math.floor(i*xs.length/Math.min(n,xs.length))]);
  const ss=[...sample(c,12),...sample(d,6)];
  return ss.flatMap((k,i)=>[[k],[...new Set([k,ss[(i+5)%ss.length]])],[...new Set([k,ss[(i+7)%ss.length],ss[(i+13)%ss.length]])]]);
 };
 for(const pathsA of pick(x))for(const pathsB of pick(y)){
  const a0=groupIntervals(x,pathsA,false),a1=groupIntervals(x,pathsA,true),b0=groupIntervals(y,pathsB,false),b1=groupIntervals(y,pathsB,true);
  const expected=[summarize(a0,a1),summarize(b0,b1),summarize(overlap(a0,b0),overlap(a1,b1))];
  const evidence=(r,ps)=>ps.map(path=>({path,...summarize(intervals(r,path,false),intervals(r,path,true))}));
  const clamp=n=>Math.max(1,Math.min(v.elapsedMs,n));
  for(const req of [{minimumJoint:1,minimumContinuous:1},{minimumJoint:clamp(expected[2].minMs+1),minimumContinuous:1},{minimumJoint:1,minimumContinuous:clamp(expected[2].longestMaxMs+1)}]){
   const q=v.queryGroups({pathsA,pathsB,minimumA:1,minimumB:1,...req});
   assert.deepEqual([q.individualA,q.individualB,q.shared],expected);assert.deepEqual(q.pathEvidenceA,evidence(x,pathsA));assert.deepEqual(q.pathEvidenceB,evidence(y,pathsB));
   const limits=[1,1,req.minimumJoint,req.minimumContinuous],low=[...expected.map(r=>r.minMs),expected[2].longestMinMs],high=[...expected.map(r=>r.maxMs),expected[2].longestMaxMs];
   assert.equal(q.confirmed,low.every((n,i)=>n>=limits[i]));assert.equal(q.excluded,high.some((n,i)=>n<limits[i]));assert.equal(q.temperatureAltered,false);assert.equal(q.birthSecondSelected,false);
   const conflicts=[...(!coherent(pathsA)?['A']:[]),...(!coherent(pathsB)?['B']:[])];assert.deepEqual(q.conflictingDaeunGroups??[],conflicts);
   byStatus[q.status]=(byStatus[q.status]??0)+1;individualEvidence+=pathsA.length+pathsB.length;thresholdChecks++;
  }queries++;
 }domains++;
}
console.log(JSON.stringify({domains,queries,thresholdChecks,individualEvidence,byStatus},null,2));
