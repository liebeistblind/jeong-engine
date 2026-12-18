import test from 'node:test';
import assert from 'node:assert/strict';
import {calculatorResultDisplay} from '../../docs/site-locale.mjs';

test('calculator Korean text uses typed signs in chart evidence',()=>{
 const rows=[
  ['visible · Gap','ten','천간 · 갑'],
  ['carryover · Sin','ten','여기 · 신'],
  ['Principal branch role: Sul → Mu → ','ten','본기의 십성: 술 → 무 → '],
  ['Target: Myo · cycle position 5','spirits','지지: 묘 · 순서 5번째'],
  ['Target: Sa · 10 steps from Myo','stages','지지: 사 · 묘에서 10칸'],
  ['Day stem: Gye · Targets: Sa / Sin','day-marker','일간: 계 · 대상 지지: 사·신'],
  ['Month branch: Myo · Target: Stem Gap','month-marker','월지: 묘 · 대상 천간: 갑'],
  ['Year: Sul · Match','cheonmun','연주: 술 · 해당'],
  ['Day: Comparison withheld','pair-marker','일주: 판정 보류'],
  ['Hour: Birth hour unknown','pair-marker','시주: 생시 미상'],
  ['Ambiguous','basics','후보가 여럿'],
  ['Unknown','basics','미상'],
  ['Being seen','spirits','눈에 띄는 모습'],
  ['Year: Mu · Direct Officer · No match','pair-marker','연주: 무 · 정관 · 해당 없음'],
  ['Year Gap Sul · Month Jeong Myo · Day Gye Myo','candidate','연주: 갑술 · 월주: 정묘 · 일주: 계묘'],
 ];
 for(const [raw,scope,want] of rows){
  assert.equal(calculatorResultDisplay(raw,'ko',scope),want,raw);
  assert.equal(calculatorResultDisplay(raw,'en',scope),null);
 }
});
test('Japanese formatting distinguishes the same transliteration as stem or branch',()=>{
 assert.equal(calculatorResultDisplay('Sin · Match','ja','month-marker','stem'),'辛・該当');
 assert.equal(calculatorResultDisplay('Sin · Match','ja','month-marker','branch'),'申・該当');
 assert.equal(calculatorResultDisplay('Sin · Match','ja','month-marker'),null);
 assert.match(calculatorResultDisplay('Year: Sin · Hurting Officer · Match','ja','pair-marker'),/^年柱：辛/);
});
test('calculator localises known calendar dates without changing cutoff edge semantics',()=>{
 const line='Awakening of Insects (6 Mar 1994, 04:37:34 GMT+9, inclusive) to Clear and Bright (5 Apr 1994, 09:31:51 GMT+9, exclusive), local time in Asia/Seoul (shown to the second).';
 assert.equal(calculatorResultDisplay(line,'ko','solar'),'Asia/Seoul 현지 시각으로 경칩(1994년 3월 6일 04:37:34 GMT+9)부터 청명(1994년 4월 5일 09:31:51 GMT+9) 직전까지입니다.');
 assert.match(calculatorResultDisplay('Late Rat boundary · 18 Mar 1994, 23:00:00 GMT+9 (Asia/Seoul) · day can change','ko','candidate'),/^야자시가 시작되는 시각.+1994년 3월 18일.+일주가 바뀔 수 있습니다\.$/);
 assert.equal(calculatorResultDisplay('Unrelated text: Gap','ko','candidate'),null);
});
test('one-character branches, possible hour windows and rooting stay readable',()=>{
 assert.equal(calculatorResultDisplay('Day stem: Gye · Targets: O','ko','day-marker'),'일간: 계 · 대상 지지: 오');
 assert.equal(calculatorResultDisplay('Gyeong Sin · 1 clock window','ko','hour-candidates'),'경신 · 시간대 1곳');
 assert.equal(calculatorResultDisplay('Gap Day Stem / Myo Month','ko','roots'),'일간 갑 · 월지 묘');
 assert.equal(calculatorResultDisplay('Principal Hidden Stem Eul: ','ko','roots'),'월지 본기 을: ');
 assert.equal(calculatorResultDisplay('Root evidence: Gap (carryover), Eul (principal).','ko','roots'),'통근을 보는 지장간: 갑(여기), 을(본기).');
});
