import test from 'node:test';import assert from 'node:assert/strict';
import {prepareKnownMinuteBookingCohorts} from './index.mjs';
const zone='Asia/Seoul',birth={birthDate:'1994-03-09',birthTime:'10:10',zone,dayRule:'midnight',daeunDirection:'reverse'};
const prior=["Gap","hurting-officer-resource","daeun/branch/carryover>year/hidden/intermediate","Gye","Jeong","Chuk","Sul"],incoming=["Gap","hurting-officer-resource","daeun/branch/carryover>year/hidden/intermediate","Im","Jeong","Ja","Sul"],constant=["Gap","direct-officer-resource","year/hidden/carryover>ilun/branch/carryover","Sin","Im","Sul","Ja"];
const make=(id,time,end)=>({id,options:{start:'2015-04-06',end:'2015-04-06',zone,dayRule:'midnight',time,windowEnd:end,endDayOffset:0,minimumMinutes:1}});
const req=(id,path,minutes)=>({id,conditions:[path,constant].map(x=>({path:JSON.stringify(x),minimumMs:minutes*60000})),minimumJointMs:minutes*60000});
test('reviewed same-minute moving windows distinguish separate from common feasible cohorts',()=>{
 const v=prepareKnownMinuteBookingCohorts(birth,[make('A','15:20','16:20'),make('B','14:55','15:55')]);
 assert.equal(v.status,'prepared-known-minute-booking-cohorts');assert.deepEqual(v.windows.map(w=>w.mode),['variable','variable']);
 const q=v.query([req('A',prior,50),req('B',incoming,50)]);assert.equal(q.status,'separate-modeled-cohorts-only');assert.equal(q.commonPossible,false);assert.ok(q.results.every(x=>x.possible&&!x.every));assert.deepEqual(q.results.map(x=>x.fit),['possible','possible']);assert.equal(q.rankingAltered,false);assert.equal(q.selectedClock,null);assert.equal(q.countsAreProbabilities,false);assert.doesNotMatch(JSON.stringify(q),/privateFeasibleCohorts|privateCommonCohorts|birthOffset|birthUtc/);
 const yes=v.query([req('A',prior,5),req('B',incoming,5)]);assert.equal(yes.status,'same-recorded-minute-cohort-possible');
 assert.equal(v.query([req('A',prior,5),req('A',incoming,5)]).status,'withheld');
});
test('stable booking windows use the same recorded-minute basis without inventing a moving boundary',()=>{
 const v=prepareKnownMinuteBookingCohorts(birth,[make('A','13:00','14:00'),make('B','17:00','18:00')]);assert.deepEqual(v.windows.map(w=>w.mode),['stable','stable']);assert.ok(Object.isFrozen(v.windows[0].mechanisms));
 const q=v.query([req('A',prior,60),req('B',incoming,60)]);assert.equal(q.status,'same-recorded-minute-cohort-possible');assert.ok(q.results.every(x=>x.every&&x.sharedBounds.minMs===3600000&&x.sharedBounds.maxMs===3600000));
 const mixed=prepareKnownMinuteBookingCohorts(birth,[make('A','13:00','14:00'),make('B','15:30','16:30')]);assert.deepEqual(mixed.windows.map(w=>w.mode),['stable','variable']);assert.equal(mixed.query([req('A',prior,60),req('B',incoming,30)]).commonPossible,true);
});
test('unresolved birth or nonpositive window remains withheld',()=>{
 const specs=[make('A','13:00','14:00'),make('B','17:00','18:00')];
 assert.equal(prepareKnownMinuteBookingCohorts({...birth,birthTime:''},specs).status,'withheld');
 assert.equal(prepareKnownMinuteBookingCohorts({...birth,daeunDirection:''},specs).status,'withheld');
 assert.equal(prepareKnownMinuteBookingCohorts(birth,[specs[0],make('B','15:30','15:30')]).status,'withheld');
 assert.equal(prepareKnownMinuteBookingCohorts(birth,[specs[0],specs[0]]).status,'withheld');
});

test('second-zone endpoint constraints are not silently bypassed by the modeled comparison',()=>{
 const specs=[make('A','13:00','14:00'),make('B','17:00','18:00')];
 const restricted=specs.map(s=>({...s,options:{...s.options,viewerZone:'UTC',viewerStartFrom:'03:00',viewerStartUntil:'06:00'}}));
 assert.equal(prepareKnownMinuteBookingCohorts(birth,restricted).reason,'outside-viewer-clock-window');
 const inside=specs.map(s=>({...s,options:{...s.options,viewerZone:'UTC',viewerStartFrom:'03:00',viewerStartUntil:'10:00',viewerEndFrom:'04:00',viewerEndUntil:'10:00'}}));
 assert.equal(prepareKnownMinuteBookingCohorts(birth,inside).status,'prepared-known-minute-booking-cohorts');
});

test('actual midnight rollback separates accumulated time from uninterrupted time, retaining both reviewed windows',()=>{
 const zone='America/St_Johns',date='2010-11-07';
 const o={start:date,end:date,zone,dayRule:'midnight',time:'00:00',windowEnd:'00:05',endDayOffset:0,minimumMinutes:1,endFold:'later'};
 const a={id:'A',options:{...o,fold:'earlier'}},b={id:'B',options:{...o,fold:'later'}};
 const p=[["Gap","direct-officer-resource","ilun/branch/principal>daeun/branch/carryover","Sin","Gye","Yu","Chuk"],["Gap","direct-officer-resource","ilun/stem/visible>daeun/branch/carryover","Sin","Gye",null,"Chuk"]];
 const v=prepareKnownMinuteBookingCohorts(birth,[a,b]);assert.equal(v.status,'prepared-known-minute-booking-cohorts');assert.deepEqual(v.windows.map(w=>[w.mode,w.elapsedMs]),[['stable',3900000],['stable',300000]]);
 const query=(x,y)=>v.query([{id:'A',conditions:p.map(path=>({path:JSON.stringify(path),minimumMs:300000})),minimumJointMs:300000,minimumContinuousMs:x},{id:'B',conditions:p.map(path=>({path:JSON.stringify(path),minimumMs:300000})),minimumJointMs:300000,minimumContinuousMs:y}]);
 const ok=query(300000,300000),no=query(300001,300000);
 assert.equal(ok.status,'same-recorded-minute-cohort-possible');assert.equal(no.status,'at-least-one-window-cannot-meet-conditions');
 assert.deepEqual(ok.results.map(x=>x.sharedBounds),[{minMs:360000,maxMs:360000},{minMs:300000,maxMs:300000}]);
 assert.deepEqual(ok.results.map(x=>x.sharedContinuousBounds),[{minMs:300000,maxMs:300000},{minMs:300000,maxMs:300000}]);
 assert.equal(no.results[0].possible,false);assert.equal(no.results[1].possible,true);assert.equal(no.rankingAltered,false);
 assert.equal(query(-1,0).status,'withheld');assert.equal(query(0,301000).status,'withheld');assert.equal(query(0,0).status,'same-recorded-minute-cohort-possible');
 assert.equal(prepareKnownMinuteBookingCohorts(birth,[{...a,options:{...o,fold:''}},b]).status,'withheld');
});
test('continuous threshold uses the same feasible recorded minute for both modeled edges',()=>{
 const v=prepareKnownMinuteBookingCohorts(birth,[make('A','15:20','16:20'),make('B','14:55','15:55')]);
 const both=(m)=>v.query([req('A',prior,5),req('B',incoming,5)].map(x=>({...x,minimumContinuousMs:m*60000})));
 assert.equal(both(5).status,'same-recorded-minute-cohort-possible');
 const q=both(50);assert.equal(q.status,'separate-modeled-cohorts-only');assert.equal(q.commonPossible,false);assert.ok(q.results.every(x=>x.possible&&!x.every&&x.sharedContinuousBounds.minMs===x.sharedBounds.minMs&&x.sharedContinuousBounds.maxMs===x.sharedBounds.maxMs));
 assert.equal(q.selectedClock,null);assert.equal(q.countsAreProbabilities,false);
});

test('jointly feasible birth-minute alternatives narrow both booking ranges without replacing global bounds',()=>{
 const v=prepareKnownMinuteBookingCohorts(birth,[make('A','15:20','16:20'),make('B','14:55','15:55')]);
 const q=v.query([req('A',prior,5),req('B',incoming,5)].map(x=>({...x,minimumContinuousMs:300000})));
 assert.equal(q.commonPossible,true);assert.equal(q.commonEvery,false);
 assert.deepEqual(q.results.map(x=>x.sharedBounds),[{minMs:0,maxMs:3600000},{minMs:0,maxMs:3600000}]);
 const expected=[{minMs:300066,maxMs:1799918},{minMs:300082,maxMs:1799934}];
 assert.deepEqual(q.results.map(x=>x.commonBounds.sharedBounds),expected);
 assert.deepEqual(q.results.map(x=>x.commonBounds.sharedContinuousBounds),expected);
 assert.deepEqual(q.results.map(x=>x.commonBounds.individualBounds[1]),[{minMs:3600000,maxMs:3600000},{minMs:3600000,maxMs:3600000}]);
 const no=v.query([req('A',prior,30),req('B',incoming,30)]);
 assert.equal(no.commonPossible,false);assert.equal(no.commonEvery,false);assert.ok(no.results.every(x=>x.possible&&x.commonBounds===null));
 const stable=prepareKnownMinuteBookingCohorts(birth,[make('A','13:00','14:00'),make('B','17:00','18:00')]).query([req('A',prior,60),req('B',incoming,60)]);
 assert.equal(stable.commonEvery,true);assert.ok(stable.results.every(x=>x.commonBounds.sharedBounds.minMs===3600000&&x.commonBounds.sharedContinuousBounds.maxMs===3600000));
 assert.doesNotMatch(JSON.stringify(q),/privateFeasibleCohorts|privateCommonCohorts|birthOffset|birthUtc|summarizeCommon/);
 assert.equal(q.rankingAltered,false);assert.equal(q.selectedClock,null);
});
test('forward-order cohort restriction agrees with independently enumerated window extrema',()=>{
 const b={...birth,birthTime:'02:15',daeunDirection:'forward'},d='2023-04-14';
 const spec=(id,time,windowEnd)=>({id,options:{start:d,end:d,zone,dayRule:'midnight',time,windowEnd,endDayOffset:0,minimumMinutes:1}});
 const v=prepareKnownMinuteBookingCohorts(b,[spec('A','23:30','23:59'),spec('B','23:35','23:59')]);assert.equal(v.status,'prepared-known-minute-booking-cohorts');
 const paths=v.windows.map((w,i)=>Object.values(w.mechanisms).flat().filter(p=>p.positions.split('>').some((slot,j)=>slot.startsWith('daeun/branch')&&(j?p.toBranch:p.fromBranch)===(i?'O':'Sa'))).slice(0,2).map(p=>p.key));
 const q=v.query(['A','B'].map((id,i)=>({id,conditions:paths[i].map(path=>({path,minimumMs:60000})),minimumJointMs:60000,minimumContinuousMs:60000})));
 assert.equal(q.commonPossible,true);assert.equal(q.commonEvery,false);
 assert.deepEqual(q.results.map(x=>x.commonBounds.sharedBounds),[{minMs:60085,maxMs:1679913},{minMs:60087,maxMs:1440000}]);
 assert.deepEqual(q.results.map(x=>x.commonBounds.sharedContinuousBounds),q.results.map(x=>x.commonBounds.sharedBounds));
});

test('other-booking bounds isolate an excluded own duration from an empty other-model domain',()=>{
 const a=make('A','15:20','16:20'),b=make('B','14:55','15:55'),c=make('C','13:00','14:00');
 const v=prepareKnownMinuteBookingCohorts(birth,[a,b,c]);
 const no=v.query([req('A',prior,50),req('B',incoming,50),req('C',prior,60)]);
 assert.equal(no.status,'separate-modeled-cohorts-only');
 assert.ok(no.results.every(r=>r.possible&&r.commonBounds===null));
 assert.deepEqual(no.results.map(r=>r.otherWindowsBounds?.sharedBounds??null),[{minMs:0,maxMs:0},{minMs:0,maxMs:0},null]);
 assert.deepEqual(no.results.map(r=>r.otherWindowsBounds?.sharedContinuousBounds??null),[{minMs:0,maxMs:0},{minMs:0,maxMs:0},null]);
 const yes=v.query([req('A',prior,5),req('B',incoming,5),req('C',prior,60)]);
 assert.equal(yes.commonPossible,true);assert.equal(yes.commonEvery,false);
 assert.deepEqual(yes.results.map(r=>r.otherWindowsBounds.sharedBounds),[{minMs:0,maxMs:1799918},{minMs:0,maxMs:1799934},{minMs:3600000,maxMs:3600000}]);
 assert.equal(yes.results[0].commonBounds.sharedBounds.minMs,300066);
 assert.equal(yes.results[1].commonBounds.sharedBounds.minMs,300082);
 assert.equal(yes.rankingAltered,false);assert.equal(yes.selectedClock,null);
 assert.doesNotMatch(JSON.stringify(yes),/privateFeasibleCohorts|privateCommonCohorts|birthOffset|birthUtc|summarizeCommon/);
});

test('conditional-only booking ranges keep cumulative six minutes distinct from five continuous minutes',()=>{
 const o={start:'2010-11-07',end:'2010-11-07',zone:'America/St_Johns',dayRule:'midnight',time:'00:00',windowEnd:'00:05',endDayOffset:0,minimumMinutes:1,endFold:'later'};
 const paths=[["Gap","direct-officer-resource","ilun/branch/principal>daeun/branch/carryover","Sin","Gye","Yu","Chuk"],["Gap","direct-officer-resource","ilun/stem/visible>daeun/branch/carryover","Sin","Gye",null,"Chuk"]];
 const v=prepareKnownMinuteBookingCohorts(birth,[{id:'A',options:{...o,fold:'earlier'}},{id:'B',options:{...o,fold:'later'}}]);
 const q=v.query(['A','B'].map((id,i)=>({id,conditions:paths.map(path=>({path:JSON.stringify(path),minimumMs:300000})),minimumJointMs:300000,minimumContinuousMs:i?300000:300001})));
 assert.equal(q.status,'at-least-one-window-cannot-meet-conditions');
 assert.deepEqual(q.results[0].otherWindowsBounds.sharedBounds,{minMs:360000,maxMs:360000});
 assert.deepEqual(q.results[0].otherWindowsBounds.sharedContinuousBounds,{minMs:300000,maxMs:300000});
 assert.equal(q.results[1].otherWindowsBounds,null);
 assert.equal(q.results[0].commonBounds,null);
});

test('independent date windows can qualify with no appointment-clock overlap',()=>{
 const a=make('A','13:00','14:00'),b=make('B','17:00','18:00');
 const next={...b,options:{...b.options,start:'2015-04-07',end:'2015-04-07'}};
 for(const second of [b,next]){
  const v=prepareKnownMinuteBookingCohorts(birth,[a,second]);
  const secondReq=second===b?req('B',incoming,60):{
   id:'B',conditions:Object.values(v.windows[1].mechanisms).flat().slice(0,2).map(x=>({path:x.key,minimumMs:3600000})),minimumJointMs:3600000,minimumContinuousMs:3600000};
  const firstReq={...req('A',prior,60),minimumContinuousMs:3600000},q=v.query([firstReq,secondReq]);
  assert.equal(q.commonEvery,true);
  assert.ok(q.results.every(r=>r.sharedBounds.minMs===3600000&&r.otherWindowsBounds.sharedBounds.maxMs===3600000&&r.otherWindowsBounds.sharedContinuousBounds.minMs===3600000));
  assert.ok(Date.parse(q.results[0].actualEndUtc)<=Date.parse(q.results[1].actualStartUtc));
 }
});
