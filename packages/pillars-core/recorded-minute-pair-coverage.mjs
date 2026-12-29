// Exact independent birth-minute axes. Rectangles are possible input pairs,
// not elapsed relationship time, a probability, or a selected birth second.
const states=['supported','excluded','unresolved'],MIN=60000;
const meta={selectedBirthSecondA:null,selectedBirthSecondB:null,countsAreProbabilities:false,actualRelationshipEffect:'not-established',temperatureAltered:false,axesAreIndependentBirthMinutes:true};
const fail=reason=>({status:'withheld',reason,...meta});
const iso=t=>new Date(t).toISOString();
const stems='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' '),branches='Ja Chuk In Myo Jin Sa O Mi Sin Yu Sul Hae'.split(' ');
const sigOk=s=>typeof s==='string'&&s.split('|').length===4&&s.split('|').every(p=>{const a=p.split(' '),i=stems.indexOf(a[0]),j=branches.indexOf(a[1]);return a.length===2&&i>=0&&j>=0&&i%2===j%2;});
function instant(v){if(typeof v!=='string')return null;try{const t=Date.parse(v);return Number.isSafeInteger(t)&&iso(t)===v?t:null;}catch{return null;}}
function partition(d){
 if(d?.status!=='checked-recorded-minute-domain'||d.elapsedMs!==MIN||d.selectedBirthSecond!==null||d.countsAreProbabilities!==false||!Array.isArray(d.rows)||!d.rows.length||d.rows.length>4)return null;
 const start=instant(d.startUtc),end=instant(d.endExclusiveUtc);if(start===null||end===null||end-start!==MIN)return null;
 let cursor=start;const rows=[];
 for(const r of d.rows){if(!r||!sigOk(r.signature))return null;const lo=instant(r.startUtc),hi=instant(r.endExclusiveUtc);if(lo!==cursor||hi===null||hi<=lo||hi>end||hi-lo!==r.elapsedMs)return null;rows.push({signature:r.signature,lo,hi});cursor=hi;}
 return cursor===end?{start,end,rows,signatures:[...new Set(rows.map(x=>x.signature))]}:null;
}
const key=(a,b)=>JSON.stringify([a,b]),blank=()=>Object.fromEntries(states.map(s=>[s,0]));
function projection(axis,fixed,get){
 const totals=blank(),longest=blank(),runs=[];
 for(const x of axis.rows){const state=get(x.signature,fixed);totals[state]+=x.hi-x.lo;const last=runs.at(-1);
  if(last?.state===state){last.endExclusiveUtc=iso(x.hi);last.elapsedMs+=x.hi-x.lo;if(!last.signatures.includes(x.signature))last.signatures.push(x.signature);}
  else runs.push({state,startUtc:iso(x.lo),endExclusiveUtc:iso(x.hi),elapsedMs:x.hi-x.lo,signatures:[x.signature]});
  longest[state]=Math.max(longest[state],runs.at(-1).elapsedMs);
 }
 return {fixedCounterpartSignature:fixed,totals,longest,runs};
}
export function summarizeRecordedMinutePairCoverage(da,db,cells){
 const a=partition(da),b=partition(db);if(!a||!b||!Array.isArray(cells))return fail('two-complete-recorded-minute-domains-required');
 const map=new Map();
 for(const c of cells){if(!c||!a.signatures.includes(c.a)||!b.signatures.includes(c.b)||!states.includes(c.state))return fail('exact-pair-cell-required');const k=key(c.a,c.b);if(map.has(k))return fail('duplicate-exact-pair-cell');map.set(k,c.state);}
 if(map.size!==a.signatures.length*b.signatures.length)return fail('complete-exact-pair-cell-required');
 const get=(x,y)=>map.get(key(x,y)),rectangles=[];
 for(const x of a.rows)for(const y of b.rows){const state=get(x.signature,y.signature);if(!state)return fail('complete-exact-pair-cell-required');rectangles.push({a:{signature:x.signature,startUtc:iso(x.lo),endExclusiveUtc:iso(x.hi),elapsedMs:x.hi-x.lo},b:{signature:y.signature,startUtc:iso(y.lo),endExclusiveUtc:iso(y.hi),elapsedMs:y.hi-y.lo},state});}
 // Do not aggregate minutes from independent axes or infer probability.
 const conditionedA=b.signatures.map(s=>projection(a,s,get)),conditionedB=a.signatures.map(s=>projection(b,s,(x,y)=>get(y,x)));
 if([...conditionedA,...conditionedB].some(x=>Object.values(x.totals).reduce((n,m)=>n+m,0)!==MIN))return fail('complete-conditioned-minute-required');
 return {status:'checked-recorded-minute-pair-coverage',...meta,elapsedMsA:MIN,elapsedMsB:MIN,candidateCountA:a.signatures.length,candidateCountB:b.signatures.length,pairCount:map.size,rectangles,conditionedA,conditionedB,pairCounts:Object.fromEntries(states.map(s=>[s,[...map.values()].filter(x=>x===s).length]))};
}
