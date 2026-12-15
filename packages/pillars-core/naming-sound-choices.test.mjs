import {test} from 'node:test';
import assert from 'node:assert/strict';
import {namingSoundChoices} from './naming-sound-choices.mjs';
import {parseDeclaredOnsetList,reviewDeclaredOnset,supportedNamingOnsets} from './naming-review.mjs';
const [mapped,recordable,vowels]=namingSoundChoices;
test('plain-language choices cover all distinct mapped sounds, without pretending letter coverage',()=>{
 const normalized=s=>s==='ɡ'?'g':s;
 const keys=group=>group.options.map(([symbol])=>symbol);
 assert.deepEqual(new Set(keys(mapped)),new Set(supportedNamingOnsets().flatMap(r=>r.symbols.map(normalized))));
 const all=namingSoundChoices.flatMap(keys);
 assert.equal(new Set(all).size,all.length);
 assert.ok(keys(recordable).every(v=>reviewDeclaredOnset(v).status==='outside-profile'));
 assert.deepEqual(parseDeclaredOnsetList(keys(vowels).join(' ')),['',null]);
});
test('recorded sound contrasts remain different even when neither has a phase',()=>{
 const names=new Map(recordable.options.map(([sound,label])=>[label,sound]));
 const selected=['TH as in thin','TH as in then','CH as in chin','SH as in ship'].map(label=>names.get(label));
 assert.strictEqual(new Set(selected).size,selected.length);
 assert.deepEqual(parseDeclaredOnsetList(selected.join(' ')),selected);
 assert.ok(selected.every(sound=>reviewDeclaredOnset(sound).phase===null));
});
