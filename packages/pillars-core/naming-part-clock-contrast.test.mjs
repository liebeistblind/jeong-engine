import test from 'node:test';
import assert from 'node:assert/strict';
import {namingNatalContext,namingComparisonToNatal,namingPartClockContrast} from './naming-natal-context.mjs';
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
