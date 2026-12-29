import test from 'node:test';import assert from 'node:assert/strict';
import {summarizeRecordedMinuteProfiles as sum} from './recorded-minute-profile-coverage.mjs';
const names=['Gap Ja|Byeong In|Mu Jin|Gyeong O','Eul Chuk|Jeong Myo|Gi Sa|Sin Mi','Im Sin|Gye Yu|Gap Sul|Byeong Ja','Gi Hae|Gye Sa|Im In|Mu Sul'];
const states=['supported','excluded','unresolved'],p=['p0','p1'],q=['q0','q1','q2'],base=1700000000000,iso=t=>new Date(base+t).toISOString();
const domain=(durations,signatures=names)=>({status:'checked-recorded-minute-domain',elapsedMs:60000,startUtc:iso(0),endExclusiveUtc:iso(60000),selectedBirthSecond:null,countsAreProbabilities:false,rows:durations.map((d,i)=>({signature:signatures[i],startUtc:iso(durations.slice(0,i).reduce((a,b)=>a+b,0)),endExclusiveUtc:iso(durations.slice(0,i+1).reduce((a,b)=>a+b,0)),elapsedMs:d}))});
const cells=(d,labels)=>[...new Set(d.rows.map(r=>r.signature))].flatMap((s,i)=>p.flatMap((a,j)=>q.map((b,k)=>({signature:s,stageProfile:a,strengthProfile:b,state:states[(labels[i]+j+k)%3]}))));
test('minute totals and longest continuous identical-state intervals stay separate for every fixed profile',()=>{
 let cases=0,seconds=0,disjoint=0;
 for(const durations of [[60000],[1,59999],[29999,30001],[20000,20000,20000],[1,25999,34000],[1000,1000,1000,57000]])for(let labels=0;labels<3**durations.length;labels++){
  const d=domain(durations),assignment=durations.map((_,i)=>Math.floor(labels/3**i)%3),c=cells(d,assignment),r=sum(d,c,p,q);
  assert.equal(r.status,'checked-fixed-profile-minute-coverage');assert.equal(r.profiles.length,6);assert.equal(r.profileAggregation,'none');
  for(const row of r.profiles){
   const point=t=>{const slice=d.rows.find(x=>Date.parse(x.startUtc)-base<=t&&Date.parse(x.endExclusiveUtc)-base>t);return c.find(x=>x.signature===slice.signature&&x.stageProfile===row.stageProfile&&x.strengthProfile===row.strengthProfile).state;};
   const tot=Object.fromEntries(states.map(s=>[s,0])),long=Object.fromEntries(states.map(s=>[s,0]));let previous=null,run=0;
   // Check exact millisecond endpoints by segment, not rounded seconds.
   for(const s of d.rows){const a=Date.parse(s.startUtc)-base,b=Date.parse(s.endExclusiveUtc)-base,state=point(a);assert.equal(point(b-1),state);const dur=b-a;tot[state]+=dur;run=state===previous?run+dur:dur;long[state]=Math.max(long[state],run);previous=state;seconds+=2;}
   assert.deepEqual(row.totals,tot);assert.deepEqual(row.longest,long);assert.equal(row.fullSupport,tot.supported===60000);assert.equal(row.strictExclusion,tot.excluded===60000);
   if(states.some(s=>tot[s]>long[s]))disjoint++;
  }cases++;
 }
 assert.ok(disjoint>0);console.log({cases,edgeChecks:seconds,disjoint});
});
test('separated intervals sharing one chart stay one cell but their nonadjacent runs do not merge',()=>{
 const d=domain([10000,20000,30000],[names[0],names[1],names[0]]),c=cells(d,[0,1]),r=sum(d,c,p,q);assert.equal(r.status,'checked-fixed-profile-minute-coverage');const a=r.profiles[0];assert.equal(a.totals.supported,40000);assert.equal(a.longest.supported,30000);assert.equal(a.runs.length,3);assert.equal(r.signatureCount,2);
});
test('missing or duplicated condition cells, invalid signature and time gap are rejected',()=>{
 const d=domain([1000,59000]),c=cells(d,[0,1]);for(const rows of [c.slice(1),[...c,c[0]],[...c.slice(1),{...c[0],signature:names[2]}]])assert.equal(sum(d,rows,p,q).status,'withheld');
 const shifted=structuredClone(d);shifted.rows[1].startUtc=iso(1001);assert.equal(sum(shifted,c,p,q).status,'withheld');
 assert.equal(sum({...d,countsAreProbabilities:true},c,p,q).status,'withheld');
 const wrong=structuredClone(d);wrong.rows[0].signature='Gap Hae|Byeong In|Mu Jin|Gyeong O';assert.equal(sum(wrong,c,p,q).status,'withheld');
});
