import {test} from 'node:test';
import assert from 'node:assert/strict';
import {chartDisplayText,koreanChartText,nativeCalculatedPhrase,nativeTraceText,koreanReferenceSigns,dailyCalendarAriaLabel,dateWindowBoundaryDisplay} from '../../docs/site-locale.mjs';

test('Korean chart display spells all sixty valid pillars without changing their token identities',()=>{
 const stems='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' ');
 const branches='Ja Chuk In Myo Jin Sa O Mi Sin Yu Sul Hae'.split(' ');
 for(let i=0;i<60;i++){
  assert.equal(koreanChartText(stems[i%10]+' '+branches[i%12]),'갑을병정무기경신임계'[i%10]+'자축인묘진사오미신유술해'[i%12]);
 }
 assert.equal(koreanChartText('Gye Myo → Gap Jin'),'계묘 → 갑진');
 assert.equal(koreanChartText('year stem Gap · month branch Myo · day branch Myo'),'연간 갑 · 월지 묘 · 일지 묘');
 assert.equal(koreanChartText('Gap Hae'),null);
});

test('technical display scopes do not replace arbitrary input or confuse role and group',()=>{
 assert.equal(koreanChartText('Peer'),null);
 assert.equal(koreanChartText('Peer',{group:true}),'비겁');
 assert.equal(koreanChartText('Tae'),null);
 assert.equal(koreanChartText('Tae',{stage:true}),'태');
 assert.equal(koreanChartText('Cheoneul · Heavenly Helper'),'천을귀인');
 assert.equal(koreanChartText('Yin Capping · Comparison'),'음간의 관대');
 for(const x of ['Soma Mason','America/New_York','2027-02-07','The stem Gap is entered by a visitor']){
  assert.equal(koreanChartText(x),null);
 }
});

test('Japanese chart notation uses the same pillars, with local technical terms',()=>{
 assert.equal(chartDisplayText('Gye Myo → Gap Jin','ja'),'癸卯 → 甲辰');
 assert.equal(chartDisplayText('Stem Ten God','ja'),'天干の通変星');
 assert.equal(chartDisplayText('Peer','ja',{group:true}),'比劫');
 assert.equal(chartDisplayText('Peer','ja'),null);
 assert.equal(chartDisplayText('Tae','ja',{stage:true}),'胎');
 assert.equal(chartDisplayText('Gochosal · Seasonal Branch','ja'),'枯焦殺');
 assert.equal(chartDisplayText('Gye Myo','en'),null);
});
test('native result sentences preserve which phase acts, clock value, and withheld ambiguity',()=>{
 assert.equal(nativeCalculatedPhrase('Earth (target) restrains Water (day); opposite polarity (Yang and Yin).','ko',true),'대상의 토 기운이 일간의 수 기운을 극합니다. 음양은 양과 음입니다.');
 assert.equal(nativeCalculatedPhrase('Water (day) generates Wood (target); opposite polarity (Yang and Yin).','ja',true),'日干の水は対象の木を生じます。陰陽は陽と陰です。');
 assert.equal(nativeCalculatedPhrase('Target: Sin','ja',true),null);
 assert.equal(nativeCalculatedPhrase('Target: In','ja',true),'対象：寅');
 assert.equal(nativeCalculatedPhrase('−00:30:00 from recorded civil time to local mean solar time.','ko',true),'기록된 시각을 지방평균태양시로 환산한 보정값: −00:30:00');
 for(const value of ['Soma','/n/ (Fire)','America/New_York','2015-01-01']){
  assert.equal(nativeCalculatedPhrase(value,'ko',false),null);
 }
});
test('timing observations localize known branches and roles, but not unrecognized values',()=>{
 const text='At the observation: Seun Mi and Wolun In. Each check uses these signs and one confirmed birth branch.';
 assert.equal(nativeTraceText(text,'ko','timing.html'),'비교 시각: 세운 미 · 월운 인. 이 두 지지와 원국에서 확인한 지지 하나를 대조합니다.');
 assert.match(nativeTraceText(text,'ja','timing.html'),/未.*寅/u);
 assert.equal(nativeTraceText(text,'en','timing.html'),null);
 assert.equal(nativeTraceText(text,'ko','calculator.html'),null);
 assert.equal(nativeTraceText(text.replace('Mi','Madeup'),'ko','timing.html'),null);
 const role='Year Jeong (Indirect Wealth); Day Jeong (Indirect Wealth), Byeong (Direct Wealth). Not found in the checked month roles.';
 assert.match(nativeTraceText(role,'ko','timing.html'),/정 \(편재\).*병 \(정재\)/u);
 assert.equal(nativeTraceText(role.replace('Direct Wealth','unmapped role'),'ko','timing.html'),null);
});

test('reference displays distinguish a fixed sign roster from prose and invalid pairs',()=>{
 assert.equal(koreanReferenceSigns('Gap, Mu, Gyeong'),'갑, 무, 경');
 assert.equal(koreanReferenceSigns(' Ja · Sin '),' 자 · 신 ');
 assert.equal(koreanReferenceSigns('Gap Ja · Sin Hae'),'갑자 · 신해');
 assert.equal(koreanReferenceSigns('Gap Hae'),null);
 assert.equal(koreanReferenceSigns('Gap in the explanation'),null);
});

test('daily calendar accessibility distinguishes civil dates, lunar dates and Day Pillar signs',()=>{
 const source='1994-03-06; Korean lunar 1994-01-25; Sin Myo; Awakening of Insects';
 assert.equal(dailyCalendarAriaLabel(source,'ko'),'1994년 3월 6일, 한국 음력 1994년 1월 25일, 신묘일, 경칩');
 assert.equal(dailyCalendarAriaLabel(source,'ja'),'1994年3月6日、韓国の旧暦1994年1月25日、辛卯の日、啓蟄');
 assert.equal(dailyCalendarAriaLabel(source,'en'),null);
 assert.equal(dailyCalendarAriaLabel('a user remembered Sin Myo','ko'),null);
});
test('relationship comparison locators retain native stem versus branch notation',()=>{
 assert.match(nativeTraceText('Stem combination | A Year Mu / B Day Gye','ko','relationship.html'),/천간합 \| A 연간 무 \/ B 일간 계/u);
 assert.match(nativeTraceText('Six harmony | A Day Sin / B Month Sa','ja','relationship.html'),/六合 \| A 日支 申 \/ B 月支 巳/u);
 assert.match(nativeTraceText('Both checks made; no supported match (5)','ko','relationship.html'),/천간·지지 모두 확인했으나 해당 없음 \(5쌍\)/u);
 assert.equal(nativeTraceText('Harm made up by user | A Day Sin / B Month Sa','ko','relationship.html'),null);
});

test('expanded timing results preserve comparison order, scope and numeric bounds',()=>{
 const comparison='Year branch Sul: matched none first, Six harm later.';
 assert.equal(nativeTraceText(comparison,'ko','timing.html'),'연지 술: 앞 시점 해당 없음 / 뒤 시점 육해.');
 assert.equal(nativeTraceText(comparison,'ja','timing.html'),'年支 戌：前 該当なし、後 六害。');
 assert.equal(nativeTraceText(comparison,'ko','calculator.html'),null);
 assert.equal(nativeTraceText(comparison.replace('Six harm','an unknown rule'),'ko','timing.html'),null);
 assert.equal(nativeTraceText('Read about Indirect Wealth','ko','calculator.html'),'편재 해설 보기');
 assert.equal(nativeTraceText('3 matched among 4 of 8 locations checked. The full count is withheld.','ko','timing.html'),'전체 8곳 중 4곳을 확인했고, 3곳이 해당합니다. 전체 건수는 확정할 수 없습니다.');
 assert.equal(nativeTraceText('6 matched among 4 of 8 locations checked. The full count is withheld.','ko','timing.html'),null);
 assert.match(nativeTraceText('Periods not checked: First: Daeun; Later: Wolun.','ja','timing.html'),/前の時点の大運、後の時点の月運/u);
});

test('retained timing pairs use their recorded axis for Sin',()=>{
 const pair='The pair with Sin still appears, but is no longer in Ilun; now also in Daeun.';
 assert.match(nativeTraceText(pair,'ja','timing.html','stem'),/辛.*日運.*大運/u);
 assert.match(nativeTraceText(pair,'ja','timing.html','branch'),/申.*日運.*大運/u);
 assert.equal(nativeTraceText(pair,'ja','timing.html'),null);
});

test('paired date text does not convert an unchecked window into a measured zero',()=>{
 const t=(value,locale='ko')=>nativeTraceText(value,locale,'date-selection.html');
 assert.equal(t('First window: 120 min'),'첫 구간: 120분');
 assert.equal(t('Second window: not occupied'),'둘째 구간: 해당 시간 없음');
 assert.equal(t('Second window: elapsed time not checked'),'둘째 구간: 경과 시간 미확인');
 assert.equal(t('Myo: First window has 30 min more matched time.','ja'),'卯：最初の時間帯で該当時間が30分長い。');
 assert.equal(t('First window: guessed time'),null);
 assert.equal(t('At the start: 8 Jul, 22:30:00 GMT+9 / Gye Yu'),'시작 시각: 7월 8일 22:30:00 GMT+9 / 계유');
});

test('conditional relationship text distinguishes resolved counts from withheld counts',()=>{
 const t=(value,locale='ko')=>nativeTraceText(value,locale,'relationship.html');
 assert.match(t('16 of 32 comparisons are withheld. Other cues may appear when birth-time information is available.'),/32건 중 16건은 비교하지 못했습니다/u);
 assert.match(t('24 of 32 checks resolved. Each range treats unknown checks separately; the two upper bounds need not occur together.'),/32건 중 24건을 확인/u);
 assert.match(t('Checked 4 of 24 possible position triples; 20 could not be checked.','ja'),/全24組.*20組は未確認/u);
 assert.equal(t('Checked 8 of 24 possible position triples; 20 could not be checked.'),null);
 assert.equal(t('Yang Wood Gap is the reference for Yin Water Gye.'),'기준: 양목 (갑) · 비교 대상: 음수 (계)');
});

test('Date detail sampling keeps the exact endpoint and localizes its labels and clock',()=>{
 assert.equal(dateWindowBoundaryDisplay('Last included instant:','ko','sample'),'비교 구간의 마지막 시각: ');
 assert.equal(dateWindowBoundaryDisplay('Finish (not included):','ja','sample'),'終了時刻（区間外）：');
 assert.equal(dateWindowBoundaryDisplay('9 Jul, 23:29:59.999 GMT+9','ko','clock'),'7월 9일 23:29:59.999 GMT+9');
 assert.equal(dateWindowBoundaryDisplay('9 Jul 2024, 23:29:59.999 GMT','ja','clock'),'2024年7月9日 23:29:59.999 GMT');
 assert.equal(dateWindowBoundaryDisplay('Late Rat (Ilun):','ko','cutover'),'야자시 기준으로 일운이 바뀌는 시각: ');
 assert.equal(dateWindowBoundaryDisplay('Local midnight (Ilun):','ja','cutover'),'日運が切り替わる午前0時：');
 assert.equal(dateWindowBoundaryDisplay('Start of Spring (Seun and Wolun):','ja','cutover'),'立春（年運・月運）：');
 assert.equal(dateWindowBoundaryDisplay('White Dew (Wolun):','ko','cutover'),'백로 (월운): ');
 assert.equal(dateWindowBoundaryDisplay('Late Rat (Ilun):','en','cutover'),null);
 assert.equal(dateWindowBoundaryDisplay('Last included instant:','ko','cutover'),null);
});

test('Calculator marker and Void Pair summaries use valid localized sign tokens',()=>{
 const f=(v,l='ko')=>nativeTraceText(v,l,'calculator.html');
 assert.equal(f('Year: Gap Sul · No match'),'연주: 갑술 · 해당 없음');
 assert.equal(f('Day: Gye Myo · Match','ja'),'日柱：癸卯・該当');
 assert.equal(f('Gap Sul · block starts at Gap Sul'),'갑술 · 이 순의 첫 간지: 갑술');
 assert.equal(f('Gye Myo · Own stem target: Sin','ja'),'癸卯・判定の基準にした天干に対応する地支：申');
 assert.equal(f('Gye Myo, pair 40 of 60: open its directory entry'),'계묘 (육십갑자 40번째) 해설 열기');
 assert.equal(f('Year: Gap Hae · No match'),null);
 assert.equal(f('year Sul · month Myo · day Myo'),'연지 술 · 월지 묘 · 일지 묘');
});

test('A stage label uses native terminology only when the caller identifies the stage axis',()=>{
 assert.equal(chartDisplayText('Growth','ko',{stage:true}),'장생');
 assert.equal(chartDisplayText('Easing','ja',{stage:true}),'衰');
 assert.equal(chartDisplayText('Formation','ko',{stage:true}),'태');
 assert.equal(chartDisplayText('Growth','ko'),null);
});
