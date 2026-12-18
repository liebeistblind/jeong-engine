export const KOREAN_MANSE_REFERENCE_LONGITUDE='127.5';
export const namingKoreanManseCopy=Object.freeze({
 en:{trace:'Korean Manse birth reference',unknown:'No birth time is selected.'},
 ko:{trace:'한국 만세력 계산 기준시각',unknown:'출생 시각을 선택하지 않았습니다.'},
 ja:{trace:'韓国の万歳暦の基準時刻',unknown:'出生時刻は指定されていません。'},
});
export function effectiveBirthLongitude(zone,entered,preset){
 return typeof entered==='string'&&entered.trim()?entered:
  zone==='Asia/Seoul'&&preset===true?KOREAN_MANSE_REFERENCE_LONGITUDE:entered;
}

export function resolveBirthClockConvention({zone,dayRule,birthTime,birthLongitude,recorded=false}){
 const korea=zone==='Asia/Seoul';
 return {
  dayRule:dayRule||(korea&&!recorded?'late-rat':'midnight'),
  birthLongitude:effectiveBirthLongitude(zone,birthLongitude,korea&&!recorded&&birthTime!==''),
 };
}

export const regionalBirthClockCopy=Object.freeze({
 en:{hint:'For births in Korea, the default is the Korean Manse clock: 127.5°E with the 23:00 day boundary.',recorded:'Use the recorded clock instead of the Korean Manse correction'},
 ko:{hint:'한국 출생은 한국 만세력 기준(동경 127.5°, 야자시 23:00)을 기본으로 적용합니다.',recorded:'한국 만세력 보정 없이 출생 기록 시각 사용'},
 ja:{hint:'韓国での出生には韓国の万歳暦（東経127.5度、日柱の切り替えは23:00）を既定で適用します。',recorded:'韓国の万歳暦の補正を使わず、記録時刻を使用'},
});

export function mountRegionalBirthClock(form,{id,advanced,locale}){
 const zone=form.elements.zone;
 const make=(tag,text)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;return n;};
 const noteAnchor=zone.closest('label'),existing=noteAnchor.querySelector(':scope > small');
 const hint=make(existing?'span':'small');hint.id=id+'-help';
 if(existing){hint.className='regional-birth-hint';existing.append(hint);}else noteAnchor.append(hint);
 const row=make('label'),pick=make('input'),text=make('span');
 row.className='regional-recorded-clock';pick.type='checkbox';pick.id=id;pick.name='recordedBirthClock';
 row.append(pick,' ',text);advanced.append(row);
 const show=()=>{const isKorea=zone.value==='Asia/Seoul';hint.hidden=row.hidden=!isKorea;if(advanced.id==='relationship-birth-longitude-options')advanced.hidden=!isKorea;pick.disabled=!isKorea;if(!isKorea)pick.checked=false;};
 const localize=language=>{const copy=regionalBirthClockCopy[language]??regionalBirthClockCopy.en;hint.lang=row.lang=regionalBirthClockCopy[language]?language:'en';hint.textContent=copy.hint;text.textContent=copy.recorded;};
 zone.addEventListener('change',show);form.addEventListener('input',show);form.addEventListener('reset',()=>queueMicrotask(show));
 queueMicrotask(show);localize(locale);show();
 return {pick,localize};
}
