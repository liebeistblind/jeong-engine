// Explain why a symbolic name channel has no
// comparable phase; do not silently equate explicitly entered neutral sounds
// with missing or unsupported input.
import {namePhaseEvidence} from './naming-structural-paths.mjs';
export function namingChannelAvailability(review,channel){
 if(!['sound','meaning'].includes(channel))return {status:'withheld',reason:'unsupported-channel'};
 const entries=review?.[channel==='sound'?'sounds':'meanings']?.entries;
 let evidence;try{evidence=namePhaseEvidence(review,channel);}catch{return {status:'withheld',reason:'invalid-channel'};}
 if(!Array.isArray(entries)||!entries.length||!evidence||entries.length!==evidence.occurrences.length)return {status:'withheld',reason:'invalid-channel'};
 const counts={comparable:0,neutral:0,unsupported:0,omitted:0};
 for(const [i,row] of evidence.occurrences.entries()){
  const raw=entries[i];if(row.phaseOptions.length){counts.comparable++;continue;}
  if(channel==='sound'&&raw?.status==='no-consonant-onset'){counts.neutral++;continue;}
  if(channel==='sound'&&raw?.status==='outside-profile'){counts.unsupported++;continue;}
  if(raw?.status==='unrecorded'){counts.omitted++;continue;}
  return {status:'withheld',reason:'invalid-occurrence'};
 }
 let status;if(counts.comparable)status='comparable';else if(channel==='meaning')status='meaning-not-entered';else if(counts.neutral===entries.length)status='neutral-only';else if(counts.unsupported===entries.length)status='unsupported-only';else if(counts.omitted===entries.length)status='omitted-only';else status='mixed-no-phase';
 return {status,channel,counts,unresolved:evidence.unresolved};
}
export const namingAvailabilityCopy={
 en:{neutral:'The entered syllables begin without a consonant, so the current consonant-based method has no phase to compare.',unsupported:'The entered sounds fall outside the current classification rules. Their phases remain unconfirmed.',omitted:'No pronunciation has been entered.',meaning:'No symbolic phase for the name’s meaning has been entered.',mixed:'No comparable sound phase was found.',neutralCount:'Vowel-starting syllables',unsupportedCount:'Outside classification',omittedCount:'Not entered',comparable:'Comparable phase evidence'},
 ko:{neutral:'입력한 음절은 모두 모음으로 시작해 현재 자음 기반 발음오행으로 대조할 오행이 없습니다.',unsupported:'입력한 발음은 현재 분류 규칙의 범위 밖에 있어 오행을 확정할 수 없습니다.',omitted:'이름의 발음이 아직 입력되지 않았습니다.',meaning:'이름의 뜻에 대응하는 오행이 아직 입력되지 않았습니다.',mixed:'대조할 수 있는 발음오행이 없습니다.',neutralCount:'모음으로 시작하는 음절',unsupportedCount:'분류 범위 밖',omittedCount:'미입력',comparable:'대조 가능한 오행'},
 ja:{neutral:'入力した音節はすべて母音で始まるため、現在の子音を基準とする発音五行では比較する五行がありません。',unsupported:'入力した発音は現在の分類規則の対象外です。五行は未確定です。',omitted:'名前の発音がまだ入力されていません。',meaning:'名前の意味に対応する五行がまだ入力されていません。',mixed:'比較できる発音五行がありません。',neutralCount:'母音で始まる音節',unsupportedCount:'分類の対象外',omittedCount:'未入力',comparable:'比較できる五行'}
};
