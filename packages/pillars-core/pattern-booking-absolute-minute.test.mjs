import test from 'node:test';import assert from 'node:assert/strict';
import {prepareCanonicalPatternBooking as prepare,readCanonicalPatternBookingCrossSummary as read} from './pattern-booking-canonical.mjs';
import {natalRecordedMinuteDomainFor as domain} from './index.mjs';import {explainPatternEvidence as trace} from './pattern-reasoning-trace.mjs';
const b={birthDate:'1991-10-13',birthTime:'00:10',zone:'Asia/Seoul',dayRule:'midnight',daeunDirection:'forward'},o={start:'2010-07-17',end:'2010-07-18',zone:b.zone,time:'04:38',windowEnd:'04:38',endDayOffset:1},profile='ordered-roots-base',q={from:'eating-god',to:'direct-wealth',mode:'direct',requireReserve:'ignore',externalRoots:false,level:'daeun',slot:'visible',match:'source',relation:'same-phase',axes:['thermal']},spec=(index,c)=>({index,conditions:[c],minimumMs:60000,minimumContinuousMs:60000}),bookings=[spec(0,{...q,relation:'generated-by'}),spec(1,q)],req={profile,bookings};
function checked(birth,options,request){const p=prepare(birth,options),r=p.queryAcross(request.bookings,{profile:request.profile}),x=read(r,request),y=trace('booking-cross-joint',r,request);assert.equal(x.status,'checked-canonical-pattern-booking-cross-summary',x.reason);assert.equal(y.status,'checked-pattern-reasoning-trace',y.reason);return {r,x,y};}
test('the actual birth-minute anchor is separate from occupied time, preserved with exact offset cohorts',()=>{
 const {r,x,y}=checked(b,o,req),d=domain(b),a=x.birthDomain;
 assert.equal(a.startUtc,d.startUtc);assert.equal(a.endExclusiveUtc,d.endExclusiveUtc);assert.equal(a.elapsedMs,60000);assert.equal(a.startUtc,'1991-10-12T15:10:00.000Z');
 assert.deepEqual(y.conjunction.absoluteBirthDomain,a);assert.deepEqual(y.records.map(v=>[v.offsetInterval.elapsedBirthMs,v.absoluteBirthInterval]),[[29629,{kind:'birth-time',startUtc:'1991-10-12T15:10:00.000Z',endExclusiveUtc:'1991-10-12T15:10:29.629Z',elapsedMs:29629}],[994,{kind:'birth-time',startUtc:'1991-10-12T15:10:29.629Z',endExclusiveUtc:'1991-10-12T15:10:30.623Z',elapsedMs:994}],[29377,{kind:'birth-time',startUtc:'1991-10-12T15:10:30.623Z',endExclusiveUtc:'1991-10-12T15:11:00.000Z',elapsedMs:29377}]]);
 assert.equal(y.conjunction.joint.excluded,60000);assert.equal(y.conjunction.selectedBirthSecond,null);assert.equal(y.conjunction.rankingAltered,false);
 r.birthDomain={startUtc:'forged'};r.conditionCohorts[0].signature='forged';assert.deepEqual(read(r,req).birthDomain,a);assert.equal(read(structuredClone(r),req).status,'withheld');assert.equal(read(r,{...req,birthStartUtc:'1991-10-12T15:11:00.000Z'}).status,'withheld');
});
test('an ambiguous birth clock requires an explicit occurrence; earlier and later anchors remain physically distinct',()=>{
 const birth={birthDate:'2024-11-03',birthTime:'01:30',zone:'America/New_York',dayRule:'midnight',daeunDirection:'forward'},opts={start:'2026-01-01',end:'2026-01-02',zone:birth.zone,time:'12:00',windowEnd:'12:05'},a={...q,level:'ilun'},request={profile,bookings:[spec(0,a),spec(1,a)]};
 assert.equal(prepare(birth,opts).status,'withheld');
 const early=checked({...birth,fold:'earlier'},opts,request),late=checked({...birth,fold:'later'},opts,request);
 assert.equal(early.x.birthDomain.startUtc,'2024-11-03T05:30:00.000Z');assert.equal(late.x.birthDomain.startUtc,'2024-11-03T06:30:00.000Z');assert.equal(Date.parse(late.x.birthDomain.startUtc)-Date.parse(early.x.birthDomain.startUtc),3600000);
 assert.equal(early.y.records[0].absoluteBirthInterval.startUtc,early.x.birthDomain.startUtc);assert.equal(late.y.records[0].absoluteBirthInterval.startUtc,late.x.birthDomain.startUtc);
});
test('two actual natal charts and every fixed offset bind independently to the absolute source partition',()=>{
 const birth={...b,birthDate:'1971-10-18',birthTime:'11:31',birthLongitude:127.24583333333334},opts={start:'2024-01-01',end:'2024-01-13',zone:b.zone,time:'12:00',windowEnd:'12:05',minimumMinutes:3},q1={...q,level:'ilun',relation:'controls'},q2={...q1,slot:'principal',relation:'controlled-by'},request={profile,bookings:[spec(0,q1),spec(12,q2)]};
 const {x,y}=checked(birth,opts,request),d=domain(birth),start=Date.parse(d.startUtc);assert.equal(x.birthDomain.natalIntervals.length,2);assert.equal(y.conjunction.candidateCount,2);
 let checkedOffsets=0;for(let i=0;i<60000;i++){const t=start+i,dr=d.rows.find(z=>t>=Date.parse(z.startUtc)&&t<Date.parse(z.endExclusiveUtc)),row=y.records.find(z=>i>=z.offsetInterval.startOffsetMs&&i<z.offsetInterval.endOffsetExclusiveMs);assert.equal(row.signature,dr.signature);assert.ok(t>=Date.parse(row.absoluteBirthInterval.startUtc)&&t<Date.parse(row.absoluteBirthInterval.endExclusiveUtc));checkedOffsets++;}
 assert.equal(checkedOffsets,60000);assert.deepEqual(y.conjunction.individual.map(v=>v.supported),[1000,59000]);console.log({checkedOffsets,natalIntervals:x.birthDomain.natalIntervals});
});
