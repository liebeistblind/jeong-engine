import test from 'node:test';import assert from 'node:assert/strict';
import {prepareRecordedMinutePatternTiming as timing} from './pattern-recorded-minute-timing.mjs';import {preparePatternNamingDirection as naming} from './pattern-naming-direction.mjs';import {prepareCanonicalPatternBooking as booking} from './pattern-booking-canonical.mjs';import {preparePatternRelationshipDirection as relationship} from './pattern-relationship-direction.mjs';import {compareFourFeatureMinute as compare} from './cross-feature-minute-reasoning.mjs';import {explainFourFeatureMinute as explain} from './four-feature-explanation.mjs';
const b={birthDate:'1991-10-13',birthTime:'00:10',zone:'Asia/Seoul',dayRule:'midnight',daeunDirection:'forward'},B={...b,birthDate:'1994-04-05',birthTime:'09:31'},profile='ordered-roots-base',q={from:'eating-god',to:'direct-wealth',mode:'direct',requireReserve:'ignore',externalRoots:false,level:'daeun',slot:'visible',match:'source',relation:'same-phase',axes:['thermal']},n={from:q.from,to:q.to,mode:q.mode,requireReserve:q.requireReserve,externalRoots:false,channel:'meaning',occurrence:0,match:'source',relation:'generates',axes:['structure']},parts=[{kind:'given',onsets:['tʃ'],meaning:{label:'Fire image',phase:'Fire'}}],rq={recipient:'A',position:'month',from:q.from,to:q.to,mode:'direct',requireReserve:'any-allocation',externalRoots:false,slot:'visible',match:'source',relation:'generates',axes:['structure']};
const opt={direction:'forward'},bo={start:'2000-07-17',end:'2000-07-18',zone:b.zone,time:'17:30',windowEnd:'19:00'},spec=index=>({index,conditions:[{...q,requireReserve:'any-allocation'}],minimumMs:2700000,minimumContinuousMs:2700000}),bookings=[spec(0),spec(1)],bind=(p,requirements,profileId=profile)=>{const request={profile:profileId,requirements};return {result:p.query(request),request};};
const build=({birth=b,other=B,observation={date:'2000-07-17',time:'18:00',zone:b.zone},nameReq=n,relationshipReq=rq}={})=>({timing:bind(timing(birth,observation,opt),[q]),naming:bind(naming(birth,parts),[nameReq]),booking:{request:{profile,bookings},result:booking(birth,bo).queryAcross(bookings,{profile})},relationship:{...bind(relationship(birth,other),[relationshipReq]),owner:'A'}});
const checked=queries=>{const x=explain(queries),raw=compare(queries);assert.equal(x.status,'checked-four-feature-explanation',x.reason);assert.equal(raw.status,'checked-four-feature-minute-comparison',raw.reason);return {x,raw};};
test('compact explanation retains actual blocker/withheld sets, concrete directional witnesses and exact intervals',()=>{
 const {x,raw}=checked(build());assert.equal(x.schema,'jeong-four-feature-explanation@1');assert.deepEqual(x.joint,{supported:0,excluded:43045,unresolved:16955});
 const final=x.segments.at(-1);assert.deepEqual(final.confirmed,['timing','naming','booking']);assert.deepEqual(final.withheld,['relationship']);assert.deepEqual(final.blocking,[]);
 assert.equal(final.records[0].detail.conditions[0].pillar,raw.rows.at(-1).timing.record.parts[0].incomingPillar);assert.deepEqual(final.records[1].detail.occurrences[0].sharedSupportingHypotheses,['Byeong','Jeong']);
 assert.equal(final.records[1].detail.occurrences[0].physicalStem,false);
 assert.equal(final.records[2].detail.conditions.length,2);assert.equal(final.records[3].detail.counterpartCandidates.length,2);assert.ok(final.records[3].detail.counterpartCandidates.every(v=>v.conditions[0].physicalWitness==='B/month/stem'));
 assert.equal(x.relationship.counterpartElapsedMs,60000);assert.equal(x.elapsedMs,60000);assert.equal(x.relationshipReasonCoverageOnThreeSupported['counterpart-candidates-disagree'],16955);assert.equal(x.predictionAccuracy,'not-established');
 const rawSize=Buffer.byteLength(JSON.stringify(raw)),size=Buffer.byteLength(JSON.stringify(x));console.log({rawSize,compactSize:size,segments:x.segments.length,groups:x.explanationGroups.length});assert.ok(size<rawSize);
});
test('positive, withheld, checked blockers and unknown counterpart remain distinct',()=>{
 const a=checked(build({other:{...B,birthTime:'09:30'}})).x;assert.equal(a.joint.supported,16955);assert.ok(a.supportedSegments.length);
 const u=checked(build({other:{...B,birthTime:''}})).x;assert.equal(u.relationship.counterpartUnit,'whole-chart-candidate');assert.equal(u.relationship.counterpartElapsedMs,null);assert.equal(u.relationship.counterpartCandidateCount,14);
 const excluded=checked(build({observation:{date:'2010-07-18',time:'04:38',zone:b.zone}})).x;assert.equal(excluded.joint.excluded,60000);assert.equal(excluded.supportedSegments.length,0);assert.ok(excluded.explanationGroups.every(g=>g.blocking.length>0));
 const w=checked(build({nameReq:{...n,axes:['mediation']}})).x;assert.deepEqual(w.joint,{supported:0,excluded:43045,unresolved:16955});assert.deepEqual(w.segments.at(-1).withheld,['naming','relationship']);assert.equal(w.segments.at(-1).blocking.length,0);
});
test('no caller-supplied or mutated result can substitute evidence; exact ordered conditions required',()=>{
 const d=build(),x=explain(d);assert.equal(x.status,'checked-four-feature-explanation');d.relationship.result.rows[0].state='excluded';assert.deepEqual(explain(d),x);
 assert.equal(explain({...d,relationship:{...d.relationship,result:structuredClone(d.relationship.result)}}).status,'withheld');assert.equal(explain({...d,timing:{...d.timing,request:{...d.timing.request,requirements:[{...q,relation:'generates'}]}}}).status,'withheld');
 x.joint.supported=60000;assert.equal(explain(d).joint.supported,0);
});
test('independent grouped blockers and source coverage from complete canonical segments',()=>{
 const scenarios=[{}, {other:{...B,birthTime:'09:30'}},{other:{...B,birthTime:'09:32'}},{other:{...B,birthTime:''}},{nameReq:{...n,axes:['mediation']}},{observation:{date:'2010-07-18',time:'04:38',zone:b.zone}}];
 let groups=0,records=0;
 for(const opts of scenarios){const {x,raw}=checked(build(opts));assert.deepEqual(x.joint,raw.joint);
  const ids=new Set(),cover={supported:0,excluded:0,unresolved:0};for(const g of x.explanationGroups){let elapsed=0;for(const id of g.segmentIds){assert.ok(!ids.has(id));ids.add(id);const z=x.segments.find(r=>r.id===id),row=raw.rows[Number(id.replace('segment-',''))-1];assert.deepEqual(z.interval,row.interval);assert.deepEqual(g.blocking,z.blocking);assert.deepEqual(g.withheld,z.withheld);for(const v of z.records){assert.equal(v.state,row[v.feature].state);records++;}elapsed+=z.interval.elapsedMs;}assert.equal(elapsed,g.elapsedMs);cover[g.state]+=elapsed;groups++;}
  assert.equal(ids.size,x.segments.length);assert.deepEqual(cover,x.joint);
 }
 console.log({scenarios:scenarios.length,groups,records});assert.ok(groups>=12&&records>=48);
});
