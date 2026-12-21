import test from 'node:test';
import assert from 'node:assert/strict';
import {namingNatalContext,namingComparisonToNatal,namingWholeNamePronunciationPairs} from './naming-natal-context.mjs';
import {reviewNamingParts} from './naming-review.mjs';
const parts=[{kind:'given',label:'Cai',meaning:{label:'warmth',phase:'Fire'}},{kind:'family',label:'Moss',meaning:{label:'clarity',phase:'Metal'}}];
const natal=(dayRule='midnight',birthTime='')=>namingNatalContext({birthDate:'1990-01-18',birthTime,zone:'Asia/Seoul',dayRule});
const read=(clock,onsets)=>namingComparisonToNatal(clock,reviewNamingParts(parts.map((p,i)=>({...p,onsets:onsets[i]}))));
test('a first pronunciation has only separate part witnesses while a second has two whole-chart matches',()=>{
 const clock=natal(),a=read(clock,[['k'],['m']]),b=read(clock,[['n'],['n']]);
 const r=namingWholeNamePronunciationPairs(a,b.sounds);
 assert.deepEqual(r.partVisibilityContrast,{splitSide:0,jointSide:1,jointVisible:2,partCounts:[{part:0,visible:2},{part:1,visible:2}]});
 assert.deepEqual(r.totals,[{visible:0,'hidden-included':12,missing:0},{visible:2,'hidden-included':10,missing:0}]);
 const reversed=namingWholeNamePronunciationPairs(b,a.sounds);
 assert.deepEqual(reversed.partVisibilityContrast,{...r.partVisibilityContrast,splitSide:1,jointSide:0});
 const dupe={...a,phaseClockCoverage:{...a.phaseClockCoverage,placements:[...a.phaseClockCoverage.placements,a.phaseClockCoverage.placements[0]]}};
 assert.deepEqual(namingWholeNamePronunciationPairs(dupe,b.sounds).partVisibilityContrast,r.partVisibilityContrast);
});
test('same-chart matches on both readings, assumed whole name, or incomplete sound path cannot establish the split claim',()=>{
 const late=natal('late-rat'),x=read(late,[['k'],['m']]),y=read(late,[['n'],['n']]);
 const r=namingWholeNamePronunciationPairs(x,y.sounds);
 assert.ok(r.totals.every(p=>p.visible>0));assert.equal(r.partVisibilityContrast,undefined);
 assert.equal(namingWholeNamePronunciationPairs(x,read(late,[['n'],['n',null]]).sounds),null);
 const known=natal('midnight','10:10');
 assert.equal(namingWholeNamePronunciationPairs(read(known,[['k'],['m']]),read(known,[['n'],['n']]).sounds),null);
});
