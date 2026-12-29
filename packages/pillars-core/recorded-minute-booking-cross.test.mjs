import test from 'node:test';import assert from 'node:assert/strict';
import {prepareRecordedMinuteBookingDirection as prepare} from './recorded-minute-booking-direction.mjs';
import {natalRecordedMinuteDomainFor,solarTimingAtInstant} from './index.mjs';
const b={birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul',dayRule:'midnight',daeunDirection:'forward'},profile='ordered-roots-base';
const options={start:'2010-03-14',end:'2010-03-15',zone:'Asia/Seoul',time:'00:30',windowEnd:'00:30',endDayOffset:1};
const incoming={level:'daeun',slot:'visible',axis:'thermal'},outgoing={level:'daeun',slot:'intermediate',axis:'moisture'};
const split=Date.parse('2010-03-14T15:30:00.000Z'),day=86400000;
const origin=Date.parse(natalRecordedMinuteDomainFor(b).startUtc),term=Date.parse(solarTimingAtInstant(origin).wolun.endExclusiveUtc);
function oracle(q,thresholds){
 const indiv=[0,0],positive=new Uint8Array(60000);let joint=0;
 for(let i=0;i<60000;i++){
  const t=origin+i,edge=t+Number((BigInt(term-t)*31556952000n+259200000n-1n)/259200000n)+315569520000;
  const vals=q.map((x,j)=>{const lo=split+(j-1)*day,hi=lo+day;return x===incoming?Math.max(0,hi-Math.max(lo,edge)):Math.max(0,Math.min(hi,edge)-lo);});
  const a=vals[0]>=thresholds[0],z=vals[1]>=thresholds[1];indiv[0]+=a;indiv[1]+=z;positive[i]=a&&z?1:0;joint+=positive[i];
 }
 const cohorts=[];for(let a=0;a<60000;){let e=a+1;while(e<60000&&positive[e]===positive[a])e++;cohorts.push([a,e,positive[a]?'supported':'excluded']);a=e;}
 return {indiv,joint,cohorts};
}
test('each real booking independently supports positive durations but no fixed birth offset satisfies both opposite conditions',()=>{
 const p=prepare(b,options);assert.equal(p.status,'prepared-recorded-minute-booking-direction',p.reason);
 const queries=[incoming,outgoing],mins=[1,1],args=queries.map((condition,index)=>({index,conditions:[condition],minimumMs:mins[index],minimumContinuousMs:mins[index]}));
 const x=p.queryAcross(args,{profile});assert.equal(x.status,'compared-same-birth-across-bookings',x.reason);const y=oracle(queries,mins);
 assert.deepEqual(x.individual.map(r=>r.counts.supported),y.indiv);assert.equal(x.joint.supported,y.joint);assert.ok(y.indiv.every(x=>x>0));assert.equal(y.joint,0);assert.equal(x.joint.excluded,60000);assert.equal(x.selectedBirthSecond,null);assert.deepEqual(x.cohorts.map(r=>[r.startOffsetMs,r.endOffsetExclusiveMs,r.state]),y.cohorts);
 console.log({independentOffsets:60000,independent:y.indiv,joint:y.joint});
 const positive=[outgoing,incoming],thresholds=[23*3600000,23*3600000],z=p.queryAcross(positive.map((condition,index)=>({index,conditions:[condition],minimumMs:thresholds[index],minimumContinuousMs:thresholds[index]})),{profile}),w=oracle(positive,thresholds);
 assert.equal(z.status,'compared-same-birth-across-bookings',z.reason);assert.deepEqual(z.individual.map(r=>r.counts.supported),w.indiv);assert.equal(z.joint.supported,w.joint);assert.ok(w.joint>0);assert.deepEqual(z.cohorts.map(r=>[r.startOffsetMs,r.endOffsetExclusiveMs,r.state]),w.cohorts);console.log({independentOffsets:60000,positive:w.indiv,joint:w.joint,cohorts:w.cohorts});
 assert.equal(p.queryAcross([args[0],args[0]],{profile}).status,'withheld');
});
test('repeated clocks require an explicit alternative even in cross-booking queries',()=>{
 const opts={start:'2010-11-07',end:'2010-11-08',zone:'America/St_Johns',time:'00:00',windowEnd:'00:05',minimumMinutes:10},p=prepare(b,opts);
 const specs=[{index:0,alternative:'earlier-fixed',conditions:[incoming],minimumMs:1},{index:1,conditions:[incoming],minimumMs:1}];
 assert.equal(p.queryAcross([{...specs[0],alternative:undefined},specs[1]],{profile}).status,'withheld');
 assert.equal(p.queryAcross([specs[0],{...specs[0],alternative:'later-fixed'}],{profile}).status,'withheld');
 const x=p.queryAcross(specs,{profile});assert.equal(x.status,'compared-same-birth-across-bookings');assert.deepEqual(x.individual.map(x=>[x.alternative,x.durationCheck.status]),[['earlier-fixed','meets-minimum'],[null,'below-minimum']]);assert.equal(x.selectedClock,null);assert.equal(x.rankingAltered,false);
});
