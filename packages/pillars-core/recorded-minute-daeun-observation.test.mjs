import test from 'node:test';import assert from 'node:assert/strict';
import {recordedMinuteDaeunObservationDomainFor as prepare,natalRecordedMinuteDomainFor as natal,solarTimingAtInstant,civilClockAt,chart} from './index.mjs';
import {currentDaeun} from './current-calendar-periods.mjs';
const DAY=86400000,YEAR=365.2425*DAY,stems='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' '),branches='Ja Chuk In Myo Jin Sa O Mi Sin Yu Sul Hae'.split(' ');
const A={birthDate:'1994-04-05',birthTime:'09:31',zone:'Asia/Seoul',dayRule:'midnight'},B={...A,birthLongitude:127.24583333333334},stable={...A,birthDate:'1994-03-18',birthTime:'10:10'};
const iso=t=>new Date(t).toISOString(),time=x=>Date.parse(x),mod=(x,n)=>((x%n)+n)%n;
function directionFor(n,mode,sex){return mode==='birth-rule'?(stems.indexOf(n.pillars.year.stem)%2===0)===(sex==='male')?'forward':'reverse':mode;}
function termFor(n,d){const w=solarTimingAtInstant(time(n.startUtc)).wolun;return time(d==='forward'?w.endExclusiveUtc:w.startUtc);}
function raw(n,d,at,t,term){
 if(!d)return ['withheld',null,null];if(t>at)return ['before-birth',null,null];
 const age=(at-t)/YEAR,first=Math.abs(term-t)/(3*DAY);if(age<first)return ['before-first',null,null];if(age>=first+100)return ['after-coverage',null,null];
 let rank=0;for(let i=0;i<10;i++)if(age>=first+10*i)rank++;
 const step=d==='forward'?rank:-rank,month=n.pillars.month,stem=stems[mod(stems.indexOf(month.stem)+step,10)],branch=branches[mod(branches.indexOf(month.branch)+step,12)];return ['active',rank,stem+' '+branch];
}
function edgeAt(b,mode,row=0,order=1){const n=natal(b).rows[row],t=time(n.startUtc)+Math.floor(n.elapsedMs/2),d=directionFor(n,mode,b.daeunSex),term=termFor(n,d),age=Math.abs(term-t)/(3*DAY)+10*(order-1);let elapsed=Math.ceil(age*YEAR);while((elapsed-1)/YEAR>=age)elapsed--;while(elapsed/YEAR<age)elapsed++;return t+elapsed;}
function fixture(b,mode,at){
 const domain=natal(b);assert.equal(domain.status,'checked-recorded-minute-domain');
 const p=prepare(b,iso(at),{direction:mode});assert.equal(p.status,'checked-recorded-minute-daeun-observation-domain');
 assert.equal(p.selectedBirthSecond,null);assert.equal(p.countsAreProbabilities,false);assert.equal(p.elapsedMs,60000);
 let checks=0,rows=0;
 const actual=p.rows.map(x=>({...x,lo:time(x.startUtc),hi:time(x.endExclusiveUtc)})),byN=domain.rows.map(n=>({...n,lo:time(n.startUtc),hi:time(n.endExclusiveUtc),d:directionFor(n,mode,b.daeunSex),term:mode?termFor(n,directionFor(n,mode,b.daeunSex)):null}));
 for(const n of byN){let cursor=n.lo;const rr=actual.filter(x=>x.lo>=n.lo&&x.hi<=n.hi);assert.ok(rr.length);for(const r of rr){
   assert.equal(r.lo,cursor);assert.equal(r.signature,n.signature);assert.equal(r.direction,n.d||null);assert.equal(r.termUtc,n.term===null?null:iso(n.term));
   const expected=[r.daeun.status,r.daeun.order,r.daeun.pillar?.pillar??null];for(let t=r.lo;t<r.hi;t++){assert.deepEqual(raw(n,n.d,at,t,n.term),expected);checks++;}
   cursor=r.hi;rows++;
 }assert.equal(cursor,n.hi);}
 assert.equal(checks,60000);return {checks,rows,split:actual.length>domain.rows.length,natal:domain.rows.length,states:[...new Set(actual.map(x=>x.daeun.status))]};
}
test('exact Daeun observation slices preserve each natal chart, term, direction and every integer millisecond',()=>{
 const day={...stable,birthTime:'00:00',birthLongitude:134.99583333333334};
 const ipchun=solarTimingAtInstant(Date.UTC(1994,1,4,12)).seun.startUtc,c=civilClockAt(time(ipchun),'Asia/Seoul'),year={birthDate:c.date,birthTime:c.time.slice(0,5),zone:'Asia/Seoul',dayRule:'midnight',daeunSex:'male'};
 const cases=[
 [stable,'forward',edgeAt(stable,'forward',0,1)],[stable,'reverse',edgeAt(stable,'reverse',0,3)],[A,'forward',edgeAt(A,'forward',0,1)],[A,'forward',edgeAt(A,'forward',1,1)],[B,'reverse',edgeAt(B,'reverse',2,2)],[day,'forward',edgeAt(day,'forward',0,2)],
 [{birthDate:'1988-07-01',birthTime:'00:30',zone:'Asia/Seoul',dayRule:'midnight'},'forward',time('2000-01-01T00:00:00.000Z')],
 [{birthDate:'2024-11-03',birthTime:'01:30',zone:'America/New_York',dayRule:'midnight',fold:'earlier'},'reverse',time('2050-01-01T00:00:00.000Z')],
 [{birthDate:'2024-11-03',birthTime:'01:30',zone:'America/New_York',dayRule:'midnight',fold:'later'},'reverse',time('2050-01-01T00:00:00.000Z')],
 [year,'birth-rule',time('2024-01-01T00:00:00.000Z')],[{...year,daeunSex:'female'},'birth-rule',time('2024-01-01T00:00:00.000Z')],
 [A,'reverse',time(natal(A).startUtc)+35000],[A,'',time('2024-01-01T00:00:00.000Z')],[stable,'forward',edgeAt(stable,'forward',0,11)]];
 const r=cases.map(([b,d,t])=>fixture(b,d,t));assert.ok(r.filter(x=>x.split).length>=5&&r.some(x=>x.states.includes('before-birth'))&&r.some(x=>x.states.includes('after-coverage'))&&r.some(x=>x.natal===3));
 const auto=prepare(year,iso(cases[9][2]),{direction:'birth-rule'});assert.ok(new Set(auto.rows.map(x=>x.direction)).size===2);
 console.log(JSON.stringify({cases:r.length,checks:r.reduce((n,x)=>n+x.checks,0),rows:r.reduce((n,x)=>n+x.rows,0),split:r.filter(x=>x.split).length,yearDirections:[...new Set(auto.rows.map(x=>x.direction))],results:r}));
});
test('stable nominal state agrees with existing Daeun and invalid time/policy never selects a birth clock',()=>{
 const at=time('2024-01-01T00:00:00.000Z');for(const d of ['forward','reverse']){const old=chart({...stable,daeunDirection:d}),v=currentDaeun(old.daeun,old.birthClock,at),p=prepare(stable,iso(at),{direction:d});assert.equal(p.rows.length,1);const r=p.rows[0].daeun;assert.equal(r.order,v.order);assert.equal(r.pillar.pillar,v.pillar.pillar);}
 for(const n of [{...A,birthTime:''},{birthDate:'2024-11-03',birthTime:'01:30',zone:'America/New_York'},{birthDate:'2024-03-10',birthTime:'02:30',zone:'America/New_York'}])assert.equal(prepare(n,iso(at),{direction:'forward'}).status,'withheld');
 assert.equal(prepare(A,'2024-01-01',{direction:'forward'}).status,'withheld');assert.equal(prepare(A,iso(at),{direction:'birth-rule'}).status,'withheld');assert.equal(prepare(A,iso(at),{direction:'made-up'}).status,'withheld');
});
