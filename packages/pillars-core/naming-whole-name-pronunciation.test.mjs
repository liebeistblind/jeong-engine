import test from 'node:test';
import assert from 'node:assert/strict';
import {namingNatalContext,namingComparisonToNatal,namingWholeNamePronunciationPairs} from './naming-natal-context.mjs';
import {reviewNamingParts} from './naming-review.mjs';
const natal=namingNatalContext({birthDate:'1990-01-18',birthTime:'',zone:'Asia/Seoul',dayRule:'midnight'});
const parts=['given','family'].map(kind=>({kind,label:'Fictional '+kind,meaning:{phase:'Fire',label:'warmth'}}));
const read=(syllables,p=parts)=>namingComparisonToNatal(natal,reviewNamingParts(p.map((row,i)=>({...row,onsets:syllables[i]}))));
test('two whole-name pronunciations can have identical totals supported by different complete charts',()=>{
 const a=read([['k'],['m']]),b=read([['m'],['s']]),result=namingWholeNamePronunciationPairs(a,b.sounds);
 assert.deepEqual(result.rosters,[['Wood','Fire','Earth'],['Fire','Earth','Metal']]);
 assert.equal(result.totalCases,12);assert.equal(result.equalTotals,true);
 assert.deepEqual(result.totals,[{visible:2,'hidden-included':10,missing:0},{visible:2,'hidden-included':10,missing:0}]);
 assert.deepEqual(result.pairs.map(x=>[x.results.join('/'),x.cases,x.example.hour]),[
   ['hidden-included/hidden-included',8,'Im Ja'],['visible/hidden-included',2,'Gap In'],['hidden-included/visible',2,'Gyeong Sin'],
 ]);
 const reversed=namingWholeNamePronunciationPairs(b,a.sounds);
 assert.deepEqual(reversed.pairs,result.pairs.map(({results,examplePhaseEvidence,...rest})=>({...rest,results:results.toReversed(),examplePhaseEvidence:examplePhaseEvidence.toReversed()})));
 const cover=a.phaseClockCoverage;
 const dupe={...a,phaseClockCoverage:{...cover,placements:[...cover.placements,cover.placements[0]]}};
 assert.deepEqual(namingWholeNamePronunciationPairs(dupe,b.sounds),result);
});
test('one shared hidden-only verdict can contain two different whole-chart phase patterns',()=>{
 const a=read([['k'],['m']]),b=read([['k'],['s']]);
 const r=namingWholeNamePronunciationPairs(a,b.sounds);
 const group=r.pairs.find(p=>p.results.every(s=>s==='hidden-included'));
 assert.equal(group.cases,10);
 assert.deepEqual(group.hiddenPatterns,[
  {bySide:[['Wood'],['Wood','Metal']],cases:8},{bySide:[['Wood'],['Wood']],cases:2},
 ]);
 const reverse=namingWholeNamePronunciationPairs(b,a.sounds).pairs.find(p=>p.results.every(s=>s==='hidden-included'));
 assert.deepEqual(reverse.hiddenPatterns,group.hiddenPatterns.map(p=>({...p,bySide:p.bySide.toReversed()})));
 const cover=a.phaseClockCoverage,dupe={...a,phaseClockCoverage:{...cover,placements:[...cover.placements,cover.placements[0]]}};
 assert.deepEqual(namingWholeNamePronunciationPairs(dupe,b.sounds),r);
 assert.ok(r.pairs.filter(p=>p!==group).every(p=>!p.hiddenPatterns));
});

test('requires complete declared meanings and both full pronunciations, not just one name part',()=>{
 const a=read([['k'],['m']]),b=read([['m'],['s']]);
 assert.equal(namingWholeNamePronunciationPairs(a,b.sounds.filter(x=>x.part===0)),null);
 assert.equal(namingWholeNamePronunciationPairs(a,read([['m'],['s',null]]).sounds),null);
 assert.equal(namingWholeNamePronunciationPairs(a,read([['m'],['r']]).sounds),null);
 assert.equal(namingWholeNamePronunciationPairs(a,a.sounds),null);
 assert.equal(namingWholeNamePronunciationPairs(read([['k'],['m']],[parts[0],{...parts[1],meaning:null}]),b.sounds),null);
 const vowel=read([['','m'],['s']]);
 assert.deepEqual(namingWholeNamePronunciationPairs(a,vowel.sounds),namingWholeNamePronunciationPairs(a,b.sounds));
});
test('changing the chart boundary can add a chart where both pronunciations are visible',()=>{
 const late=namingNatalContext({birthDate:'1990-01-18',birthTime:'',zone:'Asia/Seoul',dayRule:'late-rat'});
 const withLate=(pronunciation)=>namingComparisonToNatal(late,reviewNamingParts(parts.map((part,i)=>({...part,onsets:pronunciation[i]}))));
 const result=namingWholeNamePronunciationPairs(withLate([['k'],['m']]),withLate([['m'],['s']]).sounds);
 assert.equal(result.totalCases,13);
 assert.equal(result.equalTotals,true);
 assert.deepEqual(result.totals,[{visible:3,'hidden-included':10,missing:0},{visible:3,'hidden-included':10,missing:0}]);
 const common=result.pairs.filter(p=>p.results.every(status=>status==='visible'));
 assert.equal(common.length,1);
 assert.equal(common[0].cases,1);
 assert.equal(common[0].example.hour,'Gap Ja');
});

test('equal summary in every chart does not hide a differing hidden-only phase',()=>{
 const late=namingNatalContext({birthDate:'1973-02-03',birthTime:'',zone:'Asia/Seoul',dayRule:'late-rat'});
 const get=tones=>namingComparisonToNatal(late,reviewNamingParts(parts.map((part,i)=>({
  ...part,meaning:{phase:'Wood',label:'growth'},onsets:[tones[i]],
 }))));
 const a=get(['k','k']),b=get(['k','n']);
 const r=namingWholeNamePronunciationPairs(a,b.sounds);
 assert.equal(r.hiddenContrastWithSameSummaries,true);
 assert.equal(r.totalCases,13);
 assert.deepEqual(r.totals,Array.from({length:2},()=>({visible:4,'hidden-included':4,missing:5})));
 assert.deepEqual(r.pairs.find(x=>x.results.every(q=>q==='hidden-included')).hiddenPatterns,[
  {bySide:[['Wood'],['Wood']],cases:3},{bySide:[['Wood'],['Wood','Fire']],cases:1},
 ]);
 assert.equal(namingWholeNamePronunciationPairs(a,a.sounds),null);
 assert.equal(namingWholeNamePronunciationPairs(a,get(['k',null]).sounds),null);
});

test('one hidden-only chart can be enough to distinguish the two complete pronunciations',()=>{
 const chart=namingNatalContext({birthDate:'1991-04-27',birthTime:'',zone:'Asia/Seoul',dayRule:'late-rat'});
 const get=(onset)=>namingComparisonToNatal(chart,reviewNamingParts(parts.map((part,i)=>({
  ...part,meaning:{phase:'Wood',label:'growth'},onsets:[i===0?'k':onset],
 }))));
 const a=get('k'),b=get('n'),r=namingWholeNamePronunciationPairs(a,b.sounds);
 assert.equal(r?.hiddenContrastWithSameSummaries,true);
 assert.equal(r.totalCases,13);
 assert.deepEqual(r.totals,Array.from({length:2},()=>({visible:12,'hidden-included':1,missing:0})));
 const hidden=result=>result.pairs.find(row=>row.results.every(tag=>tag==='hidden-included'));
 assert.deepEqual(hidden(r).example,{year:'Sin Mi',month:'Im Jin',day:'Mu Jin',hour:'Im Ja'});
 assert.deepEqual(hidden(r).hiddenPatterns,[{bySide:[['Wood'],['Wood','Fire']],cases:1}]);
 assert.deepEqual(hidden(namingWholeNamePronunciationPairs(b,a.sounds)).hiddenPatterns,[{bySide:[['Wood','Fire'],['Wood']],cases:1}]);
 assert.equal(namingWholeNamePronunciationPairs(a,a.sounds),null);
 assert.equal(namingWholeNamePronunciationPairs(a,get(null).sounds),null);
});

test('both pronunciations can lack different phases on the very same intact birth charts',()=>{
 const chart=namingNatalContext({birthDate:'1986-07-01',birthTime:'',zone:'Asia/Seoul',dayRule:'midnight'});
 const get=onset=>namingComparisonToNatal(chart,reviewNamingParts(parts.map((part,i)=>({
  ...part,meaning:{phase:'Wood',label:'growth'},onsets:[i===0?'k':onset],
 }))));
 const a=get('s'),b=get('h'),r=namingWholeNamePronunciationPairs(a,b.sounds);
 assert.deepEqual(r.rosters,[['Wood','Metal'],['Wood','Water']]);
 const missing=comparison=>comparison.pairs.find(row=>row.results.join('/')==='missing/missing');
 assert.equal(missing(r).cases,2);
 assert.deepEqual(missing(r).missingPatterns,[{bySide:[['Metal'],['Water']],cases:2}]);
 assert.deepEqual(chart.phaseClockCoverage.placements.filter(p=>p.states.Metal==='not-found'&&p.states.Water==='not-found')
  .map(x=>x.example.hour),['Gap O','Eul Mi']);
 assert.deepEqual(missing(namingWholeNamePronunciationPairs(b,a.sounds)).missingPatterns,
  [{bySide:[['Water'],['Metal']],cases:2}]);
 assert.ok(r.pairs.filter(row=>row!==missing(r)).every(row=>!row.missingPatterns));
 assert.equal(namingWholeNamePronunciationPairs(a,get(null).sounds),null);
});
