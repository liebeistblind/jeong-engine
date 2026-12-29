import test from 'node:test';import assert from 'node:assert/strict';
import {readPatternEvidenceIR as ir} from './pattern-evidence-ir.mjs';
import {prepareRecordedMinutePatternTiming as timing} from './pattern-recorded-minute-timing.mjs';
import {prepareUnknownClockPatternTiming as unknown} from './pattern-unknown-clock-timing.mjs';
import {preparePatternRelationshipDirection as pair} from './pattern-relationship-direction.mjs';
import {preparePatternNamingDirection as naming} from './pattern-naming-direction.mjs';
import {prepareCanonicalPatternBooking as booking} from './pattern-booking-canonical.mjs';
const base={zone:'Asia/Seoul',dayRule:'midnight'},A={...base,birthDate:'1991-10-13',birthTime:'00:10',daeunDirection:'forward'},B={...base,birthDate:'1994-04-05',birthTime:'09:31'},profile='ordered-roots-base',q={from:'eating-god',to:'direct-wealth',mode:'direct',requireReserve:'any-allocation',externalRoots:false,level:'daeun',slot:'visible',match:'source',relation:'same-phase',axes:['thermal']};
const edge={zone:'Asia/Seoul',date:'2000-07-17',time:'18:26'};
function check(x,source){assert.equal(x.status,'checked-pattern-evidence-ir',x.reason);assert.equal(x.schema,'jeong-pattern-evidence-ir@1');assert.equal(x.source,source);assert.equal(x.profile,profile);assert.equal(x.actualEventEffect,'not-established');assert.equal(x.selectedBirthSecond,null);assert.equal(x.countsAreProbabilities,false);}
test('canonical timing and relationship traces distinguish birth intervals and actual owner slots',()=>{
 const r=timing(A,edge,{direction:'forward'}).query({profile,requirements:[q]}),row=r.rows.find(x=>x.state==='supported'),req={sliceId:row.sliceId,signature:row.signature,profile,state:row.state},x=ir('timing-recorded',r,req);check(x,'timing-recorded');
 assert.equal(x.scope.interval.kind,'birth-time');assert.equal(x.scope.interval.elapsedMs,29874);assert.equal(x.records[0].incoming.stem,'Gi');assert.equal(x.records[0].incoming.kind,'period-physical-slot');
 r.rows[1].parts[0].incoming.stem='forged';assert.deepEqual(ir('timing-recorded',r,req),x);assert.equal(ir('timing-recorded',structuredClone(r),req).status,'withheld');
 const u=unknown({...A,birthTime:''},edge,{direction:'forward'}).query({profile,requirements:[q]}),ur=u.rows.find(x=>x.state==='unresolved'),y=ir('timing-unknown',u,{signature:ur.signature,profile,state:ur.state});check(y,'timing-unknown');assert.equal(y.scope.interval,null);assert.equal(y.records[0].incoming.coverage,'withheld');
 const {level,...rest}=q,p=pair(A,B).query({profile,requirements:[{...rest,recipient:'A',position:'month',relation:'generates',axes:['structure']}]}),p0=p.rows.find(x=>x.state==='supported'),z=ir('relationship',p,{a:p0.a,b:p0.b,profile,state:p0.state});check(z,'relationship');assert.deepEqual(z.charts.map(c=>c.intervals[0].elapsedMs),[60000,51806]);assert.equal(z.records[0].incoming.kind,'counterpart-physical-slot');assert.equal(z.records[0].incoming.owner,'B');assert.equal(z.records[0].natal.owner,'A');assert.equal(z.records[0].incoming.physicalWitness,'B/month/stem');
});
test('symbolic names remain separate and no physical stem is invented',()=>{
 const {level,slot,...rest}=q,parts=[{kind:'given',onsets:['tʃ'],meaning:{label:'Earth',phase:'Earth'}}],n=naming(A,parts).query({profile,requirements:[{...rest,channel:'meaning',occurrence:0}]}),r=n.rows[0],x=ir('naming',n,{profile,signature:r.signature,state:r.state});check(x,'naming');
 assert.equal(x.scope.kind,'symbolic-name-hypotheses');assert.equal(x.records[0].kind,'symbolic-name-occurrence');assert.deepEqual(x.records[0].alternatives.map(a=>[a.hypotheticalStem,a.state,a.physicalStem]),[['Mu','excluded',false],['Gi','supported',false]]);
 assert.equal(x.state,'unresolved');assert.equal(ir('relationship',n,{profile,signature:r.signature,state:r.state}).status,'withheld');
});
test('booking witness and cross-booking cohort have distinct interval meanings',()=>{
 const m=booking(A,{start:'2000-07-17',end:'2000-07-18',zone:'Asia/Seoul',time:'17:30',windowEnd:'19:00'}),r=m.query(0,[q],{profile,inspectOffset:30000}),req={signature:r.hypotheticalWitness.signature,offsetMs:30000,alternative:null},x=ir('booking-witness',r,req);check(x,'booking-witness');assert.equal(x.scope.kind,'explicit-hypothetical-birth-offset');assert.equal(x.scope.joint.lowerMs,2024874);assert.equal(x.records.length,2);assert.ok(x.records.every(r=>r.interval.kind==='occupied-time'));assert.equal(x.records.reduce((n,r)=>n+r.interval.elapsedMs,0),5400000);
 const c=m.queryAcross([0,1].map(index=>({index,conditions:[q],minimumMs:45*60000})),{profile}),cr=c.cohorts[1],z=ir('booking-cohort',c,{signature:cr.signature,startOffsetMs:cr.startOffsetMs,endOffsetExclusiveMs:cr.endOffsetExclusiveMs,state:cr.state});check(z,'booking-cohort');assert.equal(z.scope.kind,'same-birth-offset-cohort');assert.equal(z.scope.startOffsetMs,35592);assert.equal(z.scope.endOffsetExclusiveMs,60000);assert.equal(z.records.length,0);assert.equal(z.state,'supported');
 assert.equal(ir('booking-witness',c,req).status,'withheld');assert.equal(ir('unknown',r,req).status,'withheld');
});
