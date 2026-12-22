import assert from 'node:assert/strict';
import test from 'node:test';
import {namingNatalContext,namingComparisonToNatal,namingPronunciationClockContrast,namingPronunciationPositionContrast} from './naming-natal-context.mjs';
import {reviewNamingParts} from './naming-review.mjs';

const birth={birthDate:'1990-01-04',zone:'Asia/Seoul',dayRule:'midnight'};
const chart=namingNatalContext(birth);
const make=(onsets,natal=chart)=>namingComparisonToNatal(natal,reviewNamingParts([{kind:'given',onsets}]));
const first=make(['k','s']),other=make(['s','k']);
test('the same phase set can move missing and hidden evidence between exact syllables',()=>{
 assert.equal(namingPronunciationClockContrast(first,other.sounds),null);
 const actual=namingPronunciationPositionContrast(first,other.sounds);
 assert.deepEqual(actual.shared,['Wood','Metal']);
 assert.equal(actual.caseCount,12);
 assert.equal(actual.cohorts.length,5);
 assert.deepEqual(actual.changed,[
  {part:0,syllable:0,first:'Wood',alternate:'Metal'},
  {part:0,syllable:1,first:'Metal',alternate:'Wood'},
 ]);
 const hidden=actual.cohorts.find(x=>x.evidence[0].join('/')==='not-found/hidden-only');
 assert.deepEqual(hidden.evidence,[['not-found','hidden-only'],['hidden-only','not-found']]);
 assert.equal(hidden.cases,1);assert.equal(hidden.example.hour,'Gi Sa');
 assert.deepEqual(hidden.locations.Wood,[]);assert.ok(hidden.locations.Metal.every(x=>x.axis==='hidden'));
 const count=actual.cohorts.find(x=>x.evidence[0].join('/')==='not-found/visible');
 assert.equal(count.cases,3);
 const reversed=namingPronunciationPositionContrast(other,first.sounds);
 assert.deepEqual(reversed.cohorts.map(c=>c.evidence),actual.cohorts.map(c=>c.evidence.map(pair=>[...pair].reverse())));
});

test('a different phase roster, unaligned or unsupported sounds, or no verified birth-clock population does not establish a move',()=>{
 for(const alt of [first,make(['m','s']),make(['s',null]),make(['s','k','k'])])
  assert.equal(namingPronunciationPositionContrast(first,alt.sounds),null);
 const known=namingNatalContext({...birth,birthTime:'10:10'});
 assert.equal(namingPronunciationPositionContrast(make(['k','s'],known),make(['s','k'],known).sounds),null);
 const uncertain={...first,phaseClockCoverage:{...first.phaseClockCoverage,status:'withheld'}};
 assert.equal(namingPronunciationPositionContrast(uncertain,other.sounds),null);
});

test('a confirmed clock keeps the exact syllable contrast without reporting one candidate',()=>{
 const natal=(time,extra={})=>namingNatalContext({...birth,birthTime:time,...extra});
 const options=time=>[make(['k','s'],natal(time)),make(['s','k'],natal(time))];
 const [a,b]=options('10:10');
 const read=(a,b)=>namingPronunciationPositionContrast(a,b.sounds,b);
 const v=read(a,b);
 assert.deepEqual(v.changed,[{part:0,syllable:0,first:'Wood',alternate:'Metal'},
  {part:0,syllable:1,first:'Metal',alternate:'Wood'}]);
 assert.equal(v.scope,'resolved');assert.equal(v.caseCount,undefined);
 assert.equal(v.cohorts,undefined);
 assert.deepEqual(v.chart.evidence,[['not-found','hidden-only'],['hidden-only','not-found']]);
 assert.equal(v.chart.example.hour,'Gi Sa');
 assert.deepEqual(v.chart.locations.Wood,[]);
 assert.ok(v.chart.locations.Metal.every(x=>x.axis==='hidden'));
 assert.deepEqual(read(b,a).chart.evidence,[['hidden-only','not-found'],['not-found','hidden-only']]);
 assert.equal(read(...options('08:10')),null,'both phases hidden is not an exact placement contrast');
 assert.equal(read(a,options('10:11')[1]),null,'even the same whole chart cannot substitute a different recorded clock');
 assert.equal(read(a,make(['s','k'],natal('10:10',{dayRule:'late-rat'}))),null);
 const damaged=structuredClone(a);damaged.resolvedMeaningChart.hidden.Metal.pop();
 assert.equal(read(damaged,b),null);
 const bothDamaged=[damaged,structuredClone(b)];bothDamaged[1].resolvedMeaningChart.hidden.Metal.pop();
 assert.equal(read(...bothDamaged),null,'duplicated incomplete rosters are not proof');
});

test('shared phase types do not make a substitution a reorder',()=>{
 const moreWood=['k','k','s'],moreMetal=['k','s','s'],reordered=['s','k','k'];
 for(const natal of [chart,namingNatalContext({...birth,birthTime:'10:10'})]){
  const read=(x,y)=>{
   const a=make(x,natal),b=make(y,natal);
   return namingPronunciationPositionContrast(a,b.sounds,b);
  };
  const mixed=read(moreWood,moreMetal);
  assert.deepEqual(mixed.changed,[{part:0,syllable:1,first:'Wood',alternate:'Metal'}]);
  assert.deepEqual(mixed.countChanges,[{phase:'Wood',first:2,alternate:1},{phase:'Metal',first:1,alternate:2}]);
  assert.deepEqual(read(moreMetal,moreWood).countChanges,[{phase:'Wood',first:1,alternate:2},{phase:'Metal',first:2,alternate:1}]);
  const reorder=read(moreWood,reordered);
  assert.deepEqual(reorder.countChanges,[]);
  assert.deepEqual(reorder.changed.map(row=>row.syllable),[0,2]);
  if(natal===chart)assert.equal(mixed.caseCount,12);
  else assert.deepEqual(mixed.chart.evidence,[['not-found','hidden-only']]);
 }
});
