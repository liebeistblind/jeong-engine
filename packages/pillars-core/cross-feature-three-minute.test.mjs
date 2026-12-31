import test from 'node:test';import assert from 'node:assert/strict';
import {prepareRecordedMinutePatternTiming as timing} from './pattern-recorded-minute-timing.mjs';import {preparePatternNamingDirection as naming} from './pattern-naming-direction.mjs';import {prepareCanonicalPatternBooking as booking} from './pattern-booking-canonical.mjs';import {compareFortuneNamingBookingMinute as compare} from './cross-feature-minute-reasoning.mjs';
const b={birthDate:'1991-10-13',birthTime:'00:10',zone:'Asia/Seoul',dayRule:'midnight',daeunDirection:'forward'},profile='ordered-roots-base',q={from:'eating-god',to:'direct-wealth',mode:'direct',requireReserve:'ignore',externalRoots:false,level:'daeun',slot:'visible',match:'source',relation:'same-phase',axes:['thermal']},n={from:q.from,to:q.to,mode:q.mode,requireReserve:q.requireReserve,externalRoots:false,channel:'meaning',occurrence:0,match:'source',relation:'generates',axes:['structure']},parts=[{kind:'given',onsets:['tʃ'],meaning:{label:'Fire image',phase:'Fire'}}];
const opt={direction:'forward'},bo={start:'2000-07-17',end:'2000-07-18',zone:b.zone,time:'17:30',windowEnd:'19:00'},spec=index=>({index,conditions:[{...q,requireReserve:'any-allocation'}],minimumMs:2700000,minimumContinuousMs:2700000}),bookings=[spec(0),spec(1)];
const bind=(p,requirements,profileId=profile)=>{const request={profile:profileId,requirements};return {result:p.query(request),request};},book=(birth=b,profileId=profile)=>{const request={profile:profileId,bookings};return {result:booking(birth,bo).queryAcross(bookings,{profile:profileId}),request};};
const obs=(year='2010')=>({date:year==='2010'?'2010-07-18':'2000-07-17',time:year==='2010'?'04:38':'18:00',zone:b.zone});
test('each of three features supports some times but no common birth offset in the disjoint case',()=>{
 const t=bind(timing(b,obs(),opt),[q]),m=bind(naming(b,parts),[n]),k=book(),r=compare({timing:t,naming:m,booking:k});assert.equal(r.status,'checked-fortune-naming-booking-minute-comparison',r.reason);
 assert.deepEqual([r.timingCoverage.supported,r.namingCoverage.supported,r.bookingCoverage.supported],[30126,60000,24408]);assert.deepEqual(r.joint,{supported:0,excluded:60000,unresolved:0});assert.equal(r.cause,'separate-birth-offsets');
 assert.deepEqual(r.rows.map(v=>[v.interval.elapsedMs,v.timing.state,v.naming.state,v.booking.state]),[[30126,'supported','supported','excluded'],[5466,'excluded','supported','excluded'],[24408,'excluded','supported','supported']]);
 assert.ok(r.bookingScheduleChecks.every(v=>v.minimumMs===2700000&&v.minimumContinuousMs===2700000));assert.equal(r.occupiedDurationUsedAsBirthCoverage,false);assert.equal(r.selectedBirthSecond,null);assert.equal(r.personIdentityAsserted,false);
 console.log({individual:[30126,60000,24408],joint:r.joint,gap:5466});
});
test('a different observation genuinely overlaps the booking and symbolic name; withheld remains unknown',()=>{
 const t=bind(timing(b,obs('2000'),opt),[q]),p=naming(b,parts),m=bind(p,[n]),k=book(),r=compare({timing:t,naming:m,booking:k});assert.equal(r.cause,'shared-birth-offset');assert.deepEqual(r.joint,{supported:16955,excluded:43045,unresolved:0});
 const u=compare({timing:t,naming:bind(p,[{...n,axes:['mediation']}]),booking:k});assert.equal(u.cause,'joint-unresolved');assert.deepEqual(u.joint,{supported:0,excluded:43045,unresolved:16955});
 assert.equal(r.bookingCoverage.supported,24408);assert.equal(r.pairCoverage.supported,16955);assert.equal(r.rankingAltered,false);
});
test('different booking minute or profile and untrusted result withhold the entire comparison',()=>{
 const t=bind(timing(b,obs(),opt),[q]),m=bind(naming(b,parts),[n]),k=book(),r=compare({timing:t,naming:m,booking:k});
 assert.equal(compare({timing:t,naming:m,booking:book({...b,birthTime:'00:11'})}).reason,'same-absolute-birth-minute-required');
 assert.equal(compare({timing:t,naming:m,booking:book(b,'principal-emphasis')}).reason,'same-explicit-strength-profile-required');
 assert.equal(compare({timing:t,naming:m,booking:{...k,result:structuredClone(k.result)}}).status,'withheld');
 const a={...b,birthTime:'23:55'},ta=bind(timing(a,obs(),opt),[q]),ma=bind(naming(a,parts),[n]),ka=book({...a,dayRule:'late-rat'});
 assert.equal(compare({timing:ta,naming:ma,booking:ka}).reason,'same-whole-chart-on-every-birth-offset-required');

 k.result.conditionCohorts[0].signature='forged';assert.deepEqual(compare({timing:t,naming:m,booking:k}),r);
});
test('independent per-millisecond oracle keeps the three sources and thresholds separate',()=>{
 const k=book(),p=naming(b,parts),scenarios=[[obs(),n],[obs('2000'),n],[obs('2000'),{...n,axes:['mediation']}]];let offsets=0;
 for(const [when,nq] of scenarios){const t=bind(timing(b,when,opt),[q]),m=bind(p,[nq]),r=compare({timing:t,naming:m,booking:k});assert.equal(r.status,'checked-fortune-naming-booking-minute-comparison',r.reason);
  const start=Date.parse(r.rows[0].interval.startUtc),counts={supported:0,excluded:0,unresolved:0};for(let i=0;i<60000;i++){
   const when=start+i,tx=t.result.rows.find(v=>when>=Date.parse(v.startUtc)&&when<Date.parse(v.endExclusiveUtc)),ny=m.result.rows.find(v=>v.intervals.some(z=>when>=Date.parse(z.startUtc)&&when<Date.parse(z.endExclusiveUtc))),bz=k.result.conditionCohorts.find(v=>i>=v.startOffsetMs&&i<v.endOffsetExclusiveMs),z=r.rows.find(v=>when>=Date.parse(v.interval.startUtc)&&when<Date.parse(v.interval.endExclusiveUtc));
   assert.equal(tx.signature,ny.signature);assert.equal(tx.signature,bz.signature);assert.equal(z.signature,bz.signature);const values=[tx.state,ny.state,bz.state],s=values.includes('excluded')?'excluded':values.every(v=>v==='supported')?'supported':'unresolved';assert.equal(z.state,s);counts[s]++;offsets++;
  }assert.deepEqual(r.joint,counts);assert.equal(Object.values(counts).reduce((n,v)=>n+v,0),60000);
 }assert.equal(offsets,180000);console.log({offsets});
});
