import test from 'node:test';
import assert from 'node:assert/strict';
import {namingNatalContext,namingComparisonToNatal,namingPartSoundMeaning} from './naming-natal-context.mjs';
import {reviewNamingParts} from './naming-review.mjs';
const natal=namingNatalContext({birthDate:'1994-02-17',birthTime:'10:10',zone:'Asia/Seoul'});
const view=parts=>namingComparisonToNatal(natal,reviewNamingParts(parts));

test('a chosen meaning aligns with only its own name part, not the other parts',()=>{
 const input=view([
  {kind:'given',onsets:['s','n','n'],meaning:{label:'sunlight',phase:'Fire'}},
  {kind:'family',onsets:['k'],meaning:{label:'a shore',phase:'Water'}},
 ]);
 const r=namingPartSoundMeaning(input);
 assert.deepEqual(r[0].channels[0].checked,[
  {phase:'Metal',syllables:[0],relation:'reverse-restraint'},
  {phase:'Fire',syllables:[1,2],relation:'same-phase'},
 ]);
 assert.equal(r[0].channels[0].status,'meaning-and-other-sound-phases');
 assert.equal(r[1].channels[0].status,'different-checked-phases');
 assert.equal(r[1].channels[0].checked.length,1);
 assert.equal(r[1].channels[0].checked[0].phase,'Wood');
});

test('an alternate pronunciation can share a meaning phase without reclassifying the primary pronunciation',()=>{
 const input=view([{kind:'given',onsets:['s','r',null],meaning:{label:'sunlight',phase:'Fire'}}]);
 const other=view([{kind:'given',onsets:['s','n',null]}]).sounds;
 const [{channels}]=namingPartSoundMeaning(input,other);
 assert.equal(channels[0].status,'different-checked-phases');
 assert.deepEqual(channels[0].unclassified,[{syllable:1,status:'outside-profile'},{syllable:2,status:'unrecorded'}]);
 assert.equal(channels[1].status,'meaning-and-other-sound-phases');
 assert.deepEqual(channels[1].unclassified,[{syllable:2,status:'unrecorded'}]);
});

test('missing meaning or unsupported sounds never turn into a disagreement',()=>{
 const input=view([{kind:'given',onsets:['r']},{kind:'family',onsets:['r'],meaning:{label:'a grove',phase:'Wood'}}]);
 const records=namingPartSoundMeaning(input);
 assert.equal(records.length,1);
 assert.equal(records[0].part,1);
 assert.equal(records[0].channels[0].status,'no-classified-sounds');
});