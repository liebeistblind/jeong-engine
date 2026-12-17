export const RELATIONSHIP_SCALE_LOCALES=Object.freeze(['en','ko','ja']);
export const RELATIONSHIP_SCALE_LOCALE_KEY='jeong.timing.locale';

export const relationshipScaleCopy=Object.freeze({
 en:{
  language:'Language for this breakdown',
  scope:"Only this breakdown changes language here. Your choice also applies when you next open Timing. These are checked annual and monthly matches, not a rating of the relationship.",
  practice:"Try two charts that match at the same time on different levels (opens in a new tab)",
  shared:'Both charts matched in at least one shared period level',
  disjoint:'Both charts matched, but in different period levels',
 },
 ko:{
  language:'이 항목의 표시 언어',
  scope:"이 페이지에서는 이 항목만 언어가 바뀝니다. 선택한 언어는 다음에 운세 분석을 열 때도 적용됩니다. 확인한 세운·월운의 일치를 보여 줄 뿐 관계를 평가하지 않습니다.",
  practice:"같은 시기에 서로 다른 주기가 겹치는 예시 열기 (새 탭)",
  shared:'두 명식 모두 같은 주기에서 일치한 시간',
  disjoint:'두 명식이 각각 다른 주기에서 일치한 시간',
 },
 ja:{
  language:'この内訳の表示言語',
  scope:"このページで言語が切り替わるのはこの内訳だけです。次に運勢分析を開くときも、ここで選んだ言語が使われます。確認した年運・月運の一致を示すもので、関係を評価するものではありません。",
  practice:"同じ時間帯に異なる周期で該当する例を開く（新しいタブ）",
  shared:'両方の命式が同じ周期で該当した時間',
  disjoint:'二つの命式が異なる周期で該当した時間',
 },
});

export function relationshipScaleLocale(value){
 return RELATIONSHIP_SCALE_LOCALES.includes(value)?value:'en';
}

export function relationshipScaleDuration(elapsedMs,locale){
 const units=[['day',86400000],['hour',3600000],['minute',60000]];
 if(elapsedMs<60000)units.splice(0,units.length,['second',1000]);
 const parts=[];
 let remaining=elapsedMs;
 for(const [unit,size] of units){
  const value=unit==='second'?remaining/size:Math.floor(remaining/size);
  if(value)parts.push(new Intl.NumberFormat(locale,{style:'unit',unit,unitDisplay:'short',maximumFractionDigits:3}).format(value));
  remaining%=size;
 }
 return parts.join(' ');
}
