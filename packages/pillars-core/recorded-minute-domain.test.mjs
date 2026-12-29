import test from 'node:test';import assert from 'node:assert/strict';
import {chart,civilClockAt,natalRecordedMinuteDomainFor,solarTimingAtInstant,dayPillarReferenceAt,dayPillarReferenceFor,solarTerms,utcOptions} from './index.mjs';
const H=3600000,D=86400000,MIN=60000,anchor=Date.UTC(2000,0,7),mod=(x,n)=>((x%n)+n)%n;
const pos=['year','month','day','hour'],signature=p=>pos.map(k=>p[k].pillar).join('|');
const stems='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' '),branches='Ja Chuk In Myo Jin Sa O Mi Sin Yu Sul Hae'.split(' ');
// Independent point oracle uses astronomical year/month at each tested
// instant; the Day and Hour references are derived from the 60-pair cycle.
function oracle(input,at){
 const local=civilClockAt(at,input.zone),wall=input.birthLongitude==null?
  Date.parse(local.date+'T'+local.time+'.000Z')+mod(at,1000):at+Math.round(input.birthLongitude*240)*1000;
 const dayIndex=mod(Math.floor((wall-anchor+(input.dayRule==='late-rat'?H:0))/D),60);
 const day=dayPillarReferenceAt(dayIndex+1),branch=mod(Math.floor((wall+H)/(2*H)),12);
 const hour=dayPillarReferenceFor(stems[(dayIndex%5*2+branch)%10],branches[branch]);
 const season=solarTimingAtInstant(at);return signature({year:season.seun.pillar,month:season.wolun.pillar,day,hour});
}
test('real minute domains distinguish solar terms and mean-solar day/hour cutovers without selecting a second',()=>{
 const base={birthDate:'1994-03-18',birthTime:'00:00',zone:'Asia/Seoul',dayRule:'midnight'};
 const cases=[base,{...base,birthLongitude:134.99583333333334},{...base,birthTime:'01:00',birthLongitude:134.99583333333334},{...base,birthTime:'23:00',dayRule:'late-rat',birthLongitude:134.99583333333334},
 {birthDate:'1994-04-05',birthTime:'09:31',zone:'Asia/Seoul',dayRule:'midnight'},
 {birthDate:'1994-04-05',birthTime:'09:31',zone:'Asia/Seoul',dayRule:'midnight',birthLongitude:127.24583333333334},
 {birthDate:'1988-07-01',birthTime:'00:30',zone:'Asia/Seoul',dayRule:'midnight'},
 {birthDate:'2024-11-03',birthTime:'01:30',zone:'America/New_York',dayRule:'midnight',fold:'earlier'},
 {birthDate:'2024-11-03',birthTime:'01:30',zone:'America/New_York',dayRule:'midnight',fold:'later'}];
 let total=0,split=0,checks=0,three=0;
 for(const input of cases){
  const got=natalRecordedMinuteDomainFor(input);assert.equal(got.status,'checked-recorded-minute-domain',JSON.stringify({input,got}));assert.equal(got.elapsedMs,MIN);assert.equal(got.selectedBirthSecond,null);assert.equal(got.countsAreProbabilities,false);
  const start=Date.parse(got.startUtc);assert.equal(got.rows[0].startUtc,got.startUtc);assert.equal(got.rows.at(-1).endExclusiveUtc,got.endExclusiveUtc);assert.equal(got.rows.reduce((n,r)=>n+r.elapsedMs,0),MIN);
  assert.equal(got.rows[0].signature,signature(chart(input).pillars));let cursor=start;
  for(const row of got.rows){const lo=Date.parse(row.startUtc),hi=Date.parse(row.endExclusiveUtc);assert.equal(lo,cursor);assert.equal(hi-lo,row.elapsedMs);assert.ok(hi>lo);cursor=hi;
   for(const p of [lo,hi-1,Math.floor((lo+hi)/2)]){assert.equal(row.signature,oracle(input,p));checks++;}
   if(lo!==start)assert.notEqual(row.signature,oracle(input,lo-1));
  }
  for(let t=start;t<start+MIN;t+=1000){const r=got.rows.find(x=>Date.parse(x.startUtc)<=t&&t<Date.parse(x.endExclusiveUtc));assert.equal(r.signature,oracle(input,t));checks++;}
  if(got.rows.length>1)split++;if(got.rows.length===3)three++;total+=got.rows.length;
 }
 assert.ok(split>=4);assert.ok(three>=1);console.log({cases:cases.length,total,split,three,checks});
});
test('an unspecified repeated occurrence, gap, unknown clock or invalid input is withheld',()=>{
 const start={birthDate:'2024-11-03',birthTime:'01:30',zone:'America/New_York'};
 for(const i of [start,{birthDate:'2024-03-10',birthTime:'02:30',zone:'America/New_York'},{birthDate:'1994-03-18',zone:'Asia/Seoul'},{birthDate:'wrong',birthTime:'12:00'}])assert.equal(natalRecordedMinuteDomainFor(i).status,'withheld');
});
