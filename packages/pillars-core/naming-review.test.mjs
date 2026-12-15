import {test} from 'node:test';
import assert from 'node:assert/strict';
import {namingPhaseRelation,reviewDeclaredOnset,reviewNamingParts} from './naming-review.mjs';

test('Declared pronunciation, not English spelling, selects the deliberately limited onset map',()=>{
 assert.deepEqual(reviewDeclaredOnset('ɡ'),{status:'classified',symbol:'ɡ',family:'velar stops',phase:'Wood'});
 assert.equal(reviewDeclaredOnset('g').phase,'Wood');
 for(const unsupported of ['st','ɹ','θ','w','ch'])assert.equal(reviewDeclaredOnset(unsupported).status,'outside-profile');
 assert.equal(reviewDeclaredOnset(null).status,'unrecorded');
 assert.equal(reviewDeclaredOnset('').status,'no-consonant-onset');
 assert.equal(reviewDeclaredOnset('  ').status,'unrecorded');
 assert.throws(()=>reviewDeclaredOnset({letter:'m'}),/IPA onset/);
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
