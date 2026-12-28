import {namingPhaseRelation} from './naming-review.mjs';
export const KOREAN_ONSET_PROFILE='jeong-korean-orthographic-onset@1';
// Base letters and five-phase correspondence are historical symbolic categories.
// The mapping of modern tensed letters and the semi-tongue ㄹ is a separate
// proposed modern extension; it is not a pronunciation or outcome predictor.
const initial='ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'.split('');
const groups=[
 ['velar','Wood','ㄱㅋ','ㄲ'],
 ['tongue','Fire','ㄴㄷㅌ','ㄸ'],
 ['labial','Earth','ㅁㅂㅍ','ㅃ'],
 ['dental','Metal','ㅅㅈㅊ','ㅆㅉ'],
 ['throat','Water','ㅇㅎ','']
];
const mapping=new Map(groups.flatMap(([family,phase,attested,extension])=>[
 ...[...attested].map(j=>[j,{family,phase,basis:'historical-family'}]),
 ...[...extension].map(j=>[j,{family,phase,basis:'proposed-modern-extension'}])
]));
mapping.set('ㄹ',{family:'semi-tongue',phase:'Fire',basis:'proposed-modern-extension'});
export function supportedKoreanNameOnsets(){return initial.map(onset=>({onset,...mapping.get(onset),phoneticInitial:onset==='ㅇ'?'no-consonant-onset':'not-inferred'}));}
function classify(char){
 const cp=char.codePointAt(0);
 if(cp<0xac00||cp>0xd7a3)return {status:'outside-modern-hangul-syllable',character:char,onset:null,phase:null};
 const index=Math.floor((cp-0xac00)/588),onset=initial[index],row=mapping.get(onset);
 return {status:'classified-orthographic-onset',character:char,onset,...row,phoneticInitial:onset==='ㅇ'?'no-consonant-onset':'not-inferred'};
}
/** Ordered explicit name parts. Spaces and conventional hyphens are separators,
 * not syllables. A non-Hangul token remains a barrier; no phonetic guess or
 * accidental cross-gap generation relationship is introduced. */
export function reviewKoreanOrthographicName(parts){
 if(!Array.isArray(parts)||parts.length<1||parts.length>4||parts.some(p=>!p||!['family','given','additional'].includes(p.part)||typeof p.text!=='string'||p.text.normalize('NFC').length>80))return {status:'withheld',reason:'one-to-four-explicit-ordered-name-parts-required'};
 const entries=[],rows=[];
 for(const [i,p] of parts.entries()){
  const chars=[...p.text.normalize('NFC')].filter(c=>!/[\s\-\u2010\u2011]/u.test(c));
  if(!chars.length)return {status:'withheld',reason:'empty-name-part'};
  const segment={part:p.part,text:p.text,normalized:p.text.normalize('NFC'),index:i};
  entries.push(segment);
  for(const [j,c] of chars.entries())rows.push({part:p.part,partIndex:i,characterIndex:j,...classify(c)});
 }
 const links=rows.slice(1).map((next,i)=>({from:i,to:i+1,acrossParts:next.partIndex!==rows[i].partIndex,relation:namingPhaseRelation(rows[i].phase,next.phase)}));
 const counts=Object.fromEntries(['Wood','Fire','Earth','Metal','Water'].map(k=>[k,rows.filter(r=>r.phase===k).length]));
 return {profile:KOREAN_ONSET_PROFILE,status:rows.every(r=>r.phase)?'complete-symbolic-onsets':'partial-symbolic-onsets',parts:entries,rows,links,counts,unresolved:rows.filter(r=>!r.phase).length,
  pronunciationModel:'not-inferred-from-spelling',phaseBasis:'historical-five-families-and-explicit-modern-extension',birthFit:'not-evaluated',prediction:'not-asserted'};
}
