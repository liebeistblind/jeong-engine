import test from 'node:test';
import assert from 'node:assert/strict';
import {namingNatalContext,namingComparisonToNatal,namingPartClockContrast,namingWholePartClockEvidence,namingWholePartPronunciationPairs} from './naming-natal-context.mjs';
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

test('equal totals conceal a difference when each reading and meaning are compared on the same chart',()=>{
 const input={...birth,birthDate:'1990-01-18',dayRule:'late-rat'};
 const given={kind:'given',label:'Tasa',onsets:['k','t'],meaning:{label:'hearth',phase:'Fire'}};
 const compare=(a,b,inputOverride={})=>{
  const natal=namingNatalContext({...input,...inputOverride});
  const make=onsets=>namingComparisonToNatal(natal,reviewNamingParts([{...given,onsets}]));
  return namingWholePartPronunciationPairs(make(a),make(b).sounds);
 };
 const [out]=compare(['k','t'],['t','s']);
 assert.equal(out.totalCases,13);
 assert.equal(out.equalTotals,true);
 assert.deepEqual(out.totals,[{visible:3,'hidden-included':10,missing:0},{visible:3,'hidden-included':10,missing:0}]);
 const tally=row=>Object.fromEntries(row.pairs.map(x=>[x.results.join('/'),x.cases]));
 assert.deepEqual(tally(out),{'hidden-included/hidden-included':8,'visible/hidden-included':2,'hidden-included/visible':2,'visible/visible':1});
 const [reversed]=compare(['t','s'],['k','t']);
 const key=row=>row.example.hour+'/'+row.example.day;
 for(const group of out.pairs){
  const reversedGroup=reversed.pairs.find(x=>x.results.join('/')===[...group.results].reverse().join('/'));
  assert.deepEqual([reversedGroup.cases,key(reversedGroup)],[group.cases,key(group)]);
 }
 assert.deepEqual(compare(['k','t'],['t','k']),[]);
 assert.deepEqual(compare(['k','t'],['t','s',null]),[]);
 assert.deepEqual(compare(['k','t'],['t','s'],{birthTime:'10:10'}),[]);
 const natal=namingNatalContext(input);
 const left=namingComparisonToNatal(natal,reviewNamingParts([given]));
 const other=namingComparisonToNatal(natal,reviewNamingParts([{kind:'family',onsets:['t','s']}]));
 for(const row of other.sounds)row.part=1;
 assert.deepEqual(namingWholePartPronunciationPairs(left,other.sounds),[]);
});

test('the witness explains each pronunciation using only its own sound phases and the chosen meaning',()=>{
 const natal=namingNatalContext({...birth,birthDate:'1990-01-18',dayRule:'late-rat'});
 const part={kind:'given',meaning:{label:'hearth',phase:'Fire'}};
 const view=onsets=>namingComparisonToNatal(natal,reviewNamingParts([{...part,onsets}]));
 const [sample]=namingWholePartPronunciationPairs(view(['k','t']),view(['t','s']).sounds);
 const [reverse]=namingWholePartPronunciationPairs(view(['t','s']),view(['k','t']).sounds);
 for(const row of sample.pairs){
  assert.deepEqual(row.examplePhaseEvidence.map(x=>x.map(y=>y.phase)),[['Wood','Fire'],['Fire','Metal']]);
  const chart=natal.phaseClockCoverage.placements.find(x=>x.example===row.example);
  assert.ok(chart);
  for(const line of row.examplePhaseEvidence)
   for(const {phase,status} of line)assert.equal(status,chart.states[phase]);
  const paired=reverse.pairs.find(x=>x.results.join('/')===row.results.slice().reverse().join('/'));
  assert.deepEqual(row.examplePhaseEvidence,paired.examplePhaseEvidence.slice().reverse());
 }
 const off=sample.pairs.find(row=>row.results.join('/')==='visible/hidden-included');
 assert.deepEqual(off.examplePhaseEvidence[1],[{phase:'Fire',status:'visible'},{phase:'Metal',status:'hidden-only'}]);

 const setMissing=({...row})=>({...row,states:{...row.states,Metal:'not-found'}});
 const actual=view(['k','t']);
 const changed={...actual,phaseClockCoverage:{...actual.phaseClockCoverage,placements:actual.phaseClockCoverage.placements.map(setMissing)}};
 const [explicit]=namingWholePartPronunciationPairs(changed,view(['t','s']).sounds);
 assert.ok(explicit.pairs.every(row=>row.examplePhaseEvidence[1].some(x=>x.phase==='Metal'&&x.status==='not-found')));
});

test('two complete single-phase pronunciations can differ with the same meaning and chart',()=>{
 const natal=namingNatalContext({...birth,birthDate:'1990-01-18',dayRule:'late-rat'});
 const meaning={label:'hearth',phase:'Fire'};
 const view=(onsets,includeMeaning=true)=>namingComparisonToNatal(natal,reviewNamingParts([{kind:'given',onsets,
  ...(includeMeaning?{meaning}:{})}]));
 const compare=(a,b)=>namingWholePartPronunciationPairs(view(a),view(b).sounds);
 const [result]=compare(['k'],['s']);
 assert.equal(result.totalCases,13);
 assert.equal(result.equalTotals,true);
 assert.deepEqual(result.sounds,[['Wood'],['Metal']]);
 assert.deepEqual(result.totals,[{visible:3,'hidden-included':10,missing:0},{visible:3,'hidden-included':10,missing:0}]);
 const select=(a,b)=>result.pairs.find(x=>x.results.join('/')===a+'/'+b);
 assert.equal(select('visible','hidden-included').cases,2);
 assert.deepEqual(select('visible','hidden-included').examplePhaseEvidence,[
  [{phase:'Wood',status:'visible'},{phase:'Fire',status:'visible'}],
  [{phase:'Fire',status:'visible'},{phase:'Metal',status:'hidden-only'}],
 ]);
 assert.equal(select('hidden-included','visible').cases,2);
 assert.deepEqual(compare(['k','k'],['s','s']),[result]);
 assert.deepEqual(compare(['k',''],['','s']),[result]);
 assert.deepEqual(compare(['k'],['g']),[],'same mapped phase is not a contrast');
 assert.throws(()=>view([]), RangeError);
 for(const incomplete of [[''],[null],['s',null],['s','r']])
  assert.deepEqual(compare(['k'],incomplete),[]);
 assert.deepEqual(namingWholePartPronunciationPairs(view(['k'],false),view(['s']).sounds),[]);
 // The standalone pairwise view already covers one sound plus a meaning;
 // the whole-part view should not repeat it.
 assert.deepEqual(namingWholePartClockEvidence(view(['k'])),[]);
});
