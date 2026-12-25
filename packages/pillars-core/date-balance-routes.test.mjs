import test from 'node:test';
import assert from 'node:assert/strict';
import {reviewCandidateDates,compareReviewedDateEvidence} from './date-review.mjs';
const birth={birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul'};
const levels=['daeun','seun','wolun','ilun'];
function read(b,opts){
 const r=reviewCandidateDates(b,opts);
 const result=r.rows[0].balanceWindow,dict=r.balanceEvidence;
 function expand(w){
  if(w?.status!=='compared')return w;
  return {...w,slices:w.slices.map(s=>{
   const periodEvidence=Object.fromEntries(levels.map((l,i)=>[l,dict.periods[s.periodRefs[i]]]));
   return {...s,periods:Object.fromEntries(levels.map(l=>[l,periodEvidence[l].pillar])),periodEvidence,routes:s.routeRefs.map(i=>{const {sourcePairRefs,...route}=dict.routes[i];return {...route,sourcePairs:sourcePairRefs.map(j=>dict.pairs[j])};})};
  })};
 }
 return {r,dict,result,expand,x:expand(result)};
}
function verify(w){
 assert.equal(w.status,'compared');assert.equal(w.slices.reduce((n,s)=>n+s.elapsedMs,0),w.elapsedMs);
 assert.ok(w.slices.slice(1).every((s,i)=>s.startUtc===w.slices[i].endExclusiveUtc));
 assert.ok(w.routes.every(r=>Object.values(r.durations).reduce((n,v)=>n+v,0)===w.elapsedMs));
}
const book=(start,zone,time,windowEnd,extra={})=>({start,end:start,zone,time,windowEnd,...extra});
test('Ipchun and actual midnight boundaries stay independent and occupy the exact half-open interval',()=>{
 const {x}=read(birth,book('2024-02-03','Asia/Seoul','23:00','18:00',{endDayOffset:1}));
 assert.equal(x.elapsedMs,19*3600000);assert.deepEqual(x.slices.map(s=>s.periods),[
  {daeun:null,seun:'Gye Myo',wolun:'Eul Chuk',ilun:'Jeong Yu'},
  {daeun:null,seun:'Gye Myo',wolun:'Eul Chuk',ilun:'Mu Sul'},
  {daeun:null,seun:'Gap Jin',wolun:'Byeong In',ilun:'Mu Sul'}]);
 assert.equal(x.slices[2].startUtc,'2024-02-04T08:26:49.630Z');verify(x);
});
test('the real repeated-clock alternatives retain their own elapsed evidence, no selection or aggregate',()=>{
 const {r,result,expand}=read(birth,book('2010-11-07','America/St_Johns','00:00','00:05',{minimumMinutes:10}));
 assert.equal(result.selected,null);assert.deepEqual(result.alternatives.map(a=>[a.id,a.elapsedMs]),[['earlier-fixed',3900000],['later-fixed',300000]]);
 const [early,late]=result.alternatives.map(a=>expand(a.window));verify(early);verify(late);
 assert.deepEqual(early.slices.map(s=>s.periods.ilun),['Sin Yu','Gyeong Sin','Sin Yu']);assert.deepEqual(early.slices.map(s=>s.elapsedMs),[60000,3540000,300000]);
 const peer=w=>w.routes.find(r=>r.id==='peer-expression');
 assert.deepEqual(peer(early).durations,{withheld:360000,'completes-checked-absence':3540000});assert.deepEqual(peer(late).durations,{withheld:300000});
 assert.equal(early.slices[0].periodRefs[3],early.slices[2].periodRefs[3]);
 assert.deepEqual(r.rows[0].repeatedWindowPairs.map(p=>p.durationCheck.status),['meets-minimum','below-minimum']);
});
test('readiness exclusion leaves the other clock independent and is not a negative observation',()=>{
 const {result,expand}=read(birth,book('2010-11-07','America/St_Johns','00:00','00:05',{readyFrom:'2010-11-07',readyTime:'00:00',readyFold:'later'}));
 assert.deepEqual(result.alternatives.map(a=>[a.id,a.status,a.elapsedMs]),[['earlier-fixed','excluded-before-ready',3900000],['later-fixed','calendar-checked',300000]]);
 assert.equal(result.alternatives[0].window,null);verify(expand(result.alternatives[1].window));
});
test('a conditionally recorded birth minute cannot assign personal Daeun to actual elapsed slices',()=>{
 const b={birthDate:'1994-03-09',birthTime:'10:10',zone:'Asia/Seoul',daeunDirection:'reverse'};
 const {r,x}=read(b,book('2015-04-06','Asia/Seoul','14:54','14:55'));
 assert.equal(r.rows[0].personalDaeunWindow.minuteSensitivity.occupiedMayDiffer,true);
 assert.deepEqual(r.rows[0].personalDaeunWindow.spans.map(s=>s.elapsedMs),[41317,18683]);
 assert.equal(x.daeunStatus,'birth-minute-conditional');assert.ok(x.slices.every(s=>s.periods.daeun===null));verify(x);
 const stable=read(b,book('2015-04-06','Asia/Seoul','18:00','18:01')).x;
 assert.equal(stable.daeunStatus,'checked');assert.ok(stable.slices.every(s=>s.periods.daeun==='Gap Ja'));verify(stable);
});
test('withheld solar layers or unknown Day Stem do not become checked absence',()=>{
 const old=read(birth,book('1901-02-03','UTC','12:00','13:00')).x;
 assert.deepEqual(old.withheldCalendar,['seun','wolun']);assert.equal(old.slices[0].periods.ilun,'Im Ja');verify(old);
 const unknown=read({...birth,birthTime:'',dayRule:'late-rat'},book('2024-02-03','Asia/Seoul','23:00','18:00',{endDayOffset:1})).x;
 assert.ok(unknown.slices.every(s=>s.routes.every(r=>r.state==='withheld'&&r.sourcePairs.length===0)));verify(unknown);
});
test('date review owns one dictionary for separate booking rows, schedule-only and point-only unchanged',()=>{
 const opts={...book('2024-02-03','Asia/Seoul','23:00','18:00',{endDayOffset:1}),end:'2024-02-04'};
 const {r,dict,expand}=read(birth,opts);
 for(const row of r.rows)verify(expand(row.balanceWindow));
 assert.ok(dict.periods.length<r.rows.flatMap(row=>row.balanceWindow.slices.flatMap(s=>s.periodRefs)).length);
 assert.ok(dict.routes.length<r.rows.flatMap(row=>row.balanceWindow.slices.flatMap(s=>s.routeRefs)).length);
 assert.ok(dict.pairs.length<dict.routes.reduce((n,r)=>n+r.sourcePairRefs.length,0));
 const c=compareReviewedDateEvidence(r,'2024-02-03','2024-02-04');
 for(const [side,row] of [['first',r.rows[0]],['second',r.rows[1]]]){
  const actual=expand(row.balanceWindow).slices.map(s=>({startUtc:s.startUtc,endExclusiveUtc:s.endExclusiveUtc,elapsedMs:s.elapsedMs,pillars:Object.fromEntries(levels.slice(1).map(l=>[l,s.periods[l]]))}));
  assert.deepEqual(actual,c.concurrentWindowPeriods[side].slices.map(({startUtc,endExclusiveUtc,elapsedMs,pillars})=>({startUtc,endExclusiveUtc,elapsedMs,pillars})));
 }
 assert.equal(reviewCandidateDates(null,opts).balanceEvidence,undefined);
 assert.equal(reviewCandidateDates(birth,{start:opts.start,end:opts.end,zone:opts.zone}).balanceEvidence,undefined);
});
