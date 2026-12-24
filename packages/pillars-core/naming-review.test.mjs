import {test} from 'node:test';
import assert from 'node:assert/strict';
import {compareNamingPronunciations,namingPhaseRelation,parseDeclaredOnsetList,reviewDeclaredOnset,reviewNamingParts,supportedNamingOnsets} from './naming-review.mjs';

test('Declared pronunciation, not English spelling, selects the deliberately limited onset map',()=>{
 assert.deepEqual(reviewDeclaredOnset('ɡ'),{status:'classified',symbol:'ɡ',family:'velar stops',phase:'Wood'});
 assert.equal(reviewDeclaredOnset('g').phase,'Wood');
 for(const unsupported of ['st','ɹ','θ','w','ch'])assert.equal(reviewDeclaredOnset(unsupported).status,'outside-profile');
 assert.equal(reviewDeclaredOnset(null).status,'unrecorded');
 assert.equal(reviewDeclaredOnset('').status,'no-consonant-onset');
 assert.equal(reviewDeclaredOnset('  ').status,'unrecorded');
 assert.throws(()=>reviewDeclaredOnset({letter:'m'}),/IPA onset/);
});

test('IPA delimiters on one declared onset do not turn a complete transcription into a guess',()=>{
 const full=['/sk/','[skaɪ]','/m]','[[m]]','/∅/','[?]','/m n/','//m//'];
 for(const {symbols} of supportedNamingOnsets())for(const sound of symbols){
  assert.deepEqual(reviewDeclaredOnset('/'+sound+'/'),reviewDeclaredOnset(sound));
  assert.deepEqual(reviewDeclaredOnset('['+sound+']'),reviewDeclaredOnset(sound));
 }
 for(const symbol of full)assert.deepEqual(reviewDeclaredOnset(symbol),{status:'outside-profile',symbol,phase:null});
 const bare=reviewNamingParts([{kind:'given',onsets:parseDeclaredOnsetList('m n')}]);
 const wrapped=reviewNamingParts([{kind:'given',onsets:parseDeclaredOnsetList('/m/，[n]')}]);
 assert.deepEqual(wrapped,bare);
 const unknown=reviewNamingParts([{kind:'given',onsets:parseDeclaredOnsetList('/m/ [skaɪ] /n/')}]);
 assert.deepEqual(unknown.sounds.adjacent.map(x=>x.relation),['unresolved','unresolved']);
});

test('Both pronunciations keep whole or unfinished IPA transcriptions as one unresolved declaration',()=>{
 for(const text of ['[a m n a]','/k m n s/','[a, m\uFF0Cn a]','[[m n] a]','/k m n','[a m n']){
  const onsets=parseDeclaredOnsetList(text);
  assert.deepEqual(onsets,[text]);
  const review=reviewNamingParts([{kind:'given',onsets}]);
  assert.equal(review.sounds.entries[0].status,'outside-profile');
  assert.deepEqual(review.sounds.adjacent,[]);
 }
 const alternates=compareNamingPronunciations([{kind:'given'}],[
  [parseDeclaredOnsetList('/k/ ， [m] /s/')],
  [parseDeclaredOnsetList('/k/ [a m n a] /s/')],
 ]);
 assert.deepEqual(alternates.variants[0].adjacent.map(edge=>edge.relation),['forward-restraint','forward-generation']);
 assert.deepEqual(alternates.variants[1].adjacent.map(edge=>edge.relation),['unresolved','unresolved']);
 assert.deepEqual(parseDeclaredOnsetList('/k/，[m], ∅, ?, [ m ], [m]extra'),['/k/','[m]','',null,'[ m ]','[m]extra']);
});

test('The same written-example label may have two explicitly different pronunciation inputs',()=>{
 const a=reviewNamingParts([{kind:'given',label:'Synthetic example',onsets:['k','m']}]);
 const b=reviewNamingParts([{kind:'given',label:'Synthetic example',onsets:['s','m']}]);
 assert.equal(a.sounds.entries[0].phase,'Wood');
 assert.equal(b.sounds.entries[0].phase,'Metal');
 assert.equal(a.sounds.adjacent[0].relation,'forward-restraint');
 assert.equal(b.sounds.adjacent[0].relation,'reverse-generation');
 assert.deepEqual(a.meanings,b.meanings);
 assert.equal('score' in a,false);
});

test('An unrecorded onset or meaning interrupts the adjacent trace and name boundaries remain explicit',()=>{
 const r=reviewNamingParts([
  {kind:'given',onsets:['h','z'],meaning:{label:'A tree image chosen for this exercise',phase:'Wood'}},
  {kind:'additional',onsets:[null]},
  {kind:'family',onsets:['m','t'],meaning:{label:'A settlement image chosen for this exercise',phase:'Earth'}},
 ]);
 assert.deepEqual(r.sounds.adjacent.map(x=>[x.acrossNameParts,x.relation]),[
  [false,'reverse-generation'],[true,'unresolved'],[true,'unresolved'],[false,'reverse-generation'],
 ]);
 assert.deepEqual(r.meanings.adjacent.map(x=>x.relation),['unresolved','unresolved']);
 assert.equal(r.meanings.entries[0].phase,'Wood');
 assert.deepEqual(r.sounds.entries.slice(0,2).map(x=>x.phase),['Water','Metal']);
 assert.equal(namingPhaseRelation('Metal','Wood'),'forward-restraint');
 assert.equal(r.experimental,true);
});

test('Pronunciation alternatives compare the same part boundaries without aligning different syllable counts',()=>{
 const parts=[{kind:'given',meaning:{label:'a shared garden',phase:'Wood'}},{kind:'family'}];
 const same=compareNamingPronunciations(parts,[[['k'],['m']],[['s','g'],['m']]]);
 assert.equal(same.experimental,true);
 assert.deepEqual(same.boundaries,[{fromPart:0,toPart:1,status:'stable',stableRelation:'forward-restraint',
  relations:['forward-restraint','forward-restraint'],phasePairs:[['Wood','Earth'],['Wood','Earth']],pairStatus:'same-phase-pair'}]);
 assert.equal(same.variants[1].entries.length,3);
 assert.equal(same.meanings.entries[0].phase,'Wood');
 const contrast=compareNamingPronunciations(parts,[[['k'],['m']],[['s'],['m']],[[''],['m']]]);
 assert.equal(contrast.boundaries[0].status,'differs');
 assert.deepEqual(contrast.boundaries[0].relations,['forward-restraint','reverse-generation','unresolved']);
 assert.equal(contrast.boundaries[0].stableRelation,null);
 const unresolved=compareNamingPronunciations(parts,[[['k'],['m']],[[null],['m']]]);
 assert.equal(unresolved.boundaries[0].status,'unresolved');
 assert.throws(()=>compareNamingPronunciations(parts,[[['k']],[['m']]]),/every part/);
});

test('Equal naming flow need not use the same ordered phase pair',()=>{
 const parts=[{kind:'given',meaning:{label:'one selected meaning',phase:'Earth'}},{kind:'family'}];
 const compare=alternatives=>compareNamingPronunciations(parts,alternatives);
 const generation=compare([[['k'],['n']],[['h'],['k']]]);
 const edge=generation.boundaries[0];
 assert.equal(edge.status,'stable');
 assert.equal(edge.stableRelation,'forward-generation');
 assert.equal(edge.pairStatus,'same-flow-different-phases');
 assert.deepEqual(edge.phasePairs,[['Wood','Fire'],['Water','Wood']]);
 assert.equal(generation.meanings.entries[0].phase,'Earth');
 const partial=compare([[['k'],['n']],[['h'],['k']],[[null],['k']]]).boundaries[0];
 assert.equal(partial.pairStatus,'different-pairs-with-gap');
 assert.equal(partial.stableRelation,null);
 assert.deepEqual(partial.phasePairs,[['Wood','Fire'],['Water','Wood'],null]);
 assert.equal(compare([[['h'],['k']],[['k'],['h']]]).boundaries[0].pairStatus,'different-flow');
});

test('Whitespace and pasted commas never invent a vowel-only syllable',()=>{
 assert.deepEqual(parseDeclaredOnsetList(', k, m ,'),['k','m']);
 assert.deepEqual(parseDeclaredOnsetList(' , , '),[]);
 assert.deepEqual(parseDeclaredOnsetList(' k, \u2205, ?\uFF0Cm '),['k','',null,'m']);
 assert.throws(()=>parseDeclaredOnsetList({}),/text/);
});

test('The beginner guide lists only sounds the experiment actually classifies',()=>{
 const guide=supportedNamingOnsets();
 for(const {family,phase,symbols} of guide)for(const symbol of symbols){
  const actual=reviewDeclaredOnset(symbol);
  assert.equal(actual.status,'classified');
  assert.deepEqual([actual.family,actual.phase],[family,phase]);
 }
 assert.ok(!guide.some(x=>x.symbols.includes('w')));
 guide[0].symbols.length=0;
 assert.deepEqual(supportedNamingOnsets()[0].symbols.length,3);
});

test('An optional additional name is read in the declared order without joining sound and meaning',()=>{
 const given={kind:'given',onsets:['k'],meaning:{label:'new growth',phase:'Wood'}};
 const extra={kind:'additional',onsets:['s'],meaning:{label:'flow',phase:'Water'}};
 const family={kind:'family',onsets:['m']};
 const earlier=reviewNamingParts([given,extra,family]),later=reviewNamingParts([family,given,extra]);
 assert.deepEqual(earlier.sounds.entries.map(x=>x.kind),['given','additional','family']);
 assert.deepEqual(later.sounds.entries.map(x=>x.kind),['family','given','additional']);
 assert.deepEqual(earlier.sounds.adjacent.map(x=>x.relation),['reverse-restraint','reverse-generation']);
 assert.deepEqual(later.sounds.adjacent.map(x=>x.relation),['reverse-restraint','reverse-restraint']);
 assert.deepEqual(earlier.meanings.adjacent.map(x=>x.relation),['reverse-generation','unresolved']);
 assert.deepEqual(later.meanings.adjacent.map(x=>x.relation),['unresolved','reverse-generation']);
});


test('Flow summary keeps repetition and uncertainty separate from direction',async()=>{
 const {summarizeNamingSequence}=await import('./naming-review.mjs');
 assert.deepEqual(summarizeNamingSequence(['same-phase','reverse-generation','unresolved']),{
  type:'generation',counts:{generation:1,restraint:0,same:1,unresolved:1},partial:true,
 });
 assert.deepEqual(summarizeNamingSequence([{relation:'forward-restraint'},{relation:'forward-generation'}]),{
  type:'mixed',counts:{generation:1,restraint:1,same:0,unresolved:0},partial:false,
 });
 assert.equal(summarizeNamingSequence([]).type,'none');
});

test('Directional subtotals do not let a repeat or unknown sound vote for either direction',async()=>{
 const {namingFlowDirections}=await import('./naming-review.mjs');
 assert.deepEqual(namingFlowDirections(['forward-restraint','same-phase','reverse-generation','unresolved',{relation:'reverse-restraint'}]),{
  forward:{generation:0,restraint:1},reverse:{generation:1,restraint:1},
 });
 assert.deepEqual(namingFlowDirections(['same-phase','unresolved']),{
  forward:{generation:0,restraint:0},reverse:{generation:0,restraint:0},
 });
});

test('The expanded experimental articulation map classifies labiodental and postalveolar fricatives but not spelling or affricates',()=>{
 for(const sound of ['f','v'])assert.deepEqual([reviewDeclaredOnset(sound).status,reviewDeclaredOnset(sound).phase,reviewDeclaredOnset(sound).family],
  ['classified','Earth','labial consonants']);
 for(const sound of ['ʃ','ʒ'])assert.deepEqual([reviewDeclaredOnset(sound).status,reviewDeclaredOnset(sound).phase,reviewDeclaredOnset(sound).family],
  ['classified','Metal','selected sibilants']);
 const r=reviewNamingParts([{kind:'given',onsets:['f','ʃ']},{kind:'family',onsets:['v','ʒ']}]);
 assert.equal(r.profile,'jeong-naming-onset-meaning-experiment@2');
 assert.deepEqual(r.sounds.entries.map(x=>x.phase),['Earth','Metal','Earth','Metal']);
 assert.deepEqual(r.sounds.adjacent.map(x=>x.relation),['forward-generation','reverse-generation','forward-generation']);
 for(const sound of ['sh','tʃ','dʒ','θ','ð','ɹ','w','j','fl','[f v]'])assert.equal(reviewDeclaredOnset(sound).status,'outside-profile');
});
