// Cross-feature comparison is restricted to independently canonical,
// recorded-birth-minute traces. No identity, event, or ranking inference.
import {explainPatternEvidence} from './pattern-reasoning-trace.mjs';
const states=['supported','excluded','unresolved'],meta={unit:'birth-millisecond',actualEventEffect:'not-established',selectedBirthSecond:null,countsAreProbabilities:false,rankingAltered:false,personIdentityAsserted:false},fail=reason=>({status:'withheld',reason,...meta});
const and=xs=>xs.includes('excluded')?'excluded':xs.every(x=>x==='supported')?'supported':'unresolved';
function flatten(trace,kind){
 if(trace.status!=='checked-pattern-reasoning-trace'||trace.conjunction.unit!=='birth-millisecond'||trace.conjunction.elapsedMs!==60000)return null;
 const entries=trace.records.flatMap(r=>(kind==='timing'?[r.interval]:r.intervals).map(t=>({signature:r.signature,startUtc:t.startUtc,endExclusiveUtc:t.endExclusiveUtc,lo:Date.parse(t.startUtc),hi:Date.parse(t.endExclusiveUtc),state:r.state,record:r}))).sort((a,b)=>a.lo-b.lo);
 if(!entries.length)return null;
 let cursor=entries[0].lo;for(const e of entries){if(e.lo!==cursor||e.hi<=e.lo||!Number.isSafeInteger(e.hi)||!states.includes(e.state))return null;cursor=e.hi;}
 return cursor-entries[0].lo===60000?entries:null;
}
/** Join only the same exact UTC minute and physical chart signature at
 * every possible offset, with the same declared weighting profile.
 * Unknown-time candidate counts and relative booking offsets cannot be
 * treated as the same minute, and no incompatible row is silently dropped. */
export function compareFortuneNamingMinute({timing,naming}={}){
 try{
  if(!timing||!naming||Object.keys(timing).some(k=>!['result','request'].includes(k))||Object.keys(naming).some(k=>!['result','request'].includes(k)))return fail('two-canonical-feature-queries-required');
  const a=explainPatternEvidence('timing-recorded-joint',timing.result,timing.request),b=explainPatternEvidence('naming-joint',naming.result,naming.request);
  const x=flatten(a,'timing'),y=flatten(b,'naming');
  if(!x||!y)return fail('same-exact-recorded-birth-minute-required');
  if(a.profile!==b.profile)return fail('same-explicit-strength-profile-required');
  if(x[0].lo!==y[0].lo||x.at(-1).hi!==y.at(-1).hi)return fail('same-absolute-birth-minute-required');
  const rows=[];let i=0,j=0,cursor=x[0].lo;
  while(i<x.length&&j<y.length){const u=x[i],v=y[j],lo=Math.max(u.lo,v.lo),hi=Math.min(u.hi,v.hi);
   if(lo!==cursor||hi<=lo||u.signature!==v.signature)return fail('same-whole-chart-on-every-birth-offset-required');
   rows.push({signature:u.signature,interval:{kind:'birth-time',startUtc:new Date(lo).toISOString(),endExclusiveUtc:new Date(hi).toISOString(),elapsedMs:hi-lo},timing:{state:u.state,record:u.record},naming:{state:v.state,record:v.record},state:and([u.state,v.state])});
   cursor=hi;if(u.hi===hi)i++;if(v.hi===hi)j++;
  }
  if(i!==x.length||j!==y.length||cursor-x[0].lo!==60000)return fail('complete-same-minute-coverage-required');
  const tally=fn=>Object.fromEntries(states.map(s=>[s,rows.filter(r=>fn(r)===s).reduce((n,r)=>n+r.interval.elapsedMs,0)])),timingCoverage=tally(r=>r.timing.state),namingCoverage=tally(r=>r.naming.state),joint=tally(r=>r.state);
  if(JSON.stringify(timingCoverage)!==JSON.stringify(a.conjunction.joint)||JSON.stringify(namingCoverage)!==JSON.stringify(b.conjunction.joint))return fail('canonical-feature-coverage-mismatch');
  return structuredClone({status:'checked-fortune-naming-minute-comparison',...meta,profile:a.profile,completeCoverage:true,elapsedMs:60000,timingCoverage,namingCoverage,joint,rows,state:joint.supported?'supported':joint.unresolved?'unresolved':'excluded',separateFeatureQueries:true});
 }catch{return fail('checked-compatible-feature-traces-required');}
}

/** Three independently canonical feature queries. Taegil occupied-window
 * duration is NOT birth-minute coverage; only the source-anchored fixed
 * birth offset from the booking trace participates in this comparison. */
export function compareFortuneNamingBookingMinute({timing,naming,booking}={}){
 try{
  if(!booking||Object.keys(booking).some(k=>!['result','request'].includes(k)))return fail('three-canonical-feature-queries-required');
  const fn=compareFortuneNamingMinute({timing,naming});if(fn.status!=='checked-fortune-naming-minute-comparison')return fn;
  const bt=explainPatternEvidence('booking-cross-joint',booking.result,booking.request);
  if(bt.status!=='checked-pattern-reasoning-trace'||bt.conjunction.unit!=='birth-millisecond'||bt.conjunction.elapsedBirthMs!==60000)return fail('canonical-absolute-booking-birth-minute-required');
  if(fn.profile!==bt.profile)return fail('same-explicit-strength-profile-required');
  const birth=bt.conjunction.absoluteBirthDomain,origin=Date.parse(birth?.startUtc),finish=Date.parse(birth?.endExclusiveUtc);
  if(!Number.isSafeInteger(origin)||finish-origin!==60000||origin!==Date.parse(fn.rows[0].interval.startUtc)||finish!==Date.parse(fn.rows.at(-1).interval.endExclusiveUtc))return fail('same-absolute-birth-minute-required');
  const rows=[];let i=0,j=0,cursor=origin;
  while(i<fn.rows.length&&j<bt.records.length){
   const a=fn.rows[i],b=bt.records[j],as=Date.parse(a.interval.startUtc),ae=Date.parse(a.interval.endExclusiveUtc),bs=Date.parse(b.absoluteBirthInterval.startUtc),be=Date.parse(b.absoluteBirthInterval.endExclusiveUtc);
   const lo=Math.max(as,bs),hi=Math.min(ae,be);
   if(lo!==cursor||!Number.isSafeInteger(hi)||hi<=lo||a.signature!==b.signature)return fail('same-whole-chart-on-every-birth-offset-required');
   rows.push({signature:a.signature,interval:{kind:'birth-time',startUtc:new Date(lo).toISOString(),endExclusiveUtc:new Date(hi).toISOString(),elapsedMs:hi-lo},timing:a.timing,naming:a.naming,booking:{state:b.state,record:b},state:and([a.timing.state,a.naming.state,b.state])});
   cursor=hi;if(ae===hi)i++;if(be===hi)j++;
  }
  if(i!==fn.rows.length||j!==bt.records.length||cursor!==finish)return fail('complete-same-minute-coverage-required');
  const tally=fn=>Object.fromEntries(states.map(s=>[s,rows.filter(r=>fn(r)===s).reduce((n,r)=>n+r.interval.elapsedMs,0)])),timingCoverage=tally(r=>r.timing.state),namingCoverage=tally(r=>r.naming.state),bookingCoverage=tally(r=>r.booking.state),joint=tally(r=>r.state),pairCoverage=tally(r=>and([r.timing.state,r.naming.state]));
  const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  if(!same(timingCoverage,fn.timingCoverage)||!same(namingCoverage,fn.namingCoverage)||!same(bookingCoverage,bt.conjunction.joint)||!same(pairCoverage,fn.joint))return fail('canonical-feature-coverage-mismatch');
  const cause=joint.supported?'shared-birth-offset':joint.unresolved?'joint-unresolved':[timingCoverage,namingCoverage,bookingCoverage].some(v=>v.excluded===60000)?'individual-feature-excluded':[timingCoverage,namingCoverage,bookingCoverage].every(v=>v.supported>0)?'separate-birth-offsets':'no-confirmed-shared-feature-evidence';
  return structuredClone({status:'checked-fortune-naming-booking-minute-comparison',...meta,profile:fn.profile,completeCoverage:true,elapsedMs:60000,timingCoverage,namingCoverage,bookingCoverage,pairCoverage,joint,cause,rows,state:joint.supported?'supported':joint.unresolved?'unresolved':'excluded',separateFeatureQueries:true,bookingScheduleChecks:bt.conjunction.bookings.map(b=>({index:b.index,alternative:b.alternative,minimumMs:b.minimumMs,minimumContinuousMs:b.minimumContinuousMs,scheduleDurationCheck:b.scheduleDurationCheck,scheduleFit:b.scheduleFit})),occupiedDurationUsedAsBirthCoverage:false});
 }catch{return fail('checked-compatible-three-feature-traces-required');}
}
