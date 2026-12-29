import test from 'node:test';import assert from 'node:assert/strict';
import {prepareRecordedMinutePatternBooking as prepare} from './pattern-recorded-minute-booking.mjs';
import {natalRecordedMinuteDomainFor,solarTimingAtInstant} from './index.mjs';
const b={birthDate:'1991-10-13',birthTime:'00:10',zone:'Asia/Seoul',dayRule:'midnight',daeunDirection:'forward'},profile='ordered-roots-base';
const q={from:'eating-god',to:'direct-wealth',mode:'direct',requireReserve:'any-allocation',externalRoots:false,level:'daeun',slot:'visible',match:'source',relation:'same-phase',axes:['thermal']};
const opts={start:'2000-07-17',end:'2000-07-18',zone:'Asia/Seoul',time:'17:30',windowEnd:'19:00'};
const origin=Date.parse(natalRecordedMinuteDomainFor(b).startUtc),term=Date.parse(solarTimingAtInstant(origin).wolun.endExclusiveUtc),day=86400000;
const edge=i=>origin+i+Number((BigInt(term-origin-i)*31556952000n+259200000n-1n)/259200000n);
const start=Date.parse('2000-07-17T08:30:00Z'),end=Date.parse('2000-07-17T10:00:00Z');
const dur=(i,j=0)=>Math.max(0,end+j*day-Math.max(start+j*day,edge(i)));
function stats(ds){return {minLowerMs:Math.min(...ds),maxUpperMs:Math.max(...ds),minLongestLowerMs:Math.min(...ds),maxLongestUpperMs:Math.max(...ds),positiveLowerOffsets:ds.filter(v=>v>0).length,possibleUpperOffsets:ds.filter(v=>v>0).length};}
test('real occupied window: independent rational birth clock, exact pattern and reserve, cumulative and continuous duration',()=>{
 const p=prepare(b,opts);assert.equal(p.status,'prepared-recorded-minute-pattern-booking');
 const x=p.query(0,[q],{profile,inspectOffset:30000}),ds=Array.from({length:60000},(_,i)=>dur(i));assert.equal(x.status,'compared-recorded-minute-pattern-booking',x.reason);
 assert.deepEqual(x.joint,stats(ds));assert.equal(x.hypotheticalWitness.joint.lowerMs,ds[30000]);assert.equal(ds[30000],2024874);
 assert.equal(x.hypotheticalWitness.slices[1].startUtc,new Date(edge(30000)).toISOString());
 assert.equal(x.hypotheticalWitness.slices[1].parts[0].incoming.pillar,'Gi Hae');assert.equal(x.hypotheticalWitness.slices[1].parts[0].pattern.observedGeneration,true);
 const all=p.query(0,[q,{...q,mode:'all'}],{profile,inspectOffset:30000});assert.deepEqual(all.joint,stats(new Array(60000).fill(0)));assert.equal(all.individual[0].positiveLowerOffsets,ds.filter(n=>n>0).length);
 assert.equal(all.hypotheticalWitness.slices[1].parts[1].reserve.joint,0);assert.equal(all.hypotheticalWitness.slices[1].parts[1].pattern.observedGeneration,true);
 const unknown=p.query(0,[{...q,axes:['thermal','mediation']}],{profile,inspectOffset:30000});assert.equal(unknown.joint.minLowerMs,0);assert.equal(unknown.joint.positiveLowerOffsets,0);assert.equal(unknown.joint.maxUpperMs,Math.max(...ds));assert.equal(unknown.hypotheticalWitness.slices[1].jointState,'unresolved');
 console.log({independentOffsets:60000,positive:x.joint.positiveLowerOffsets,knownWitness:ds[30000],bounds:x.joint,allReserve:all.joint,unknown:unknown.joint});
});
test('same fixed birth across distinct bookings: independent thresholds and canonical cohorts',()=>{
 const p=prepare(b,opts),threshold=45*60000,entries=[0,1].map(index=>({index,conditions:[q],minimumMs:threshold,minimumContinuousMs:threshold}));
 const x=p.queryAcross(entries,{profile});assert.equal(x.status,'compared-same-birth-pattern-across-bookings',x.reason);
 const ds=Array.from({length:60000},(_,i)=>[dur(i),dur(i,1)]),m=ds.map(a=>a.every(d=>d>=threshold));
 assert.deepEqual(x.individual.map(r=>r.counts.supported),[0,1].map(j=>ds.filter(a=>a[j]>=threshold).length));assert.equal(x.joint.supported,m.filter(Boolean).length);assert.equal(x.joint.unresolved,0);
 const groups=[];for(let i=0;i<60000;){let j=i+1;while(j<60000&&m[j]===m[i])j++;groups.push([i,j,m[i]?'supported':'excluded']);i=j;}
 assert.deepEqual(x.cohorts.map(r=>[r.startOffsetMs,r.endOffsetExclusiveMs,r.state]),groups);
 assert.equal(p.queryAcross([entries[0],entries[0]],{profile}).status,'withheld');
 assert.equal(p.query(0,[q,{...q,axes:['thermal']}],{profile}).status,'withheld');
 assert.equal(p.query(0,[{...q,axes:['thermal','thermal']}],{profile}).status,'withheld');
 for(const invalid of [[q,,],[,q],new Array(1),[q,undefined],[q,null]]){
  assert.equal(p.query(0,invalid,{profile}).status,'withheld');
  assert.equal(p.queryAcross([{...entries[0],conditions:invalid},entries[1]],{profile}).status,'withheld');
 }
 assert.equal(p.query(0,[q],{profile:'bad'}).status,'withheld');
 assert.equal(p.query(0,[{...q,externalRoots:true,requireReserve:'ignore'}],{profile}).status,'withheld');
 console.log({independentOffsets:60000,individual:x.individual.map(r=>r.counts),joint:x.joint,groups});
});
test('repeated calendar clock retains explicit alternatives, schedule fit and no ranking',()=>{
 const p=prepare(b,{start:'2010-11-07',end:'2010-11-08',zone:'America/St_Johns',time:'00:00',windowEnd:'00:05',minimumMinutes:10});
 assert.equal(p.status,'prepared-recorded-minute-pattern-booking');
 const x=p.queryAcross([{index:0,conditions:[q],minimumMs:1},{index:1,conditions:[q],minimumMs:1}],{profile});assert.equal(x.status,'withheld');
 const checked=p.queryAcross([{index:0,alternative:'earlier-fixed',conditions:[q],minimumMs:1},{index:1,conditions:[q],minimumMs:1}],{profile});assert.equal(checked.status,'compared-same-birth-pattern-across-bookings',checked.reason);
 assert.deepEqual(checked.individual.map(x=>[x.alternative,x.durationCheck.status]),[['earlier-fixed','meets-minimum'],[null,'below-minimum']]);assert.equal(checked.selectedClock,null);assert.equal(checked.rankingAltered,false);
});
