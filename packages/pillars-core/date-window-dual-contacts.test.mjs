import {natalClockCoverageFor,chart} from './index.mjs';
import assert from 'node:assert/strict';
import test from 'node:test';
import {compareReviewedDateEvidence,reviewCandidateDates} from './date-review.mjs';
import {compareOccupiedDateDualContacts,compareConditionalDateDualContacts} from './date-window-dual-contacts.mjs';

const zone='Asia/Seoul',dayRule='midnight',hour=3600000;
const birth={birthDate:'1998-03-18',birthTime:'10:10',zone,dayRule};
const first='2026-01-22',second='2026-02-04';
const options={start:first,end:second,time:'23:00',windowEnd:'01:00',endDayOffset:1,zone,dayRule,position:'hour'};

test('equal time with both cues can use a single exact contact or separate signs across periods',()=>{
 const review=reviewCandidateDates(birth,options),result=compareReviewedDateEvidence(review,first,second).occupiedDualContacts;
 const read=side=>result[side].axes.branch.intervals.map(r=>[r.state,r.elapsedMs,r.contacts.map(x=>x.observed)]);
 assert.deepEqual(read('first'),[['same-contact',hour,['Sin']],['coordination-only',hour,['Yu']]]);
 assert.deepEqual(read('second'),[['different-contacts',hour,['In','Yu']],['adjustment-only',hour,['In']]]);
 assert.deepEqual(result.first.axes.branch.intervals[0].contacts[0].adjustment.map(x=>x.id),['six-break','punishment-pair']);
 assert.ok(result.second.axes.branch.intervals[0].contacts.find(x=>x.observed==='In').adjustment.every(r=>r.level==='wolun'));
 const reverse=compareReviewedDateEvidence(review,second,first).occupiedDualContacts;
 assert.deepEqual(reverse.first,result.second);assert.deepEqual(reverse.second,result.first);
 assert.equal(compareReviewedDateEvidence(reviewCandidateDates(null,options),first,second).occupiedDualContacts,undefined);
});

test('an unknown Hour Pillar cannot turn into a zero-coexistence finding',()=>{
 const result=compareReviewedDateEvidence(reviewCandidateDates({...birth,birthTime:''},options),first,second).occupiedDualContacts;
 for(const side of ['first','second']){
  assert.equal(result[side].axes.branch.totals.unresolved,2*hour);
  assert.equal(result[side].axes.branch.totals.neither,0);
 }
});

test('known mixed evidence survives missing levels without falsely proving distinct contacts',()=>{
 const make=(observed,ids,natal='Sa')=>({natal,observed,matches:ids.map(id=>({id,label:id,category:'structural-relation'}))});
 const edge={startUtc:'2026-01-01T00:00:00.000Z',endExclusiveUtc:'2026-01-01T01:00:00.000Z',elapsedMs:hour};
 const first={status:'partial',slices:[{...edge,natalEvidence:{
  wolun:{branch:make('In',['six-harm'])},ilun:{branch:make('Yu',['half-combination'])},
 }}]};
 const second={status:'partial',slices:[{...edge,natalEvidence:{ilun:{branch:make('Sin',['six-harmony','six-break'])}}}]};
 const result=compareOccupiedDateDualContacts({first,second});
 assert.equal(result.first.axes.branch.totals['both-contact-unresolved'],hour);
 assert.equal(result.first.axes.branch.totals['different-contacts'],0);
 assert.equal(result.second.axes.branch.totals['same-contact'],hour);
 assert.equal(result.second.axes.stem.totals.unresolved,hour);
});

test('one hypothetical birth branch stays fixed when comparing the two overnight windows',()=>{
 const review=reviewCandidateDates({...birth,birthTime:''},options);
 const {conditionalDualContacts:conditional,occupiedDualContacts:confirmed}=compareReviewedDateEvidence(review,first,second);
 assert.deepEqual(conditional.groups,{both:1,firstOnly:4,secondOnly:6,neither:1});
 assert.equal(conditional.alternatives.length,12);
 const sa=conditional.alternatives.find(x=>x.branch==='Sa');
 assert.equal(sa.group,'both');
 const known=compareReviewedDateEvidence(reviewCandidateDates(birth,options),first,second);
 for(const side of ['first','second']){
  assert.equal(confirmed[side].axes.branch.totals.unresolved,2*hour);
  assert.deepEqual(sa.comparison[side].axes.branch.intervals,known.occupiedDualContacts[side].axes.branch.intervals);
 }
 assert.equal(known.conditionalDualContacts,undefined);
 const reverse=compareReviewedDateEvidence(review,second,first).conditionalDualContacts;
 assert.deepEqual(reverse.groups,{both:1,firstOnly:6,secondOnly:4,neither:1});
 assert.equal(compareReviewedDateEvidence(reviewCandidateDates(null,options),first,second).conditionalDualContacts,undefined);
});

test('conditional contrasts leave an excluded or unchecked window unresolved',()=>{
 const review=reviewCandidateDates({...birth,birthTime:''},options);
 const pair=compareReviewedDateEvidence(review,first,second);
 const windows=pair.concurrentWindowPeriods;
 const incomplete={...windows,second:{...windows.second,status:'partial'}};
 assert.equal(compareConditionalDateDualContacts(incomplete,review.hourBranches),null);
 const invalid={...windows,second:{...windows.second,slices:windows.second.slices.map((x,i)=>i?{...x,elapsedMs:x.elapsedMs-1}:x)}};
 assert.equal(compareConditionalDateDualContacts(invalid,review.hourBranches),null);
});

test('a checked window can show conditional branch evidence without classifying an unresolved other clock',()=>{
 const unknown={...birth,birthDate:'1994-03-18',birthTime:''};
 const base={start:'2024-03-09',end:'2024-03-10',windowEnd:'02:30',zone:'America/New_York',dayRule,position:'hour'};
 for(const [time,issue] of [['00:30','finish-clock-unresolved'],['02:00','start-clock-unresolved']]){
  const r=reviewCandidateDates(unknown,{...base,time});
  const v=compareReviewedDateEvidence(r,base.start,base.end).conditionalDualContacts;
  const reverse=compareReviewedDateEvidence(r,base.end,base.start).conditionalDualContacts;
  assert.deepEqual(v.groups,{seen:5,notSeen:7});
  assert.equal(v.checkedSide,'first');assert.equal(v.unresolvedSide,'second');
  assert.deepEqual(reverse.groups,v.groups);assert.equal(reverse.checkedSide,'second');
  assert.deepEqual(v.alternatives.filter(x=>x.group==='seen').map(x=>x.branch),['Ja','Sa','Yu','Sul','Hae']);
  for(const option of v.alternatives){
   assert.equal(option.comparison.second.status,issue);
   assert.equal(option.comparison.second.elapsedMs,null);
   assert.equal(option.comparison.second.axes,null);
   const direct=compareReviewedDateEvidence(reviewCandidateDates({...unknown,birthTime:'10:10'},{...base,time}),base.start,base.end);
   if(option.branch==='Sa')assert.deepEqual(option.comparison.first.axes.branch,direct.occupiedDualContacts.first.axes.branch);
  }
 }
 const excluded=reviewCandidateDates(unknown,{...base,time:'00:30',unavailableDates:[base.end]});
 assert.equal(compareReviewedDateEvidence(excluded,base.start,base.end).conditionalDualContacts,undefined);
});

test('same elapsed start position need not use the same basis in each booking',()=>{
 const read=(b,a,z)=>compareReviewedDateEvidence(reviewCandidateDates(b,options),a,z);
 const result=read(birth,first,second).occupiedDualContacts;
 const reverse=read(birth,second,first).occupiedDualContacts;
 const part={startOffsetMs:0,endOffsetMs:hour,elapsedMs:hour,first:'same-contact',second:'different-contacts'};
 assert.deepEqual(result.crossedContacts.branch,{elapsedMs:hour,intervals:[part]});
 assert.deepEqual(reverse.crossedContacts.branch,{elapsedMs:hour,intervals:[{...part,first:part.second,second:part.first}]});
 assert.equal(result.coexistenceOffsets?.branch,undefined);
 const unknown=read({...birth,birthTime:''},first,second);
 assert.equal(unknown.occupiedDualContacts.crossedContacts,undefined);
 const match=unknown.conditionalDualContacts.alternatives.find(x=>x.branch==='Sa').comparison;
 assert.deepEqual(match.crossedContacts.branch,result.crossedContacts.branch);
 const complete=read(birth,first,second).concurrentWindowPeriods;
 assert.equal(compareOccupiedDateDualContacts({...complete,second:{...complete.second,status:'partial'}}).crossedContacts,undefined);
 assert.equal(compareOccupiedDateDualContacts({first:complete.first,second:complete.first}).crossedContacts,undefined);
});

test('identical exact stems and rules can trade their Wolun and Ilun sources at the same booking offsets',()=>{
 const a='2026-01-26',b='2026-02-04',opts={...options,start:a,end:b,position:'day'};
 const review=reviewCandidateDates(birth,opts),paired=(x,y)=>compareReviewedDateEvidence(review,x,y);
 const v=paired(a,b).occupiedDualContacts;
 const actual=v.swappedPeriods.stem;
 assert.deepEqual(actual,{elapsedMs:hour,intervals:[{startOffsetMs:0,endOffsetMs:hour,elapsedMs:hour,rules:[
  {lane:'coordination',natal:'Gap',observed:'Gi',id:'stem-combination',label:'Stem combination',first:'wolun',second:'ilun'},
  {lane:'adjustment',natal:'Gap',observed:'Gyeong',id:'stem-clash',label:'Stem clash',first:'ilun',second:'wolun'},
 ]}]});
 assert.deepEqual(paired(b,a).occupiedDualContacts.swappedPeriods.stem,{...actual,intervals:actual.intervals.map(row=>
  ({...row,rules:row.rules.map(w=>({...w,first:w.second,second:w.first}))}))});
 const w=paired(a,b).concurrentWindowPeriods;
 assert.equal(compareOccupiedDateDualContacts({first:w.first,second:w.first}).swappedPeriods,undefined);
 assert.equal(compareOccupiedDateDualContacts({...w,second:{...w.second,status:'partial'}}).swappedPeriods,undefined);
 const unchecked=structuredClone(w);
 unchecked.second.slices[0].natalEvidence.ilun.stem=null;
 assert.equal(compareOccupiedDateDualContacts(unchecked).swappedPeriods,undefined);
 const changed=structuredClone(w);
 changed.second.slices[0].natalEvidence.ilun.stem.observed='Mu';
 assert.equal(compareOccupiedDateDualContacts(changed).swappedPeriods,undefined,'the same rule with a different sign is not continuity');
 assert.ok(v.first.axes.stem.totals['different-contacts']>=actual.elapsedMs);
 const broad=compareReviewedDateEvidence(reviewCandidateDates(birth,{...opts,time:'08:00',windowEnd:'12:00',endDayOffset:0}),a,b);
 assert.equal(broad.occupiedDualContacts.swappedPeriods.stem.elapsedMs,4*hour);
});

test('The same mixed contact may be daily in one booking and monthly in another without a new rule',()=>{
 const a='2025-08-07',b='2025-08-09';
 const opts={...options,start:a,end:b,time:'08:00',windowEnd:'12:00',endDayOffset:0};
 const review=reviewCandidateDates(birth,opts),pair=compareReviewedDateEvidence(review,a,b);
 const v=pair.occupiedDualContacts,actual=v.samePairSource.branch;
 const expected={natal:'Sa',observed:'Sin',first:'ilun',second:'wolun'};
 assert.equal(actual.elapsedMs,4*hour);
 assert.equal(actual.intervals.length,1);
 const row=actual.intervals[0];
 assert.deepEqual([row.startOffsetMs,row.endOffsetMs],[0,4*hour]);
 const [change]=row.changes,{rules,roleContrast,...shape}=change;
 assert.deepEqual(shape,expected);
 assert.deepEqual(roleContrast,{anchor:'Gap',first:{pillar:'Mu Sin',visible:'indirect-wealth',principal:'seven-killings'},
  second:{pillar:'Gap Sin',visible:'peer',principal:'seven-killings'}});
 assert.deepEqual(rules.map(x=>[x.lane,x.id]),[['adjustment','punishment-pair'],['adjustment','six-break'],['coordination','six-harmony']]);
 const reverse=compareReviewedDateEvidence(review,b,a).occupiedDualContacts.samePairSource.branch;
 assert.deepEqual(reverse.intervals[0].changes,[{...change,first:'wolun',second:'ilun',
  roleContrast:{...roleContrast,first:roleContrast.second,second:roleContrast.first}}]);
 const windows=pair.concurrentWindowPeriods,partial=structuredClone(windows);
 partial.second.slices[0].natalEvidence.wolun.branch=null;
 assert.equal(compareOccupiedDateDualContacts(partial).samePairSource?.branch,undefined);
 const changed=structuredClone(windows);
 for(const slice of changed.second.slices)slice.natalEvidence.wolun.branch.matches=slice.natalEvidence.wolun.branch.matches.filter(w=>w.id!=='punishment-pair');
 assert.equal(compareOccupiedDateDualContacts(changed).samePairSource?.branch,undefined);
 assert.equal(compareOccupiedDateDualContacts({first:windows.first,second:windows.first}).samePairSource?.branch,undefined);
});

test('an exact period move does not imply a visible Ten God contrast without verified covering pillars and Day Stem',()=>{
 const a='2025-08-07',b='2025-08-09',opts={...options,start:a,end:b,time:'08:00',windowEnd:'12:00',endDayOffset:0};
 const review=reviewCandidateDates(birth,opts),v=compareReviewedDateEvidence(review,a,b);
 const w=v.concurrentWindowPeriods,role=(windows,anchor)=>compareOccupiedDateDualContacts(windows,anchor).samePairSource.branch.intervals[0].changes[0].roleContrast;
 assert.equal(role(w),undefined);
 for(const badPillar of [null,'Mu Yu','Gap Sin nope','Mu Sin']){
  const copy=structuredClone(w);copy.second.slices[0].pillars.wolun=badPillar;
  assert.equal(role(copy,'Gap'),undefined);
 }
 const copy=structuredClone(w);copy.first.slices[0].pillars.ilun='Eul Sin'; // invalid sexagenary pair
 assert.equal(role(copy,'Gap'),undefined);
});

test('an additional period for one exact contact is not a swap' ,()=>{
 const a='2024-10-23',b='2024-10-25';
 const natal={...birth,birthDate:'1994-03-09'};
 const review=reviewCandidateDates(natal,{...options,start:a,end:b,position:'month'});
 const v=compareReviewedDateEvidence(review,a,b).occupiedDualContacts;
 assert.ok(v.first.axes.branch.totals['different-contacts']&&v.second.axes.branch.totals['different-contacts']);
 assert.equal(v.swappedPeriods?.branch,undefined);
});

test('an unset birth time preserves a checked swap only while the required Day Stem is invariant',()=>{
 const zone='Asia/Seoul',birthDate='1998-03-18',a='2026-01-26',b='2026-02-04',hour=3600000;
 const make=(birthTime,dayRule)=>({birthDate,birthTime,zone,dayRule});
 const compare=(birth,position='day')=>compareReviewedDateEvidence(reviewCandidateDates(birth,{
  start:a,end:b,time:'23:00',windowEnd:'01:00',endDayOffset:1,zone,dayRule:'midnight',position,
 }),a,b).occupiedDualContacts;
 const stemSet=input=>[...new Set(natalClockCoverageFor(input).charts.map(x=>x.day.stem))].sort();
 const known=compare(make('10:10','midnight')).swappedPeriods.stem;
 assert.equal(known.elapsedMs,hour);
 const midnight=make('','midnight');
 assert.deepEqual(stemSet(midnight),['Gap']);
 assert.equal(natalClockCoverageFor(midnight).charts.length,12);
 assert.deepEqual(compare(midnight).swappedPeriods.stem,known);
 const late=make('','late-rat');
 assert.deepEqual(stemSet(late),['Eul','Gap']);
 const split=compare(late);
 assert.equal(split.swappedPeriods?.stem,undefined);
 for(const side of ['first','second']){
  assert.equal(split[side].axes.stem.totals.unresolved,2*hour);
  assert.equal(split[side].axes.stem.totals.neither,0);
 }
 const lateKnown=make('23:10','late-rat');
 assert.equal(chart(lateKnown).pillars.day.stem,'Eul');
 assert.deepEqual(compare(make('10:10','late-rat')).swappedPeriods.stem,known);
 const noSwap=compare(lateKnown);
 assert.equal(noSwap.swappedPeriods?.stem,undefined);
 assert.deepEqual(noSwap.first.axes.stem.intervals.map(row=>row.state),['coordination-only','adjustment-only']);
 const hourUnknown=compare(midnight,'hour');
 assert.equal(hourUnknown.first.axes.stem.totals.unresolved,2*hour);
 assert.equal(hourUnknown.swappedPeriods?.stem,undefined);
});

test('an exact exchange can be conditional on one of two feasible natal Day Stems',()=>{
 const zone='Asia/Seoul',birthDate='1998-03-18',a='2026-01-26',b='2026-02-04',hour=3600000;
 const opts={start:a,end:b,time:'23:00',windowEnd:'01:00',endDayOffset:1,zone,dayRule:'midnight',position:'day'};
 const at=birthTime=>({birthDate,birthTime,zone,dayRule:'late-rat'});
 const compared=(time,options=opts)=>compareReviewedDateEvidence(reviewCandidateDates(at(time),options),a,b);
 const exact=compared('10:10').occupiedDualContacts.swappedPeriods.stem;
 const split=compared('');
 const clock=natalClockCoverageFor(at(''));
 const n=stem=>clock.charts.filter(row=>row.day.stem===stem).length;
 assert.equal(split.occupiedDualContacts.swappedPeriods?.stem,undefined);
 assert.deepEqual(split.conditionalStemSwaps,{totalCases:clock.charts.length,groups:[
  {stem:'Gap',cases:n('Gap'),exchange:exact},{stem:'Eul',cases:n('Eul'),exchange:null},
 ]});
 assert.equal(exact.elapsedMs,hour);
 assert.equal(compared('23:10').conditionalStemSwaps,undefined);
 assert.equal(compared('',{...opts,position:'hour'}).conditionalStemSwaps,undefined);
 const review=reviewCandidateDates(at(''),opts);
 const reverse=compareReviewedDateEvidence(review,b,a).conditionalStemSwaps;
 assert.deepEqual(reverse.groups[0].exchange.intervals[0].rules.map(x=>[x.first,x.second]),
  exact.intervals[0].rules.map(x=>[x.second,x.first]));
 assert.equal(compareReviewedDateEvidence({...review,dayStemCases:{...review.dayStemCases,totalCases:review.dayStemCases.totalCases+1}},a,b).conditionalStemSwaps,undefined);
});

test('different booking lengths do not erase a verified difference inside their common prefix',()=>{
 const read=(windowEnd,base=options)=>compareReviewedDateEvidence(
  reviewCandidateDates(birth,{...base,windowEnd}),first,second).concurrentWindowPeriods;
 const twoHours=read('01:00'),threeHours=read('02:00');
 const pair={first:twoHours.first,second:threeHours.second};
 const checked=compareOccupiedDateDualContacts(pair);
 const firstPart={startOffsetMs:0,endOffsetMs:hour,elapsedMs:hour,first:'same-contact',second:'different-contacts'};
 assert.deepEqual(checked.crossedContacts.branch,{sharedPrefixMs:2*hour,elapsedMs:hour,intervals:[firstPart]});
 assert.deepEqual([checked.first.elapsedMs,checked.second.elapsedMs],[2*hour,3*hour]);
 const reversed=compareOccupiedDateDualContacts({first:pair.second,second:pair.first});
 assert.deepEqual(reversed.crossedContacts.branch,{sharedPrefixMs:2*hour,elapsedMs:hour,
  intervals:[{...firstPart,first:firstPart.second,second:firstPart.first}]});
 assert.equal(compareOccupiedDateDualContacts({...pair,second:{...pair.second,status:'partial'}}).crossedContacts,undefined);
 const latter=read('02:00',{...options,time:'00:00',endDayOffset:0});
 assert.equal(compareOccupiedDateDualContacts({...pair,second:latter.second}).crossedContacts,undefined);
 assert.equal(checked.coexistenceUnequalOffsets?.branch,undefined,'a non-overlapping tail is not counted as an exclusive match');
});

test('a spring-forward booking uses only actual shared offsets for its contact contrast',()=>{
 const start='2026-03-04',end='2026-03-07';
 const r=reviewCandidateDates({...birth,birthDate:'1994-11-18'},{
  start,end,zone:'America/New_York',dayRule,time:'23:00',windowEnd:'04:00',endDayOffset:1,position:'month',
 });
 const v=compareReviewedDateEvidence(r,start,end).occupiedDualContacts;
 assert.deepEqual([v.first.elapsedMs,v.second.elapsedMs],[5*hour,4*hour]);
 assert.deepEqual(v.crossedContacts.branch,{sharedPrefixMs:4*hour,elapsedMs:3*hour,intervals:[
  {startOffsetMs:hour,endOffsetMs:4*hour,elapsedMs:3*hour,first:'same-contact',second:'different-contacts'},
 ]});
 const reverse=compareReviewedDateEvidence(r,end,start).occupiedDualContacts;
 assert.deepEqual(reverse.crossedContacts.branch,{...v.crossedContacts.branch,
  intervals:[{...v.crossedContacts.branch.intervals[0],first:'different-contacts',second:'same-contact'}]});
});

test('a half-hour spring transition preserves the longer booking’s own verified signs and rules',()=>{
 const timeZone='Australia/Lord_Howe',a='2026-09-30',b='2026-10-03',m=60000;
 const fixture={...birth,birthDate:'1994-11-18'};
 const inputs={...options,start:a,end:b,zone:timeZone,time:'23:00',windowEnd:'04:00',position:'hour'};
 const reviewed=reviewCandidateDates(fixture,inputs);
 const compare=(one,two)=>compareReviewedDateEvidence(reviewed,one,two).occupiedDualContacts;
 const v=compare(a,b);
 assert.deepEqual(v.coexistenceUnequalOffsets.branch,{prefixMs:270*m,commonMs:210*m,
  firstOnlyMs:0,secondOnlyMs:0,longer:'first',tailMs:30*m,tailMatchedMs:30*m});
 assert.deepEqual(v.crossedContacts.branch,{sharedPrefixMs:270*m,elapsedMs:210*m,
  intervals:[{startOffsetMs:60*m,endOffsetMs:270*m,elapsedMs:210*m,first:'same-contact',second:'different-contacts'}]});
 const tail=v.longerTailWitnesses.branch;
 assert.equal(tail.side,'first');
 assert.equal(tail.intervals.length,1);
 const [span]=tail.intervals;
 assert.deepEqual([span.startOffsetMs,span.endOffsetMs,span.elapsedMs,span.state,span.startUtc,span.endExclusiveUtc],
  [270*m,300*m,30*m,'same-contact','2026-09-30T17:00:00.000Z','2026-09-30T17:30:00.000Z']);
 assert.deepEqual(span.witnesses.map(x=>[
  x.natal,x.observed,x.coordination.map(r=>[r.id,r.level]),x.adjustment.map(r=>[r.id,r.level]),
 ]),[['Sa','Sin',[['six-harmony','ilun']],[['six-break','ilun'],['punishment-pair','ilun']]]]);
 assert.deepEqual(compare(b,a).longerTailWitnesses.branch,{...tail,side:'second'});
 const gap=compareReviewedDateEvidence(reviewCandidateDates(fixture,{...inputs,windowEnd:'02:15'}),a,b).occupiedDualContacts;
 assert.equal(gap.second.status,'finish-clock-unresolved');
 assert.equal(gap.second.elapsedMs,null);
 assert.equal(gap.crossedContacts,undefined);
 assert.equal(gap.longerTailWitnesses,undefined);
});

test('the same mixed pair has retained yearly support even when the monthly source is absent in the other booking',()=>{
 const a='2025-06-04',b='2025-06-06',natal={birthDate:'1997-01-18',birthTime:'10:10',zone};
 const opts={start:a,end:b,time:'08:00',windowEnd:'12:00',zone,position:'day'};
 const review=reviewCandidateDates(natal,opts);
 const compare=(x,y)=>compareReviewedDateEvidence(review,x,y);
 const v=compare(a,b),c=v.occupiedDualContacts;
 assert.equal(c.first.axes.branch.totals['same-contact'],4*hour);
 assert.equal(c.second.axes.branch.totals['same-contact'],4*hour);
 const [span]=c.retainedYearlyPair.branch.intervals;
 assert.deepEqual([span.startOffsetMs,span.endOffsetMs,span.elapsedMs],[0,4*hour,4*hour]);
 assert.deepEqual(span.changes.map(({natal,observed,retained,monthlyOn,rules})=>[natal,observed,retained,monthlyOn,rules.map(x=>x.id).sort()]),
  [['Sin','Sa','seun','first',['punishment-pair','six-break','six-harmony']]]);
 assert.deepEqual(compare(b,a).occupiedDualContacts.retainedYearlyPair.branch.intervals,[{...span,changes:span.changes.map(x=>({...x,monthlyOn:'second'}))}]);
 assert.equal(c.samePairSource?.branch,undefined);
 const w=v.concurrentWindowPeriods;
 assert.equal(compareOccupiedDateDualContacts({first:w.first,second:w.first}).retainedYearlyPair?.branch,undefined);
 const unknown=structuredClone(w);unknown.second.slices[0].natalEvidence.wolun.branch=null;
 assert.equal(compareOccupiedDateDualContacts(unknown).retainedYearlyPair?.branch,undefined);
 const partial=structuredClone(w);
 partial.first.slices[0].natalEvidence.wolun.branch.matches=partial.first.slices[0].natalEvidence.wolun.branch.matches.filter(x=>x.id!=='six-harmony');
 assert.equal(compareOccupiedDateDualContacts(partial).retainedYearlyPair?.branch,undefined);
});

test('the exact annual and additional monthly mixed branch contact can supply different visible roles and the same principal',()=>{
 const a='2025-06-04',b='2025-06-06',natal={birthDate:'1997-01-18',birthTime:'10:10',zone};
 const opts={start:a,end:b,time:'08:00',windowEnd:'12:00',zone,position:'day'};
 const r=reviewCandidateDates(natal,opts),v=compareReviewedDateEvidence(r,a,b);
 const result=v.occupiedDualContacts.retainedYearlyPair.branch;
 const [span]=result.intervals;
 const expected={anchor:'Gyeong',year:{pillar:'Eul Sa',visible:'direct-wealth',principal:'seven-killings'},
  month:{pillar:'Sin Sa',visible:'rival',principal:'seven-killings'}};
 assert.deepEqual(span.changes[0].roleContrast,expected);
 assert.deepEqual(compareReviewedDateEvidence(r,b,a).occupiedDualContacts.retainedYearlyPair.branch.intervals[0].changes[0].roleContrast,expected);
 const w=v.concurrentWindowPeriods;
 const contrast=(windows,stem)=>compareOccupiedDateDualContacts(windows,stem).retainedYearlyPair.branch.intervals[0].changes[0].roleContrast;
 assert.equal(contrast(w),undefined);
 const inconsistent=structuredClone(w);inconsistent.second.slices[0].pillars.seun='Jeong Sa';
 assert.equal(contrast(inconsistent,'Gyeong'),undefined);
 const wrongBranch=structuredClone(w);wrongBranch.first.slices[0].pillars.wolun='Im O';
 assert.equal(contrast(wrongBranch,'Gyeong'),undefined);
 const sameStem=structuredClone(w);sameStem.first.slices[0].pillars.wolun='Eul Sa';
 assert.equal(contrast(sameStem,'Gyeong'),undefined);
 const unknown=reviewCandidateDates({...natal,birthTime:'',dayRule:'late-rat'},opts);
 assert.equal(unknown.confirmedDayStem,undefined);
});

test('a yearly and monthly base can persist while the two bookings differ only in their daily evidence',()=>{
 const a='2024-10-23',b='2024-10-25',natal={...birth,birthDate:'1994-03-09'};
 const review=reviewCandidateDates(natal,{...options,start:a,end:b,position:'month'});
 const pair=(x,y)=>compareReviewedDateEvidence(review,x,y);
 const current=pair(a,b);
 const read=v=>v.dailyOnSharedBase.branch;
 const witness=({lane,natal,observed,id,level,repeatsBase})=>[lane,natal,observed,id,level,repeatsBase];
 const actual=read(current.occupiedDualContacts);
 assert.equal(actual.elapsedMs,2*hour);
 assert.equal(current.occupiedDualContacts.swappedPeriods?.branch,undefined);
 const [before,after]=actual.intervals;
 assert.deepEqual(before.base.map(witness),[
  ['adjustment','Myo','Jin','six-harm','seun',undefined],
  ['coordination','Myo','Sul','six-harmony','wolun',undefined],
 ]);
 assert.deepEqual(after.base,before.base);
 assert.deepEqual([before.startOffsetMs,before.endOffsetMs,after.startOffsetMs,after.endOffsetMs],[0,hour,hour,2*hour]);
 assert.deepEqual(before.first,[]);
 assert.deepEqual(before.second.map(witness),[['coordination','Myo','Sul','six-harmony','ilun',true]]);
 assert.deepEqual(after.first.map(witness),[['adjustment','Myo','Yu','six-clash','ilun',false]]);
 assert.deepEqual(after.second.map(witness),[['coordination','Myo','Hae','half-combination','ilun',false]]);
 assert.deepEqual(read(pair(b,a).occupiedDualContacts).intervals,actual.intervals.map(row=>({...row,first:row.second,second:row.first})));
 const c=current.concurrentWindowPeriods;
 assert.equal(compareOccupiedDateDualContacts({first:c.first,second:c.first}).dailyOnSharedBase,undefined);
 const unknown=structuredClone(c);unknown.second.slices[0].natalEvidence.ilun.branch=null;
 assert.equal(compareOccupiedDateDualContacts(unknown).dailyOnSharedBase?.branch,undefined);
 const changed=structuredClone(c);
 for(const row of changed.second.slices)row.natalEvidence.seun.branch.observed='Sa';
 assert.equal(compareOccupiedDateDualContacts(changed).dailyOnSharedBase?.branch,undefined);
 const clipped={first:c.first,second:{...c.second,slices:c.second.slices.slice(0,1)}};
 assert.equal(read(compareOccupiedDateDualContacts(clipped)).elapsedMs,hour);
});

test('the same Sa–Sin pair still supports both lanes when the two bookings add different daily witnesses',()=>{
 const record={birthDate:'1994-03-25',birthTime:'10:10',zone,dayRule};
 const one='2028-02-16',two='2028-02-17';
 const opts={start:one,end:two,time:'23:00',windowEnd:'01:00',endDayOffset:1,zone,dayRule,position:'hour'};
 const v=reviewCandidateDates(record,opts);
 const read=(a=one,b=two,r=v)=>compareReviewedDateEvidence(r,a,b);
 const p=read();
 const actual=p.occupiedDualContacts.dailyOnSharedPairBase.branch;
 const daily=(observed,id,repeat)=>[observed,id,'ilun',repeat];
 const stable=[
  ['In','punishment-pair','wolun',null],['In','six-harm','wolun',null],
  ['Sin','punishment-pair','seun',null],['Sin','six-break','seun',null],['Sin','six-harmony','seun',null],
 ];
 const repeated=['punishment-pair','six-break','six-harmony'].map(id=>daily('Sin',id,true));
 const shape=({startOffsetMs,endOffsetMs,base,first,second})=>{
  const slim=rows=>rows.map(({natal,observed,id,level,repeatsBase})=>{
   assert.equal(natal,'Sa');return [observed,id,level,repeatsBase??null];
  });
  return [startOffsetMs,endOffsetMs,slim(base),slim(first),slim(second)];
 };
 assert.equal(actual.elapsedMs,2*hour);
 assert.deepEqual(actual.intervals.map(shape),[
  [0,hour,stable,[],repeated],[hour,2*hour,stable,repeated,[daily('Yu','half-combination',false)]],
 ]);
 assert.deepEqual(read(two,one).occupiedDualContacts.dailyOnSharedPairBase.branch.intervals.map(shape),
  actual.intervals.map(({first,second,...row})=>shape({...row,first:second,second:first})));
 assert.equal(p.occupiedDualContacts.dailyOnSharedBase?.branch,undefined);
 const w=p.concurrentWindowPeriods;
 const blank=structuredClone(w);blank.second.slices[0].natalEvidence.wolun.branch=null;
 assert.deepEqual(compareOccupiedDateDualContacts(blank).dailyOnSharedPairBase?.branch,
  {elapsedMs:hour,intervals:[actual.intervals[1]]});
 for(const row of blank.second.slices)row.natalEvidence.wolun.branch=null;
 assert.equal(compareOccupiedDateDualContacts(blank).dailyOnSharedPairBase?.branch,undefined);
 assert.equal(compareOccupiedDateDualContacts({first:w.first,second:w.first}).dailyOnSharedPairBase?.branch,undefined);
 const noBase=structuredClone(w);
 for(const side of [noBase.first,noBase.second])for(const slice of side.slices)
  slice.natalEvidence.seun.branch.matches=slice.natalEvidence.seun.branch.matches.filter(x=>x.id!=='six-harmony');
 assert.equal(compareOccupiedDateDualContacts(noBase).dailyOnSharedPairBase?.branch,undefined);
 const unknown=read(one,two,reviewCandidateDates({...record,birthTime:''},opts));
 assert.equal(unknown.occupiedDualContacts.dailyOnSharedPairBase?.branch,undefined);
 const sameChart=unknown.conditionalDualContacts.alternatives.find(r=>r.branch==='Sa');
 assert.deepEqual(sameChart.comparison.dailyOnSharedPairBase.branch,actual);
});
