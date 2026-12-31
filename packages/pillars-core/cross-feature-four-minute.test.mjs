import test from 'node:test';import assert from 'node:assert/strict';
import {prepareRecordedMinutePatternTiming as timing} from './pattern-recorded-minute-timing.mjs';import {preparePatternNamingDirection as naming} from './pattern-naming-direction.mjs';import {prepareCanonicalPatternBooking as booking} from './pattern-booking-canonical.mjs';import {preparePatternRelationshipDirection as relationship} from './pattern-relationship-direction.mjs';import {compareFourFeatureMinute as compare} from './cross-feature-minute-reasoning.mjs';
const b={birthDate:'1991-10-13',birthTime:'00:10',zone:'Asia/Seoul',dayRule:'midnight',daeunDirection:'forward'},B={...b,birthDate:'1994-04-05',birthTime:'09:31'},profile='ordered-roots-base',q={from:'eating-god',to:'direct-wealth',mode:'direct',requireReserve:'ignore',externalRoots:false,level:'daeun',slot:'visible',match:'source',relation:'same-phase',axes:['thermal']},n={from:q.from,to:q.to,mode:q.mode,requireReserve:q.requireReserve,externalRoots:false,channel:'meaning',occurrence:0,match:'source',relation:'generates',axes:['structure']},parts=[{kind:'given',onsets:['tʃ'],meaning:{label:'Fire image',phase:'Fire'}}],rq={recipient:'A',position:'month',from:q.from,to:q.to,mode:'direct',requireReserve:'any-allocation',externalRoots:false,slot:'visible',match:'source',relation:'generates',axes:['structure']};
const opt={direction:'forward'},bo={start:'2000-07-17',end:'2000-07-18',zone:b.zone,time:'17:30',windowEnd:'19:00'},spec=index=>({index,conditions:[{...q,requireReserve:'any-allocation'}],minimumMs:2700000,minimumContinuousMs:2700000}),bookings=[spec(0),spec(1)];
const bind=(p,requirements,profileId=profile)=>{const request={profile:profileId,requirements};return {result:p.query(request),request};},book=(birth=b)=>{const request={profile,bookings};return {result:booking(birth,bo).queryAcross(bookings,{profile}),request};},rel=(a=b,other=B,condition=rq,owner='A',profileId=profile)=>({...bind(relationship(a,other),[condition],profileId),owner});
const obs=(year='2000')=>({date:year==='2010'?'2010-07-18':'2000-07-17',time:year==='2010'?'04:38':'18:00',zone:b.zone}),three=(when=obs(),birth=b)=>({timing:bind(timing(birth,when,opt),[q]),naming:bind(naming(birth,parts),[n]),booking:book(birth)});
test('all four must share one owner offset; mixed counterpart does not become positive',()=>{
 const k=three(),r=compare({...k,relationship:rel()});assert.equal(r.status,'checked-four-feature-minute-comparison',r.reason);
 assert.deepEqual(r.threeCoverage,{supported:16955,excluded:43045,unresolved:0});assert.deepEqual(r.relationshipCoverage,{supported:0,excluded:0,unresolved:60000});assert.deepEqual(r.joint,{supported:0,excluded:43045,unresolved:16955});assert.equal(r.cause,'joint-unresolved');
 assert.equal(r.relationshipReasonCoverageOnThreeSupported['counterpart-candidates-disagree'],16955);assert.equal(r.counterpartCandidateCount,2);assert.equal(r.counterpartElapsedMs,60000);assert.equal(r.relationshipOwner,'A');assert.equal(r.independentAxes,true);assert.equal(r.relationshipQuantifier,'all-counterpart-charts');assert.equal(r.temperatureAltered,false);
 assert.ok(r.rows.every(v=>v.relationship.record.counterpartPairs.length===2));assert.equal(r.selectedBirthSecond,null);assert.equal(r.personIdentityAsserted,false);
 const disjoint=compare({...three(obs('2010')),relationship:rel()});assert.equal(disjoint.joint.excluded,60000);assert.equal(disjoint.relationshipReasonCoverageOnThreeSupported['counterpart-candidates-disagree'],0);
});
test('stable counterpart allows shared support, all excluded blocks, unknown remains candidate-count only',()=>{
 const k=three(),positive=compare({...k,relationship:rel(b,{...B,birthTime:'09:30'})});assert.equal(positive.cause,'shared-birth-offset');assert.equal(positive.joint.supported,16955);
 const neg=compare({...k,relationship:rel(b,{...B,birthTime:'09:32'})});assert.equal(neg.joint.excluded,60000);assert.equal(neg.cause,'individual-feature-excluded');
 const u=compare({...k,relationship:rel(b,{...B,birthTime:''})});assert.equal(u.counterpartUnit,'whole-chart-candidate');assert.equal(u.counterpartElapsedMs,null);assert.equal(u.counterpartCandidateCount,14);assert.deepEqual(u.joint,{supported:0,excluded:43045,unresolved:16955});assert.deepEqual(u.rows[0].relationship.record.counterpartCounts,{supported:6,excluded:8,unresolved:0});
 const mirror=compare({...k,relationship:rel(B,b,{...rq,recipient:'B'},'B')});assert.equal(mirror.relationshipOwner,'B');assert.deepEqual(mirror.joint,u.joint);assert.ok(mirror.rows.every(v=>v.relationship.record.counterpartPairs.every(p=>p.parts[0].incoming.physicalWitness==='A/month/stem')));
});
test('explicit selected owner, same chart and minute and profile required; forged result withheld',()=>{
 const k=three(),r=rel(),original=compare({...k,relationship:r});
 assert.equal(compare({...k,relationship:{result:r.result,request:r.request}}).status,'withheld');
 assert.equal(compare({...k,relationship:{...r,owner:'B'}}).reason,'same-absolute-relationship-owner-minute-required');
 assert.equal(compare({...k,relationship:rel(b,B,rq,'A','principal-emphasis')}).reason,'same-explicit-strength-profile-required');
 assert.equal(compare({...k,relationship:{...r,result:structuredClone(r.result)}}).status,'withheld');
 r.result.rows[0].state='excluded';assert.deepEqual(compare({...k,relationship:r}),original);
 const a={...b,birthTime:'23:55'};assert.equal(compare({...three(obs(),a),relationship:rel({...a,dayRule:'late-rat'},B)}).reason,'same-whole-chart-on-every-owner-offset-required');
});
test('independent exact offset oracle across four features with known and unknown counterpart domains',()=>{
 const k=three();let offsets=0;
 for(const other of [B,{...B,birthTime:'09:30'},{...B,birthTime:''}]){
  const p=rel(b,other),r=compare({...k,relationship:p});assert.equal(r.status,'checked-four-feature-minute-comparison',r.reason);
  const start=Date.parse(r.rows[0].interval.startUtc),counts={supported:0,excluded:0,unresolved:0};for(let i=0;i<60000;i++){
   const when=start+i,t=k.timing.result.rows.find(v=>when>=Date.parse(v.startUtc)&&when<Date.parse(v.endExclusiveUtc)),n=k.naming.result.rows.find(v=>v.intervals.some(z=>when>=Date.parse(z.startUtc)&&when<Date.parse(z.endExclusiveUtc))),d=k.booking.result.conditionCohorts.find(v=>i>=v.startOffsetMs&&i<v.endOffsetExclusiveMs),rr=p.result.rows.filter(v=>v.a===t.signature),row=r.rows.find(v=>when>=Date.parse(v.interval.startUtc)&&when<Date.parse(v.interval.endExclusiveUtc));
   const projected=rr.every(v=>v.state==='supported')?'supported':rr.every(v=>v.state==='excluded')?'excluded':'unresolved',v=[t.state,n.state,d.state,projected],s=v.includes('excluded')?'excluded':v.every(x=>x==='supported')?'supported':'unresolved';assert.equal(row.state,s);assert.equal(row.relationship.state,projected);counts[s]++;offsets++;
  }assert.deepEqual(r.joint,counts);
 }assert.equal(offsets,180000);console.log({offsets});
});
