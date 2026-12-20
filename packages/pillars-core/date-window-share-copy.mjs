export const dateWindowShareCopy=Object.freeze({
 en:{
  title:'Share of each scheduled window',
  scope:'These percentages describe the share of each booked window that matches the rule. They do not rank the dates.',
  'equal-checked-share':'The rule matches the same share of both windows.',
  'first-larger-share':'The rule matches a larger share of the first window.',
  'second-larger-share':'The rule matches a larger share of the second window.',
  'ordering-unresolved':'Unchecked time could change which window has a larger matched share.',
  range:'{min} confirmed; up to {max} if all unchecked time matched.',
 },
 ko:{
  title:'예정된 일정 중 규칙이 성립한 시간의 비율',
  scope:'각 일정의 전체 시간 중 이 관계가 성립하는 비율입니다. 날짜의 좋고 나쁨을 나타내지는 않습니다.',
  'equal-checked-share':'두 일정에서 이 규칙이 적용되는 비율이 같습니다.',
  'first-larger-share':'첫 번째 일정에서 이 규칙이 적용되는 비율이 더 높습니다.',
  'second-larger-share':'두 번째 일정에서 이 규칙이 적용되는 비율이 더 높습니다.',
  'ordering-unresolved':'확인하지 못한 시간에 따라 어느 쪽의 비중이 더 큰지 달라질 수 있습니다.',
  range:'확인한 비율은 {min}입니다. 아직 확인하지 못한 시간에도 모두 적용됐다면 최대 {max}입니다.',
 },
 ja:{
  title:'予定した時間帯のうち該当する割合',
  scope:'それぞれの予定時間のうち、関係が成立する割合です。日取りの吉凶を示すものではありません。',
  'equal-checked-share':'この規則が該当する割合は、両方の時間帯で同じです。',
  'first-larger-share':'この規則が該当する割合は、最初の時間帯のほうが大きくなります。',
  'second-larger-share':'この規則が該当する割合は、二つ目の時間帯のほうが大きくなります。',
  'ordering-unresolved':'未確認の時間によって、どちらの該当割合が大きいかが変わる可能性があります。',
  range:'{min}を確認。未確認の時間がすべて該当する場合は最大{max}。',
 },
});

export function dateWindowSharePercent(ms,windowMs,locale,precision=2){
 if(!Number.isFinite(ms)||!Number.isFinite(windowMs)||!(windowMs>0)||ms<0||ms>windowMs)return null;
 const format=new Intl.NumberFormat(locale,{style:'percent',maximumFractionDigits:precision});
 const share=ms/windowMs,step=10**-(precision+2);
 if(share>0&&share<step)return '<'+format.format(step);
 if(share<1&&share>1-step)return '>'+format.format(1-step);
 return format.format(share);
}

/** Preserve the exact engine order; only increase visible precision when
 * ordinary formatting would hide a known difference. */
export function pairedDateWindowShareLabels(item,windows,locale){
 const labels=precision=>[
  dateWindowSharePercent(item.firstMs,windows.firstWindowMs,locale,precision),
  dateWindowSharePercent(item.secondMs,windows.secondWindowMs,locale,precision),
 ];
 let precision=2,[first,second]=labels(precision);
 const distinct=item.order==='first'||item.order==='second';
 if(first!==null&&second!==null&&distinct){
  while(first===second&&precision<5){
   [first,second]=labels(++precision);
  }
 }
 return {first,second,precision,sameDisplay:distinct&&first!==null&&first===second};
}

export const dateDurationShareContrastCopy=Object.freeze({
 en:{
  'equal-time-different-share':'The matched time is the same, but it takes up a larger share of the shorter window.',
  'equal-share-different-time':'The matched time differs, but it takes up the same share of each window.',
  'opposite-order':'The rule matches for longer in one window but covers a larger share of the other.',
 },
 ko:{
  'equal-time-different-share':'규칙이 성립한 시간은 같지만, 전체 일정이 더 짧은 쪽에서 차지하는 비율이 더 높습니다.',
  'equal-share-different-time':'규칙이 성립한 시간은 서로 다르지만, 각 일정에서 차지하는 비율은 같습니다.',
  'opposite-order':'한쪽은 규칙이 성립한 시간이 더 길고, 다른 쪽은 전체 일정에서 차지하는 비율이 더 높습니다.',
 },
 ja:{
  'equal-time-different-share':'成立した時間の長さは同じですが、予定時間が短いほうで割合が大きくなります。',
  'equal-share-different-time':'成立した時間の長さは異なりますが、それぞれの予定時間に占める割合は同じです。',
  'opposite-order':'一方では成立した時間が長く、もう一方では予定時間に占める割合が大きくなります。',
 },
});
