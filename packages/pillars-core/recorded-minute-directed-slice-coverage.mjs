// A single entered birth-minute partition may contain several Daeun states
// with the very same natal chart. Bind evidence to each exact slice ID, not
// just the chart signature, and never aggregate weighting profiles.
const MIN=60000,states=['supported','excluded','unresolved'],stamp=x=>new Date(x).toISOString();
const fail=reason=>({status:'withheld',reason,selectedBirthSecond:null,countsAreProbabilities:false});
const stems='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' '),branches='Ja Chuk In Myo Jin Sa O Mi Sin Yu Sul Hae'.split(' ');
const sigOk=s=>typeof s==='string'&&s.split('|').length===4&&s.split('|').every(p=>{const a=p.split(' '),i=stems.indexOf(a[0]),j=branches.indexOf(a[1]);return a.length===2&&i>=0&&j>=0&&i%2===j%2;});
function instant(v){if(typeof v!=='string')return null;try{const t=Date.parse(v);return Number.isSafeInteger(t)&&stamp(t)===v?t:null;}catch{return null;}}
const blanks=()=>Object.fromEntries(states.map(x=>[x,0]));
export function summarizeRecordedMinuteDirectedSlices(domain,cells,profiles){
 if(domain?.status!=='checked-recorded-minute-daeun-observation-domain'||domain.elapsedMs!==MIN||domain.selectedBirthSecond!==null||domain.countsAreProbabilities!==false||!Array.isArray(domain.rows)||!domain.rows.length||domain.rows.length>64||!Array.isArray(cells)||!Array.isArray(profiles)||!profiles.length||new Set(profiles).size!==profiles.length||profiles.some(x=>typeof x!=='string'||!x))return fail('complete-directed-slice-domain-required');
 const start=instant(domain.startUtc),end=instant(domain.endExclusiveUtc);if(start===null||end===null||end-start!==MIN)return fail('exact-minute-interval-required');
 let cursor=start;const rows=[],ids=new Set();for(const x of domain.rows){const lo=instant(x.startUtc),hi=instant(x.endExclusiveUtc);if(typeof x.id!=='string'||!x.id||ids.has(x.id)||!sigOk(x.signature)||lo!==cursor||hi===null||hi<=lo||hi>end||hi-lo!==x.elapsedMs)return fail('complete-unique-slice-partition-required');ids.add(x.id);rows.push({id:x.id,signature:x.signature,lo,hi});cursor=hi;}
 if(cursor!==end)return fail('complete-unique-slice-partition-required');
 const map=new Map(),key=(id,profile)=>JSON.stringify([id,profile]);for(const c of cells){if(!c||!ids.has(c.sliceId)||!profiles.includes(c.profile)||!states.includes(c.state)||map.has(key(c.sliceId,c.profile)))return fail('exact-distinct-profile-slice-required');map.set(key(c.sliceId,c.profile),c.state);}
 if(map.size!==rows.length*profiles.length)return fail('complete-fixed-profile-slices-required');
 const result=[];for(const profile of profiles){const totals=blanks(),longest=blanks(),runs=[];for(const row of rows){const state=map.get(key(row.id,profile));if(!state)return fail('complete-fixed-profile-slices-required');totals[state]+=row.hi-row.lo;const last=runs.at(-1);if(last?.state===state){last.endExclusiveUtc=stamp(row.hi);last.elapsedMs+=row.hi-row.lo;last.sliceIds.push(row.id);if(!last.signatures.includes(row.signature))last.signatures.push(row.signature);}else runs.push({state,startUtc:stamp(row.lo),endExclusiveUtc:stamp(row.hi),elapsedMs:row.hi-row.lo,sliceIds:[row.id],signatures:[row.signature]});longest[state]=Math.max(longest[state],runs.at(-1).elapsedMs);}
  if(Object.values(totals).reduce((n,x)=>n+x,0)!==MIN)return fail('complete-fixed-profile-time-required');
  result.push({profile,totals,longest,runs,fullSupport:totals.supported===MIN,strictExclusion:totals.excluded===MIN});
 }
 return {status:'checked-directed-slice-minute-coverage',startUtc:domain.startUtc,endExclusiveUtc:domain.endExclusiveUtc,elapsedMs:MIN,sliceCount:rows.length,profiles:result,selectedBirthSecond:null,countsAreProbabilities:false,profileAggregation:'none'};
}

// Exact common refinement for two independently partitioned observations of
// the same natal birth minute. Pair only overlapping instants, never form a
// Cartesian product of independently possible period states.
export function intersectRecordedMinuteDirectedSlices(before,after,startUtc,endExclusiveUtc){
 const start=instant(startUtc),end=instant(endExclusiveUtc);
 if(start===null||end===null||end-start!==MIN)return fail('exact-minute-interval-required');
 function normalize(xs){
  if(!Array.isArray(xs)||!xs.length||xs.length>64)return null;let cursor=start;const ids=new Set(),rows=[];
  for(const x of xs){const lo=instant(x?.startUtc),hi=instant(x?.endExclusiveUtc);if(!x||typeof x.sliceId!=='string'||!x.sliceId||ids.has(x.sliceId)||!sigOk(x.signature)||!states.includes(x.state)||lo!==cursor||hi===null||hi<=lo||hi>end||hi-lo!==x.elapsedMs)return null;ids.add(x.sliceId);rows.push({sliceId:x.sliceId,signature:x.signature,state:x.state,lo,hi});cursor=hi;}
  return cursor===end?rows:null;
 }
 const A=normalize(before),B=normalize(after);if(!A||!B)return fail('complete-exact-endpoint-partitions-required');
 const rows=[],byTransition={};let i=0,j=0,cursor=start;
 while(i<A.length&&j<B.length){const x=A[i],y=B[j],lo=Math.max(x.lo,y.lo),hi=Math.min(x.hi,y.hi);
  if(lo!==cursor||hi<=lo||x.signature!==y.signature)return fail('same-exact-natal-interval-required');
  const duration=hi-lo,tr=x.state+'→'+y.state;byTransition[tr]=(byTransition[tr]??0)+duration;
  rows.push({signature:x.signature,startUtc:stamp(lo),endExclusiveUtc:stamp(hi),elapsedMs:duration,beforeSliceId:x.sliceId,afterSliceId:y.sliceId,before:x.state,after:y.state});
  cursor=hi;if(x.hi===hi)i++;if(y.hi===hi)j++;
 }
 if(i!==A.length||j!==B.length||cursor!==end||rows.reduce((n,r)=>n+r.elapsedMs,0)!==MIN)return fail('complete-same-minute-intersection-required');
 return {status:'checked-directed-slice-minute-intersection',rows,byTransition,elapsedMs:MIN,selectedBirthSecond:null,countsAreProbabilities:false};
}
