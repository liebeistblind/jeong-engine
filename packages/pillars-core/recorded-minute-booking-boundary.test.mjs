import assert from 'node:assert/strict';
import test from 'node:test';
import {prepareRecordedMinuteBookingDirection as prepare} from './recorded-minute-booking-direction.mjs';
import {natalRecordedMinuteDomainFor,solarTimingAtInstant} from './index.mjs';
const b={birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul',dayRule:'midnight',daeunDirection:'forward'};
const q=[{level:'daeun',slot:'intermediate',axis:'structure'},{level:'ilun',slot:'visible',axis:'structure'}];
const s={start:'2000-03-14',end:'2000-03-14',zone:'Asia/Seoul',time:'12:00',windowEnd:'17:00'},r={start:'2010-11-07',end:'2010-11-07',zone:'America/St_Johns',time:'00:00',windowEnd:'00:05',minimumMinutes:10};
const profile='ordered-roots-base';
test('independent BigInt first Daeun edge for every possible birth millisecond, occupied lower upper and longest',()=>{
 const p=prepare(b,s),x=p.query(0,q,{profile,inspectOffset:30000});
 assert.equal(x.status,'compared-recorded-minute-booking-direction');
 const prior=natalRecordedMinuteDomainFor(b),origin=Date.parse(prior.startUtc),term=Date.parse(solarTimingAtInstant(origin).wolun.endExclusiveUtc);
 const end=Date.parse('2000-03-14T08:00:00.000Z'),start=Date.parse('2000-03-14T03:00:00.000Z');
 let lo=Infinity,hi=0,positive=0,witness;
 for(let i=0;i<60000;i++){const t=origin+i,edge=t+Number((BigInt(term-t)*31556952000n+259200000n-1n)/259200000n);const ms=Math.max(0,end-Math.max(start,edge));lo=Math.min(lo,ms);hi=Math.max(hi,ms);positive+=ms>0;if(i===30000)witness=ms;}
 assert.deepEqual(x.joint,{minLowerMs:lo,maxUpperMs:hi,minLongestLowerMs:lo,maxLongestUpperMs:hi,positiveLowerOffsets:positive,possibleUpperOffsets:positive});
 assert.equal(x.hypotheticalWitness.joint.lowerMs,witness);assert.equal(x.hypotheticalWitness.slices[0].daeunStatus,'before-first');assert.equal(x.hypotheticalWitness.slices[1].daeunStatus,'active');assert.equal(x.selectedBirthSecond,null);
 console.log({independentBirthOffsets:60000,lo,hi,witness});
});
test('repeated external wall clock independent 65/5-minute alternatives and schedule status retained',()=>{
 const x=prepare(b,r).query(0,q,{profile,inspectOffset:0});assert.equal(x.status,'conditional-clocks');assert.equal(x.selectedClock,null);
 assert.deepEqual(x.alternatives.map(a=>[a.id,a.elapsedMs,a.durationCheck.status,a.window.joint.minLowerMs,a.window.joint.maxUpperMs]),[['earlier-fixed',3900000,'meets-minimum',3900000,3900000],['later-fixed',300000,'below-minimum',300000,300000]]);
});
