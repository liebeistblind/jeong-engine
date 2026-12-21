import test from 'node:test';
import assert from 'node:assert/strict';
import {reviewCandidateDates,compareReviewedDateEvidence} from './date-review.mjs';
import {compareOccupiedDateRuleDurations as durations} from './date-occupied-rule-duration.mjs';
const zone='Asia/Seoul',birth={birthDate:'1994-03-18',birthTime:'10:10',zone};
const base={start:'2024-01-01',end:'2024-01-02',zone,time:'23:00',windowEnd:'18:00',endDayOffset:1};
const compare=(chart=birth,settings=base,reverse=false)=>{
 const run=reviewCandidateDates(chart,settings);
 return compareReviewedDateEvidence(run,...(reverse?[settings.end,settings.start]:[settings.start,settings.end]));
};
const row=r=>r.occupiedDateRuleDurations.rules.find(x=>x.id==='mutual-punishment'&&x.natal==='Myo'&&x.observed==='Ja');
const hour=3600000;

test('two 19h windows have equal exact coverage even if one repeats in two levels simultaneously',()=>{
 const r=row(compare());
 assert.deepEqual([r.first.elapsedMs,r.second.elapsedMs],[19*hour,19*hour]);
 assert.deepEqual(r.first.spans.map(s=>[s.elapsedMs,s.levels]),[[hour,['wolun','ilun']],[18*hour,['wolun']]]);
 assert.deepEqual(r.second.spans.map(s=>s.levels),[['wolun'],['wolun']]);
 assert.deepEqual([r.first.unresolvedMs,r.second.unresolvedMs],[0,0]);
 assert.equal(r.first.spans.at(-1).endExclusiveUtc,'2024-01-02T09:00:00.000Z');
 const swapped=row(compare(birth,base,true));
 assert.deepEqual(swapped.first,r.second);
 assert.deepEqual(swapped.second,r.first);
});

test('an excluded practical date cannot report zero match',()=>{
 const r=row(compare(birth,{...base,unavailableDates:[base.end]}));
 assert.equal(r.first.elapsedMs,19*hour);
 assert.deepEqual(r.second,{status:'outside-plan',elapsedMs:null,unresolvedMs:null,spans:[]});
});

test('an unresolved natal Hour stays unresolved and schedule-only carries no natal duration',()=>{
 const missing=compare({...birth,birthTime:''},{...base,position:'hour'}).occupiedDateRuleDurations;
 assert.equal(missing.first.unresolved.branch,19*hour);
 assert.equal(missing.second.unresolved.branch,19*hour);
 assert.deepEqual(missing.rules,[]);
 assert.equal(compare(null).occupiedDateRuleDurations,undefined);
});

test('a missing solar scale is retained as unknown unless the exact cue is already witnessed',()=>{
 const over=compare(birth,{start:'1901-02-03',end:'1901-02-04',zone:'UTC',time:'12:00',windowEnd:'13:00'}).occupiedDateRuleDurations;
 assert.equal(over.first.unresolved.branch,hour);
 assert.equal(over.second.unresolved.branch,0);
 const witness=over.rules.find(r=>r.axis==='branch'&&r.natal==='Myo'&&r.observed==='Ja'&&r.id==='mutual-punishment');
 assert.equal(witness.first.elapsedMs,hour);
 assert.equal(witness.first.unresolvedMs,0);
 assert.deepEqual(witness.first.spans[0].levels,['ilun']);
 assert.deepEqual(witness.second,{status:'checked',elapsedMs:0,unresolvedMs:0,spans:[]});
});

test('a later short-window match cannot make partly checked earlier time a verified zero',()=>{
 const r=compare(birth,{start:'1901-02-02',end:'1901-02-07',zone:'UTC',time:'12:00',windowEnd:'13:00'}).occupiedDateRuleDurations;
 const exact=r.rules.find(x=>x.id==='six-harm'&&x.natal==='Myo'&&x.observed==='Jin');
 assert.deepEqual(exact.first,{status:'partial',elapsedMs:0,unresolvedMs:hour,spans:[]});
 assert.equal(exact.second.elapsedMs,hour);
 assert.equal(exact.second.unresolvedMs,0);
});


test('checked equality, definite longer time and overlapping bounds are distinct',()=>{
 const equal=row(compare()).durationBounds;
 assert.deepEqual(equal,{comparison:'equal-checked',first:{observedMs:19*hour,upperMs:19*hour},second:{observedMs:19*hour,upperMs:19*hour}});
 assert.deepEqual(row(compare(birth,{...base,unavailableDates:[base.end]})).durationBounds,
  {comparison:'not-comparable',first:{observedMs:19*hour,upperMs:19*hour},second:null});
 const at=(start,end,reverse=false)=>compare(birth,{start,end,zone:'UTC',time:'12:00',windowEnd:'13:00'},reverse).occupiedDateRuleDurations.rules;
 const exact=at('1901-02-03','1901-02-04').find(r=>r.id==='mutual-punishment'&&r.axis==='branch'&&r.natal==='Myo'&&r.observed==='Ja');
 assert.deepEqual(exact.durationBounds,{comparison:'first-longer',first:{observedMs:hour,upperMs:hour},second:{observedMs:0,upperMs:0}});
 assert.equal(at('1901-02-03','1901-02-04',true).find(r=>r.id==='mutual-punishment'&&r.axis==='branch').durationBounds.comparison,'second-longer');
 const uncertain=at('1901-02-02','1901-02-07').find(r=>r.id==='six-harm'&&r.natal==='Myo'&&r.observed==='Jin');
 assert.deepEqual(uncertain.durationBounds,{comparison:'ordering-unresolved',first:{observedMs:0,upperMs:hour},second:{observedMs:hour,upperMs:hour}});
});

test('a rule with different observed signs counts each occupied slice only once',()=>{
 const b={...birth,birthDate:'1994-03-27'};
 const options={...base,dayRule:'late-rat',start:'2024-03-06',end:'2024-03-08',time:'08:00',windowEnd:'07:00'};
 const view=compare(b,options).occupiedDateRuleDurations;
 const r=view.ruleFamilies.find(r=>r.axis==='branch'&&r.natal==='Ja'&&r.id==='half-combination');
 assert.deepEqual(r.signs,{first:['Jin'],second:['Jin','Sin']});
 assert.deepEqual([r.first.elapsedMs,r.second.elapsedMs],[23*hour,23*hour]);
 assert.equal(r.durationBounds.comparison,'equal-checked');
 assert.equal(r.windowFractions.comparison,'equal-checked-share');
 assert.equal(view.rules.filter(x=>x.natal==='Ja'&&x.id===r.id).reduce((n,x)=>n+x.second.elapsedMs,0),31*hour);
 const recorded=span=>[span.startUtc,span.endExclusiveUtc,span.elapsedMs,span.sources.map(x=>[x.sign,x.levels])];
 assert.deepEqual(r.first.spans.map(recorded),[
  ['2024-03-05T23:00:00.000Z','2024-03-06T22:00:00.000Z',23*hour,[['Jin',['seun']]]],
 ]);
 assert.deepEqual(r.second.spans.map(recorded),[
  ['2024-03-07T23:00:00.000Z','2024-03-08T14:00:00.000Z',15*hour,[['Jin',['seun']]]],
  ['2024-03-08T14:00:00.000Z','2024-03-08T22:00:00.000Z',8*hour,[['Jin',['seun']],['Sin',['ilun']]]],
 ]);
 assert.equal(r.second.spans.reduce((total,s)=>total+s.elapsedMs,0),r.second.elapsedMs);

 const swap=compare(b,options,true).occupiedDateRuleDurations.ruleFamilies.find(x=>x.id===r.id);
 assert.deepEqual(swap.signs,{first:['Jin','Sin'],second:['Jin']});
 assert.equal(compare(b,{...options,unavailableDates:[options.end]}).occupiedDateRuleDurations.ruleFamilies.some(x=>x.id===r.id),false);
});

test('guide can replay the overlap without trusting query-string chart inputs',async()=>{
 const {workedDateExample}=await import('./worked-calendar-examples.mjs');
 const key='date-selection-rule-across-signs';
 const example=workedDateExample('?example='+key+'&birthTime=22:00');
 assert.equal(example.birthTime,'10:10');
 assert.equal(workedDateExample('?example='+key+'&example='+key),null);
 const view=compare(example,{...example,zone:example.observationZone}).occupiedDateRuleDurations;
 assert.deepEqual(view.ruleFamilies.find(r=>r.id==='half-combination'&&r.natal==='Ja').signs,{first:['Jin'],second:['Jin','Sin']});
});

test('same exact pair can match near opposite ends of two bookings',()=>{
 const settings={...base,start:'2024-01-31',end:'2024-02-01',time:'21:00',windowEnd:'20:00',dayRule:'late-rat'};
 const select=pair=>pair.occupiedDateRuleDurations.rules.find(x=>x.id==='half-combination'&&x.natal==='Myo'&&x.observed==='Mi');
 const item=select(compare(birth,settings));
 assert.deepEqual([item.first.elapsedMs,item.second.elapsedMs],[21*hour,2*hour]);
 assert.deepEqual(item.placement,{
  first:{status:'finish',begins:false,finishes:true,runs:[{startUtc:'2024-01-31T14:00:00.000Z',endExclusiveUtc:'2024-02-01T11:00:00.000Z',elapsedMs:21*hour}]},
  second:{status:'start',begins:true,finishes:false,runs:[{startUtc:'2024-02-01T12:00:00.000Z',endExclusiveUtc:'2024-02-01T14:00:00.000Z',elapsedMs:2*hour}]},
 });
 assert.deepEqual(select(compare(birth,settings,true)).placement,{first:item.placement.second,second:item.placement.first});
 assert.equal(select(compare(birth,{...settings,unavailableDates:[settings.end]})).placement.second,null);
});

test('equal total matching time does not make a 29-minute run a 30-minute run',()=>{
 const options={start:'2010-11-06',end:'2010-11-07',zone:'America/St_Johns',time:'23:30',windowEnd:'00:29',
  endDayOffset:1,position:'day',fold:'earlier',endFold:'later'};
 const cue=p=>p.occupiedDateRuleDurations.rules.find(
  x=>x.axis==='branch'&&x.natal==='Myo'&&x.observed==='Yu'&&x.id==='six-clash');
 const r=cue(compare(birth,options));
 assert.equal(r.durationBounds.comparison,'equal-checked');
 assert.deepEqual(r.placement.first.runs.map(x=>x.elapsedMs),[60000,1740000]);
 assert.deepEqual(r.continuity,{
  first:{observedMs:1740000,upperMs:1740000,runCount:2},
  second:{observedMs:1800000,upperMs:1800000,runCount:1},comparison:'second-longer',
 });
 const reversed=cue(compare(birth,options,true)).continuity;
 assert.deepEqual(reversed,{first:r.continuity.second,second:r.continuity.first,comparison:'first-longer'});
});

test('an unchecked interior may join overlapping coverage, but a verified break stays a break',()=>{
 const iso=i=>new Date(Date.UTC(2025,0,1,0,i)).toISOString();
 const match={id:'six-clash',label:'Six Clash',category:'structural-relation'};
 function make(states){
  return {status:'checked',slices:states.map((state,i)=>{
   const entry={natal:'Myo',observed:'Yu',matches:state==='yes'?[match]:[]};
   const other={...entry,matches:[]};
   return {startUtc:iso(i),endExclusiveUtc:iso(i+1),elapsedMs:60000,
    natalEvidence:{seun:{branch:state==='unknown'?null:entry},wolun:{branch:other},ilun:{branch:state==='yes-partial'?{...entry,matches:[match]}:other}}};
  })};
 }
 const first=make(['yes','unknown','yes','no','unknown','yes']);
 const second=make(['no','yes','yes','no','yes-partial','no']);
 // A known daily witness still covers a slice with an unverified annual source.
 second.slices[4].natalEvidence.seun.branch=null;
 const f=durations({first,second}).rules[0];
 assert.deepEqual(f.continuity,{first:{observedMs:60000,upperMs:180000,runCount:3},
  second:{observedMs:120000,upperMs:120000,runCount:2},comparison:'ordering-unresolved'});
 assert.equal(f.first.elapsedMs,180000);
 assert.equal(f.second.unresolvedMs,0);
 const skipped=durations({first,second:{status:'outside-plan',slices:[]}}).rules[0].continuity;
 assert.equal(skipped.second,null);assert.equal(skipped.comparison,'not-comparable');
});

test('a single confirmed run can retain an open upper limit at the solar-table edge',()=>{
 const opts={start:'1901-02-03',end:'1901-02-15',zone:'UTC',time:'23:45',windowEnd:'00:30',
  endDayOffset:1,position:'day',dayRule:'midnight'};
 const view=compare(birth,opts);
 const rule=x=>x.occupiedDateRuleDurations.rules.find(
  r=>r.id==='mutual-punishment'&&r.natal==='Myo'&&r.observed==='Ja'&&r.axis==='branch');
 const {first,second,comparison}=rule(view).continuity;
 assert.deepEqual(first,{observedMs:900000,upperMs:2700000,runCount:1});
 assert.deepEqual(second,{observedMs:900000,upperMs:900000,runCount:1});
 const bounds={observedMs:900000,upperMs:900000,confirmed:[{startOffsetMs:0,endOffsetMs:900000,elapsedMs:900000}]};
 assert.deepEqual(rule(view).alignedPlacementBounds,bounds);
 assert.equal(rule(view).durationCannotBeLonger,'second');
 assert.equal(rule(compare(birth,opts,true)).durationCannotBeLonger,'first');
 assert.equal(rule(compare(birth,{...opts,unavailableDates:[opts.end]})).durationCannotBeLonger,undefined);
 assert.deepEqual(rule(compare(birth,opts,true)).alignedPlacementBounds,bounds);
 assert.equal(rule(compare(birth,{...opts,unavailableDates:[opts.end]})).alignedPlacementBounds,undefined);
 assert.equal(comparison,'ordering-unresolved');
 const reverse=rule(compare(birth,opts,true)).continuity;
 assert.deepEqual(reverse,{first:second,second:first,comparison,cannotBeLonger:'first'});
});

test('across different signs, a partial run can at most tie a checked continuous booking',()=>{
 const natal={...birth,birthDate:'1990-01-18',dayRule:'midnight'};
 const opts={start:'1901-02-03',end:'1901-02-12',zone:'UTC',time:'23:45',windowEnd:'00:30',
  endDayOffset:1,position:'day',dayRule:'midnight'};
 const get=reverse=>compare(natal,opts,reverse).occupiedDateRuleDurations.ruleFamilies.find(
  x=>x.axis==='branch'&&x.natal==='Mi'&&x.id==='punishment-pair');
 const rule=get(false);
 assert.deepEqual(rule.signs,{first:['Chuk'],second:['Chuk','Sul']});
 assert.equal(rule.durationCannotBeLonger,'first');
 assert.deepEqual(rule.continuity,{
  first:{observedMs:1800000,upperMs:2700000,runCount:1},
  second:{observedMs:2700000,upperMs:2700000,runCount:1},
  comparison:'ordering-unresolved',cannotBeLonger:'first',
 });
 // The second signature changes at midnight but the same rule never stops.
 assert.equal(rule.second.spans.length,2);
 assert.deepEqual(rule.placement.second.runs.map(r=>r.elapsedMs),[2700000]);
 assert.equal(get(true).continuity.cannotBeLonger,'second');
});

test('equal elapsed bookings can have equal match time and no match at the same offset from their starts',()=>{
 const settings={...base,start:'2024-01-31',end:'2024-02-01',time:'22:00',windowEnd:'00:00',dayRule:'late-rat'};
 const select=pair=>pair.occupiedDateRuleDurations.rules.find(x=>x.id==='half-combination'&&x.natal==='Myo'&&x.observed==='Mi');
 const r=select(compare(birth,settings));
 assert.deepEqual([r.first.elapsedMs,r.second.elapsedMs],[hour,hour]);
 assert.deepEqual(r.alignedPlacement,{commonMs:0,eachOnlyMs:hour,common:[]});
 assert.deepEqual(select(compare(birth,settings,true)).alignedPlacement,r.alignedPlacement);
 assert.equal(select(compare(birth,{...settings,unavailableDates:[settings.end]})).alignedPlacement,undefined);
 assert.equal(row(compare()).alignedPlacement,undefined,'Identical offsets need no separate result');
});

test('elapsed alignment intersects different dates, preserves gaps and withholds incomplete comparisons',()=>{
 const match={id:'six-clash',label:'Six Clash',category:'structural-relation'};
 const make=(date,pattern)=>({status:'checked',slices:pattern.map((state,i)=>{
  const start=Date.UTC(2025,0,date,0,i),plain={natal:'Myo',observed:'Yu',matches:[]};
  return {startUtc:new Date(start).toISOString(),endExclusiveUtc:new Date(start+60000).toISOString(),elapsedMs:60000,
   natalEvidence:{seun:{branch:state==='?'?null:{...plain,matches:state==='y'?[match]:[]}},
    wolun:{branch:plain},ilun:{branch:plain}}};
 })});
 const first=make(1,[...'yyyny']),second=make(9,[...'nyyyy']);
 const view=durations({first,second}).rules[0];
 assert.deepEqual(view.alignedPlacement,{commonMs:180000,eachOnlyMs:60000,common:[
  {startOffsetMs:60000,endOffsetMs:180000,elapsedMs:120000},{startOffsetMs:240000,endOffsetMs:300000,elapsedMs:60000},
 ]});
 const partial=make(1,[...'yyy?y']);
 assert.equal(durations({first:partial,second}).rules[0].alignedPlacement,undefined);
});

test('partial Date Selection aligns unions and distinguishes no possible match from a bounded unknown',()=>{
 const match={id:'six-clash',label:'Six Clash',category:'structural-relation'};
 const make=(date,segments)=>({status:'checked',slices:segments.map(([a,b,s])=>{
  const iso=n=>new Date(Date.UTC(2025,0,date,0,n)).toISOString();
  const base={natal:'Myo',observed:'Yu',matches:[]};
  return {startUtc:iso(a),endExclusiveUtc:iso(b),elapsedMs:(b-a)*60000,
   natalEvidence:{seun:{branch:s==='?'?null:{...base,matches:s==='y'?[match]:[]}},wolun:{branch:base},ilun:{branch:base}}};
 })});
 const a=make(1,[[0,5,'y'],[5,10,'?'],[10,60,'n']]);
 const output=(first,second)=>durations({first,second}).rules[0].alignedPlacementBounds;
 const remote=make(9,[[0,50,'n'],[50,55,'y'],[55,60,'?']]);
 const possible=make(9,[[0,7,'n'],[7,12,'y'],[12,60,'n']]);
 const overlaps=make(9,[[0,3,'n'],[3,7,'y'],[7,60,'n']]);
 for(const [b,expected] of [
  [remote,{observedMs:0,upperMs:0,confirmed:[]}],
  [possible,{observedMs:0,upperMs:180000,confirmed:[]}],
  [overlaps,{observedMs:120000,upperMs:240000,confirmed:[{startOffsetMs:180000,endOffsetMs:300000,elapsedMs:120000}]}],
 ]){
  assert.deepEqual(output(a,b),expected);
  assert.deepEqual(output(b,a),expected);
 }
 const noninformative=make(9,[[0,60,'?']]);
 assert.equal(output(a,noninformative),undefined);
});

test('unequal rule totals distinguish contained and exclusive offsets in checked equally long bookings',()=>{
 const options={zone,time:'22:00',windowEnd:'01:00',endDayOffset:1,position:'day',dayRule:'midnight'};
 const pick=pair=>pair.occupiedDateRuleDurations.rules.find(x=>
  x.axis==='stem'&&x.natal==='Gye'&&x.observed==='Jeong'&&x.id==='stem-clash');
 const march={...options,start:'2024-03-04',end:'2024-03-05'};
 const jan={...options,start:'2024-01-03',end:'2024-01-04'};
 assert.deepEqual(pick(compare(birth,march)).alignedUnequalMatch,{
  status:'first-contained',commonMs:2*hour,firstOnlyMs:0,secondOnlyMs:hour,
  common:[{startOffsetMs:0,endOffsetMs:2*hour,elapsedMs:2*hour}],
 });
 assert.deepEqual(pick(compare(birth,march,true)).alignedUnequalMatch,{
  status:'second-contained',commonMs:2*hour,firstOnlyMs:hour,secondOnlyMs:0,
  common:[{startOffsetMs:0,endOffsetMs:2*hour,elapsedMs:2*hour}],
 });
 assert.deepEqual(pick(compare(birth,jan)).alignedUnequalMatch,{
  status:'both-exclusive',commonMs:0,firstOnlyMs:hour,secondOnlyMs:2*hour,common:[],
 });
 assert.deepEqual(pick(compare(birth,jan,true)).alignedUnequalMatch,{
  status:'both-exclusive',commonMs:0,firstOnlyMs:2*hour,secondOnlyMs:hour,common:[],
 });
 assert.equal(pick(compare(birth,{...march,unavailableDates:[march.end]})).alignedUnequalMatch,undefined);
});
