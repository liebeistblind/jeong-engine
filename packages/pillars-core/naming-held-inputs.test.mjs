import test from 'node:test';
import assert from 'node:assert/strict';
import {keptNamingEvidenceKey,keptNamePhaseContrast,namingComparisonToNatal,namingNatalContext} from './naming-natal-context.mjs';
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

test('alternative declaration and unknown sound versus no onset are kept separate',()=>{
 const base=view('m',null),unknown=view(null,null),none=view('',null),unmapped=view('f',null);
 assert.equal(unknown.sounds[0].phase,null);
 assert.equal(none.sounds[0].phase,null);
 assert.notEqual(keptNamingEvidenceKey(parts,base,unknown.sounds),keptNamingEvidenceKey(parts,base,none.sounds));
 assert.notEqual(keptNamingEvidenceKey(parts,base,unknown.sounds),keptNamingEvidenceKey(parts,base,unmapped.sounds));
 assert.notEqual(keptNamingEvidenceKey(parts,base),keptNamingEvidenceKey(parts,base,unknown.sounds));
});
