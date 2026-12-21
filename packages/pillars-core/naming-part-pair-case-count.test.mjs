import test from 'node:test';
import assert from 'node:assert/strict';
import {namingNatalContext,namingComparisonToNatal,namingPartClockContrast} from './naming-natal-context.mjs';
import {reviewNamingParts} from './naming-review.mjs';
const zone='Asia/Seoul',parts=[{kind:'given',label:'Kaya',onsets:['k'],meaning:{label:'silver',phase:'Metal'}}];
const view=(dayRule,birthTime='')=>namingComparisonToNatal(namingNatalContext({birthDate:'1990-01-04',birthTime,zone,dayRule}),reviewNamingParts(parts));
const checked=dayRule=>namingPartClockContrast(view(dayRule))[0];
const counts=r=>Object.fromEntries(r.records.map(x=>[x.sound+'/'+x.meaning,x.cases]));
test('whole chart counts explain five sound–meaning patterns without weighting their examples',()=>{
 const a=checked('midnight'),b=checked('late-rat');
 assert.deepEqual([a.totalCases,b.totalCases],[12,13]);
 const wanted={'visible/hidden-only':6,'hidden-only/hidden-only':1,'not-found/hidden-only':1,'not-found/visible':3,'hidden-only/visible':1};
 assert.deepEqual(counts(a),wanted);
 assert.deepEqual(counts(b),{...wanted,'not-found/visible':4});
 for(const x of [a,b]){
  assert.equal(x.records.reduce((n,row)=>n+row.cases,0),x.totalCases);
  assert.equal(x.eachVisible,true);assert.equal(x.visibleTogether,false);
 }
});
test('a duplicate chart does not increase a count and contradictory evidence withholds counting',()=>{
 const good=view('midnight');
 const x=structuredClone(good);
 const repeat=structuredClone(x.phaseClockCoverage.placements[0]);
 x.phaseClockCoverage.placements.push(repeat);
 assert.deepEqual(namingPartClockContrast(x),namingPartClockContrast(good));
 const bad=structuredClone(repeat);bad.states.Wood='not-found';
 x.phaseClockCoverage.placements.push(bad);
 assert.deepEqual(namingPartClockContrast(x),[]);
 assert.deepEqual(namingPartClockContrast(view('midnight','10:10')),[]);
});
