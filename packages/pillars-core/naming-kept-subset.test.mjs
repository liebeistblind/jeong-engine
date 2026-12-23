import test from 'node:test';
import assert from 'node:assert/strict';
import {namingNatalContext,namingComparisonToNatal,keptNamePhaseContrast,keptSoundPhasePlacements,keptResolvedNamingSoundComparison,keptNamingClockComparison} from './naming-natal-context.mjs';
import {reviewNamingParts} from './naming-review.mjs';
const option=(sounds,meanings=[],otherRows=[])=>({view:{sounds:sounds.map(phase=>({phase})),meanings:meanings.map(phase=>({phase}))},otherRows});
test('kept names distinguish subset overlap from universal and unique phases',()=>{
 const [sound,meaning]=keptNamePhaseContrast([
  option(['Water','Earth','Fire'],['Earth']),
  option(['Earth','Water','Metal'],['Metal']),
  option(['Water','Metal'],['Earth']),
  option([null],[],[{phase:'Earth'}]),
 ]);
 assert.deepEqual(sound,{channel:'sounds',comparable:[0,1,2],skipped:[3],shared:['Water'],
  only:[{index:0,phases:['Fire']}],
  partlyShared:[{options:[0,1],phases:['Earth']},{options:[1,2],phases:['Metal']}]});
 assert.deepEqual(meaning.partlyShared,[{options:[0,2],phases:['Earth']}]);
});
test('a kept option with an unknown sound prevents an exclusive phase inference for other options',()=>{
 const a=option(['Wood'],['Wood']),b=option(['Fire'],['Fire']),vowel=option(['Metal'],['Metal']);
 b.view.sounds.push({phase:null,sourceStatus:'unrecorded'});
 vowel.view.sounds.push({phase:null,sourceStatus:'no-consonant-onset'});
 b.otherRows=[{phase:'Wood',sourceStatus:'classified'}];
 const [sound,meaning]=keptNamePhaseContrast([a,b,vowel]);
 assert.deepEqual(sound.only,[
  {index:0,phases:['Wood'],unresolvedOptions:[1]},
  {index:1,phases:['Fire']},
  {index:2,phases:['Metal'],unresolvedOptions:[1]},
 ]);
 assert.ok(meaning.only.every(row=>!row.unresolvedOptions));
});
test('a single comparable name gives no cross-name inference',()=>{
 assert.deepEqual(keptNamePhaseContrast([option(['Earth']),option([])])[0],
  {channel:'sounds',comparable:[0],skipped:[1],shared:[],only:[]});
});

test('saved sound placements separate name parts, distinguish gaps, and ignore other pronunciations',()=>{
 const natal=namingNatalContext({birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul'});
 const make=(items,otherRows=[])=>{
  const parts=items.map(([kind,...onsets])=>({kind,onsets}));
  return {parts,view:namingComparisonToNatal(natal,reviewNamingParts(parts)),otherRows};
 };
 const a=make([['given','k'],['family','p']]);
 const b=make([['family','k'],['given','m']], [{part:1,phase:'Wood',sourceStatus:'classified'}]);
 const c=make([['given','t',null],['family','k']]);
 const wood=rows=>rows.flatMap(x=>x.items.filter(row=>row.phase==='Wood').map(row=>[x.options,row]));
 assert.deepEqual(wood(keptSoundPhasePlacements([a,b,c])),[
  [[0,1],{phase:'Wood',left:['given'],right:['family'],unresolved:[],status:'different-parts'}],
  [[0,2],{phase:'Wood',left:['given'],right:['family'],unresolved:['given'],status:'same-part-unresolved'}],
 ]);
 const exchanged=wood(keptSoundPhasePlacements([b,a]));
 assert.deepEqual(exchanged[0][1],{phase:'Wood',left:['family'],right:['given'],unresolved:[],status:'different-parts'});
 const vowel=make([['given',''],['family','k']]),unmapped=make([['given','ɬ'],['family','k']]);
 assert.equal(wood(keptSoundPhasePlacements([a,vowel]))[0][1].status,'different-parts');
 assert.equal(wood(keptSoundPhasePlacements([a,unmapped]))[0][1].status,'same-part-unresolved');
 assert.deepEqual(wood(keptSoundPhasePlacements([a,make([['given','m']],[{part:0,phase:'Wood'}])])),[]);
});

test('saved names must use the same possible natal chart, not two separate visible witnesses',()=>{
 const birth={birthDate:'1990-01-04',zone:'Asia/Seoul',dayRule:'late-rat'};
 const entry=(onsets,input=birth,meaning)=>({view:namingComparisonToNatal(namingNatalContext(input),
  reviewNamingParts([{kind:'given',onsets,meaning}]))});
 const wood=entry(['k']),metal=entry(['s']);
 const [view]=keptNamingClockComparison([wood,metal]);
 assert.equal(view.totalCases,13);
 assert.deepEqual([view.differentSummaryCases,view.sameSummaryHiddenCases],[12,1]);
 assert.deepEqual(view.rosters,[['Wood'],['Metal']]);
 assert.deepEqual(view.candidates.map(({evidence,cases})=>[evidence,cases]),[
  [['visible','hidden-included'],6],[['hidden-included','hidden-included'],1],
  [['missing','hidden-included'],1],[['missing','visible'],4],[['hidden-included','visible'],1],
 ]);
 assert.ok(view.candidates.every(row=>!row.evidence.every(x=>x==='visible')));
 assert.equal(view.candidates.reduce((total,row)=>total+row.cases,0),13);
 const [reverse]=keptNamingClockComparison([metal,wood]);
 assert.deepEqual(reverse.candidates.map(x=>x.evidence),view.candidates.map(x=>[...x.evidence].reverse()));
 assert.deepEqual([reverse.differentSummaryCases,reverse.sameSummaryHiddenCases],[12,1]);
 assert.deepEqual(keptNamingClockComparison([wood,entry(['s'],{...birth,birthDate:'1988-07-01'})]),[]);
 assert.deepEqual(keptNamingClockComparison([wood,entry(['s'],{...birth,birthTime:'10:10'})]),[]);
 assert.deepEqual(keptNamingClockComparison([wood,entry(['s',null],birth,{label:'silver',phase:'Metal'})]),[]);
 assert.equal(keptNamingClockComparison([wood,entry(['s',''])]).length,1);
 const [onlyDifferent]=keptNamingClockComparison([wood,entry(['h'])]);
 assert.equal(onlyDifferent.sameSummaryHiddenCases,undefined);
 const midnight={...birth,dayRule:'midnight'};
 assert.equal(keptNamingClockComparison([entry(['k'],midnight),entry(['s'],midnight)])[0].totalCases,12);
 assert.deepEqual(keptNamingClockComparison([wood,entry(['s'],midnight)]),[]);
});

test('saved names retain different phase patterns within the same coarse chart group',()=>{
 const natal=namingNatalContext({birthDate:'1990-01-04',zone:'Asia/Seoul',dayRule:'late-rat'});
 const option=onsets=>({view:namingComparisonToNatal(natal,reviewNamingParts([{kind:'given',onsets}]))});
 const a=option(['k','n']),b=option(['k','s']);
 const [out]=keptNamingClockComparison([a,b]);
 const group=out.candidates.find(row=>row.evidence.join('/')==='missing/missing');
 assert.equal(group.cases,5);
 assert.deepEqual(group.phasePatterns.map(({states,cases,example})=>[states.Wood,states.Fire,states.Metal,cases,example.hour]),[
  ['not-found','visible','hidden-only',1,'Gi Sa'],
  ['not-found','visible','visible',4,'Gyeong O'],
 ]);
 let accounted=0;
 for(const bucket of out.candidates){
  assert.equal(bucket.cases,bucket.phasePatterns.reduce((sum,row)=>sum+row.cases,0));
  for(const row of bucket.phasePatterns){
   const exact=natal.phaseClockCoverage.placements.find(c=>
    ['year','month','day','hour'].every(pos=>c.example[pos]===row.example[pos]));
   for(const [phase,value] of Object.entries(row.states))assert.equal(exact.states[phase],value);
  }
  accounted+=bucket.cases;
 }
 assert.equal(accounted,13);
 const [opposite]=keptNamingClockComparison([b,a]);
 assert.deepEqual(opposite.candidates.map(x=>x.phasePatterns),out.candidates.map(x=>x.phasePatterns));
});

test('saved names on the same feasible chart can both lack a phase, but lack different phases',()=>{
 const natal=namingNatalContext({birthDate:'1986-07-01',zone:'Asia/Seoul',dayRule:'late-rat'});
 const make=(...onsets)=>({view:namingComparisonToNatal(natal,reviewNamingParts([{kind:'given',onsets}]))});
 const a=make('s'),b=make('h');
 const [result]=keptNamingClockComparison([a,b]);
 assert.equal(result.totalCases,13);
 assert.equal(result.sameSummaryMissingCases,2);
 assert.deepEqual(result.rosters,[['Metal'],['Water']]);
 const tied=result.candidates.find(({evidence})=>evidence.every(key=>key==='missing'));
 assert.equal(tied.cases,2);
 assert.deepEqual(tied.phasePatterns.map(p=>[p.states,p.cases]),[[{Metal:'not-found',Water:'not-found'},2]]);
 const [reverse]=keptNamingClockComparison([b,a]);
 assert.equal(reverse.sameSummaryMissingCases,2);
 assert.deepEqual(reverse.rosters,[['Water'],['Metal']]);
 assert.equal(keptNamingClockComparison([make('s','h'),make('s','h','m')])[0].sameSummaryMissingCases,undefined);
 assert.deepEqual(keptNamingClockComparison([a,make('h',null)]),[]);
});

test('saved names with equal summaries can rely on different hidden-only phases on the same unknown-hour chart',()=>{
 const birth={birthDate:'1986-07-01',zone:'Asia/Seoul',dayRule:'late-rat'};
 const natal=namingNatalContext(birth);
 const make=(onsets,context=natal)=>({view:namingComparisonToNatal(context,reviewNamingParts([{kind:'given',onsets}]))});
 const a=make(['s','h']), b=make(['m','s','h']);
 const [result]=keptNamingClockComparison([a,b]);
 assert.deepEqual([result.differentSummaryCases,result.sameSummaryHiddenCases],[0,2]);
 assert.equal(result.totalCases,13);
 assert.deepEqual(result.rosters,[['Metal','Water'],['Earth','Metal','Water']]);
 assert.ok(result.candidates.every(({evidence:[l,r]})=>l===r));
 const patterns=result.candidates.find(({evidence})=>evidence[0]==='hidden-included').phasePatterns;
 const differing=patterns.filter(({states})=>states.Earth==='hidden-only');
 assert.deepEqual(differing.map(({states,cases,example})=>[states.Metal,states.Water,cases,example.hour]),[
  ['hidden-only','visible',1,'Gye Sa'],['visible','hidden-only',1,'Byeong Sin'],
 ]);
 assert.equal(keptNamingClockComparison([b,a])[0].sameSummaryHiddenCases,2);
 assert.deepEqual(keptNamingClockComparison([a,make(['s','h'])]),[]);
 assert.deepEqual(keptNamingClockComparison([a,make(['m','s',null])]),[]);
 assert.deepEqual(keptNamingClockComparison([a,make(['m','s','h'],namingNatalContext({...birth,birthDate:'1986-07-02'}))]),[]);
});

test('Resolved saved names distinguish differing hidden and missing phases without candidate counts',()=>{
 const birth={birthDate:'1986-07-01',zone:'Asia/Seoul',dayRule:'late-rat'};
 const make=(onsets,time='10:10')=>({view:namingComparisonToNatal(namingNatalContext({...birth,birthTime:time}),reviewNamingParts([{kind:'given',onsets}]))});
 const a=make(['s','h']),b=make(['m','s','h']);
 const [out]=keptResolvedNamingSoundComparison([a,b]);
 assert.equal(out.reason,'different-hidden');
 assert.deepEqual(out.summaries,['hidden-included','hidden-included']);
 assert.deepEqual(out.sides.map(s=>s.hidden),[['Metal'],['Earth','Metal']]);
 assert.equal(Object.hasOwn(out,'totalCases'),false);
 assert.deepEqual(keptResolvedNamingSoundComparison([b,a])[0].sides,[...out.sides].reverse());
 const [absent]=keptResolvedNamingSoundComparison([make(['s'],'12:10'),make(['h'],'12:10')]);
 assert.equal(absent.reason,'different-missing');assert.deepEqual(absent.sides.map(x=>x.missing),[['Metal'],['Water']]);
 assert.equal(keptResolvedNamingSoundComparison([a,make(['k'])])[0].reason,'different-summary');
 assert.deepEqual(keptResolvedNamingSoundComparison([a,make(['m','s',null])]),[]);
 assert.deepEqual(keptResolvedNamingSoundComparison([a,make(['m','s','h'],'09:10')]),[]);
 assert.deepEqual(keptResolvedNamingSoundComparison([a,make(['s','h'])]),[]);
 const bad=structuredClone(b);bad.view.resolvedMeaningChart.hidden.Earth=[];
 assert.deepEqual(keptResolvedNamingSoundComparison([a,bad]),[]);
});
