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

export function mountRegionalBirthClock(form,{id,advanced,locale,hintHost=null}){
 const zone=form.elements.zone;
 const make=(tag,text)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;return n;};
 const noteAnchor=zone.closest('label'),existing=noteAnchor.querySelector(':scope > small');
 const hint=make(hintHost?'small':existing?'span':'small');hint.id=id+'-help';
 if(hintHost){hint.className='birth-setting-note';hintHost.append(hint);}
 else if(existing){hint.className='regional-birth-hint';existing.append(hint);}
 else noteAnchor.append(hint);
 const row=make('label'),pick=make('input'),text=make('span');
 row.className='regional-recorded-clock';pick.type='checkbox';pick.id=id;pick.name='recordedBirthClock';
 row.append(pick,' ',text);advanced.append(row);
 const show=()=>{const isKorea=zone.value==='Asia/Seoul';hint.hidden=row.hidden=!isKorea;if(advanced.id==='relationship-birth-longitude-options')advanced.hidden=!isKorea;pick.disabled=!isKorea;if(!isKorea)pick.checked=false;};
 const localize=language=>{const copy=regionalBirthClockCopy[language]??regionalBirthClockCopy.en;hint.lang=row.lang=regionalBirthClockCopy[language]?language:'en';hint.textContent=copy.hint;text.textContent=copy.recorded;};
 zone.addEventListener('change',show);form.addEventListener('input',show);form.addEventListener('reset',()=>queueMicrotask(show));
 queueMicrotask(show);localize(locale);show();
 return {pick,localize};
}

export const koreanUntimedWindowCopy=Object.freeze({
 en:{civilScope:'This list uses recorded-clock labels without the Korean Manse correction. Open the separate comparison to see corrected candidates.',title:'Compare Korean Manse clock windows',scope:'These are hypothetical recorded local times with the standard Korean Manse correction applied. They do not select a birth time or change the chart above.',day:'Day Pillar',hour:'Hour Pillar',year:'Year Pillar',month:'Month Pillar',solarBoundary:'A solar term falls on this date. A window can split when the year or month changes even if the corrected day and hour stay the same.',earlier:'earlier occurrence',later:'later occurrence',unavailable:'The corrected clock windows could not be calculated.'},
 ko:{civilScope:'이 목록은 한국 만세력 보정을 하지 않은 기록 시각 기준입니다. 보정한 후보는 별도 비교에서 볼 수 있습니다.',title:'한국 만세력 기준으로 가능한 시간대 비교',scope:'기록 시각을 가정하고 한국 만세력 기본 보정을 적용한 결과입니다. 출생 시각을 정하거나 위 명식을 바꾸지 않습니다.',day:'일주',hour:'시주',year:'연주',month:'월주',solarBoundary:'이 날짜에는 절입이 있습니다. 보정한 일주와 시주가 그대로여도 연주나 월주가 바뀌면 구간을 나눕니다.',earlier:'앞선 시각',later:'뒤의 시각',unavailable:'보정한 시간대를 계산할 수 없습니다.'},
 ja:{civilScope:'この一覧は韓国万歳暦の補正を適用していません。補正した候補は別の比較欄で確認できます。',title:'韓国万歳暦の基準で時刻帯を比較',scope:'記録時刻を仮定し、韓国万歳暦の標準補正を適用した結果です。出生時刻を確定したり、上の命式を変更したりするものではありません。',day:'日柱',hour:'時柱',year:'年柱',month:'月柱',solarBoundary:'この日には節入りがあります。補正後の日柱と時柱が同じでも、年柱や月柱が変わると時刻帯を分けます。',earlier:'先の時刻',later:'後の時刻',unavailable:'補正後の時刻帯を計算できませんでした。'},
});
