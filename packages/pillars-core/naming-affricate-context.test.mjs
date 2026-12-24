import test from 'node:test';
import assert from 'node:assert/strict';
import {reviewDeclaredOnset,reviewNamingParts,summarizeNamingSequence,compareNamingPronunciations} from './naming-review.mjs';
import {namingNatalContext,namingComparisonToNatal} from './naming-natal-context.mjs';

const review=onsets=>reviewNamingParts([{kind:'given',onsets}]);

test('explicit affricate hypotheses remain outside the fixed map and never become two independent syllables',()=>{
 for(const sound of ['tʃ','/t͡ʃ/','[t͜ʃ]','dʒ','/d͡ʒ/','[d͜ʒ]']){
  assert.equal(reviewDeclaredOnset(sound).status,'outside-profile');
  const r=review([sound,'h']);
  assert.equal(r.sounds.entries.length,2);assert.equal(r.sounds.entries[0].phase,null);
  assert.equal(r.sounds.adjacent[0].relation,'unresolved');
  assert.deepEqual(summarizeNamingSequence(r.sounds.adjacent),{type:'unresolved',counts:{generation:0,restraint:0,same:0,unresolved:1},partial:true});
  assert.deepEqual(r.sounds.conditional.onsets[0].phases,['Fire','Metal']);
  assert.deepEqual(r.sounds.conditional.pairs[0].assignments,[
   {fromPhase:'Fire',toPhase:'Water',relation:'reverse-restraint'},
   {fromPhase:'Metal',toPhase:'Water',relation:'forward-generation'},
  ]);
 }
});

test('adjacent conditional checks preserve direction and never bridge a missing sound',()=>{
 const r=review(['m','dʒ','tʃ','w','h']);
 assert.deepEqual(r.sounds.conditional.pairs.map(x=>[x.from,x.to,x.status,x.assignments.length]),[[0,1,'different-relations',2],[1,2,'different-relations',4],[2,3,'unconfirmed-neighbor',0]]);
 assert.equal(r.sounds.adjacent.every(x=>x.relation==='unresolved'),true);
 const broad=review(['dʒ','m']);
 assert.deepEqual(broad.sounds.conditional.pairs[0].relations,['forward-generation','reverse-generation']);
 for(const bad of ['ch','sh','ts','[t ʃ]','[tʃ','tʃx','/tʃ/d','θ','w',null,''])assert.equal('conditional' in review([bad,'h']).sounds,false);
 const explicit=compareNamingPronunciations([{kind:'given'}],[[['tʃ','m']],[['t','m']]]);
 assert.ok(explicit.variants[0].conditional);assert.equal('conditional' in explicit.variants[1],false);
});

test('conditional natal comparisons keep separate phase witnesses while the primary sound remains unresolved',()=>{
 const input={birthDate:'1994-02-17',birthTime:'10:10',zone:'Asia/Seoul',dayRule:'midnight'};
 const r=review(['tʃ','h']),natal=namingNatalContext(input);
 const view=namingComparisonToNatal(natal,r),alt=view.conditionalSounds[0];
 assert.equal(view.sounds[0].phase,null);assert.equal(view.sounds[0].dayStemRelation,null);
 assert.deepEqual(alt.options.map(x=>x.phase),['Fire','Metal']);
 for(const option of alt.options){
  assert.deepEqual(option.visibleInChart,natal.visibleLocations[option.phase]);
  assert.deepEqual(option.hiddenInChart,natal.hiddenLocations[option.phase]);
  assert.equal(option.sourceStatus,'experimental-alternative');
 }
 const unknown=namingComparisonToNatal(namingNatalContext({...input,birthTime:''}),r);
 assert.equal(unknown.chartStatus,'partial');
 assert.equal(unknown.conditionalSounds[0].options.some(x=>x.visibleInChart.some(row=>row.position==='hour')),false);
 assert.equal(unknown.sounds[0].phase,null);
});

test('Charlie Bell keeps the given-to-family boundary fixed while only the internal affricate hypothesis differs',()=>{
 const selected=[{kind:'given',label:'Charlie',onsets:['tʃ','l'],meaning:{label:'chosen meaning',phase:'Wood'}},{kind:'family',label:'Bell',onsets:['b'],meaning:{label:'chosen family meaning',phase:'Earth'}}];
 const r=reviewNamingParts(selected);
 assert.deepEqual(r.sounds.entries.map(x=>[x.symbol,x.phase]),[['tʃ',null],['l','Fire'],['b','Earth']]);
 assert.deepEqual(r.sounds.adjacent,[{from:0,to:1,acrossNameParts:false,relation:'unresolved'},{from:1,to:2,acrossNameParts:true,relation:'forward-generation'}]);
 assert.deepEqual(r.sounds.conditional.pairs.map(x=>[x.from,x.to,x.relations]),[[0,1,['same-phase','reverse-restraint']]]);
 assert.deepEqual(r.sounds.conditional.pairs[0].assignments,[{fromPhase:'Fire',toPhase:'Fire',relation:'same-phase'},{fromPhase:'Metal',toPhase:'Fire',relation:'reverse-restraint'}]);
 assert.deepEqual(r.meanings,reviewNamingParts(selected.map((p,i)=>({...p,onsets:i?['b']:['l','l']}))).meanings);
 for(const [label,onset] of [['Charlie','t͡ʃ'],['James','d͜ʒ']]){
  const signal=label==='Charlie'?['l']:[],parts=[{kind:'given',label,onsets:[onset,...signal]},{kind:'family',label:'Bell',onsets:['b']}];
  const result=reviewNamingParts(parts);
  assert.equal(result.sounds.entries[0].symbol,onset);assert.equal(result.sounds.entries[0].phase,null);
  if(label==='James')assert.deepEqual(result.sounds.conditional.pairs[0].relations,['forward-generation','reverse-generation']);
 }
 for(const bad of ['ch','sh','/t ʃ/','/s͡t/','/ˈtʃɑː.li/','/dʒeɪmz/'])assert.equal('conditional' in review([bad,'b']).sounds,false);
});
