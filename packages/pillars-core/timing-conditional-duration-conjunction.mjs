// Private research: each exact path has its own elapsed threshold, and all
// selected paths must share a separate minimum duration on one actual chart.
// No combination of different candidate hours or different elapsed slices.
const withheld=reason=>({status:'withheld',reason});
const validInt=x=>Number.isSafeInteger(x)&&x>0;
const validHex=x=>typeof x==='string'&&/^[0-9a-f]+$/i.test(x);
export function queryConditionalDurationConjunction(index,conditions,minimumJointMs,minimumContinuousMs){
 const continuousRequested=minimumContinuousMs!==undefined;const continuousMinimum=continuousRequested?minimumContinuousMs:0;
 if(index?.status!=='prepared-conditional-role-duration-index'||!validInt(index.elapsedMs)||!Array.isArray(index.cases)||!index.cases.length||index.cases.length>64)return withheld('invalid-candidate-duration-index');
 if(!Array.isArray(conditions)||conditions.length<2||conditions.length>6||!validInt(minimumJointMs)||minimumJointMs>index.elapsedMs||!Number.isSafeInteger(continuousMinimum)||continuousMinimum<0||continuousMinimum>index.elapsedMs)return withheld('invalid-condition-domain');
 const selected=Array.from(conditions);if(selected.some(c=>!c||typeof c.path!=='string'||!c.path||!validInt(c.minimumMs)||c.minimumMs>index.elapsedMs)||new Set(selected.map(c=>c.path)).size!==selected.length)return withheld('invalid-path-or-duration-condition');
 const inputs=Array.from(index.cases);if(inputs.some(c=>!c||typeof c.basis!=='string'||!Array.isArray(c.durations)||!c.durations.length||Array.from(c.durations).some(d=>!validInt(d))||c.durations.reduce((a,b)=>a+b,0)!==index.elapsedMs||!c.masks||typeof c.masks!=='object'||Array.isArray(c.masks))||new Set(inputs.map(c=>c.basis)).size!==inputs.length)return withheld('invalid-candidate-duration-index');
 if(selected.some(c=>!inputs.some(x=>Object.hasOwn(x.masks,c.path))))return withheld('exact-path-unavailable');
 const n=selected.length,all=(1<<n)-1,subsetPossible=Array(all+1).fill(false);subsetPossible[0]=true;const individual=Array(n).fill(false),rows=[];
 for(const c of inputs){const maxMask=(1n<<BigInt(c.durations.length))-1n,strings=selected.map(q=>c.masks[q.path]??'0');if(strings.some(s=>!validHex(s)))return withheld('invalid-exact-path-mask');
  const masks=strings.map(s=>BigInt('0x'+s));if(masks.some(m=>m>maxMask))return withheld('invalid-exact-path-mask');
  const memo=new Map([[0n,{total:0,longest:0}]]),measure=m=>{if(memo.has(m))return memo.get(m);let total=0,longest=0,run=0;for(let i=0;i<c.durations.length;i++){if(m&(1n<<BigInt(i))){total+=c.durations[i];run+=c.durations[i];longest=Math.max(longest,run);}else run=0;}const value={total,longest};memo.set(m,value);return value;},duration=m=>measure(m).total;
  const timeMeets=m=>duration(m)>=minimumJointMs&&(!continuousMinimum||measure(m).longest>=continuousMinimum);
  const totals=masks.map(duration),meets=totals.map((x,i)=>x>=selected[i].minimumMs),meetMask=meets.reduce((m,x,i)=>x?m|1<<i:m,0);
  meets.forEach((x,i)=>individual[i]||=x);const overlaps=[maxMask];
  for(let s=1;s<=all;s++){const bit=s&-s,i=31-Math.clz32(bit);overlaps[s]=overlaps[s^bit]&masks[i];if((meetMask&s)===s&&timeMeets(overlaps[s]))subsetPossible[s]=true;}
  const overlapMs=duration(overlaps[all]),sameCandidate=meetMask===all,joint=sameCandidate&&timeMeets(overlaps[all]);
  rows.push({basis:c.basis,dayStem:c.dayStem,individualMs:totals,individualMeets:meets,sameCandidate,overlapMs,joint,...(continuousRequested?{individualContinuousMs:masks.map(m=>measure(m).longest),overlapContinuousMs:measure(overlaps[all]).longest,cumulativeJoint:sameCandidate&&overlapMs>=minimumJointMs}:{})});
 }
 const same=rows.some(r=>r.sameCandidate),joint=rows.some(r=>r.joint),every=rows.every(r=>r.joint),minimalConflicts=[];
 for(let m=1;m<=all;m++)if(!subsetPossible[m]){const members=selected.flatMap((_,i)=>m&(1<<i)?[i]:[]);if(members.every(i=>subsetPossible[m^(1<<i)]))minimalConflicts.push(members);}
 const pairs=[];for(let i=0;i<n;i++)for(let j=i+1;j<n;j++)pairs.push({first:i,second:j,possible:subsetPossible[(1<<i)|(1<<j)]});
 return {status:!individual.every(Boolean)?'one-or-more-duration-conditions-not-observed':!same?'separate-whole-candidates-only':!joint?'same-candidate-insufficient-shared-time':every?'joint-in-every-evaluated-candidate':'jointly-observed-on-same-candidate-and-time',conditionCount:n,individualPossible:individual,sameCandidatePossible:same,jointPossible:joint,everyCandidateJoint:every,pairs,allPairsPossible:pairs.every(p=>p.possible),minimalConflicts,minimumJointMs,...(continuousRequested?{minimumContinuousMs:continuousMinimum}:{}),rows,selectedBirthClock:null,countsAreProbabilities:false};
}
