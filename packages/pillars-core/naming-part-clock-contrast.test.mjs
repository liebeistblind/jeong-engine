import test from 'node:test';
import assert from 'node:assert/strict';
import {namingNatalContext,namingComparisonToNatal,namingPartClockContrast,namingWholePartClockEvidence} from './naming-natal-context.mjs';
import {reviewNamingParts} from './naming-review.mjs';
const birth={birthDate:'1990-01-04',zone:'Asia/Seoul'};
const meaning={label:'silver association',phase:'Metal'};
const original=[{kind:'given',onsets:['k'],meaning}];
test('sounds and chosen meaning cannot borrow visible evidence from different possible births',()=>{
 const natal=namingNatalContext(birth);
 const view=namingComparisonToNatal(natal,reviewNamingParts(original));
 const alternate=namingComparisonToNatal(natal,reviewNamingParts([{...original[0],onsets:['s','h']}]));
 const rows=namingPartClockContrast(view,alternate.sounds);
 assert.equal(rows.filter(x=>x.kind==='primary').length,1);
 const x=rows[0];
 assert.deepEqual([x.part,x.kind,x.sound,x.meaning,x.eachVisible,x.visibleTogether],
  [0,'primary','Wood','Metal',true,false]);
 assert.ok(x.records.some(x=>x.sound==='visible'));
 assert.ok(x.records.some(x=>x.meaning==='visible'));
 assert.ok(x.records.every(x=>x.sound!=='visible'||x.meaning!=='visible'));
 assert.ok(x.records.every(r=>natal.phaseClockCoverage.vectors.some(({states,example})=>
  example===r.example&&states.Wood===r.sound&&states.Metal===r.meaning)));
 assert.deepEqual(rows.filter(x=>x.kind==='alternate').map(x=>x.sound),['Water']);
});
test('no cross-part, same phase, unclassified sound or known-clock inference',()=>{
 const run=(parts,clock={})=>{const v=namingComparisonToNatal(namingNatalContext({...birth,...clock}),reviewNamingParts(parts));return namingPartClockContrast(v);};
 assert.deepEqual(run([{kind:'given',onsets:['k']},{kind:'family',meaning}]),[]);
 assert.deepEqual(run([{...original[0],onsets:['s',null]}]),[]);
 assert.deepEqual(run(original,{birthTime:'10:10'}),[]);
});

test('pairwise sound–meaning visibility does not establish visibility of the whole name part',()=>{
 const natal=namingNatalContext({...birth,dayRule:'late-rat'});
 const part={kind:'given',label:'Kasa',onsets:['k','s'],meaning:{label:'hearth',phase:'Fire'}};
 const view=namingComparisonToNatal(natal,reviewNamingParts([part]));
 const alternate=namingComparisonToNatal(natal,reviewNamingParts([{...part,onsets:['m','n']}])).sounds;
 assert.ok(namingPartClockContrast(view).every(x=>x.visibleTogether));
 const [whole,other]=namingWholePartClockEvidence(view,alternate);
 assert.deepEqual([whole.kind,whole.part,whole.sounds,whole.meaning,whole.pairwiseVisible,whole.separatelySupported],
  ['primary',0,['Wood','Metal'],'Fire',{Wood:true,Metal:true},true]);
 assert.deepEqual(whole.counts,{visible:0,'hidden-included':8,missing:5});
 assert.equal(whole.totalCases,13);
 assert.ok(other.counts.visible>0);assert.equal(other.separatelySupported,false);
 assert.equal(other.kind,'alternate');
 assert.equal(whole.examples.visible,undefined);
 for(const {example,states} of Object.values(whole.examples)){
  const match=natal.phaseClockCoverage.placements.find(row=>row.example===example);
  assert.ok(match);for(const [phase,status] of Object.entries(states))assert.equal(match.states[phase],status);
 }
 assert.deepEqual(namingWholePartClockEvidence(namingComparisonToNatal(natal,reviewNamingParts([
  {...part,onsets:['k','s',null]},
 ]))),[]);
 assert.deepEqual(namingWholePartClockEvidence(namingComparisonToNatal(natal,reviewNamingParts([
  {...part,onsets:['k']},{kind:'family',onsets:['s']},
 ]))),[]);
 const duplicated=structuredClone(view);
 duplicated.phaseClockCoverage.placements.push(duplicated.phaseClockCoverage.placements[0]);
 assert.equal(namingWholePartClockEvidence(duplicated)[0].totalCases,13);
 const conflict=structuredClone(duplicated.phaseClockCoverage.placements[0]);conflict.states.Wood='not-found';
 duplicated.phaseClockCoverage.placements.push(conflict);
 assert.deepEqual(namingWholePartClockEvidence(duplicated),[]);
});
