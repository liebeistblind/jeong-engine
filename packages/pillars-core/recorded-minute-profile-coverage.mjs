// Structural coverage on a single recorded minute and one fixed profile pair.
// This helper checks the complete time partition and rejects false joins.
// A caller must source the cells from the canonical inference APIs.
const states=['supported','excluded','unresolved'],MIN=60000;
const withheld=reason=>({status:'withheld',reason,selectedBirthSecond:null,countsAreProbabilities:false});
const iso=at=>new Date(at).toISOString();
function instant(value){
 if(typeof value!=='string')return null;
 try{const at=Date.parse(value);return Number.isSafeInteger(at)&&iso(at)===value?at:null;}catch{return null;}
}
const stems='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' '),branches='Ja Chuk In Myo Jin Sa O Mi Sin Yu Sul Hae'.split(' ');
const signatureOk=s=>typeof s==='string'&&s.split('|').length===4&&s.split('|').every(p=>{const a=p.split(' '),i=stems.indexOf(a[0]),j=branches.indexOf(a[1]);return a.length===2&&i>=0&&j>=0&&i%2===j%2;});
export function summarizeRecordedMinuteProfiles(domain,cells,stageProfiles,strengthProfiles){
 if(domain?.status!=='checked-recorded-minute-domain'||domain.elapsedMs!==MIN||domain.selectedBirthSecond!==null||domain.countsAreProbabilities!==false||!Array.isArray(domain.rows)||!domain.rows.length||domain.rows.length>4||!Array.isArray(cells)||!Array.isArray(stageProfiles)||!Array.isArray(strengthProfiles)||!stageProfiles.length||!strengthProfiles.length||new Set(stageProfiles).size!==stageProfiles.length||new Set(strengthProfiles).size!==strengthProfiles.length||[...stageProfiles,...strengthProfiles].some(x=>typeof x!=='string'||!x))return withheld('complete-fixed-profile-domain-required');
 const start=instant(domain.startUtc),end=instant(domain.endExclusiveUtc);
 if(start===null||end===null||end-start!==MIN)return withheld('exact-minute-interval-required');
 let cursor=start;
 const slices=[];
 for(const row of domain.rows){
  if(!row||!signatureOk(row.signature))return withheld('exact-whole-chart-signature-required');
  const lo=instant(row.startUtc),hi=instant(row.endExclusiveUtc);
  if(lo!==cursor||hi===null||hi<=lo||hi>end||hi-lo!==row.elapsedMs)return withheld('complete-non-overlapping-partition-required');
  slices.push({lo,hi,signature:row.signature});cursor=hi;
 }
 if(cursor!==end)return withheld('complete-non-overlapping-partition-required');
 const signatures=[...new Set(slices.map(x=>x.signature))],map=new Map();
 const key=(s,p,q)=>JSON.stringify([s,p,q]);
 for(const c of cells){
  if(!c||!signatures.includes(c.signature)||!stageProfiles.includes(c.stageProfile)||!strengthProfiles.includes(c.strengthProfile)||!states.includes(c.state))return withheld('exact-fixed-profile-cell-required');
  const k=key(c.signature,c.stageProfile,c.strengthProfile);
  if(map.has(k))return withheld('duplicate-fixed-profile-cell');
  map.set(k,c.state);
 }
 if(map.size!==signatures.length*stageProfiles.length*strengthProfiles.length)return withheld('complete-fixed-profile-cell-required');
 const output=[];
 for(const stageProfile of stageProfiles)for(const strengthProfile of strengthProfiles){
  const totals=Object.fromEntries(states.map(s=>[s,0])),longest=Object.fromEntries(states.map(s=>[s,0])),runs=[];
  for(const s of slices){
   const state=map.get(key(s.signature,stageProfile,strengthProfile));
   if(!state)return withheld('complete-fixed-profile-cell-required');
   totals[state]+=s.hi-s.lo;
   const prior=runs.at(-1);
   if(prior?.state===state){prior.endExclusiveUtc=iso(s.hi);prior.elapsedMs+=s.hi-s.lo;prior.signatures=[...new Set([...prior.signatures,s.signature])];}
   else runs.push({state,startUtc:iso(s.lo),endExclusiveUtc:iso(s.hi),elapsedMs:s.hi-s.lo,signatures:[s.signature]});
   longest[state]=Math.max(longest[state],runs.at(-1).elapsedMs);
  }
  if(Object.values(totals).reduce((a,b)=>a+b,0)!==MIN)return withheld('incomplete-profile-time-domain');
  output.push({stageProfile,strengthProfile,totals,longest,runs,fullSupport:totals.supported===MIN,strictExclusion:totals.excluded===MIN});
 }
 return {status:'checked-fixed-profile-minute-coverage',startUtc:domain.startUtc,endExclusiveUtc:domain.endExclusiveUtc,elapsedMs:MIN,signatureCount:signatures.length,profiles:output,selectedBirthSecond:null,countsAreProbabilities:false,profileAggregation:'none'};
}

// The same partition invariant for a single declared strength profile axis.
// The fixed internal context is not a Twelve-Stage convention and is stripped
// from this API's output. No weighting profile is selected or pooled.
export function summarizeRecordedMinuteWeightProfiles(domain,cells,strengthProfiles){
 const fixed='weight-only';
 if(!Array.isArray(cells))return withheld('complete-fixed-weight-domain-required');
 if(cells.some(c=>!c||typeof c!=='object'||Object.hasOwn(c,'stageProfile')))return withheld('exact-fixed-weight-cell-required');
 const r=summarizeRecordedMinuteProfiles(domain,cells.map(c=>({signature:c.signature,strengthProfile:c.profile,stageProfile:fixed,state:c.state})),[fixed],strengthProfiles);
 if(r.status!=='checked-fixed-profile-minute-coverage')return r;
 return {...r,status:'checked-fixed-weight-minute-coverage',profiles:r.profiles.map(({stageProfile,strengthProfile,...row})=>({profile:strengthProfile,...row}))};
}
