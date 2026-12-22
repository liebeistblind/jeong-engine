import assert from 'node:assert/strict';
import test from 'node:test';
import {conditionalRelationshipTimeline} from './relationship-conditional-timeline.mjs';
import {compareConditionalRelationshipTiming} from './relationship-analysis.mjs';

const zone='Asia/Seoul',dayRule='late-rat',hour=3600000;
const a={birthDate:'1994-02-12',birthTime:'',zone,dayRule};
const b={...a,birthDate:'1994-11-18'};
const later=(date)=>({date,time:'12:00',zone,dayRule});
const args={first:later('2028-02-13'),second:later('2028-02-15'),lens:'partners-commitment'};
const inventory=t=>t.intervals.map(x=>[x.elapsedMs/hour,x.sharedAgreement,x.states.map(r=>[r.state,r.cases])]);

test('an independently checked 169-chart population finds possible sharing only within the middle 24 hours',()=>{
 const {timeline}=compareConditionalRelationshipTiming(a,b,args);
 assert.equal(timeline.cases,169);
 assert.deepEqual(inventory(timeline),[
  [11,'not-shared-in-checked-scope',[['both-different-pairs',144],['b-only',25]]],
  [24,'shared-in-some',[['both-same-pair',144],['b-only',25]]],
  [13,'not-shared-in-checked-scope',[['both-different-pairs',144],['b-only',25]]],
 ]);
 const [early,center,late]=timeline.intervals;
 assert.deepEqual(early.sharedPairs,[]);assert.deepEqual(late.sharedPairs,[]);
 assert.equal(early.sharedTransition,undefined);
 assert.deepEqual(center.sharedTransition,{retained:0,gained:144,ended:0,neither:25});
 assert.deepEqual(late.sharedTransition,{retained:0,gained:0,ended:144,neither:25});
 const changes=x=>x.exactPairChanges.map(({pair:{aPosition,bPosition},retained,gained,ended})=>
  [aPosition,bPosition,retained,gained,ended]);
 assert.deepEqual(changes(center),[['day','hour',0,12,0],['hour','day',0,12,0]]);
 assert.deepEqual(changes(late),[['day','hour',0,0,12],['hour','day',0,0,12]]);
 assert.equal(early.exactPairChanges,undefined);
 const matchup=center.sharedPairs.find(p=>p.aPosition==='day'&&p.bPosition==='day'&&p.axis==='branch'&&p.left==='Sa'&&p.right==='Sin');
 assert.equal(matchup.cases,144);
 assert.deepEqual(matchup.dailyBasis,{calendarWithoutDay:0,aNeedsDay:0,bNeedsDay:144,bothNeedDay:0,unverified:0});
 assert.ok(center.sharedPairs.some(p=>p.aPosition==='hour'&&p.bPosition==='day'&&p.axis==='branch'&&p.cases<144));
 assert.ok(center.sharedPairs.every(p=>p.cases<169));
 assert.deepEqual(center.sharedPairMultiplicity,{one:121,multiple:23});
 assert.equal(center.sharedPairs.reduce((n,p)=>n+p.cases,0),168);
 assert.equal(center.sharedPairMultiplicity.one+center.sharedPairMultiplicity.multiple,144);
 assert.deepEqual(center.sharedDailyAnchor,{person:'b',sharedCases:144,withMultiplePairs:23});
 assert.equal(early.sharedDailyAnchor,undefined);
 assert.equal(late.sharedDailyAnchor,undefined);
 assert.equal(early.sharedPairMultiplicity,undefined);
 assert.equal(late.sharedPairMultiplicity,undefined);
 const {timeline:reversed}=compareConditionalRelationshipTiming(b,a,args);
 assert.equal(reversed.cases,169);
 assert.deepEqual(reversed.intervals[1].sharedPairMultiplicity,center.sharedPairMultiplicity);
 assert.deepEqual(reversed.intervals[1].sharedDailyAnchor,{person:'a',sharedCases:144,withMultiplePairs:23});
 assert.deepEqual(inventory(reversed),inventory(timeline).map(([d,scope,rows])=>[d,scope,rows.map(([label,n])=>[label==='b-only'?'a-only':label,n])]));
 assert.ok(reversed.intervals[1].sharedPairs.some(p=>p.aPosition==='day'&&p.bPosition==='hour'));
 const swapped=reversed.intervals[1].sharedPairs.find(p=>p.aPosition==='day'&&p.bPosition==='day'&&p.axis==='branch'&&p.left==='Sin'&&p.right==='Sa');
 assert.deepEqual(swapped.dailyBasis,{calendarWithoutDay:0,aNeedsDay:144,bNeedsDay:0,bothNeedDay:0,unverified:0});
});

const points=['2028-02-13T09:00:00.000Z','2028-02-13T10:00:00.000Z','2028-02-13T11:00:00.000Z'];
const span=(i=0)=>({startUtc:points[i],endExclusiveUtc:points[i+1],elapsedMs:hour});
const pair={axis:'branch',aPosition:'day',bPosition:'day',left:'Sa',right:'Sin'};
const evidence=(sharedPairs,i=0)=>({...span(i),state:'both-same-pair',sharedPairs});
test('a unanimous category does not make axis, signs or positions unanimous',()=>{
 const build=()=>conditionalRelationshipTimeline({spans:[span()]});
 for(const alternate of [{...pair,aPosition:'hour'},{...pair,axis:'stem',left:'Gap',right:'Gyeong'},
  {...pair,left:'In',right:'Hae'}]){
  const check=build();
  assert.ok(check.add([evidence([pair,pair])]));
  assert.ok(check.add([evidence([alternate])]));
  const [row]=check.finish(2).intervals;
  assert.equal(row.sharedAgreement,'shared-in-all-pair-varies');
  assert.deepEqual(row.states,[{state:'both-same-pair',cases:2}]);
  assert.deepEqual(row.sharedPairs.map(p=>p.cases),[1,1]);
 }
 const same=build();
 assert.ok(same.add([evidence([pair])]));
 assert.ok(same.add([evidence([pair,{...pair,aPosition:'hour'}])]));
 assert.equal(same.finish(2).intervals[0].sharedAgreement,'same-exact-pair-in-all');
});
test('equal duration totals may occur in different calendar intervals',()=>{
 const none=i=>({...span(i),state:'neither',sharedPairs:[]});
 const check=conditionalRelationshipTimeline({spans:[span(),span(1)]});
 assert.ok(check.add([evidence([pair]),none(1)]));
 const malformed=[evidence([pair]),{...evidence([pair],1),startUtc:points[0],elapsedMs:2*hour}];
 assert.equal(check.add(malformed),false);
 assert.ok(check.add([none(0),evidence([pair],1)]));
 // The same headcount describes a different feasible chart in each hour.
 // Merging them would manufacture a two-hour witness that neither chart has.
 const intervals=check.finish(2).intervals;
 assert.equal(intervals.length,2);
 for(const row of intervals){
  assert.equal(row.elapsedMs,hour);
  assert.equal(row.sharedAgreement,'shared-in-some');
  assert.deepEqual(row.states,[{state:'both-same-pair',cases:1},{state:'neither',cases:1}]);
 }
 assert.deepEqual(intervals[1].sharedTransition,{retained:0,gained:1,ended:1,neither:0});
 assert.equal(check.finish(3),null);
});

test('the same SA–SIN day positions keep their basis while Ilun joins and leaves B’s Seun source',()=>{
 const one={birthDate:'1997-01-15',birthTime:'',zone,dayRule},two={...one,birthDate:'1997-01-06'};
 const {timeline}=compareConditionalRelationshipTiming(one,two,
  {first:later('2025-08-15'),second:later('2025-08-17'),lens:'partners-commitment'});
 assert.equal(timeline.cases,169);
 const day=row=>row.sharedSourceChanges?.find(x=>x.pair.axis==='branch'&&x.pair.aPosition==='day'&&x.pair.bPosition==='day');
 const traces=timeline.intervals.flatMap(row=>day(row)?[[row.startUtc,day(row)]]:[]);
 const exact={axis:'branch',aPosition:'day',bPosition:'day',left:'Sa',right:'Sin'};
 assert.deepEqual(traces,[
  ['2025-08-15T14:00:00.000Z',{pair:exact,before:[['wolun'],['seun']],after:[['wolun'],['seun','ilun']],cases:144}],
  ['2025-08-16T14:00:00.000Z',{pair:exact,before:[['wolun'],['seun','ilun']],after:[['wolun'],['seun']],cases:144}],
 ]);
 assert.ok(timeline.intervals.every(row=>!row.sharedTransition));
});

test('the same exact-pair total can hide a change in which chart pairings match',()=>{
 const alternate={...pair,aPosition:'hour'};
 const check=conditionalRelationshipTimeline({spans:[span(),span(1)]});
 assert.ok(check.add([evidence([pair,alternate]),evidence([pair],1)]));
 assert.ok(check.add([evidence([pair]),evidence([pair,alternate],1)]));
 const [before,after]=check.finish(2).intervals;
 assert.equal(before.sharedPairs.find(p=>p.aPosition==='hour').cases,1);
 assert.equal(after.sharedPairs.find(p=>p.aPosition==='hour').cases,1);
 assert.equal(after.sharedTransition,undefined);
 assert.deepEqual(after.exactPairChanges,[{pair:alternate,retained:0,gained:1,ended:1}]);
});

test('a source explained in only one interval is not a confirmed change',()=>{
 const check=conditionalRelationshipTimeline({spans:[span(),span(1)]});
 const item={...evidence([pair]),sharedSources:[{...pair,checked:{a:{calendar:['wolun']},b:{calendar:['seun']}}}]};
 assert.ok(check.add([item,evidence([pair],1)]));
 const t=check.finish(1);
 assert.equal(t.intervals.length,2);
 assert.ok(t.intervals.every(row=>!row.sharedSourceChanges));
});

test('one chart case with distinct simultaneous positions is counted once, repeated records do not inflate it',()=>{
 const alternate={...pair,aPosition:'hour'};
 const check=conditionalRelationshipTimeline({spans:[span()]});
 assert.ok(check.add([evidence([pair,pair])]));
 assert.ok(check.add([evidence([pair,alternate,alternate])]));
 const [row]=check.finish(2).intervals;
 assert.deepEqual(row.sharedPairMultiplicity,{one:1,multiple:1});
 assert.equal(row.sharedPairs.reduce((n,item)=>n+item.cases,0),3);
 const disjoint=conditionalRelationshipTimeline({spans:[span()]});
 assert.ok(disjoint.add([evidence([pair,pair])]));
 assert.ok(disjoint.add([evidence([alternate,alternate])]));
 assert.equal(disjoint.finish(2).intervals[0].sharedPairMultiplicity,undefined);
});

test('conditional evidence distinguishes who requires Ilun for the exact pair',()=>{
 const check=conditionalRelationshipTimeline({spans:[span()]});
 const source=(a,b)=>({...evidence([pair]),sharedSources:[{...pair,checked:{a:{calendar:a},b:{calendar:b}}}]});
 for(const row of [source(['ilun'],['seun']),source(['wolun'],['ilun']),
  source(['seun','ilun'],['wolun']),evidence([pair])])assert.ok(check.add([row]));
 assert.deepEqual(check.finish(4).intervals[0].sharedPairs[0].dailyBasis,
  {calendarWithoutDay:1,aNeedsDay:1,bNeedsDay:1,bothNeedDay:0,unverified:1});
});


test('a chart pairing may keep shared evidence via either person’s Ilun on different exact pairs',()=>{
 const x={...a,birthDate:'1994-08-11'},y={...a,birthDate:'1994-05-10'};
 const read=(one,two)=>compareConditionalRelationshipTiming(one,two,args).timeline.intervals
  .find(z=>z.startUtc==='2028-02-13T14:00:00.000Z');
 const row=read(x,y);
 assert.equal(row.endExclusiveUtc,'2028-02-14T14:00:00.000Z');
 assert.deepEqual(row.sharedDailyAlternatives,{sharedCases:169,counts:{either:144,aOnly:25,bOnly:0,withoutDay:0,both:0}});
 const month=row.sharedPairs.find(z=>z.aPosition==='month'&&z.bPosition==='month');
 const day=row.sharedPairs.find(z=>z.aPosition==='day'&&z.bPosition==='day');
 assert.equal(month.dailyBasis.aNeedsDay,169);
 assert.equal(day.dailyBasis.bNeedsDay,144);
 assert.deepEqual(read(y,x).sharedDailyAlternatives,{sharedCases:169,counts:{either:144,aOnly:0,bOnly:25,withoutDay:0,both:0}});
});

test('daily alternatives require both routes within the same pairing and withhold unchecked routes',()=>{
 const other={...pair,aPosition:'month',bPosition:'month',left:'Sin',right:'Sa'};
 const noDay={...pair,aPosition:'hour',bPosition:'hour'};
 const levels=(p,a,b)=>({...p,checked:{a:{calendar:[a]},b:{calendar:[b]}}});
 const aRoute=levels(pair,'ilun','seun'),bRoute=levels(other,'seun','ilun'),calendar=levels(noDay,'seun','wolun');
 const add=(t,pairs,sources)=>assert.ok(t.add([{...evidence(pairs),sharedSources:sources}]));
 const build=()=>conditionalRelationshipTimeline({spans:[span()]});
 const separate=build();add(separate,[pair],[aRoute]);add(separate,[other],[bRoute]);
 assert.equal(separate.finish(2).intervals[0].sharedDailyAlternatives,undefined);
 const unknown=build();add(unknown,[pair,other],[aRoute,bRoute]);add(unknown,[other],[]);
 assert.equal(unknown.finish(2).intervals[0].sharedDailyAlternatives,undefined);
 const hasCalendar=build();
 add(hasCalendar,[pair,other],[aRoute,bRoute]);
 add(hasCalendar,[pair,other,noDay],[aRoute,bRoute,calendar]);
 assert.deepEqual(hasCalendar.finish(2).intervals[0].sharedDailyAlternatives,
  {sharedCases:2,counts:{either:1,aOnly:0,bOnly:0,withoutDay:1,both:0}});
});

test('a shared Ilun anchor requires verified evidence across all routes, including charts that have more than one pair',()=>{
 const second={...pair,aPosition:'month',bPosition:'month',left:'Sin',right:'Sa'};
 const row=(p,a,b)=>({...p,checked:{a:{calendar:[a]},b:{calendar:[b]}}});
 const shared=(pairs,sources)=>[{...evidence(pairs),sharedSources:sources}];
 const a=row(pair,'seun','ilun'),b=row(second,'wolun','ilun'),unknown=row(second,'ilun','ilun');
 const calendar=row(second,'wolun','seun');
 for(const [sources,expected] of [
  [[a,b],{person:'b',sharedCases:2,withMultiplePairs:1}],
  [[a],undefined],
  [[a,calendar],undefined],
 ]){
  const check=conditionalRelationshipTimeline({spans:[span()]});
  assert.ok(check.add(shared([pair,second],sources)));
  assert.ok(check.add(shared([pair],[a])));
  assert.deepEqual(check.finish(2).intervals[0].sharedDailyAnchor,expected);
 }
 // Multiple routes across disjoint chart combinations do not imply that
 // switching between routes was possible on any individual chart pair.
 const check=conditionalRelationshipTimeline({spans:[span()]});
 assert.ok(check.add(shared([pair],[a])));assert.ok(check.add(shared([second],[b])));
 assert.equal(check.finish(2).intervals[0].sharedDailyAnchor,undefined);
 // Both an A-and-B route and a B-only route still require B for that case.
 const overlap=conditionalRelationshipTimeline({spans:[span()]});
 assert.ok(overlap.add(shared([pair,second],[a,unknown])));
 assert.deepEqual(overlap.finish(1).intervals[0].sharedDailyAnchor,{person:'b',sharedCases:1,withMultiplePairs:1});
});

test('a verified chart pairing can stop needing A’s Ilun at a solar boundary without losing the shared evidence',()=>{
 const first={...a,birthDate:'1997-08-06'},second={...b,birthDate:'1992-08-20',birthTime:'10:10'};
 const scope={first:later('2025-08-06'),second:later('2025-08-08'),lens:'communication'};
 const forward=compareConditionalRelationshipTiming(first,second,scope).timeline;
 const reverse=compareConditionalRelationshipTiming(second,first,scope).timeline;
 assert.equal(forward.cases,13);
 const changes=t=>t.intervals.filter(x=>x.sharedDailyRequirementChanges);
 assert.deepEqual(changes(forward).map(row=>[row.startUtc,row.endExclusiveUtc,row.sharedDailyRequirementChanges]),[
  ['2025-08-07T05:51:16.773Z','2025-08-07T14:00:00.000Z',{
   checked:1,shared:1,changes:[{before:'aOnly',after:'withoutDay',cases:1}],
  }],
 ]);
 assert.deepEqual(changes(reverse)[0].sharedDailyRequirementChanges,
  {checked:1,shared:1,changes:[{before:'bOnly',after:'withoutDay',cases:1}]});
 assert.equal(changes(forward)[0].sharedTransition,undefined);
});

test('missing source evidence or different chart pairings cannot establish a change in Ilun requirement',()=>{
 const sources=(i,a,b)=>({...evidence([pair],i),sharedSources:[{...pair,checked:{a:{calendar:[a]},b:{calendar:[b]}}}]});
 const neither=i=>({...span(i),state:'neither',sharedPairs:[]});
 const tracker=conditionalRelationshipTimeline({spans:[span(),span(1)]});
 assert.ok(tracker.add([sources(0,'ilun','seun'),evidence([pair],1)]));
 assert.ok(tracker.add([sources(0,'ilun','seun'),neither(1)]));
 assert.ok(tracker.add([neither(0),sources(1,'wolun','seun')]));
 const after=tracker.finish(3).intervals[1];
 assert.deepEqual(after.sharedTransition,{retained:1,gained:1,ended:1,neither:0});
 assert.equal(after.sharedDailyRequirementChanges,undefined);
});
