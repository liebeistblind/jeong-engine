import test from 'node:test';import assert from 'node:assert/strict';
import {daeunPeriodAtInstant,chart,prepareRecordedMinuteDaeunOccupiedDomain as prepare,natalRecordedMinuteDomainFor as natal,recordedMinuteDaeunObservationDomainFor as observation,solarTimingAtInstant} from './index.mjs';
import {exactDaeunElapsedClock,exactDaeunOrderAt,modeledDaeunCalendarWindow,modeledDaeunCoverageEdge} from './daeun-windows.mjs';
import {currentDaeun} from './current-calendar-periods.mjs';
import {checkedDateDaeunWindow} from './date-daeun-window.mjs';
const DAY=86400000,YEAR=365.2425*DAY,stems='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' '),branches='Ja Chuk In Myo Jin Sa O Mi Sin Yu Sul Hae'.split(' '),mod=(a,n)=>((a%n)+n)%n,iso=t=>new Date(t).toISOString(),parse=Date.parse;
const stable={birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul',dayRule:'midnight'},split={...stable,birthDate:'1994-04-05',birthTime:'09:31'};
function directionFor(n,mode,sex){return mode==='birth-rule'?(stems.indexOf(n.pillars.year.stem)%2===0)===(sex==='male')?'forward':'reverse':mode;}
function termFor(n,d){const w=solarTimingAtInstant(parse(n.startUtc)).wolun;return parse(d==='forward'?w.endExclusiveUtc:w.startUtc);}
function raw(n,d,at,t,term){
 if(!d)return ['withheld',null,null];if(t>at)return ['before-birth',null,null];
 const age=(at-t)/YEAR,first=Math.abs(term-t)/DAY/3;if(age<first)return ['before-first',null,null];if(age>=first+100)return ['after-coverage',null,null];
 let rank=0;for(let i=0;i<10;i++)if(age>=first+10*i)rank++;
 const step=d==='forward'?rank:-rank,month=n.pillars.month,stem=stems[mod(stems.indexOf(month.stem)+step,10)],branch=branches[mod(branches.indexOf(month.branch)+step,12)];return ['active',rank,stem+' '+branch];
}
function exact(n,d,at,t,term){
 if(!d||at<t)return {state:raw(n,d,at,t,term),equality:false};
 const unit=BigInt(3*DAY),year=BigInt(YEAR),distance=BigInt(Math.abs(term-t)),age=BigInt(at-t)*unit;
 let rank=0,equality=false;for(let i=0;i<=10;i++){const bound=(distance+BigInt(10*i)*unit)*year;if(age===bound)equality=true;if(age>=bound)rank++;}
 if(rank===0)return {state:['before-first',null,null],equality};if(rank===11)return {state:['after-coverage',null,null],equality};
 const step=d==='forward'?rank:-rank,month=n.pillars.month;return {state:['active',rank,stems[mod(stems.indexOf(month.stem)+step,10)]+' '+branches[mod(branches.indexOf(month.branch)+step,12)]],equality};
}
function edge(b,mode,row=0,order=1){const n=natal(b).rows[row],t=parse(n.startUtc)+Math.floor(n.elapsedMs/2),d=directionFor(n,mode,b.daeunSex),term=termFor(n,d),age=Math.abs(term-t)/(3*DAY)+10*(order-1);let elapsed=Math.ceil(age*YEAR);while((elapsed-1)/YEAR>=age)elapsed--;while(elapsed/YEAR<age)elapsed++;return t+elapsed;}
function fixture(b,mode,start,end,step=1){
 const nd=natal(b),d=prepare(b,iso(start),iso(end),{direction:mode});assert.equal(d.status,'prepared-recorded-minute-daeun-occupied-domain');assert.equal(d.birthElapsedMs,60000);assert.equal(d.selectedBirthSecond,null);assert.equal(d.elapsedMs,end-start);
 const actualStart=observation(b,iso(start),{direction:mode}),actualEnd=observation(b,iso(end-1),{direction:mode});assert.equal(actualStart.status,'checked-recorded-minute-daeun-observation-domain');assert.equal(actualEnd.status,actualStart.status);
 const origin=parse(nd.startUtc),domain=nd.rows.map(n=>({n,lo:parse(n.startUtc),hi:parse(n.endExclusiveUtc),dir:directionFor(n,mode,b.daeunSex)})).map(n=>({...n,term:n.dir?termFor(n.n,n.dir):null}));
 const views=[actualStart,actualEnd].map(v=>v.rows.map(x=>({...x,lo:parse(x.startUtc),hi:parse(x.endExclusiveUtc)})));
 let checked=0,splitPaths=0,spanChecks=0,edgeChecks=0,rationalDisagreements=0;const disagreementExamples=[];const edgeValues=new Set();
 for(let offset=0;offset<60000;offset+=step){
  const t=origin+offset,n=domain.find(x=>t>=x.lo&&t<x.hi),p=d.pathAt(offset);assert.equal(p.status,'checked-recorded-minute-occupied-path');assert.equal(p.signature,n.n.signature);assert.equal(p.direction,n.dir||null);assert.equal(p.selectedBirthSecond,null);assert.equal(p.countsAreProbabilities,false);assert.equal(p.elapsedMs,end-start);assert.ok(p.spans.length);
  let cursor=start,prior=null;
  for(const s of p.spans){assert.equal(s.startMs,cursor);assert.ok(s.endExclusiveMs>s.startMs);assert.equal(s.elapsedMs,s.endExclusiveMs-s.startMs);const state=[s.status,s.order,s.pillar];assert.notDeepEqual(state,prior);for(const at of [s.startMs,Math.floor((s.startMs+s.endExclusiveMs-1)/2),s.endExclusiveMs-1]){const rational=exact(n.n,n.dir,at,t,n.term);assert.deepEqual(rational.state,state,JSON.stringify({offset,at,t,term:n.term,direction:n.dir}));spanChecks++;const legacy=raw(n.n,n.dir,at,t,n.term);if(JSON.stringify(legacy)!==JSON.stringify(state)){assert.ok(rational.equality,'non-boundary disagreement');rationalDisagreements++;if(disagreementExamples.length<4)disagreementExamples.push({offset,at,t,term:n.term,legacy,rational:state});}}
   if(cursor>start){assert.deepEqual(exact(n.n,n.dir,cursor-1,t,n.term).state,prior);edgeChecks++;edgeValues.add(cursor);}
   prior=state;cursor=s.endExclusiveMs;
  }
  assert.equal(cursor,end);if(p.spans.length>1)splitPaths++;
  for(const [i,v] of views.entries()){const x=v.find(r=>r.lo<=t&&t<r.hi),y=i?p.spans.at(-1):p.spans[0];assert.deepEqual([y.status,y.order,y.pillar],[x.daeun.status,x.daeun.order,x.daeun.pillar?.pillar??null]);}
  checked++;
 }
 return {checked,splitPaths,spanChecks,edgeChecks,edgeTypes:edgeValues.size,natalRows:domain.length,rationalDisagreements,disagreementExamples};
}
test('rational physical occupied paths preserve every birth millisecond, exact state and observed endpoints',()=>{
 const e1=edge(stable,'forward'),e2=edge(stable,'reverse',0,2),hour=3600000;
 const results=[fixture(stable,'forward',e1-2*hour,e1+2*hour),fixture(stable,'reverse',e2-2*hour,e2+2*hour),fixture(split,'forward',parse('1994-04-05T00:00:00.000Z'),parse('1994-04-05T04:00:00.000Z'))];
 assert.ok(results.every(r=>r.checked===60000&&r.splitPaths>0&&r.edgeChecks>0));assert.ok(results.some(r=>r.rationalDisagreements>0));assert.equal(results[2].natalRows,2);console.log(JSON.stringify({actual:results,checked:results.reduce((a,b)=>a+b.checked,0),spanChecks:results.reduce((a,b)=>a+b.spanChecks,0)}));
});
test('unknown direction, unsupported clock, invalid window and detached mutable data fail closed without selecting a birth instant',()=>{
 const a=parse('2024-01-01T00:00:00.000Z'),d=prepare(stable,iso(a),iso(a+DAY),{direction:''});assert.equal(d.pathAt(59999).spans[0].status,'withheld');assert.equal(d.pathAt(60000).status,'withheld');assert.equal(d.pathAt(-1).status,'withheld');assert.equal(d.pathAt(1.5).status,'withheld');
 const p=d.pathAt(100);p.spans[0].status='active';assert.equal(d.pathAt(100).spans[0].status,'withheld');
 for(const args of [[{...stable,birthTime:''},iso(a),iso(a+DAY),{direction:'forward'}],[stable,iso(a),iso(a+DAY*3),{direction:'forward'}],[stable,iso(a),iso(a),{direction:'forward'}],[stable,iso(a),iso(a+DAY),{direction:'birth-rule'}]])assert.equal(prepare(...args).status,'withheld');
 const r=fixture({...split,daeunSex:'female'},'birth-rule',a,a+DAY,997);assert.ok(r.checked>0);
});

test('integer threshold proof across all 11 exact edges on 8000 independent term distances',()=>{
 const divisor=259200000n,year=31556952000n,decade=Number(10n*year);let count=0,equalities=0;
 for(let i=0;i<8000;i++){const born=Date.UTC(1901+(i%199),i%12,1)+((i*7919)%86400000),distance=i===0?0:(i*104729*200)%2592000000,term=born+(i%2?distance:-distance),c=exactDaeunElapsedClock(born,term);assert.ok(c);assert.equal(c.decadeMs,decade);assert.equal(c.coverageEndMs-c.firstStartMs,10*decade);
  for(let k=0;k<=10;k++){const edge=c.firstStartMs+k*decade,n=(BigInt(distance)+BigInt(k*10)*divisor)*year;
   assert.ok(BigInt(edge-1-born)*divisor<n);assert.ok(BigInt(edge-born)*divisor>=n);
   assert.equal(exactDaeunOrderAt(c,edge),k+1);assert.equal(exactDaeunOrderAt(c,edge-1),edge===born?-1:k);
   if(BigInt(edge-born)*divisor===n)equalities++;
   count++;
  }
  assert.equal(exactDaeunOrderAt({...c},c.firstStartMs),null);assert.equal(exactDaeunOrderAt(c,1.5),null);
 }
 assert.equal(count,88000);assert.ok(equalities);assert.equal(exactDaeunElapsedClock(1.5,0),null);assert.equal(exactDaeunElapsedClock(0,0,11),null);console.log({integerEdges:count,equalities});
});
test('actual historical term-distance equality makes all physical and calendar APIs agree',()=>{
 const input={...stable,daeunDirection:'forward'},reading=chart(input),t=763953001006,term=765505911806,edge=953016008629;
 assert.equal(Date.parse(reading.daeun.boundary.utc),term);
 const first=Math.abs(term-t)/DAY/3,layer={...reading.daeun,firstAgeYears:first,periods:reading.daeun.periods.map((p,i)=>({...p,startsAtAgeYears:first+10*i}))},clock={...reading.birthClock,utc:iso(t)};
 assert.equal((BigInt(edge)-BigInt(t))*259200000n,BigInt(term-t)*31556952000n);
 const n=daeunPeriodAtInstant(layer,t,edge);assert.equal(n.status,'active');assert.equal(n.order,1);
 assert.equal(daeunPeriodAtInstant(layer,t,edge-1).status,'before-first');
 assert.equal(modeledDaeunCoverageEdge(daeunPeriodAtInstant(layer,t,edge-1),t,term).utc,iso(edge));
 assert.equal(modeledDaeunCalendarWindow(n,t,term).startUtc,iso(edge));
 assert.equal(currentDaeun(layer,clock,edge).order,1);assert.equal(currentDaeun(layer,clock,edge-1).status,'before-first');
 const w=checkedDateDaeunWindow(layer,clock,iso(edge-2),iso(edge+2));assert.equal(w.activeMs,2);assert.deepEqual(w.spans.map(s=>[s.elapsedMs,s.period.status]),[[2,'before-first'],[2,'current']]);assert.equal(w.boundaries[0].utc,iso(edge));
 const finish=checkedDateDaeunWindow(layer,clock,iso(edge-1),iso(edge));assert.equal(finish.activeMs,0);assert.equal(finish.endObservation.order,1);
});
