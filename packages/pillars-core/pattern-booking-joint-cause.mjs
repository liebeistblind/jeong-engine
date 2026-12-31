import {readCanonicalPatternBookingCrossSummary} from './pattern-booking-canonical.mjs';
const states=['supported','excluded','unresolved'],meta={actualEventEffect:'not-established',actualPattern:'not-established',actualUsefulGod:'not-established',countsAreProbabilities:false,selectedBirthSecond:null,selectedClock:null,rankingAltered:false};
const fail=reason=>({status:'withheld',reason,...meta}),all=xs=>xs.includes('excluded')?'excluded':xs.every(x=>x==='supported')?'supported':'unresolved',same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export function explainPatternBookingJointCause(result,request){
 const x=readCanonicalPatternBookingCrossSummary(result,request);if(x.status!=='checked-canonical-pattern-booking-cross-summary')return fail(x.reason);
 try{
  const rows=x.conditionCohorts,n=x.bookingCriteria.length,merged=[],birthDomain=x.birthDomain;let cursor=0;
  if(birthDomain?.kind!=='absolute-recorded-birth-minute'||Date.parse(birthDomain.endExclusiveUtc)-Date.parse(birthDomain.startUtc)!==60000||birthDomain.elapsedMs!==60000)throw Error('invalid-absolute-birth-domain');
  for(const r of rows){if(r.startOffsetMs!==cursor||!Number.isSafeInteger(r.endOffsetExclusiveMs)||r.endOffsetExclusiveMs<=cursor||r.endOffsetExclusiveMs>60000||typeof r.signature!=='string'||!states.includes(r.state)||r.individual.length!==n||r.individual.some(s=>!states.includes(s))||all(r.individual)!==r.state)throw Error('invalid-exact-birth-offset-vector');cursor=r.endOffsetExclusiveMs;
   const prev=merged.at(-1);if(prev?.signature===r.signature&&prev.state===r.state)prev.endOffsetExclusiveMs=cursor;else merged.push({signature:r.signature,startOffsetMs:r.startOffsetMs,endOffsetExclusiveMs:cursor,state:r.state});
  }
  if(cursor!==60000||x.birthOffsets!==60000||!same(merged,x.cohorts))throw Error('incomplete-canonical-booking-offsets');
  const weigh=r=>r.endOffsetExclusiveMs-r.startOffsetMs,tally=fn=>Object.fromEntries(states.map(s=>[s,rows.filter(r=>fn(r)===s).reduce((a,r)=>a+weigh(r),0)]));
  const joint=tally(r=>r.state),individual=x.bookingCriteria.map((e,i)=>tally(r=>r.individual[i]));if(!same(joint,x.joint)||individual.some((v,i)=>!same(v,x.individual[i].counts)))throw Error('canonical-booking-counts-disagree');
  const signatures=[...new Set(rows.map(r=>r.signature))],common=signatures.filter(s=>individual.every((_,i)=>rows.some(r=>r.signature===s&&r.individual[i]==='supported')));
  const cause=joint.supported>0?'shared-fixed-birth-offset':joint.unresolved>0?'joint-unresolved':individual.some(v=>v.excluded===60000)?'individual-booking-excluded':individual.some(v=>v.supported===0)?'individual-evidence-withheld':common.length?'same-chart-different-birth-offsets':'different-natal-candidates';
  return structuredClone({status:'checked-pattern-booking-joint-cause',...meta,profile:x.profile,unit:'birth-millisecond',elapsedBirthMs:60000,completeCoverage:true,bookingCriteria:x.bookingCriteria,bookings:x.individual.map((b,i)=>({index:b.index,alternative:b.alternative,minimumMs:b.minimumMs,minimumContinuousMs:b.minimumContinuousMs,scheduleDurationCheck:b.durationCheck,scheduleFit:b.scheduleFit,counts:individual[i]})),joint,cause,state:joint.supported?'supported':joint.unresolved?'unresolved':'excluded',candidateCount:signatures.length,sharedIndividualSignatures:common,conditionCohorts:rows,birthDomain});
 }catch{return fail('complete-canonical-booking-conflict-proof-required');}
}
