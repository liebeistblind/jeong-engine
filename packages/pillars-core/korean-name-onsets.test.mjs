import test from 'node:test';import assert from 'node:assert/strict';
import {supportedKoreanNameOnsets,reviewKoreanOrthographicName as review} from './korean-name-onsets.mjs';
const initial=['ㄱ','ㄲ','ㄴ','ㄷ','ㄸ','ㄹ','ㅁ','ㅂ','ㅃ','ㅅ','ㅆ','ㅇ','ㅈ','ㅉ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ'];
const expect=['Wood','Wood','Fire','Fire','Fire','Fire','Earth','Earth','Earth','Metal','Metal','Water','Metal','Metal','Metal','Wood','Fire','Earth','Water'];
const parts=s=>[{part:'given',text:s}];
test('all 11172 modern Hangul syllables and NFD equivalents agree with independent canonical decomposition',()=>{
 let checks=0;const roster=supportedKoreanNameOnsets();assert.deepEqual(roster.map(r=>r.onset),initial);
 for(let cp=0xac00;cp<=0xd7a3;cp++){const s=String.fromCodePoint(cp),d=s.normalize('NFD'),i=d.codePointAt(0)-0x1100;const a=review(parts(s)),b=review(parts(d));assert.equal(a.rows[0].onset,initial[i]);assert.equal(a.rows[0].phase,expect[i]);assert.deepEqual(a.rows,b.rows);assert.equal(a.rows[0].phoneticInitial,i===11?'no-consonant-onset':'not-inferred');checks+=2;}
 assert.equal(checks,22344);assert.equal(new Set(roster.map(r=>r.phase)).size,5);
 assert.equal(roster.find(r=>r.onset==='ㄹ').basis,'proposed-modern-extension');assert.equal(roster.find(r=>r.onset==='ㅇ').phase,'Water');console.log(JSON.stringify({checks,syllables:11172,initials:19}));
});
test('explicit family and given order, distinct orthographic null onset, symbolic flow and unknown barriers are preserved',()=>{
 const a=review([{part:'family',text:'김'},{part:'given',text:'하늘'}]);assert.deepEqual(a.rows.map(x=>x.phase),['Wood','Water','Fire']);assert.deepEqual(a.links.map(x=>x.relation),['reverse-generation','forward-restraint']);assert.deepEqual(a.links.map(x=>x.acrossParts),[true,false]);assert.equal(a.birthFit,'not-evaluated');
 const b=review(parts('아 린'));assert.deepEqual(b.rows.map(x=>x.phase),['Water','Fire']);assert.equal(b.rows[0].phoneticInitial,'no-consonant-onset');assert.equal(b.rows[1].basis,'proposed-modern-extension');
 const c=review(parts('김A민'));assert.equal(c.status,'partial-symbolic-onsets');assert.equal(c.unresolved,1);assert.deepEqual(c.links.map(x=>x.relation),['unresolved','unresolved']);
 const same=review(parts('김-김'));assert.equal(same.rows.length,2);assert.equal(same.links[0].relation,'same-phase');assert.equal(review(parts('')).status,'withheld');assert.equal(review([{part:'unknown',text:'김'}]).status,'withheld');assert.equal(review(parts('ᄀ')).status,'partial-symbolic-onsets');
});
