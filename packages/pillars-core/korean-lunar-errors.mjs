// A lunar date is a checked civil-calendar label, not an inferred birth time.
const lunarErrors=Object.freeze({
 'lunar-leap-choice':{
  en:'Choose a regular or leap lunar month.',
  ko:'평달 또는 윤달을 선택해 주세요.',
  ja:'通常の月か閏月を選択してください。',
 },
 'lunar-date-format':{
  en:'Use a Korean lunar date in YYYY-MM-DD form.',
  ko:'음력 날짜는 연도-월-일 형식으로 입력해 주세요.',
  ja:'韓国の旧暦の日付を YYYY-MM-DD 形式で入力してください。',
 },
 'lunar-date-range':{
  en:'Use Korean lunar years 1901–2050, months 01–12, and days 01–30.',
  ko:'음력은 1901년부터 2050년까지 지원합니다. 월은 1~12월, 일은 1~30일로 입력해 주세요.',
  ja:'韓国の旧暦は1901年から2050年まで対応しています。月は1～12、日は1～30を指定してください。',
 },
 'lunar-date-ambiguous':{
  en:'The lunar date was not uniquely resolved.',
  ko:'해당 음력 날짜를 하나의 양력 날짜로 확정할 수 없습니다.',
  ja:'その旧暦の日付を一つの新暦の日付に確定できません。',
 },
 'lunar-date-not-found':{
  en:'That day does not exist in the selected lunar month. Check the date and leap-month setting.',
  ko:'선택한 음력 월에는 해당 날짜가 없습니다. 생년월일과 윤달 여부를 확인해 주세요.',
  ja:'選択した旧暦の月にその日はありません。生年月日と閏月の設定を確認してください。',
 },
 'lunar-calendar-unsupported':{
  en:'This browser does not support the Korean lunar calendar.',
  ko:'이 브라우저는 한국 음력 변환을 지원하지 않습니다.',
  ja:'このブラウザーは韓国の旧暦の変換に対応していません。',
 },
 'lunar-calendar-fields-unverified':{
  en:'This browser cannot identify Korean lunar date fields reliably.',
  ko:'이 브라우저에서는 한국 음력 날짜를 정확하게 확인할 수 없습니다.',
  ja:'このブラウザーでは韓国の旧暦の日付を正確に確認できません。',
 },
});
/** Keep API error messages stable while localizing a machine-checked reason. */
export function koreanLunarInputError(code,message,Type=Error){
 return Object.assign(new Type(message),{code});
}
export function koreanLunarErrorText(code,locale='en'){
 const copy=Object.hasOwn(lunarErrors,code)?lunarErrors[code]:null;
 return copy?(Object.hasOwn(copy,locale)?copy[locale]:copy.en):null;
}
