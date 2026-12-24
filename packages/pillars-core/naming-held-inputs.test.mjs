import test from 'node:test';
import assert from 'node:assert/strict';
import {keptNamingEvidenceKey,keptNamingMeaningClockComparison,keptNamePhaseContrast,namingComparisonToNatal,namingNatalContext} from './naming-natal-context.mjs';
import {reviewNamingParts} from './naming-review.mjs';

const natal=namingNatalContext({birthDate:'1994-02-17',birthTime:'10:10',zone:'Asia/Seoul'});
const parts=[{kind:'given',label:'Riley'}];
const view=(symbol,meaning)=>namingComparisonToNatal(natal,reviewNamingParts([{kind:'given',onsets:[symbol],meaning}]));

test('same name and symbolic phase does not collapse distinct declared sounds or meanings',()=>{
 const water={label:'A stream',phase:'Water'};
 const shore={label:'A coastline',phase:'Water'};
 const first=view('m',water),second=view('b',water),third=view('m',shore);
 assert.equal(first.sounds[0].phase,second.sounds[0].phase);
 assert.deepEqual(keptNamePhaseContrast([{view:first},{view:second}])[0].shared,['Earth']);
 assert.equal(first.meanings[0].phase,third.meanings[0].phase);
 assert.notEqual(keptNamingEvidenceKey(parts,first),keptNamingEvidenceKey(parts,second));
 assert.notEqual(keptNamingEvidenceKey(parts,first),keptNamingEvidenceKey(parts,third));
 assert.equal(keptNamingEvidenceKey(parts,view('m',{...water,label:' A stream  '})),keptNamingEvidenceKey(parts,first));
});

test('canonical Hangul encoding changes neither saved identity nor same-name meaning evidence',()=>{
 const basis=namingNatalContext({birthDate:'1990-02-02',birthTime:'22:10',zone:'Asia/Seoul',dayRule:'midnight',birthLongitude:127.5});
 const make=(phase,meaning,given='가야',family='문',onset='k')=>{
  const parts=[{kind:'given',label:given,onsets:[onset],meaning:{label:meaning,phase}},
   {kind:'family',label:family,onsets:['m','s'],meaning:{label:'시내',phase:'Water'}}];
  return {parts,view:namingComparisonToNatal(basis,reviewNamingParts(parts))};
 };
 const key=x=>keptNamingEvidenceKey(x.parts,x.view);
 const a=make('Metal','은'),b=make('Water','강'),expected=keptNamingMeaningClockComparison([a,b]);
 assert.equal(expected.length,1);assert.ok(expected[0].wholeUnchanged);
 for(const [given,family] of [['가야'.normalize('NFD'),'문'],['가야','문'.normalize('NFD')],['가야'.normalize('NFD'),'문'.normalize('NFD')]]){
  const duplicate=make('Metal','은',given,family);
  const changed=make('Water','강',given,family);
  assert.equal(key(duplicate),key(a));assert.equal(key(changed),key(b));
  assert.deepEqual(keptNamingMeaningClockComparison([a,changed]),expected);
  assert.deepEqual(keptNamingMeaningClockComparison([changed,a]),keptNamingMeaningClockComparison([b,a]));
  assert.deepEqual([changed.parts[0].label,changed.parts[1].label],[given,family]);
 }
 for(const changed of [make('Metal','은','가연'),make('Metal','은','가야','김'),make('Metal','은','가야','문','g')])
  assert.notEqual(key(a),key(changed));
 assert.deepEqual(keptNamingMeaningClockComparison([a,make('Water','강','가연')]),[]);
 assert.deepEqual(keptNamingMeaningClockComparison([a,make('Water','강','가야','문','g')]),[]);
 const hanja=make('Metal','은','가야金'),variant=make('Metal','은','가야金');
 assert.notEqual(key(hanja),key(variant));
 assert.deepEqual(keptNamingMeaningClockComparison([hanja,make('Water','강','가야金')]),[]);
 assert.equal(key(hanja),key(make('Metal','은','가야'.normalize('NFD')+'金')));
 assert.notEqual(key(a),key(make('Metal','은'.normalize('NFD'))));
});

test('alternative declaration and unknown sound versus no onset are kept separate' ,()=>{
 const base=view('m',null),unknown=view(null,null),none=view('',null),unmapped=view('w',null);
 assert.equal(unknown.sounds[0].phase,null);
 assert.equal(none.sounds[0].phase,null);
 assert.notEqual(keptNamingEvidenceKey(parts,base,unknown.sounds),keptNamingEvidenceKey(parts,base,none.sounds));
 assert.notEqual(keptNamingEvidenceKey(parts,base,unknown.sounds),keptNamingEvidenceKey(parts,base,unmapped.sounds));
 assert.notEqual(keptNamingEvidenceKey(parts,base),keptNamingEvidenceKey(parts,base,unknown.sounds));
});
