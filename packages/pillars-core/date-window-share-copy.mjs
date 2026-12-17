export const dateWindowShareCopy=Object.freeze({
 en:{
  title:'Share of each scheduled window',
  language:'Language for this breakdown',
  scope:'These percentages describe checked time, not the quality of a date. Only this breakdown changes language here. Your choice is saved for other translated tools.',
  'equal-checked-share':'The rule matches the same share of both windows.',
  'first-larger-share':'The rule matches a larger share of the first window.',
  'second-larger-share':'The rule matches a larger share of the second window.',
  'ordering-unresolved':'Unchecked time could change which window has a larger matched share.',
  range:'{min} confirmed; up to {max} if all unchecked time matched.',
 },
 ko:{
  title:'예약 구간에서 일치한 비중',
  language:'이 항목의 표시 언어',
  scope:'이 비율은 확인한 시간의 비중이지 날짜의 길흉 점수가 아닙니다. 이 페이지에서는 이 항목만 번역되며, 선택한 언어는 다른 번역 도구에서도 사용됩니다.',
  'equal-checked-share':'두 예약 구간에서 이 규칙이 성립한 비중이 같습니다.',
  'first-larger-share':'첫 번째 예약 구간에서 이 규칙의 일치 비중이 더 큽니다.',
  'second-larger-share':'두 번째 예약 구간에서 이 규칙의 일치 비중이 더 큽니다.',
  'ordering-unresolved':'확인하지 못한 시간에 따라 어느 쪽의 비중이 더 큰지 달라질 수 있습니다.',
  range:'{min} 확인, 미확인 시간에 모두 일치했다면 최대 {max}.',
 },
 ja:{
  title:'予定した時間帯のうち該当する割合',
  language:'この内訳の表示言語',
  scope:'この割合は確認した時間を示すもので、日取りの吉凶を表す点数ではありません。このページではこの内訳だけが翻訳され、選んだ言語は他の翻訳対応ツールでも使われます。',
  'equal-checked-share':'この規則が該当する割合は、両方の時間帯で同じです。',
  'first-larger-share':'この規則が該当する割合は、最初の時間帯のほうが大きくなります。',
  'second-larger-share':'この規則が該当する割合は、二つ目の時間帯のほうが大きくなります。',
  'ordering-unresolved':'未確認の時間によって、どちらの該当割合が大きいかが変わる可能性があります。',
  range:'{min}を確認。未確認の時間がすべて該当する場合は最大{max}。',
 },
});

export function dateWindowSharePercent(ms,windowMs,locale){
 if(!(windowMs>0)||ms<0||ms>windowMs)return null;
 const format=new Intl.NumberFormat(locale,{style:'percent',maximumFractionDigits:2});
 const share=ms/windowMs;
 if(share>0&&share<0.0001)return '<'+format.format(0.0001);
 if(share<1&&share>0.9999)return '>'+format.format(0.9999);
 return format.format(share);
}
