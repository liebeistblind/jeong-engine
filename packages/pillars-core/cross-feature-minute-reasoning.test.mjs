import test from 'node:test';import assert from 'node:assert/strict';
import {prepareRecordedMinutePatternTiming as timing} from './pattern-recorded-minute-timing.mjs';
import {preparePatternNamingDirection as naming} from './pattern-naming-direction.mjs';
import {compareFortuneNamingMinute as compare} from './cross-feature-minute-reasoning.mjs';
const b={birthDate:'1991-10-13',birthTime:'00:10',zone:'Asia/Seoul',dayRule:'midnight'},o={date:'2010-07-18',time:'04:38',zone:b.zone},opt={direction:'forward'},profile='ordered-roots-base';
const q={from:'eating-god',to:'direct-wealth',mode:'direct',requireReserve:'ignore',externalRoots:false,level:'daeun',slot:'visible',match:'source',relation:'same-phase',axes:['thermal']};
const parts=[{kind:'given',onsets:['tʃ'],meaning:{label:'Fire image',phase:'Fire'}}];
const n={from:q.from,to:q.to,mode:q.mode,requireReserve:q.requireReserve,externalRoots:false,channel:'meaning',occurrence:0,match:'source',relation:'generates',axes:['structure']};
const bind=(p,requirements,profileId=profile)=>{const request={profile:profileId,requirements};return {result:p.query(request),request};};
test('Fortune period change and naming hypothesis compare on the same absolute minute without altering either feature',()=>{
 const t=bind(timing(b,o,opt),[q]),m=bind(naming(b,parts),[n]),r=compare({timing:t,naming:m});assert.equal(r.status,'checked-fortune-naming-minute-comparison',r.reason);
 assert.deepEqual(r.timingCoverage,{supported:30126,excluded:29874,unresolved:0});assert.deepEqual(r.namingCoverage,{supported:60000,excluded:0,unresolved:0});assert.deepEqual(r.joint,r.timingCoverage);
 assert.deepEqual(r.rows.map(v=>[v.interval.elapsedMs,v.timing.state,v.naming.state,v.state]),[[30126,'supported','supported','supported'],[29874,'excluded','supported','excluded']]);assert.equal(r.selectedBirthSecond,null);assert.equal(r.personIdentityAsserted,false);
 const no=compare({timing:t,naming:bind(naming(b,parts),[{...n,axes:['mediation']}])});assert.equal(no.joint.unresolved,30126);assert.equal(no.joint.excluded,29874);assert.equal(no.joint.supported,0);
 console.log({positive:r.joint,withheld:no.joint});
});
test('reject different UTC minute, profile, unknown candidate count, and forged result',()=>{
 const t=bind(timing(b,o,opt),[q]),m=bind(naming(b,parts),[n]);
 assert.equal(compare({timing:t,naming:bind(naming({...b,birthDate:'1992-10-13'},parts),[n])}).reason,'same-absolute-birth-minute-required');
 assert.equal(compare({timing:t,naming:bind(naming(b,parts),[n],'principal-emphasis')}).reason,'same-explicit-strength-profile-required');
 assert.equal(compare({timing:t,naming:bind(naming({...b,birthTime:''},parts),[n])}).status,'withheld');
 assert.equal(compare({timing:{...t,result:structuredClone(t.result)},naming:m}).status,'withheld');
 const old=compare({timing:t,naming:m});m.result.rows[0].state='excluded';assert.deepEqual(compare({timing:t,naming:m}),old);
});
test('same UTC minute with different physical day/hour convention is not a join',()=>{
 const a={...b,birthTime:'23:55'},t=bind(timing(a,o,opt),[q]),m=bind(naming({...a,dayRule:'late-rat'},parts),[n]);
 const result=compare({timing:t,naming:m});assert.equal(result.reason,'same-whole-chart-on-every-birth-offset-required');
});
test('independent millisecond oracle checks both partition boundaries and no incompatible time is dropped',()=>{
 const t=bind(timing(b,o,opt),[q]),p=naming(b,[...parts,{kind:'family',onsets:['m'],meaning:{label:'Earth image',phase:'Earth'}}]);
 const queries=[[n],[{...n,axes:['mediation']}],[{...n,channel:'sound',relation:'generates'}, {...n,channel:'sound',relation:'generated-by',axes:['thermal']}]];
 let offsets=0;
 for(const qs of queries){const m=bind(p,qs),r=compare({timing:t,naming:m});assert.equal(r.status,'checked-fortune-naming-minute-comparison',r.reason);
  const start=Date.parse(r.rows[0].interval.startUtc),counts={supported:0,excluded:0,unresolved:0};for(let i=0;i<60000;i++){
   const when=start+i,tx=t.result.rows.find(v=>when>=Date.parse(v.startUtc)&&when<Date.parse(v.endExclusiveUtc)),ny=m.result.rows.find(v=>v.intervals.some(z=>when>=Date.parse(z.startUtc)&&when<Date.parse(z.endExclusiveUtc))),z=r.rows.find(v=>when>=Date.parse(v.interval.startUtc)&&when<Date.parse(v.interval.endExclusiveUtc));
   assert.equal(tx.signature,ny.signature);assert.equal(z.signature,tx.signature);const s=tx.state==='excluded'||ny.state==='excluded'?'excluded':tx.state==='supported'&&ny.state==='supported'?'supported':'unresolved';assert.equal(z.state,s);counts[s]++;offsets++;
  }assert.deepEqual(r.joint,counts);assert.equal(Object.values(counts).reduce((n,v)=>n+v,0),60000);
 }
 assert.equal(offsets,180000);console.log({offsets});
});
