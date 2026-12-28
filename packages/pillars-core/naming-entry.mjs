import {renderNamingDirectionPanel} from './naming-direction-panel.mjs';
import {mountKoreanNamePanel} from './korean-name-panel.mjs';
import {jointNameGroupCondition} from './naming-joint-group.mjs';
import {namingStructuralPathAt} from './naming-structural-paths.mjs';
import {prepareNamingStructuralConjunction,queryNamingStructuralConjunction} from './naming-structural-conjunction.mjs';
import {prepareNamingStructuralPicker} from './naming-structural-picker.mjs';
import {namingChannelAvailability,namingAvailabilityCopy} from './naming-channel-availability.mjs';
import {koreanLunarErrorText} from './korean-lunar-errors.mjs';
import {bindSettingsSubmit} from './settings-dialog-submit.mjs';
import {namingBalanceCandidateAt} from './naming-balance-routes.mjs';
import {namingGroupCandidateByChart} from './naming-group-compact.mjs';
import {namingJointWitnessCopy} from './naming-joint-witness-copy.mjs';
import {RELATIONSHIP_SCALE_LOCALES,RELATIONSHIP_SCALE_LOCALE_KEY,relationshipScaleLocale} from './relationship-scale-copy.mjs';
import {resolveBirthClockConvention,mountRegionalBirthClock,namingKoreanManseCopy} from './korean-manse-reference.mjs';
import {namingPhoneticHelpCopy} from './naming-phonetic-help-copy.mjs';
import {namingPartialWitnessCopy} from './naming-partial-witness-copy.mjs';
import {compareNamingPronunciations,parseDeclaredOnsetList,reviewNamingParts,supportedNamingOnsets,summarizeNamingSequence,namingFlowDirections} from './naming-review.mjs';
import {namingSoundChoices,namingSoundGroupLabel,namingSoundOptionLabel} from './naming-sound-choices.mjs';
import {CHART_ZONE_GROUPS,DEFAULT_CHART_ZONE} from './chart-zones.mjs';
import {civilClockAt,koreanLunarToGregorian,utcOptions} from './index.mjs';
import {keptNamePhaseContrast,keptSoundPhasePlacements,keptResolvedNamingSoundComparison,keptNamingClockComparison,keptNamingMeaningClockComparison,keptNamingOrderContrast,keptGivenNameOrderContrast,keptNamingEvidenceKey,namingComparisonToNatal,namingNatalContext,namingJointPhasePresence,namingConditionalPhaseClockEvidence,namingPronunciationClockContrast,namingPronunciationPositionContrast,namingPartSoundMeaning,namingPartClockContrast,namingWholePartClockEvidence,namingWholePartPronunciationPairs,namingWholeNamePronunciationPairs,namingAcrossNamePartsClockEvidence,summarizeNamingPhasePresence} from './naming-natal-context.mjs';
import {namingChartContrast,namingFitExamples,namingFlowExamples} from './naming-chart-contrast.mjs';
import {workedNamingExample} from './worked-calendar-examples.mjs';

const form=document.getElementById('naming-form');
const result=document.getElementById('naming-result'),status=document.getElementById('naming-status');
const el=(tag,text)=>{const n=document.createElement(tag);if(text!=null)n.textContent=text;return n;};
const label=(text,field)=>{const group=el('label',text);group.append(field);return group;};
const namingPartLabels={given:'Given name',family:'Family name',additional:'Additional name'};
const phases=['Wood','Fire','Earth','Metal','Water'];
const birthForm=document.getElementById('naming-birth-form');
const birthStep=document.getElementById('naming-birth-step');
const birthStatus=document.getElementById('naming-birth-status');
const chartResult=document.getElementById('naming-chart-result');
const chartSummary=document.getElementById('naming-chart-summary');
const modeButton=document.getElementById('naming-practice-mode');
const chartModeButton=document.getElementById('naming-chart-mode');
const scope=document.getElementById('naming-comparison-scope');
const entryTitle=document.getElementById('naming-entry-title');
const positionLabel=p=>p[0].toUpperCase()+p.slice(1);
let natal=null,birthRecord=null,confirmedBirthFields=null,practiceMode=false,birthDraft=false;
const koreanNamePanel=mountKoreanNamePanel(form);
const birthDraftCopy={
 en:['Birth details not applied. The previous chart and name comparisons are still shown.','Discard edits'],
 ko:['출생 정보 수정 사항이 아직 반영되지 않았습니다. 이전 명식과 작명 결과를 표시하고 있습니다.','수정 취소'],
 ja:['出生情報の変更はまだ反映されていません。変更前の命式と命名の比較を表示しています。','編集を取り消す'],
};
const birthDraftControls=el('div');birthDraftControls.className='naming-birth-draft';birthDraftControls.hidden=true;
const birthDraftNotice=el('p');birthDraftNotice.setAttribute('role','status');
const discardBirthDraft=el('button');discardBirthDraft.type='button';discardBirthDraft.className='naming-discard-draft';
birthDraftControls.append(birthDraftNotice,discardBirthDraft);birthForm.append(birthDraftControls);
function paintBirthDraft(){
 const [notice,discard]=birthDraftCopy[document.documentElement.lang]??birthDraftCopy.en;
 birthDraftControls.hidden=!birthDraft;birthDraftNotice.textContent=birthDraft?notice:'';
 discardBirthDraft.textContent=discard;
 if(birthDraft&&!practiceMode)scope.textContent=notice;
}
document.addEventListener('jeong:site-language',paintBirthDraft);
const held=document.getElementById('naming-held-comparisons');
const heldStatus=document.getElementById('naming-held-status');
const heldNames=[];
const heldLimit=3;
let sampleChartEvidence=null,sampleChartNotice=null;
function resetExampleChartEvidence(){
 sampleChartEvidence?.replaceChildren();
 if(sampleChartNotice)sampleChartNotice.textContent='';
}

function clearHeldNames(){
 const hadNames=heldNames.length>0;
 heldNames.length=0;held.replaceChildren();held.hidden=true;
 heldStatus.textContent='';
 return hadNames;
}

function showNamingMode(){
 document.getElementById('main').dataset.namingMode=practiceMode?'practice':'natal';
 birthStep.hidden=practiceMode;
 form.hidden=!practiceMode&&!natal;
 chartResult.hidden=practiceMode||!natal;
 held.hidden=practiceMode||!natal||!heldNames.length;
 heldStatus.hidden=practiceMode;
 form.inert=birthDraft&&!practiceMode;
 modeButton.disabled=birthDraft;chartModeButton.disabled=birthDraft;
 modeButton.setAttribute('aria-pressed',String(practiceMode));
 chartModeButton.setAttribute('aria-pressed',String(!practiceMode));
 entryTitle.textContent=practiceMode?'Try a name':'Compare a name';
 scope.textContent=practiceMode?'Name-only practice. These results are not compared with a birth chart.':
  natal?'Only the confirmed chart signs are used below.':'Calculate a birth chart to compare a name with its confirmed signs.';
 paintBirthDraft();
 koreanNamePanel.setContext({birth:birthRecord?{birthDate:birthRecord.date,birthTime:birthRecord.time,zone:birthRecord.zone,dayRule:birthRecord.dayRule,fold:birthRecord.occurrence??'',birthLongitude:birthRecord.birthLongitude}:null,practice:practiceMode,visible:practiceMode||Boolean(natal),inert:birthDraft&&!practiceMode});
}
for(const {label,locations} of CHART_ZONE_GROUPS){
 const group=el('optgroup');group.label=label;
 for(const {value,city} of locations){
  const option=el('option',city);option.value=value;group.append(option);
 }
 birthForm.elements.zone.append(group);
}
birthForm.elements.zone.value=DEFAULT_CHART_ZONE;
const namingBirthClock=mountRegionalBirthClock(birthForm,{id:'naming-recorded-birth-clock',advanced:document.getElementById('naming-birth-clock-options'),locale:savedNamingLocale()});
document.addEventListener('jeong:site-language',event=>namingBirthClock.localize(event.detail?.language));
function selectNamingMode(practice){
 if(practice===practiceMode){
  if(practice||natal)entryTitle.focus();
  else {birthStep.open=true;birthForm.elements.date.focus();}
  return;
 }
 practiceMode=practice;resetExampleChartEvidence();
 status.textContent='';result.replaceChildren();
 showNamingMode();
 if(practiceMode||natal)entryTitle.focus();
 else {birthStep.open=true;birthForm.elements.date.focus();}
}
modeButton.addEventListener('click',()=>selectNamingMode(true));
chartModeButton.addEventListener('click',()=>selectNamingMode(false));
birthForm.elements.calendar.addEventListener('change',()=>{
 const lunar=birthForm.elements.calendar.value==='korean-lunar';
 document.getElementById('naming-leap-option').hidden=!lunar;
 if(!lunar)birthForm.elements.leap.checked=false;
});
const foldField=birthForm.elements.fold;
const foldLabels=['Ask if ambiguous','Earlier occurrence','Later occurrence'];
function labelFoldChoices(date,time,zone){
 const options=time?utcOptions(date,time,zone):[];
 foldField.options[0].textContent=foldLabels[0];
 for(const [i,instant] of [options[0],options.at(-1)].entries()){
  const label=foldLabels[i+1];
  foldField.options[i+1].textContent=options.length>1?label+' ('+namingOffset(civilClockAt(instant,zone).offsetSeconds)+')':label;
 }
 return options;
}
function namingOffset(seconds){
 let absolute=Math.abs(seconds);
 const values=[Math.floor(absolute/3600),Math.floor(absolute/60)%60];
 if(absolute%60)values.push(absolute%60);
 return 'UTC'+(seconds<0?'-':'+')+values.map(value=>String(value).padStart(2,'0')).join(':');
}
function clearFoldOnClockChange({target}){
 if(!['date','time','zone','calendar','leap'].includes(target.name))return;
 if(confirmedBirthFields&&new FormData(birthForm).get(target.name)===confirmedBirthFields[target.name])return;
 foldField.value='';
 for(const [index,option] of Array.from(foldField.options).entries())option.textContent=foldLabels[index];
}
birthForm.addEventListener('input',clearFoldOnClockChange);
birthForm.addEventListener('change',clearFoldOnClockChange);
function birthFields(data){
 return Object.fromEntries(['date','time','zone','calendar','leap','dayRule','fold','recordedBirthClock'].map(name=>[name,data.get(name)]));
}
function sameBirthFields(fields){
 return confirmedBirthFields&&Object.keys(fields).every(name=>fields[name]===confirmedBirthFields[name]);
}
function changeBirthEntry(){
 birthDraft=Boolean(natal&&!sameBirthFields(birthFields(new FormData(birthForm))));
 birthStatus.textContent='';
 showNamingMode();
}
discardBirthDraft.addEventListener('click',()=>{
 if(!birthDraft||!confirmedBirthFields)return;
 for(const [name,value] of Object.entries(confirmedBirthFields)){
  const field=birthForm.elements[name];if(!field)continue;
  if(field.type==='checkbox')field.checked=value!==null;
  else field.value=value??'';
 }
 birthForm.elements.zone.dispatchEvent(new Event('change'));
 birthForm.elements.calendar.dispatchEvent(new Event('change'));
 labelFoldChoices(birthRecord.date,birthRecord.time,birthRecord.zone);
 changeBirthEntry();
 birthStep.open=false;chartResult.querySelector('h2').focus();
});
birthForm.addEventListener('input',changeBirthEntry);
birthForm.addEventListener('change',changeBirthEntry);
const nativeChartSignReading={甲:'갑',乙:'을',丙:'병',丁:'정',戊:'무',己:'기',庚:'경',辛:'신',壬:'임',癸:'계',子:'자',丑:'축',寅:'인',卯:'묘',辰:'진',巳:'사',午:'오',未:'미',申:'신',酉:'유',戌:'술',亥:'해'};
function chartSign(sign,lang){
 if(!sign)return {ko:'미확정',ja:'未確定'}[lang]??'Not confirmed';
 if(lang==='ko')return (nativeChartSignReading[sign.character]??sign.sign)+'('+sign.character+', '+localNamingPhase(sign.phase,lang)+')';
 if(lang==='ja')return sign.character+'（'+localNamingPhase(sign.phase,lang)+'）';
 return sign.sign+' '+sign.character+' ('+sign.phase+')';
}
function renderNamingSolarMinute(context){
 const edge=context.solarMinuteBoundary;
 if(!edge)return null;
 const clock=context.birthClock,instant=new Date(edge.utc);
 const changesYear=edge.before.year!==edge.after.year;
 const basis=clock.civilTime+':00';
 const note=localizedNamingNote('p',lang=>({
  en:'This chart uses '+basis+'. The solar term changes during that minute. If the birth record has no seconds, the '+(changesYear?'year and month pillars':'month pillar')+' and the name comparison may differ. Calculated boundary: ',
  ko:'출생 시각은 '+basis+'으로 계산했습니다. 그 1분 사이에 절기가 바뀌므로, 출생 기록에 초가 없으면 '+(changesYear?'연주와 월주':'월주')+'가 달라져 이름과의 비교 결과도 달라질 수 있습니다. 계산된 절입 시각: ',
  ja:'この命式は'+basis+'で計算しています。その1分の間に節入りがあります。出生記録に秒の記載がない場合、'+(changesYear?'年柱と月柱':'月柱')+'が変わり、名前との比較結果も変わる可能性があります。計算上の節入り：',
 })[lang],'marker-lens');
 note.dataset.namingSolarMinute=changesYear?'year-month':'month';
 const time=localizedNamingNote('time',lang=>new Intl.DateTimeFormat({en:'en-GB',ko:'ko-KR',ja:'ja-JP'}[lang],{
  timeZone:clock.zone,hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23',timeZoneName:'shortOffset',
  ...(instant.getUTCMilliseconds()?{fractionalSecondDigits:3}:{}),
 }).format(instant));
 time.dateTime=edge.utc;note.append(time);
 return note;
}
function renderNamingBirthChart(){
 const heading=el('h2','Your birth chart');heading.tabIndex=-1;
 chartResult.replaceChildren(heading);
 const list=el('dl');
 for(const item of natal.positions){
  list.append(localizedNamingNote('dt',lang=>({ko:{year:'연주',month:'월주',day:'일주',hour:'시주'},ja:{year:'年柱',month:'月柱',day:'日柱',hour:'時柱'}})[lang]?.[item.position]??positionLabel(item.position)),
   localizedNamingNote('dd',lang=>chartSign(item.stem,lang)+' / '+chartSign(item.branch,lang)));
 }
 const edgeNote=renderNamingSolarMinute(natal);if(edgeNote)chartResult.append(edgeNote);
 chartResult.append(list,el('p',natal.confirmedSigns+' of '+natal.totalSigns+' visible signs confirmed. This is not a strength count.'));
 const record=details('Check which birth details were used');
 record.id='naming-birth-record';
 const shown=el('div');
 const date={...birthRecord};
 shown.append(localizedNamingNote('p',lang=>{
  if(lang==='ko')return '계산에 사용한 양력 날짜: '+date.date+(date.lunar?' (입력한 한국 음력을 양력으로 환산)':'');
  if(lang==='ja')return '計算に使った新暦の日付：'+date.date+(date.lunar?'（入力された韓国の旧暦から換算）':'');
  return 'Date used: '+date.date+(date.lunar?' (Gregorian equivalent of the entered Korean lunar date)':' (Gregorian)');
 }),localizedNamingNote('p',lang=>{
  const occurrence=date.occurrence?({ko:{earlier:'앞선 시각',later:'뒤 시각'},ja:{earlier:'先の時刻',later:'後の時刻'}})[lang]?.[date.occurrence]??date.occurrence+' occurrence':'';
  const when=date.time?date.time+' '+date.offset+(occurrence?' ('+occurrence+')':''):({ko:'미상 (시각과 UTC 시차를 정하지 않음)',ja:'不明（時刻とUTCとの時差は未確定）'}[lang]??'Time unknown; no clock time or offset was selected');
  return ({ko:'기록한 출생 시각: ',ja:'記録上の出生時刻：'}[lang]??'Birth clock: ')+when;
 }),localizedNamingNote('p',lang=>{
  const time=date.dayRule==='late-rat'?'23:00':'00:00';
  if(lang==='ko')return '출생 시간대: '+date.zone+' · 일주가 바뀌는 시각: '+time;
  if(lang==='ja')return '出生地の時間帯：'+date.zone+'／日柱の切り替え：'+time;
  return 'Time zone: '+date.zone+'; day boundary: '+time+(date.dayRule==='late-rat'?' (Late Rat).':' (Midnight).');
 }));
 if(birthRecord.birthLongitude){
  const reference=natal.birthClock?.pillarReferenceTime;
  const line=localizedNamingNote('p',lang=>{
   const copy=namingKoreanManseCopy[lang];
   return copy.trace+': '+(reference?reference.replace('T',' '):copy.unknown);
  });
  line.id='naming-birth-reference-time';shown.append(line);
 }
 record.append(shown);chartResult.append(record);
 chartResult.append(renderPreNamePhaseEvidence(natal));
}
function renderPreNamePhaseEvidence(context){
 const panel=details('See the chart’s Five-Phase evidence');
 panel.id='naming-pre-name-phases';
 panel.append(el('p','These counts describe confirmed slots, not strengths or elements to add.'));
 const items=el('ul');
 for(const phase of phases){
  const visible=context.visibleLocations[phase].length;
  const hidden=context.hiddenLocations[phase].length;
  const item=el('li');
  item.dataset.chartPhase=phase;
  item.append(el('strong',phase+': '),el('span',visible+' visible; '+hidden+' in checked hidden-stem slots.'));
  items.append(item);
 }
 panel.append(items,el('p',context.hiddenPositionsChecked+' of 4 branch rosters checked.'));
 if(context.status==='partial')panel.append(el('p','Unconfirmed signs are not counted. Zero here does not prove a phase is absent.'));
 panel.append(showNamingBirthBasis(context,{beforeName:true}));
 return panel;
}
function calculateNamingBirth(data){
 const date=String(data.get('date')),lunar=data.get('calendar')==='korean-lunar';
 const birthDate=lunar?koreanLunarToGregorian(date,{leap:data.has('leap')}).gregorian:date;
 const birthTime=String(data.get('time')),zone=String(data.get('zone')),fold=String(data.get('fold'));
 const {dayRule,birthLongitude}=resolveBirthClockConvention({zone,birthTime,dayRule:data.get('dayRule'),recorded:data.has('recordedBirthClock')});
 const options=labelFoldChoices(birthDate,birthTime,zone);
 const context=namingNatalContext({birthDate,birthTime,zone,dayRule,fold,birthLongitude});
 const offset=birthTime?namingOffset(civilClockAt(fold==='later'?options.at(-1):options[0],zone).offsetSeconds):null;
 return {context,record:{date:birthDate,lunar,time:birthTime,zone,dayRule,offset,occurrence:options.length>1?fold:null,birthLongitude}};
}
// The input calendar is notation: only the validated effective birth context
// can invalidate the naming results. An ambiguous clock occurrence is part of it.
const namingBirthBasis=['date','time','zone','dayRule','offset','occurrence','birthLongitude'];
function commitNamingBirth(data,{context,record}){
 const equivalent=Boolean(natal&&birthRecord&&namingBirthBasis.every(key=>Object.is(birthRecord[key],record[key])));
 let cleared=false;
 if(!equivalent){
  result.replaceChildren();status.textContent='';resetExampleChartEvidence();
  cleared=clearHeldNames();
 }
 natal=context;birthRecord=record;confirmedBirthFields=birthFields(data);birthDraft=false;
 birthStatus.textContent='Birth chart calculated.'+(cleared?' Previous kept comparisons were cleared.':'');
 chartSummary.textContent='Edit birth details';
 renderNamingBirthChart();
 birthStep.open=false;showNamingMode();chartResult.querySelector('h2').focus();
}
birthForm.addEventListener('submit',event=>{
 event.preventDefault();
 const data=new FormData(birthForm);
 if(natal&&sameBirthFields(birthFields(data))){
  birthStep.open=false;chartResult.querySelector('h2').focus();return;
 }
 try{commitNamingBirth(data,calculateNamingBirth(data));}
 catch(error){
  if(koreanLunarErrorText(error.code)){
   const warning=localizedNamingNote('span',l=>koreanLunarErrorText(error.code,l));
   warning.setAttribute('role','alert');birthStatus.replaceChildren(warning);
  }else birthStatus.textContent=error.message;
  if(error.code==='clock-ambiguous'){
   if(namingSettings)namingSettings.open(true);
   else{foldField.closest('details').open=true;foldField.focus();}
  }else if(error.code==='clock-gap'){birthForm.elements.time.focus();}
  else{birthStatus.scrollIntoView({block:'nearest'});}
 }
});
function mountNamingSettings(){
 const options=document.getElementById('naming-birth-clock-options'),dialog=el('dialog');
 if(typeof dialog.showModal!=='function')return null;
 dialog.className='chart-settings';dialog.id='naming-settings';
 dialog.setAttribute('aria-labelledby','naming-settings-title');
 const copy={
  en:['Settings','Birth chart settings','Cancel','Apply','This time occurred twice. Choose which occurrence was recorded.','Check the selected calendar, leap month or time. The previous result has not changed.'],
  ko:['설정','명식 계산 설정','취소','적용','같은 시각이 두 번 있었습니다. 기록된 시각이 어느 쪽인지 선택하세요.','달력, 윤달 또는 시각을 확인하세요. 이전 결과는 그대로입니다.'],
  ja:['設定','命式の計算設定','キャンセル','適用','同じ時刻が二度ありました。記録された時刻を選んでください。','暦、閏月、時刻を確認してください。前の結果は変わっていません。'],
 };
 const header=el('header'),body=el('div'),footer=el('div'),actions=el('div'),title=el('h2'),hint=el('p');
 header.className='chart-settings-header';body.className='chart-settings-body naming-settings-body';
 footer.className='chart-settings-actions';actions.className='chart-settings-entry naming-settings-entry';
 title.id='naming-settings-title';header.append(title);
 const trigger=el('button'),cancel=el('button'),apply=el('button');
 trigger.className='chart-settings-open';cancel.className='chart-settings-cancel';apply.className='chart-settings-apply';
 trigger.setAttribute('aria-haspopup','dialog');trigger.setAttribute('aria-controls',dialog.id);
 hint.id='naming-settings-alert';hint.className='chart-settings-error';hint.setAttribute('role','alert');hint.hidden=true;
 for(const button of [trigger,cancel,apply])button.type='button';
 footer.append(cancel,apply);
 const primary=birthForm.querySelector('button[type=submit]');
 options.before(actions,dialog);actions.append(trigger,primary);
 options.open=true;body.append(options,hint);dialog.append(header,body,footer);
 bindSettingsSubmit(dialog,birthForm,apply);
 const fields=[...options.querySelectorAll('input,select')],read=e=>e.type==='checkbox'?e.checked:e.value;
 let before=null,foldTexts=null,messageIndex=null,messageCode=null,retry=false;
 const leapRow=document.getElementById('naming-leap-option');
 const paint=()=>{
  const l=relationshipScaleLocale(document.documentElement.lang);
  [trigger,title,cancel,apply].forEach((n,i)=>{n.textContent=copy[l][i];});
  hint.textContent=messageIndex===null?'':(koreanLunarErrorText(messageCode,l)??copy[l][messageIndex]);hint.hidden=messageIndex===null;
 };
 function clear(){messageIndex=null;messageCode=null;foldField.removeAttribute('aria-invalid');foldField.removeAttribute('aria-describedby');paint();}
 function report(index,code=null){
  messageIndex=index;messageCode=code;paint();
  if(index===4){foldField.setAttribute('aria-invalid','true');foldField.setAttribute('aria-describedby',hint.id);foldField.focus();}
  else cancel.focus();
 }
 function open(repeated=false){
  if(!dialog.open){
   before=fields.map(read);foldTexts=Array.from(foldField.options,option=>option.textContent);
   retry=repeated;dialog.showModal();
  }
  if(repeated)report(4);
 }
 function settle(accept){
  if(!before)return;
  const saved=before;before=null;
  if(!accept){
   fields.forEach((e,i)=>{if(e.type==='checkbox')e.checked=saved[i];else e.value=saved[i];});
   Array.from(foldField.options).forEach((o,i)=>o.textContent=foldTexts[i]);
   leapRow.hidden=birthForm.elements.calendar.value!=='korean-lunar';
  }
  clear();
  if(dialog.open)dialog.close();
  trigger.focus({preventScroll:true});
 }
 for(const type of ['input','change'])dialog.addEventListener(type,event=>{
  clear();
  if(['calendar','leap'].includes(event.target.name))clearFoldOnClockChange(event);
  event.stopPropagation();
 });
 trigger.addEventListener('click',()=>open());
 cancel.addEventListener('click',()=>settle(false));
 apply.addEventListener('click',()=>{
  const changed=before&&fields.some((e,i)=>read(e)!==before[i]);
  const recalculate=Boolean(natal&&!birthDraft&&changed||retry);
  if(recalculate){
   const data=new FormData(birthForm);
   try{
    const calculated=calculateNamingBirth(data);
    settle(true);commitNamingBirth(data,calculated);
   }catch(error){report(error.code==='clock-ambiguous'?4:5,error.code);}
  }else{settle(true);if(changed)changeBirthEntry();}
 });
 dialog.addEventListener('cancel',event=>{event.preventDefault();settle(false);});
 dialog.addEventListener('close',()=>{if(!dialog.open)settle(false);});
 document.addEventListener('jeong:site-language',paint);paint();
 return {open};
}
const namingSettings=mountNamingSettings();
birthForm.querySelector('button[type=submit]').disabled=false;
modeButton.disabled=false;
showNamingMode();
const meaningExamples=[
 ['Wood','Growth or renewal'],['Fire','Warmth or expression'],['Earth','Stability or a firm footing'],
 ['Metal','Clarity or precision'],['Water','Adaptability or depth'],
];
const pickers=new Map();
const meaningExampleCopy={
 ko:['의미 예시 선택','성장이나 새 시작 (목)','따뜻함이나 표현 (화)','안정이나 든든한 바탕 (토)','명확함이나 정교함 (금)','유연함이나 깊이 (수)'],
 ja:['意味の例を選択','成長や新たな始まり（木）','温かさや表現（火）','安定や確かな土台（土）','明確さや緻密さ（金）','柔軟さや奥深さ（水）'],
};
const activeNamingLanguage=()=>relationshipScaleLocale(document.documentElement.lang);
const namingFieldHint={
 name:{en:'Name as written',ko:'이름 표기 입력',ja:'表記どおりに入力'},
 meaning:{en:'e.g. growing, sheltering',ko:'예: 성장, 보금자리',ja:'例：成長、安らげる場所'},
};
function namingFirstSoundCaption(index,lang){
 if(lang==='ko')return index===1?'첫소리':index+'번째 음절의 첫소리';
 if(lang==='ja')return index===1?'最初の音':'第'+index+'音節の最初の音';
 return index===1?'First sound':'First sound of syllable '+index;
}
function renderNamingSyllable(row,lang){
 const caption=namingFirstSoundCaption(Number(row.dataset.namingSyllable),lang);
 row.querySelector('span').textContent=caption;
 row.querySelector('select').setAttribute('aria-label',caption);
}
function renderNamingPickers(lang=activeNamingLanguage(),root=form){
 for(const row of root.querySelectorAll('[data-naming-syllable]'))renderNamingSyllable(row,lang);
 for(const input of root.querySelectorAll('[data-naming-field-hint]'))input.placeholder=namingFieldHint[input.dataset.namingFieldHint][lang];
 for(const group of root.querySelectorAll('optgroup[data-naming-sound-group]')){
  group.label=namingSoundGroupLabel(Number(group.dataset.namingSoundGroup),lang);
 }
 for(const choice of root.querySelectorAll('option[data-naming-sound]')){
  choice.textContent=namingSoundOptionLabel(choice.value,lang);
 }
 for(const choice of root.querySelectorAll('option[data-naming-meaning]')){
  const index=Number(choice.dataset.namingMeaning);
  choice.textContent=meaningExampleCopy[lang]?.[index]??(index?meaningExamples[index-1][1]+' ('+meaningExamples[index-1][0]+')':'Choose an example');
 }
}
document.addEventListener('jeong:site-language',()=>{ renderNamingPickers();renderNamingPhoneticHints(activeNamingLanguage()); });
function action(text){const button=el('button',text);button.type='button';return button;}
function details(text){
 const node=el('details');node.className='tg-trace';node.append(el('summary',text));return node;
}
function savedNamingLocale(){
 try{return relationshipScaleLocale(localStorage.getItem(RELATIONSHIP_SCALE_LOCALE_KEY));}catch{return 'en';}
}
function renderNamingPhoneticHints(locale){
 for(const hint of document.querySelectorAll('[data-naming-phonetic-format]')){
  hint.lang=locale;hint.textContent=namingPhoneticHelpCopy[locale].format;
 }
}
for(const [key,title] of [['given','Given name'],['family','family name'],['additional','additional name']]){
 const part=el('fieldset');part.className='naming-part';part.append(el('legend',title[0].toUpperCase()+title.slice(1)));
 const advanced=details('Enter phonetics or compare pronunciations');
 const format=el('p');format.id=key+'-sound-format';format.dataset.namingPhoneticFormat='';format.translate=false;
 advanced.append(format);
 const meaningFields=details('Add a meaning (optional)');
 const meaningHint=el('small','Use a starting example or write your own. This uses your association, not a claim about the name’s origin.');
 meaningHint.id=key+'-meaning-hint';
 const meaningExample=el('select');meaningExample.setAttribute('aria-label','Use a meaning example');
 meaningExample.setAttribute('aria-describedby',meaningHint.id);
 for(const [index,value] of ['', ...meaningExamples.map(row=>row[0])].entries()){
  const option=el('option');option.value=value;option.dataset.namingMeaning=String(index);option.translate=false;meaningExample.append(option);
 }
 renderNamingPickers(activeNamingLanguage(),meaningExample);
 meaningFields.append(meaningHint,label('Use a meaning example',meaningExample));
 const rows=el('div');rows.className='naming-sound-rows';
 const add=action('Add a syllable'),remove=action('Remove last syllable');
 const buttons=el('div');buttons.className='naming-sound-actions';buttons.append(add,remove);
 const source=el('small','Optional. This replaces the first-sound choices above.');
 source.id=key+'-manual-override';
 const alternate=el('small','Compare a second pronunciation without changing the first sound choices.');
 alternate.id=key+'-pronunciation-comparison';
 for(const [id,text,hint] of [['name','Name','Name as written'],['sounds','First sounds in phonetic notation','m n'],['other','Other pronunciation (optional)','g m'],['meaning','Meaning or association','e.g. growing, sheltering']]){
  const input=el('input');input.name=key+'-'+id;
  if(namingFieldHint[id])input.dataset.namingFieldHint=id;
  input.placeholder=namingFieldHint[id]?.[activeNamingLanguage()]??hint;input.maxLength=80;
  const help=id==='sounds'?source:id==='other'?alternate:null;
  if(help)input.setAttribute('aria-describedby',format.id+' '+help.id);
  (id==='name'?part:id==='meaning'?meaningFields:advanced).append(label(text,input));
  if(help)advanced.append(help);
 }
 function showButtons(){remove.hidden=rows.childElementCount<2;add.hidden=rows.childElementCount>=12;}
 function addRow(showFocus=false){
  const index=rows.childElementCount+1;
  const select=el('select');
  const blank=el('option');blank.value='';blank.dataset.namingSound='';blank.translate=false;select.append(blank);
  for(const [index,{options}] of namingSoundChoices.entries()){
   const group=el('optgroup');group.dataset.namingSoundGroup=String(index);group.translate=false;
   for(const [value] of options){
    const option=el('option');option.value=value;option.dataset.namingSound='';option.translate=false;group.append(option);
   }
   select.append(group);
  }
  renderNamingPickers(activeNamingLanguage(),select);
  const row=el('label'),caption=el('span');
  row.dataset.namingSyllable=String(index);caption.translate=false;
  row.append(caption,select);renderNamingSyllable(row,activeNamingLanguage());
  rows.append(row);
  showButtons();if(showFocus)select.focus();return select;
 }
 addRow();
 pickers.set(key,{get:()=>Array.from(rows.querySelectorAll('select'),select=>select.value),addRow,first:rows.querySelector('select')});
 add.addEventListener('click',()=>{addRow(true);clearStaleResult();});
 remove.addEventListener('click',()=>{if(rows.childElementCount>1){rows.lastElementChild.remove();showButtons();rows.lastElementChild.querySelector('select').focus();clearStaleResult();}});
 part.append(rows,buttons,meaningFields,advanced);
 const phase=el('select');phase.name=key+'-phase';
 for(const value of ['',...phases]){const option=el('option',value||'No phase selected');option.value=value;phase.append(option);}
 meaningFields.append(label('Phase you associate with that meaning',phase));
 const meaningInput=meaningFields.querySelector('input');
 meaningExample.addEventListener('change',()=>{
  const found=meaningExamples.find(([key])=>key===meaningExample.value);
  if(!found)return;
  phase.value=found[0];meaningInput.value=found[1];
  clearStaleResult();
 });
 for(const input of [meaningInput,phase])input.addEventListener('input',()=>{meaningExample.value='';});
 const parts=document.getElementById('naming-parts');
 if(key==='given')parts.append(part);
 else {
  const extra=details('Include '+(key==='family'?'a ':'an ')+title+' (optional)');
  extra.id='naming-'+key+'-part';
  if(key==='additional')extra.append(el('small','This goes immediately after the given name in the spoken order.'));
  extra.append(part);parts.append(extra);
 }
}
const human=value=>value?.replaceAll('-',' ')??'unresolved';
const soundGuide=el('details');soundGuide.id='naming-sound-guide';soundGuide.className='tg-trace';
soundGuide.append(el('summary','Which sounds can this test version read?'),
 el('p'),
 el('p','The symbolic phase assignments below belong to this experiment. Sounds outside the list are shown without a phase.'));
soundGuide.querySelector('p').dataset.namingPhoneticFormat='';
const dictionary=el('dl');dictionary.className='birth-date-pair';
for(const {phase,symbols} of supportedNamingOnsets()){
 const row=el('dd',symbols.join(', '));row.dataset.namingOnsetPhase=phase;
 dictionary.append(el('dt',phase),row);
}
function hasNamingInputs(){
 return Array.from(new FormData(form)).some(([key,value])=>key!=='order'&&String(value).trim())||
  Array.from(pickers.values()).some(picker=>picker.get().some(Boolean));
}
function preserveNamingInputs(){
 if(!hasNamingInputs())return false;
 status.textContent='Your entries were left unchanged. Clear them or open a fresh Naming page to load an example.';
 return true;
}
const quickExample=document.getElementById('naming-try-example');
quickExample.disabled=false;
quickExample.addEventListener('click',()=>{
 if(preserveNamingInputs())return;
 const picker=pickers.get('given');
 form.elements['given-name'].value='Mina';picker.first.value='m';picker.addRow().value='n';
 form.requestSubmit();
});
const practice=action('Load a pronunciation example');practice.id='naming-pronunciation-example';
practice.addEventListener('click',()=>{
 if(preserveNamingInputs())return;
 const example={
  'given-name':'Sample A','given-sounds':'k','given-other':'s','given-meaning':'spring growth','given-phase':'Wood',
  'family-name':'Sample B','family-sounds':'m','family-meaning':'shelter','family-phase':'Earth',
 };
 document.getElementById('naming-family-part').open=true;
 for(const [field,value] of Object.entries(example)){
  const input=form.elements[field];input.value=value;
  for(let parent=input.parentElement;parent&&parent!==form;parent=parent.parentElement)if(parent.tagName==='DETAILS')parent.open=true;
 }
 result.replaceChildren();
 status.textContent='Practice inputs loaded. The example labels are fictional; the sounds and meanings are chosen separately.';
});
soundGuide.append(dictionary,practice);result.before(soundGuide);
renderNamingPhoneticHints(savedNamingLocale());
function clearNamingProblem(field){
 field.removeAttribute('aria-invalid');field.removeAttribute('aria-errormessage');
}
function clearStaleResult(){
 const flagged=form.querySelectorAll('[aria-invalid]');
 if(flagged.length){flagged.forEach(clearNamingProblem);status.textContent='';}
 if(result.childElementCount){
  result.replaceChildren();
  status.textContent='Inputs changed. Compare again to see the new result.';
 }
}
form.addEventListener('input',clearStaleResult);
const namingPanelLocales=new WeakMap();
document.addEventListener('jeong:site-language',()=>{
 for(const panel of document.querySelectorAll('[data-naming-local-panel]'))namingPanelLocales.get(panel)?.();
});
function bindNamingPanelLanguage(panel,render){
 panel.dataset.namingLocalPanel='';namingPanelLocales.set(panel,render);
}
function namingSignToken(value,locale,axis){
 if(locale==='en')return value;
 const stems='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' ');
 const branches='Ja Chuk In Myo Jin Sa O Mi Sin Yu Sul Hae'.split(' ');
 const i=(axis==='branch'?branches:stems).indexOf(value);
 const chars=axis==='branch'?'子丑寅卯辰巳午未申酉戌亥':'甲乙丙丁戊己庚辛壬癸';
 return i>=0?(locale==='ja'?chars[i]:nativeChartSignReading[chars[i]]):value;
}
function namingPillarToken(value,locale){
 if(locale==='en'||typeof value!=='string')return value;
 const [stem,branch,...rest]=value.split(' ');
 return branch&&!rest.length?namingSignToken(stem,locale,'stem')+namingSignToken(branch,locale,'branch'):value;
}
function refreshNamingPanelContents(panel,create){
 bindNamingPanelLanguage(panel,()=>{
  const latest=create();
  if(!latest)return;
  const status=[...panel.querySelectorAll('details')].map(el=>el.open);
  panel.lang=latest.lang;panel.replaceChildren(...latest.childNodes);
  [...panel.querySelectorAll('details')].forEach((el,i)=>{el.open=status[i]??false;});
 });
 return panel;
}
function namingPartialWitnessSection(alternatives,parts){
 const groups=alternatives.boundaries.flatMap(edge=>edge.partialWitnesses?[
  {kind:'boundary',first:parts[edge.fromPart].label,second:parts[edge.toPart].label,rows:edge.partialWitnesses}]:[]);
 for(const part of alternatives.withinParts??[])for(const edge of part.edges){
  if(edge.partialWitnesses)groups.push({kind:'syllables',first:edge.fromSyllable+1,second:edge.toSyllable+1,part:parts[part.part].label,rows:edge.partialWitnesses});
 }
 if(!groups.length)return null;
 const section=details('One known sound does not establish a pair');section.dataset.namingPartialWitnesses='';
 const heading=section.querySelector('summary'),label=el('label'),prompt=el('span'),select=el('select'),scope=el('p'),list=el('ul');
 for(const [index,text] of ['English','한국어','日本語'].entries()){
  const option=el('option',text);option.value=RELATIONSHIP_SCALE_LOCALES[index];option.lang=option.value;select.append(option);
 }
 label.append(prompt,' ',select);section.append(label,scope,list);
 let locale=activeNamingLanguage();
 const render=()=>{
  const copy=namingPartialWitnessCopy[locale];
  section.lang=locale;select.value=locale;heading.textContent=copy.title;prompt.textContent=copy.language;scope.textContent=copy.scope;
  list.replaceChildren();
  for(const group of groups){
   const title=copy[group.kind].replace('{first}',group.first).replace('{second}',group.second);
   const item=el('li',group.part?group.part+': '+title:title),variants=el('ul');
   for(const [i,pair] of group.rows.entries()){
    const row=el('li',i?copy.other:copy.first);row.dataset.namingPartialVariant=String(i);
    for(const [position,witness] of pair.entries()){
     const known=witness.phase?copy[witness.phase]:copy[witness.status];
     const detail=el('p',(position?copy.right:copy.left)+': '+known);
     detail.dataset.namingWitnessSide=position?'right':'left';
     detail.dataset.namingWitnessPhase=witness.phase??'';detail.dataset.namingWitnessStatus=witness.status;row.append(detail);
    }
    variants.append(row);
   }
   item.append(variants);list.append(item);
  }
 };
 select.addEventListener('change',()=>{
  locale=relationshipScaleLocale(select.value);
  try{localStorage.setItem(RELATIONSHIP_SCALE_LOCALE_KEY,locale);}catch{}
  renderNamingPhoneticHints(locale);render();
 });
 bindNamingPanelLanguage(section,()=>{
  locale=activeNamingLanguage();label.hidden=true;render();
 });
 if(document.getElementById('site-locale'))label.hidden=true;
 render();return section;
}

const namingLocaleIndex={en:0,ko:1,ja:2};
const nameWords=(lang,en,ko,ja)=>[en,ko,ja][namingLocaleIndex[lang]];
const namingPhaseLabel=(phase,lang)=>localNamingPhase(phase,lang)??phase;
const phaseSubject=phase=>phase+(['목','금'].includes(phase)?'이':'가');
const phaseObject=phase=>phase+(['목','금'].includes(phase)?'을':'를');
function namePartCaption(kind,syllable,lang,custom=null){
 const labels={
  given:['Given name','이름','名'],family:['Family name','성','姓'],additional:['Additional name','추가 이름','追加の名前'],
 };
 const label=custom&&custom!==namingPartLabels[kind]?custom:labels[kind]?.[namingLocaleIndex[lang]]??custom;
 return !Number.isInteger(syllable)?label:nameWords(lang,label+', syllable '+(syllable+1),label+'의 '+(syllable+1)+'번째 음절',label+'の第'+(syllable+1)+'音節');
}
const nameReadType=(index,lang)=>index===0?nameWords(lang,'First pronunciation','첫 번째 발음','最初の発音'):nameWords(lang,'Other pronunciation','다른 발음','別の発音');
function namePresencePosition(position,axis,sign,lang,role=null){
 const copy=namingJointWitnessCopy[lang];
 const at=namingSignToken(sign,lang,axis==='hidden'?'stem':axis);
 if(lang==='en')return axis==='hidden'?positionLabel(position)+' hidden stem: '+sign+' ('+role+' slot)':positionLabel(position)+' '+axis+': '+sign;
 const slots={carryover:['여기','余気'],intermediate:['중기','中気'],principal:['본기','本気']};
 return copy[position]+' '+(axis==='hidden'?nameWords(lang,'','지장간','蔵干'):copy[axis])+': '+at+(role?' ('+(slots[role]?.[lang==='ko'?0:1]??role)+')':'');
}
function phaseDirection(a,b,relation,lang='en'){
 if(lang!=='en'){
  const left=namingPhaseLabel(a.phase,lang),right=namingPhaseLabel(b.phase,lang);
  if(!relation||!left||!right)return nameWords(lang,'','하나 이상의 오행을 확인할 수 없습니다.','一方または両方の五行を確定できません。');
  if(relation==='same-phase')return nameWords(lang,'','둘 다 '+left+'에 해당합니다.','どちらも'+left+'です。');
  const reverse=relation.startsWith('reverse-'),generate=relation.endsWith('generation');
  const source=reverse?right:left,target=reverse?left:right;
  if(lang==='ko')return (reverse?'반대 순서로 ':'입력한 순서대로 ')+phaseSubject(source)+' '+phaseObject(target)+' '+(generate?'생합니다.':'극합니다.');
  return (reverse?'逆の順に':'入力順に')+source+'が'+target+'を'+(generate?'生じます。':'剋します。');
 }
 return {
  'same-phase':'Both are '+a.phase+'.',
  'forward-generation':a.phase+' generates '+b.phase+' in this order.',
  'reverse-generation':b.phase+' generates '+a.phase+' in the opposite direction.',
  'forward-restraint':a.phase+' restrains '+b.phase+' in this order.',
  'reverse-restraint':b.phase+' restrains '+a.phase+' in the opposite direction.',
 }[relation]??'At least one phase is unresolved.';
}
function describeNamingFlow(items){
 return {...summarizeNamingSequence(items),directions:namingFlowDirections(items)};
}
function namingDirectionSentence(directions,lang='en',meaning=false){
 const reverse=directions.reverse;
 if(!reverse.generation&&!reverse.restraint)return '';
 if(lang==='ko'||lang==='ja'){
  const ko=lang==='ko';
  const count=x=>['generation','restraint'].filter(k=>x[k]>0)
   .map(k=>(k==='generation'?'상생':'상극')+' '+x[k]+'쌍').join('·');
  const local=x=>ko?count(x):['generation','restraint'].filter(k=>x[k]>0)
   .map(k=>(k==='generation'?'相生':'相剋')+x[k]+'組').join('・');
  const forward=local(directions.forward),backward=local(reverse);
  if(ko)return ' '+(forward?(meaning?'입력 순서':'발음 순서')+'에서는 '+forward+', ':'')+'거꾸로 보면 '+backward+'입니다.';
  return (forward?(meaning?'入力順':'発音順')+'では'+forward+'、':'')+'逆の順では'+backward+'です。';
 }
 const count=values=>['generation','restraint'].filter(key=>values[key]>0).map(key=>
  values[key]+' '+key+' '+(values[key]===1?'pair':'pairs')).join(' and ');
 const forward=count(directions.forward);
 return (forward?' Along the '+(meaning?'entered':'spoken')+' order: '+forward+'.':'')+' In the opposite order: '+count(reverse)+'.';
}
function namingFlowSentence({type,counts,directions},lang='en',meaning=false){
 const ko={mixed:'상생과 상극이 함께 나타납니다.',generation:'확인한 짝에는 상생만 있습니다.',restraint:'확인한 짝에는 상극만 있습니다.',phase:'같은 오행이 이어집니다.',unresolved:'아직 오행 관계를 확인할 수 있는 짝이 없습니다.'};
 const ja={mixed:'相生と相剋の両方があります。',generation:'確認した組では相生のみです。',restraint:'確認した組では相剋のみです。',phase:'同じ五行が続いています。',unresolved:'五行の関係を確認できる組はまだありません。'};
 const en={mixed:'The sequence contains both generation and restraint',generation:'The checked pairs show generation, not restraint',restraint:'The checked pairs show restraint, not generation',phase:'The checked pairs repeat the same phase',unresolved:'None of the pairs can be classified yet'};
 if(lang==='ko')return ko[type]+' 이웃한 항목을 두 개씩 비교한 결과는 상생 '+counts.generation+'쌍, 상극 '+counts.restraint+'쌍, 같은 오행 '+counts.same+'쌍, 미분류 '+counts.unresolved+'쌍입니다.'+(directions?namingDirectionSentence(directions,lang,meaning):'');
 if(lang==='ja')return ja[type]+'隣り合う項目を比べると、相生が'+counts.generation+'組、相剋が'+counts.restraint+'組、同じ五行が'+counts.same+'組、分類できないものが'+counts.unresolved+'組です。'+(directions?namingDirectionSentence(directions,lang,meaning):'');
 return en[type]+'. Among adjacent pairs, '+counts.generation+' generate, '+counts.restraint+' restrain, '+counts.same+' share a phase and '+counts.unresolved+' remain unclassified.'+(directions?namingDirectionSentence(directions,lang,meaning):'');
}

function showConditionalAffricateContext(sounds,view,parts,index=0){
 const context=sounds.conditional;if(!context)return null;
 const panel=el('section');panel.className='hidden-card';panel.dataset.namingAffricateHypotheses=String(index);
 panel.append(localizedNamingNote('h4',l=>nameWords(l,'Affricate phase hypotheses','파찰음의 오행 가정 비교','破擦音の五行を仮定して比較')),
  localizedNamingNote('p',l=>nameWords(l,
   'A declared affricate is one sound. Fire and Metal are separate experimental hypotheses; neither is counted as a confirmed phase.',
   '파찰음은 하나의 소리입니다. 화와 금을 각각 가정해 비교할 뿐, 어느 쪽도 확정된 오행으로 집계하지 않습니다.',
   '破擦音は一つの音です。火と金を別々に仮定して比較し、どちらも確定した五行には数えません。'),'marker-lens'));
 const repeatedSymbols=new Set(context.onsets.map(onset=>onset.symbol)).size<context.onsets.length;
 if(repeatedSymbols){
  const note=localizedNamingNote('p',l=>nameWords(l,
   'A phase is held fixed at each spoken position across both adjacent links. When the same sound occurs at another position, its hypotheses are considered separately.',
   '같은 음절 위치에서는 앞뒤 관계에 같은 오행을 적용합니다. 같은 발음이 다른 위치에 반복되면 오행 가정을 각각 비교합니다.',
   '同じ音節の位置では前後の関係に同じ五行を用います。同じ発音が別の位置に現れる場合は、それぞれの仮定を別に比べます。'),'marker-lens');
  note.dataset.namingRepeatedAffricateScope='';panel.append(note);
 }
 for(const onset of context.onsets){
  const block=el('div');block.dataset.namingAffricateOnset=String(onset.index);block.dataset.namingAffricateSymbol=onset.symbol;
  block.append(localizedNamingNote('strong',l=>namePartCaption(onset.kind,onset.syllable,l,parts[onset.part].label)+' · /'+onset.symbol+'/'));
  const natal=view?.conditionalSounds?.find(row=>row.index===onset.index);
  const flow=context.hypothesisFlow?.find(row=>row.index===onset.index);
  const options=el('ul');
  for(const phase of onset.phases){
   const row=el('li');row.dataset.namingAffricatePhase=phase;
   row.append(localizedNamingNote('span',l=>nameWords(l,'Assuming '+namingPhaseLabel(phase,l),namingPhaseLabel(phase,'ko')+(['목','금'].includes(namingPhaseLabel(phase,'ko'))?'으로 가정':'로 가정'),namingPhaseLabel(phase,l)+'と仮定')));
   const option=natal?.options.find(x=>x.phase===phase);
   if(option){
    const presence=summarizeNamingPhasePresence(view,[option])[0];
    row.dataset.namingAffricateNatalPresence=presence.status;
    const evidence=el('ul');
    evidence.append(localizedNamingNote('li',l=>describeNativeNamingLink(phase,view.dayStem,option.dayStemRelation,l,'name-to-day','With the Day Stem: ')),
     localizedNamingNote('li',l=>describeNativeNamingLink(phase,view.monthBranch,option.monthBranchRelation,l,'name-to-month','With the Month Branch: ')),
     localizedNamingNote('li',l=>{
      const p=presence;
      return ({en:{visible:'Present in confirmed visible signs.', 'hidden-only':'Present only in checked hidden stems.', 'not-found':'Not found in the checked chart.',unconfirmed:'Not found in confirmed positions; other positions are unresolved.'},
       ko:{visible:'확정된 간지에서 확인됩니다.','hidden-only':'확인한 지장간에서만 나타납니다.','not-found':'확정된 명식에서는 확인되지 않습니다.',unconfirmed:'확정된 위치에서 확인되지 않으며, 아직 모르는 위치가 있습니다.'},
       ja:{visible:'確定した干支に見つかります。','hidden-only':'確認した蔵干のみに現れます。','not-found':'確定した命式に見つかりません。',unconfirmed:'確定した位置には見つからず、未確認の位置があります。'}})[l][p.status];
     }));
    row.append(evidence);
   }
   const fixed=flow?.options.find(x=>x.phase===phase);
   if(fixed){
    const ranges={en:{generation:'Generation',forward:'In spoken order',scope:'With this phase fixed, for the same contiguous run: ',types:{mixed:'mixed generation and restraint',generation:'generation without restraint',restraint:'restraint without generation',phase:'same phase only'}},
     ko:{generation:'상생',forward:'발음 순서대로 상생',scope:'이 오행을 고정했을 때 이어지는 발음의 관계: ',types:{mixed:'상생·상극 혼합',generation:'상생만 포함',restraint:'상극만 포함',phase:'같은 오행만'}},
     ja:{generation:'相生',forward:'発音順の相生',scope:'この五行に固定した場合の連続する発音の関係：',types:{mixed:'相生と相剋の混在',generation:'相生のみ',restraint:'相剋のみ',phase:'同じ五行のみ'}}};
    const count=(n,l)=>n.min+(n.max===n.min?'':'–'+n.max)+(l==='ko'?'쌍':l==='ja'?'組':n.max===1?' pair':' pairs');
    const trace=localizedNamingNote('p',l=>ranges[l].scope+fixed.possibleTypes.map(t=>ranges[l].types[t]).join(l==='ja'?'、':', ')+(l==='ja'?'。':'. ')+ranges[l].generation+(l==='ja'?'：':': ')+count(fixed.generation,l)+' · '+ranges[l].forward+(l==='ja'?'：':': ')+count(fixed.forwardGeneration,l),'marker-lens');
    trace.dataset.namingHypothesisFlow=phase;trace.dataset.namingHypothesisRun=flow.first+'-'+flow.last;
    trace.dataset.namingHypothesisTypes=fixed.possibleTypes.join(' ');
    trace.dataset.namingHypothesisGenerationMin=String(fixed.generation.min);trace.dataset.namingHypothesisGenerationMax=String(fixed.generation.max);
    trace.dataset.namingHypothesisForwardMin=String(fixed.forwardGeneration.min);trace.dataset.namingHypothesisForwardMax=String(fixed.forwardGeneration.max);
    row.append(trace);
   }
   options.append(row);
  }
  block.append(options);panel.append(block);
 }
 const whole=namingConditionalPhaseClockEvidence(view??{});
 if(whole){
  // Reuse the same computed chart cohorts; only recreate the localized UI.
  const create=()=>{
  const locale=activeNamingLanguage(),copy=namingJointWitnessCopy[locale];
  const words={
   en:{title:'Both phase hypotheses on the same possible birth charts',scope:'Each row compares Fire and Metal on the same complete chart. The counts describe distinct charts, not the chance of a birth time or the likelihood of a sound phase.',count:n=>n+' '+(n===1?'chart':'charts')},
   ko:{title:'같은 명식에서 화·금 가정 비교',scope:'각 행은 하나의 완전한 명식에서 화와 금이 어떻게 나타나는지 비교한 결과입니다. 수치는 같은 양상의 명식 수이며, 출생 시각이나 발음오행의 확률이 아닙니다.',count:n=>'명식 '+n+'개'},
   ja:{title:'同じ命式における火・金の比較',scope:'各行では一つの完全な命式で火と金の現れ方を比べます。件数は異なる命式の数であり、出生時刻や音の五行の確率ではありません。',count:n=>'命式'+n+'件'}
  }[locale];
  const labels={visible:copy.visible,'hidden-only':copy.hiddenOnly,'not-found':copy.notFound};
  const fill=(template,fields)=>template.replace(/\{(\w+)\}/gu,(_,key)=>fields[key]);
  const detail=details(words.title);detail.dataset.namingConditionalNatalCharts=String(whole.totalCases);
  detail.dataset.namingConditionalNatalOccurrences=whole.occurrences.join(' ');detail.lang=locale;
  detail.append(el('p',words.scope,'marker-lens'));
  const basis=namingWitnessClockBasis(view.phaseClockCoverage);if(basis)detail.append(basis);
  const list=el('ul');
  for(const row of whole.patterns){
   const item=el('li',whole.phases.map(phase=>fill(copy.pattern,{phase:copy[phase],status:labels[row.states[phase]]})).join('; ')+' · '+words.count(row.cases));
   item.dataset.namingConditionalNatalPattern=whole.phases.map(phase=>row.states[phase]).join('/');
   item.dataset.cases=String(row.cases);
   item.append(namingWholeChartWitness(copy,fill,row.example,row.locations,locale));list.append(item);
  }
  detail.append(list);return detail;
  };
  panel.append(refreshNamingPanelContents(create(),create));
 }
 for(const pair of context.pairs){
  const row=el('div');row.dataset.namingAffricatePair=pair.from+'-'+pair.to;row.dataset.namingAffricatePairStatus=pair.status;
  row.append(localizedNamingNote('strong',l=>{
   const caption=i=>{const r=sounds.entries[i];return namePartCaption(r.kind,r.syllable,l,parts[r.part].label);};
   return caption(pair.from)+' → '+caption(pair.to);
  }));
  if(!pair.assignments.length)row.append(localizedNamingNote('p',l=>nameWords(l,'The neighboring sound is unresolved, so the pair is not compared.','인접한 소리의 오행이 미확정이므로 이 짝은 비교하지 않습니다.','隣の音が未確定のため、この組は比較しません。'),'marker-lens'));
  else{
   const list=el('ul');
   for(const item of pair.assignments){
    const line=localizedNamingNote('li',l=>namingPhaseLabel(item.fromPhase,l)+' → '+namingPhaseLabel(item.toPhase,l)+': '+nameFlowLabel(item.relation,l));
    line.dataset.namingAffricateAssignment=item.fromPhase+'-'+item.toPhase;line.dataset.namingAffricateRelation=item.relation;list.append(line);
   }
   row.append(list);
  }
  panel.append(row);
 }
 for(const segment of context.segments??[]){
  const card=el('div');card.dataset.namingConditionalSegment=segment.first+'-'+segment.last;
  const caption=(i,l)=>{const r=sounds.entries[i];return namePartCaption(r.kind,r.syllable,l,parts[r.part].label);};
  const words={
   en:{title:'Consistent combinations',types:{mixed:'mixed generation and restraint',generation:'generation without restraint',restraint:'restraint without generation',phase:'same phase only'},possible:'Possible flow: ',families:{generation:'Generation',restraint:'Restraint',same:'Same phase'},limit:(n,m)=>n+' pairs can show this separately, but only '+m+' at most in a single consistent assignment.'},
   ko:{title:'이어지는 발음의 오행 조합',types:{mixed:'상생과 상극 혼합',generation:'상생 중심',restraint:'상극 중심',phase:'같은 오행만'},possible:'가능한 순환: ',families:{generation:'상생',restraint:'상극',same:'같은 오행'},limit:(n,m)=>'개별 비교에서는 '+n+'쌍이 가능하지만, 하나의 일관된 오행 조합에서는 최대 '+m+'쌍입니다.'},
   ja:{title:'連続する発音の五行の組み合わせ',types:{mixed:'相生と相剋の混在',generation:'相生のみ',restraint:'相剋のみ',phase:'同じ五行のみ'},possible:'成立し得る流れ：',families:{generation:'相生',restraint:'相剋',same:'同じ五行'},limit:(n,m)=>'各組を個別に見ると'+n+'組が可能ですが、一つの整合した割り当てでは最大'+m+'組です。'}
  };
  card.append(localizedNamingNote('strong',l=>words[l].title+' · '+caption(segment.first,l)+' → '+caption(segment.last,l)),
   localizedNamingNote('p',l=>nameWords(l,'One occurrence must keep the same hypothetical phase in both neighboring pairs. These are feasible outcomes, not a score.','하나의 소리에 가정한 오행은 앞뒤 관계에서 일관되어야 합니다. 가능한 조합을 비교하며 이름의 점수로 쓰지 않습니다.','一つの音に仮定した五行は前後の組で共通です。成り立ち得る組み合わせを比較するもので、点数ではありません。'),'marker-lens'));
  const type=localizedNamingNote('p',l=>words[l].possible+segment.possibleTypes.map(x=>words[l].types[x]).join(l==='ja'?'、':', '),'marker-lens');
  type.dataset.namingConditionalTypes=segment.possibleTypes.join(' ');card.append(type);
  const list=el('ul');
  for(const [key,bounds] of Object.entries(segment.bounds)){
   const row=localizedNamingNote('li',l=>words[l].families[key]+(l==='ja'?'：':': ')+bounds.min+(bounds.max===bounds.min?'':'–'+bounds.max)+(l==='ko'?'쌍':l==='ja'?'組':bounds.max===1?' pair':' pairs'));
   row.dataset.namingConditionalFamily=key;row.dataset.namingConditionalMin=String(bounds.min);row.dataset.namingConditionalMax=String(bounds.max);row.dataset.namingConditionalPairwise=String(bounds.pairwisePossible);
   if(bounds.pairwisePossible>bounds.max)row.append(localizedNamingNote('p',l=>words[l].limit(bounds.pairwisePossible,bounds.max),'marker-lens'));
   list.append(row);
  }
  card.append(list);
  const directions=el('ul');
  directions.dataset.namingConditionalDirections='';
  const directionWords={
   en:{heading:'Direction of the spoken sequence', 'forward-generation':'Generation in spoken order','reverse-generation':'Generation against spoken order','forward-restraint':'Restraint in spoken order','reverse-restraint':'Restraint against spoken order'},
   ko:{heading:'발음 순서와 오행의 방향','forward-generation':'발음 순서대로 상생','reverse-generation':'발음의 역순으로 상생','forward-restraint':'발음 순서대로 상극','reverse-restraint':'발음의 역순으로 상극'},
   ja:{heading:'発音順と五行の方向','forward-generation':'発音順の相生','reverse-generation':'逆順の相生','forward-restraint':'発音順の相剋','reverse-restraint':'逆順の相剋'}
  };
  for(const [key,bounds] of Object.entries(segment.directionBounds??{})){
   if(!bounds.pairwisePossible)continue;
   const row=localizedNamingNote('li',l=>directionWords[l][key]+(l==='ja'?'：':': ')+bounds.min+(bounds.max===bounds.min?'':'–'+bounds.max)+(l==='ko'?'쌍':l==='ja'?'組':bounds.max===1?' pair':' pairs'));
   row.dataset.namingConditionalDirection=key;row.dataset.namingConditionalMin=String(bounds.min);row.dataset.namingConditionalMax=String(bounds.max);row.dataset.namingConditionalPairwise=String(bounds.pairwisePossible);
   if(bounds.pairwisePossible>bounds.max)row.append(localizedNamingNote('p',l=>words[l].limit(bounds.pairwisePossible,bounds.max),'marker-lens'));
   directions.append(row);
  }
  if(directions.childElementCount)card.append(localizedNamingNote('strong',l=>directionWords[l].heading),directions);
  panel.append(card);
 }
 return panel;
}

function listRows(section,label,rows,adjacent,parts){
 section.append(el('h3',label));
 const list=el('ul');
 const chosenLabels=new Map(namingSoundChoices[1].options);
 for(const row of rows){
  const line=localizedNamingNote('li',lang=>{
   const raw=chosenLabels.get(row.symbol),prefix=namePartCaption(row.kind,row.syllable,lang,parts[row.part].label);
   const choice=lang==='en'?raw:raw?namingSoundOptionLabel(row.symbol,lang):null;
   const declared=choice&&row.symbol!=='other'?choice+' ('+row.symbol+')':choice??row.symbol;
   const statuses={
    'outside-profile':nameWords(lang,'outside profile','지원 목록 밖의 소리','対応表にない音'),
    'no-consonant-onset':nameWords(lang,'No consonant at the start','첫 자음 없음','母音で始まる音節'),
    unrecorded:Number.isInteger(row.syllable)?nameWords(lang,'Sound unrecorded','입력하지 않은 소리','音の入力なし'):
     nameWords(lang,'No meaning selected','선택한 뜻 없음','意味を選択していません'),
   };
   const text=row.status==='no-consonant-onset'||row.status==='unrecorded'?statuses[row.status]:
    (declared??row.label)+' · '+(row.phase?namingPhaseLabel(row.phase,lang):statuses[row.status]??(lang==='en'?human(row.status):nameWords(lang,'','분류하지 못했습니다','分類できません')));
   return prefix+': '+text;
  });
  if(Number.isInteger(row.syllable)){
   line.dataset.namingDeclaredPhase=row.phase??'';
   if(row.symbol)line.dataset.namingDeclaredSymbol=row.symbol;
  }
  if(row.status==='no-consonant-onset'&&Number.isInteger(row.syllable))line.dataset.namingVowelSyllable=String(row.syllable+1);
  list.append(line);
 }
 section.append(list);
 if(!adjacent.length)return;
 const pattern=describeNamingFlow(adjacent);
 const summary=localizedNamingNote('p',lang=>namingFlowSentence(pattern,lang,label==='Chosen meanings'));
 const {partial}=pattern;
 summary.dataset.namingSequenceSummary=label;
 section.append(summary);
 if(partial)section.append(el('p','This describes only the checked pairs. Unmapped or unrecorded sounds do not join the sounds on either side.'));
 const sequence=el('ol');sequence.dataset.namingSequence=label;
 for(const {from,to,relation} of adjacent){
  const a=rows[from],b=rows[to];
  sequence.append(localizedNamingNote('li',lang=>{
   const start=namePartCaption(a.kind,a.syllable,lang),end=namePartCaption(b.kind,b.syllable,lang);
   return start+nameWords(lang,' to ',' → ',' → ')+end+': '+phaseDirection(a,b,relation,lang);
  }));
 }
 section.append(el('p','Read each pair in the order you chose:'),sequence);
}
function describeNamingLink(name,anchor,relation){
 if(!relation||!anchor)return 'Not compared; one phase is not confirmed.';
 return phaseDirection({phase:name},{phase:anchor.phase},relation);
}
function describeNativeNamingLink(left,anchor,relation,lang,scope,englishLead){
 if(lang==='en')return englishLead+describeNamingLink(left,anchor,relation);
 const ko=lang==='ko';
 if(!relation||!anchor)return ko?'오행을 확인하지 못해 비교를 보류합니다.':'五行を確定できないため、比較は行いません。';
 const a=localNamingPhase(left,lang),b=localNamingPhase(anchor.phase,lang);
 const names=ko?{name:'이름',month:'월지',day:'일간'}:{name:'名前',month:'月支',day:'日干'};
 const leftActor=scope==='month-to-day'?names.month:names.name,rightActor=scope==='name-to-month'?names.month:names.day;
 const subject=(who,phase)=>who+'의 '+phase+(['목','금'].includes(phase)?'이':'가');
 const object=(who,phase)=>who+'의 '+phase+(['목','금'].includes(phase)?'을':'를');
 if(relation==='same-phase')return ko?leftActor+'와 '+rightActor+'의 오행은 같습니다. 둘 다 '+a+'에 해당합니다.':leftActor+'と'+rightActor+'は、ともに'+a+'です。';
 const reverse=relation.startsWith('reverse-');
 const source=reverse?[rightActor,b]:[leftActor,a],target=reverse?[leftActor,a]:[rightActor,b];
 if(ko)return subject(...source)+' '+object(...target)+(relation.endsWith('generation')?' 생합니다.':' 극합니다.');
 return source.join('の')+'が'+target.join('の')+(relation.endsWith('generation')?'を生じます。':'を剋します。');
}
function showNamingBirthBasis(view,{beforeName=false}={}){
 const evidence=el('details');evidence.className='tg-trace';
 if(beforeName)evidence.dataset.namingChartBasis='';
 else evidence.dataset.namingBirthBasis='';
 evidence.append(el('summary','How the Month relates to the Day Stem'));
 const basis=view.birthBasis;
 if(basis.monthToDay)evidence.append(localizedNamingNote('p',lang=>describeNativeNamingLink(view.monthBranch.phase,view.dayStem,basis.monthToDay,lang,'month-to-day','Month Branch compared with Day Stem: ')));
 else evidence.append(el('p','The Month-to-Day relation is withheld until both anchors are confirmed.'));
 if(basis.monthPrincipal)evidence.append(localizedNamingNote('p',lang=>{
  const stem=namingSignToken(basis.monthPrincipal.stem,lang,'stem'),phase=namingPhaseLabel(basis.monthPrincipal.phase,lang);
  return nameWords(lang,'Principal hidden stem of this Month Branch: '+stem+' ('+phase+').','이 월지의 본기: '+stem+'('+phase+')','この月支の本気：'+stem+'（'+phase+'）');
 }));
 const root={
  'same-phase-only':['The Month roster contains the same phase as the Day Stem, but not the exact stem.','월지의 지장간에는 일간과 같은 오행이 있지만 천간 자체는 다릅니다.','月支の蔵干には日干と同じ五行がありますが、天干そのものは異なります。'],
  'no-same-phase':['No hidden stem in the Month roster shares the Day Stem phase. Other branches are separate evidence.','월지의 지장간에는 일간과 같은 오행이 없습니다. 다른 지지는 별도로 확인합니다.','月支の蔵干に日干と同じ五行はありません。他の地支は別に確認します。'],
  withheld:['The Month rooting check is withheld from the current birth evidence.','확정된 출생 정보만으로는 일간이 월지에 통근하는지 확인할 수 없습니다.','確定した出生情報だけでは、日干が月支に通根するかを確認できません。'],
 }[basis.monthRootStatus];
 if(root)evidence.append(localizedNamingNote('p',lang=>root[namingLocaleIndex[lang]]));
 else if(basis.monthRootStatus==='same-stem'&&basis.monthExactRoots.length){
  evidence.append(localizedNamingNote('p',lang=>{
   const roots=basis.monthExactRoots.map(({stem,role})=>lang==='en'?stem+' ('+role+' slot)':namePresencePosition('month','hidden',stem,lang,role)).join(', ');
   return nameWords(lang,'The exact Day Stem occurs in the Month roster: '+roots+'.','월지의 지장간에서 일간과 같은 천간이 확인됩니다: '+roots+'.','月支の蔵干に日干と同じ天干があります：'+roots+'。');
  }));
 }
 const lesson=el('a','See why Month roles and roots are separate');lesson.href='hidden-stems.html#month-principal-context';lesson.className='theory-link';
 evidence.append(lesson,el('p','This records the Month evidence before the name is added. It does not measure overall strength or decide what is favorable.'));
 return evidence;
}
function namingPresenceList(rows,evidenceRows=[]){
 const firstByPhase=new Map();
 for(const row of evidenceRows)if(row.phase&&!firstByPhase.has(row.phase))firstByPhase.set(row.phase,row);
 const list=el('ul');
 for(const {phase,visible,hidden,status} of rows){
  const english=status==='visible'?visible+' visible; '+hidden+' in checked hidden-stem slots.':
   status==='hidden-only'?'Not seen in confirmed visible signs; found in '+hidden+' checked hidden-stem '+(hidden===1?'slot.':'slots.'):
   status==='not-found'?'Not found in any of the eight visible signs or four hidden-stem rosters.':
   'Not seen in confirmed signs or checked hidden stems. Unresolved birth positions may still contain it.';
  const item=el('li');
  item.dataset.namingPresence=status;item.dataset.namingPresencePhase=phase;
  item.append(localizedNamingNote('strong',lang=>namingPhaseLabel(phase,lang)+': '),localizedNamingNote('span',lang=>{
   if(lang==='en')return english;
   const localized={
    visible:['드러난 간지 '+visible+'곳, 확인한 지장간 '+hidden+'곳에서 확인됩니다.','表に出る干支'+visible+'か所、確認した蔵干'+hidden+'か所にあります。'],
    'hidden-only':['드러난 간지에는 없고, 확인한 지장간 '+hidden+'곳에 있습니다.','確定した表の干支にはなく、確認した蔵干'+hidden+'か所にあります。'],
    'not-found':['여덟 글자와 네 지지의 지장간에서 확인되지 않습니다.','八つの干支と四つの地支の蔵干に見つかりません。'],
    unknown:['확정된 간지와 지장간에는 없지만, 미확정 위치에 있을 수 있습니다.','確定した干支と蔵干にはありませんが、未確定の位置に含まれる可能性があります。'],
   };
   return (localized[status]??localized.unknown)[lang==='ko'?0:1];
  }));
  const evidence=firstByPhase.get(phase);
  if(evidence&&(evidence.visibleInChart.length||evidence.hiddenInChart.length)){
   const spots=details(null);
   spots.replaceChildren(localizedNamingNote('summary',lang=>{
    const value=namingPhaseLabel(phase,lang);
    return nameWords(lang,'Where '+value+' appears',phaseSubject(value)+' 나타나는 위치',value+'が現れる位置');
   }));
   spots.dataset.namingPresenceLocations=phase;
   const list=el('ul');
   for(const {position,axis,sign} of evidence.visibleInChart){
    const place=localizedNamingNote('li',lang=>namePresencePosition(position,axis,sign,lang));
    place.dataset.namingPresenceLocation='visible';list.append(place);
   }
   for(const {position,stem,role} of evidence.hiddenInChart){
    const place=localizedNamingNote('li',lang=>namePresencePosition(position,'hidden',stem,lang,role));
    place.dataset.namingPresenceLocation='hidden';list.append(place);
   }
   spots.append(list);item.append(spots);
  }
  list.append(item);
 }
 return list;
}
function namingPersonalPresence(view,alternateRows){
 const groups=[['Sound',view.sounds],['Chosen meaning',view.meanings]];
 if(alternateRows)groups.splice(1,0,['Other pronunciation',alternateRows]);
 const compared=groups.map(([label,evidence])=>[label,summarizeNamingPhasePresence(view,evidence),evidence]).filter(([,rows])=>rows.length);
 if(!compared.length)return null;
 const detail=details('Which name phases are already in this chart?');
 detail.dataset.namingPersonalPresence='';
 for(const [label,rows,evidence] of compared)detail.append(el('h4',label),namingPresenceList(rows,evidence));
 detail.append(el('p','A phase not found in the chart is not automatically needed or favorable.'));
 return detail;
}
function namingWitnessClockBasis(coverage){
 const key=coverage?.clockBasis==='civil'?'civilClockBasis':coverage?.clockBasis==='mean-solar'?'solarClockBasis':null;
 if(!key)return null;
 const note=localizedNamingNote('p',locale=>namingJointWitnessCopy[locale][key],'marker-lens');
 note.dataset.namingWitnessClockBasis=coverage.clockBasis;
 return note;
}
function showNamingPhaseClockCoverage(view,alternateRows){
 const coverage=view.phaseClockCoverage;
 if(coverage?.status!=='checked')return null;
 const phases=[...new Set([...view.sounds,...view.meanings,...(alternateRows??[])]
  .map(row=>row.phase).filter(Boolean))];
 const comparable=phases.map(phase=>[phase,coverage.byPhase[phase]])
  .filter(([phase,options])=>options?.length&&(options.length>1||
   ![...view.sounds,...view.meanings,...(alternateRows??[])].some(row=>
    row.phase===phase&&(row.visibleInChart.length||row.hiddenInChart.length))));
 if(!comparable.length)return null;
 const panel=details('What can change without a birth time?');
 panel.dataset.namingPhaseClockCoverage='';
 panel.append(el('p','Each row comes from a whole possible chart for the recorded birth date. A row is an example, not a guessed time or a likelihood.','marker-lens'));
 const basis=namingWitnessClockBasis(coverage);if(basis)panel.append(basis);
 const labels={visible:'In the visible signs','hidden-only':'In hidden stems only','not-found':'Not found in that chart'};
 for(const [phase,options] of comparable){
  const group=el('section');group.dataset.namingClockPhase=phase;
  group.append(el('h4',phase),el('p',options.length>1?
   'Its presence can change with the recorded birth time.':'All checked charts give the same presence result.','marker-lens'));
  const list=el('ul');
  for(const {state,example} of options){
   const row=el('li');row.dataset.namingClockPresence=state;
   row.append(el('strong',labels[state]),el('p',Object.entries(example).map(([position,sign])=>
    positionLabel(position)+' '+sign).join(' · '),'marker-lens'));
   list.append(row);
  }
  group.append(list);panel.append(group);
 }
 const lesson=el('a','Read how unknown birth times are handled');lesson.href='hidden-stems.html#confirmed-branches';lesson.className='theory-link';
 panel.append(lesson);
 return panel;
}
function namingExactLocation(copy,fill,{position,axis,sign,branch},locale){
 const slot=el('span',fill(axis==='hidden'?copy.hidden:copy.where,{position:copy[position],axis:copy[axis],sign:namingSignToken(sign,locale,axis),branch:namingSignToken(branch,locale,'branch')}));
 slot.dataset.position=position;slot.dataset.sign=sign;
 return slot;
}

function namingWholeChartWitness(copy,fill,example,locations,locale,title=copy.witness){
 const witness=details(title);witness.dataset.namingJointWitness='';
 const signs=el('p',null,'marker-lens');
 for(const [i,position] of ['year','month','day','hour'].entries()){
  if(i)signs.append('; ');
  const value=el('span',copy[position]+' '+namingPillarToken(example[position],locale));value.dataset.witnessPosition=position;signs.append(value);
 }
 witness.append(signs);
 const traces=el('ul');
 for(const [phase,slots] of Object.entries(locations)){
  const line=el('li',copy[phase]+': ');line.dataset.namingJointWitnessPhase=phase;
  if(!slots.length)line.append(copy.noLocation);
  else for(const [i,evidence] of slots.entries()){
   if(i)line.append('; ');
   const slot=namingExactLocation(copy,fill,evidence,locale);
   slot.dataset.namingJointWitnessSlot=evidence.axis;line.append(slot);
  }
  traces.append(line);
 }
 witness.append(traces);
 return witness;
}

function buildJointNamingPhaseCoverage(view,alternateRows){
 const locale=activeNamingLanguage(),copy=namingJointWitnessCopy[locale];
 const groups=[['sound',copy.sound,view.sounds],['meaning',copy.meaning,view.meanings]];
 if(alternateRows)groups.splice(1,0,['alternate',copy.alternate,alternateRows]);
 const covered=groups.map(([kind,label,rows])=>({kind,label,view:namingJointPhasePresence(view,rows,{includePlacementAlternates:true,includeSignAlternates:true,includeConstantPlacements:true})})).filter(row=>row.view);
 if(!covered.length)return null;
 const panel=details(copy.heading);panel.dataset.namingJointPhases='';panel.lang=locale;
 panel.append(el('p',copy.scope,'marker-lens'));
 const basis=namingWitnessClockBasis(view.phaseClockCoverage);if(basis)panel.append(basis);
 const labels={visible:copy.visible,'hidden-only':copy.hiddenOnly,'not-found':copy.notFound};
 const fill=(template,fields)=>template.replace(/\{(\w+)\}/gu,(_,key)=>fields[key]);
 for(const {kind,label,view:row} of covered){
  const section=el('section');section.dataset.namingJointChannel=kind;section.append(el('h4',label));
  if(!row.variable.length){
   const note=el('p',{
    en:'The phase pattern is the same in every checked chart. The examples below show how the supporting positions or signs can still differ.',
    ko:'확인한 명식 모두에서 오행의 양상은 같습니다. 아래는 근거가 되는 자리나 글자가 달라지는 예입니다.',
    ja:'確認したすべての命式で五行の現れ方は同じです。以下の例では、根拠となる位置や干支がどのように異なるかを示します。'
   }[locale],'marker-lens');
   note.dataset.namingConstantPlacementContrast='';section.append(note);
  }
  for(const [phase,status] of Object.entries(row.constant)){
   const line=el('p',fill(copy.constant,{phase:copy[phase],status:labels[status]}),'marker-lens');
   line.dataset.namingJointConstant=phase;line.dataset.presence=status;section.append(line);
  }
  if(row.separatelyVisible.length>1&&!row.jointVisible){
   const phases=new Intl.ListFormat(locale,{type:'conjunction'}).format(row.separatelyVisible.map(phase=>copy[phase]));
   const note=el('p',fill(copy.separate,{phases}),'marker-lens');
   note.dataset.noJointVisibility='';section.append(note);
  }
  const records=el('ul');
  for(const {states,example,locations,alternatePlacement,alternateSigns} of row.records){
   const item=el('li',Object.entries(states).map(([phase,status])=>fill(copy.pattern,{phase:copy[phase],status:labels[status]})).join('; '));
   item.dataset.namingJointPattern=Object.entries(states).map(([phase,state])=>phase+':'+state).join(',');
   item.append(namingWholeChartWitness(copy,fill,example,locations,locale));
   if(alternatePlacement){
    const heading={en:'Same phase evidence, different chart positions',ko:'오행은 같지만 나타나는 자리가 다른 후보',ja:'五行は同じで、現れる位置が異なる候補'}[locale];
    const note={en:'Both examples have the same visible or hidden phase pattern. The supporting positions differ; neither example establishes a birth time.',
     ko:'두 후보에서 오행이 드러나거나 지장간에만 있는 양상은 같습니다. 근거가 되는 자리는 다르지만 어느 쪽도 실제 출생 시각을 뜻하지 않습니다.',
     ja:'五行が表面に現れるか蔵干にだけ含まれるかは同じです。根拠となる位置は異なりますが、どちらも実際の出生時刻を示しません。'}[locale];
    const other=namingWholeChartWitness(copy,fill,alternatePlacement.example,alternatePlacement.locations,locale,heading);
    other.dataset.namingAlternatePlacement='';
    other.append(el('p',note,'marker-lens'));item.append(other);
   }
   if(alternateSigns){
    const heading={en:'Same positions, different supporting signs',ko:'같은 자리에서 근거 글자가 달라지는 후보',ja:'同じ位置で根拠となる干支が異なる候補'}[locale];
    const note={en:'The same phases appear in the same positions, but at least one supporting sign differs. Neither chart identifies a birth time.',
     ko:'같은 오행이 같은 자리에 있어도 근거가 되는 글자는 달라질 수 있습니다. 어느 쪽도 실제 출생 시각을 뜻하지 않습니다.',
     ja:'同じ位置に同じ五行が現れても、根拠となる干支が異なる場合があります。どちらも実際の出生時刻を示すものではありません。'}[locale];
    const other=namingWholeChartWitness(copy,fill,alternateSigns.example,alternateSigns.locations,locale,heading);
    other.dataset.namingAlternateSigns='';
    other.append(el('p',note,'marker-lens'));item.append(other);
   }
   records.append(item);
  }
  section.append(records);panel.append(section);
 }
 const guide=el('a',copy.guide);guide.href='hidden-stems.html#naming-joint-phase-presence';
 guide.className='theory-link';panel.append(guide);return panel;
}

function showJointNamingPhaseCoverage(view,alternateRows){
 const create=()=>buildJointNamingPhaseCoverage(view,alternateRows);
 const initial=create();return initial?refreshNamingPanelContents(initial,create):null;
}
const namingPronunciationClockCopy={
 en:{title:'Compare both pronunciations on the same possible chart',scope:'Each row groups charts with the same phase pattern for both pronunciations and shows one example. A phase in one chart cannot fill a gap in another. The counts are not birth-time probabilities or a pronunciation ranking.',primary:'First pronunciation'},
 ko:{title:'같은 명식 후보에서 두 발음 비교',scope:'두 발음의 오행이 같은 양상으로 나타나는 명식 후보를 묶고, 묶음마다 예시 하나를 보여 줍니다. 서로 다른 명식의 오행을 섞지 않습니다. 후보 수는 출생 시각의 확률이나 발음의 순위가 아닙니다.',primary:'첫 번째 발음'},
 ja:{title:'同じ命式候補で二つの発音を比較',scope:'二つの発音に対する五行の現れ方が同じ命式候補をまとめ、各組から一例を示します。別の候補にある五行で補うことはしません。候補数は出生時刻の確率でも、発音の順位でもありません。',primary:'最初の発音'},
};
function buildNamingPronunciationClockContrast(view,alternateRows){
 const contrasted=namingPronunciationClockContrast(view,alternateRows);
 if(!contrasted)return null;
 const locale=activeNamingLanguage(),copy=namingJointWitnessCopy[locale],labels=namingPronunciationClockCopy[locale];
 const panel=details(labels.title);panel.dataset.namingPronunciationClockContrast='';panel.lang=locale;
 panel.append(el('p',labels.scope,'marker-lens'));
 const basis=namingWitnessClockBasis(view.phaseClockCoverage);if(basis)panel.append(basis);
 if(contrasted.neutralOnsets){
  const note=el('p',nameWords(locale,
   'A syllable marked ∅ has no initial consonant and adds no phase.',
   '∅로 표시한 음절에는 첫 자음이 없어 오행을 부여하지 않습니다.',
   '∅は、母音で始まる音節を示します。この読み方では、その音節に五行を割り当てません。'),'marker-lens');
  note.dataset.namingNeutralOnsetNote='';panel.append(note);
 }
 const presence={visible:copy.visible,'hidden-only':copy.hiddenOnly,'not-found':copy.notFound};
 const fill=(template,fields)=>template.replace(/\{(\w+)\}/gu,(_,key)=>fields[key]);
 const list=el('ul');
 const contrastCopy={
  en:channel=>channel+' has all its phases in this chart, including phases found only in hidden stems. The other pronunciation has at least one phase not found here.',
  ko:channel=>channel+'에 대응하는 오행은 모두 확인됩니다. 일부는 지장간에만 있습니다. 나머지 발음에 대응하는 오행 중에는 이 명식에서 확인되지 않는 것이 있습니다.',
  ja:channel=>channel+'に対応する五行はすべて確認できます。一部は蔵干にのみ見られます。もう一方の発音に対応する五行には、この命式にないものがあります。',
 }[locale];
 for(const {states,locations,locationCoverage,example,allVisible,allFound,cases} of contrasted.records){
  const row=el('li');row.dataset.namingClockPronunciationPattern='';
  const count=el('p',nameWords(locale,
   cases+' of '+contrasted.totalCases+' chart candidates share this pattern.',
   '명식 후보 '+contrasted.totalCases+'개 중 '+cases+'개가 이 양상에 해당합니다.',
   '命式候補'+contrasted.totalCases+'件のうち'+cases+'件がこの組に当てはまります。'),'marker-lens');
  count.dataset.namingPronunciationPatternCases=String(cases);
  count.dataset.totalCases=String(contrasted.totalCases);
  row.append(count);
  for(const [kind,channel] of [['primary',labels.primary],['alternate',copy.alternate]]){
   const side=el('p');side.dataset.namingClockPronunciationKind=kind;side.dataset.allVisible=String(allVisible[kind]);
   side.append(el('strong',channel+': '));
   for(const [i,phase] of contrasted[kind].entries()){
    if(i)side.append('; ');
    const value=el('span',fill(copy.pattern,{phase:copy[phase],status:presence[states[phase]]}));
    value.dataset.phase=phase;value.dataset.presence=states[phase];side.append(value);
   }
   row.append(side);
  }
  if(!allVisible.primary&&!allVisible.alternate&&allFound.primary!==allFound.alternate){
   const note=el('p',contrastCopy(allFound.primary?labels.primary:copy.alternate),'marker-lens');
   note.dataset.namingHiddenStemContrast=allFound.primary?'primary':'alternate';row.append(note);
  }
  const varying=Object.entries(locationCoverage).filter(([,item])=>item.varies);
  if(varying.length){
   const sharedLabel=nameWords(locale,'Found at the same exact location in every chart in this group',
    '이 그룹의 모든 명식에서 같은 자리에 있는 글자','このグループの全命式に同じ位置・同じ干支で現れる根拠');
   const variesLabel=nameWords(locale,'Other supporting signs differ across these charts.',
    '그 밖의 근거 글자는 명식마다 다릅니다.','ほかの根拠となる干支は命式によって異なります。');
   const noCommon=nameWords(locale,'Present, but no exact sign and location is shared by all of these charts.',
    '오행은 있지만 모든 후보에서 같은 자리에 나타나는 글자는 없습니다.','この五行はありますが、全候補で位置と干支の両方が一致する根拠はありません。');
   const traces=el('ul');traces.dataset.namingPronunciationLocationCoverage='';
   for(const [phase,item] of varying){
    const line=el('li');line.dataset.namingLocationPhase=phase;line.append(el('strong',copy[phase]+': '));
    if(!item.shared.length)line.append(noCommon);
    else {
     line.append(sharedLabel+' · ');
     for(const [i,evidence] of item.shared.entries()){
      if(i)line.append('; ');
      const slot=namingExactLocation(copy,fill,evidence,locale);
      slot.dataset.namingSharedLocation=evidence.axis;line.append(slot);
     }
     line.append('. '+variesLabel);
    }
    traces.append(line);
   }
   row.append(traces);
  }
  row.append(namingWholeChartWitness(copy,fill,example,locations,locale));list.append(row);
 }
 panel.append(list);
 const caption={en:'Read the two-pronunciation example',ko:'두 발음을 비교하는 예시 읽기',ja:'二つの発音を比べる例を読む'};
 const guide=el('a',caption[locale]);guide.href='hidden-stems.html#naming-pronunciations-one-clock';
 guide.className='theory-link';panel.append(guide);
 return panel;
}

function showNamingPronunciationClockContrast(view,alternateRows){
 const create=()=>buildNamingPronunciationClockContrast(view,alternateRows);
 const initial=create();return initial?refreshNamingPanelContents(initial,create):null;
}
function buildNamingSoundPositionContrast(view,alternate,parts,alternateView){
 const result=namingPronunciationPositionContrast(view,alternate,alternateView);
 if(!result)return null;
 const locale=activeNamingLanguage(),copy=namingJointWitnessCopy[locale];
 const labels={
  en:{title:'How the sound phases differ by syllable',intro:'Both pronunciations use the same kinds of phases. Compare which syllables draw on which parts of the chart.',counts:'Syllable counts by phase (first pronunciation → other pronunciation): ',cases:n=>n+(n===1?' possible chart':' possible charts'),
   first:'First pronunciation',second:'Other pronunciation'},
  ko:{title:'음절별 발음오행 비교',intro:'두 발음에 쓰인 오행의 종류는 같습니다. 달라진 음절의 오행이 명식 어디에 있는지 비교합니다.',counts:'바뀐 오행별 음절 수 (첫 발음 → 다른 발음): ',cases:n=>'가능한 명식 '+n+'가지',
   first:'첫 발음',second:'다른 발음'},
  ja:{title:'音節ごとの五行を比べる',intro:'二つの発音に含まれる五行の種類は同じです。変わった音節の五行が、命式のどこに現れるかを比べます。',counts:'五行別の音節数の変化（最初の発音 → もう一つの発音）：',cases:n=>n+'通りの命式',
   first:'最初の発音',second:'もう一つの発音'},
 }[locale];
 const panel=details(labels.title);panel.dataset.namingSoundPositionContrast='';panel.lang=locale;
 const resolved=result.scope==='resolved';
 if(resolved)panel.dataset.namingPositionScope='resolved';
 else panel.dataset.caseCount=String(result.caseCount);
 panel.append(el('p',labels.intro,'marker-lens'));
 if(result.countChanges.length){
  const changes=result.countChanges.map(({phase,first,alternate})=>copy[phase]+' '+first+' → '+alternate);
  const note=el('p',labels.counts+changes.join(locale==='ja'?'、':'; '),'marker-lens');
  note.dataset.namingSoundPhaseCounts='';panel.append(note);
 }
 const presence={visible:copy.visible,'hidden-only':copy.hiddenOnly,'not-found':copy.notFound};
 const fill=(template,fields)=>template.replace(/\{(\w+)\}/gu,(_,key)=>fields[key]);
 const list=el('ul');
 for(const cohort of resolved?[result.chart]:result.cohorts){
  const row=el('li');
  if(resolved)row.append(el('strong',nameWords(locale,'Chart used for both pronunciations','두 발음을 비교한 명식','二つの発音を比較した命式')));
  else{
   row.dataset.namingPositionCases=String(cohort.cases);
   row.append(el('strong',labels.cases(cohort.cases)));
  }
  const patterns=el('ul');
  for(const [i,slot] of result.changed.entries()){
   const line=el('li');line.dataset.changedSoundSlot=[slot.part+1,slot.syllable+1].join(':');
   const [a,b]=cohort.evidence[i];
   const part=parts[slot.part];
   line.append(el('p',namePartCaption(part.kind,slot.syllable,locale,part.label)));
   for(const [label,phase,state,variant] of [[labels.first,slot.first,a,'first'],[labels.second,slot.alternate,b,'alternate']]){
    const value=el('p',label+(locale==='ja'?'：':': ')+fill(copy.pattern,{phase:copy[phase],status:presence[state]}),'marker-lens');
    value.dataset.soundPositionOption=variant;value.dataset.phase=phase;value.dataset.presence=state;
    line.append(value);
   }
   patterns.append(line);
  }
  row.append(patterns,namingWholeChartWitness(copy,fill,cohort.example,cohort.locations,locale,
   resolved?nameWords(locale,'See the checked locations','확인한 위치 보기','確認した位置を見る'):copy.witness));
  list.append(row);
 }
 panel.append(list);return panel;
}

const localizedNamingMeaningNotes=new WeakMap();
const meaningNotePhases={Wood:['목','木'],Fire:['화','火'],Earth:['토','土'],Metal:['금','金'],Water:['수','水']};
function localNamingPhase(phase,lang){
 return lang==='en'?phase:meaningNotePhases[phase]?.[lang==='ko'?0:1];
}
document.addEventListener('jeong:site-language',()=>{
 for(const node of document.querySelectorAll('[data-native-naming-description]'))localizedNamingMeaningNotes.get(node)?.();
});
function localizedNamingNote(tag,write,cls){
 const e=el(tag),copy=document.createTextNode('');
 if(cls)e.className=cls;
 e.dataset.nativeNamingDescription='';
 e.append(copy);
 // Change only the text this label owns. Disclosures, links, and other
 // children remain the same elements when the view language changes.
 const paint=()=>{const lang=activeNamingLanguage();e.lang=lang;copy.data=write(lang)??'';};
 localizedNamingMeaningNotes.set(e,paint);paint();return e;
}
const namingBalanceCopy={
 en:{title:'Elemental mechanisms of the name and birth chart',alternate:'Elemental mechanisms for the other pronunciation',note:'A name’s phases describe symbolic role families relative to the Day Stem. They do not assign a specific stem, polarity, or Ten God to a sound or meaning. Sound and meaning are independent; no name is scored.',sound:'Pronunciation',meaning:'Meaning',noMeaning:'No meaning entered.',noSound:'No sound phase entered.',anchor:'Day Stem',noAnchor:'The confirmed Day Stem is not available; these directional mechanisms are withheld.',candidates:n=>n+' distinct possible birth charts',candidateNote:'Inspect one whole chart at a time; its witnesses are not borrowed by another candidate. Counts do not identify a birth time or represent probabilities.',choose:'Chart to inspect',blank:'Choose a possible chart to inspect',natal:'Birth chart evidence',name:'Name evidence',from:'Source role',to:'Target role',neutral:'No consonant; no phase assigned',unknown:'Unconfirmed',visible:'visible stem',carryover:'initial hidden stem',intermediate:'middle hidden stem',principal:'principal hidden stem',none:'No confirmed witness',flows:'Joint sound-flow evidence',forward:'At least one forward-generation pair',all:'Every adjacent pair in the full pronunciation generates forward',paths:{'resource-expression':'Resource → Day Stem → Output','wealth-resource':'Wealth → Resource','peer-expression':'Peer → Output','authority-peer':'Authority → Peer'},family:{resource:'Resource',output:'Output',wealth:'Wealth',peer:'Peer',authority:'Authority'},natalState:{confirmed:'Present in the birth chart','checked-absent':'Not found in the checked chart',withheld:'Birth evidence unconfirmed'},groups:{withinName:'Within the name',natalToName:'Birth chart → Name',nameToNatal:'Name → Birth chart'},state:{declared:'Observed from declared phases','all-declared-hypotheses':'Present under every declared hypothesis','some-declared-hypotheses':'Present under some declared hypotheses',unconfirmed:'Unconfirmed','no-observed-pair':'No confirmed pair'},joint:{coexists:'Can coexist under one hypothesis','separate-only':'Each is possible, but not together','not-observed':'No such joint evidence',unconfirmed:'Unconfirmed','not-applicable':'The whole sequence contains a known unassigned sound'}},
 ko:{title:'이름과 원국의 오행 작용',alternate:'다른 발음의 오행 작용',note:'이름의 오행을 일간과 대조해 십성의 계열에 해당하는 관계를 살펴봅니다. 소리나 뜻에 특정 천간·음양·십성을 배정하지 않습니다. 발음과 뜻은 별도로 분석하며 이름에 점수를 매기지 않습니다.',sound:'발음',meaning:'뜻',noMeaning:'입력한 뜻이 없습니다.',noSound:'입력한 발음의 오행이 없습니다.',anchor:'일간',noAnchor:'일간이 확정되지 않아 일간을 기준으로 하는 관계는 보류합니다.',candidates:n=>'명식 후보 '+n+'개',candidateNote:'명식 후보를 하나씩 살펴보며 서로 다른 후보의 근거를 섞지 않습니다. 후보 수로 출생 시각을 단정하거나 확률을 구하지 않습니다.',choose:'살펴볼 명식 후보',blank:'명식 후보 선택',natal:'원국 근거',name:'이름 근거',from:'출발 계열',to:'대상 계열',neutral:'첫 자음 없음 · 오행 미배정',unknown:'미확정',visible:'천간',carryover:'지장간 여기',intermediate:'지장간 중기',principal:'지장간 본기',none:'확인된 근거 없음',flows:'발음 흐름과 함께 성립하는지 확인',forward:'발음 순서대로 상생하는 짝이 하나 이상 있음',all:'전체 발음의 모든 이웃 음절이 순서대로 상생',paths:{'resource-expression':'인성 → 일간 → 식상','wealth-resource':'재성 → 인성','peer-expression':'비겁 → 식상','authority-peer':'관성 → 비겁'},family:{resource:'인성 계열',output:'식상 계열',wealth:'재성 계열',peer:'비겁 계열',authority:'관성 계열'},natalState:{confirmed:'원국에서 확인됨','checked-absent':'확인된 원국에 없음',withheld:'원국 근거 미확정'},groups:{withinName:'이름 안의 관계',natalToName:'원국 → 이름',nameToNatal:'이름 → 원국'},state:{declared:'입력한 오행으로 확인됨','all-declared-hypotheses':'모든 가정에서 성립','some-declared-hypotheses':'일부 가정에서 성립',unconfirmed:'미확정','no-observed-pair':'확인된 연결 없음'},joint:{coexists:'같은 가정에서 함께 성립 가능','separate-only':'각각 가능하지만 함께 성립하지 않음','not-observed':'함께 확인된 근거 없음',unconfirmed:'미확정','not-applicable':'오행을 배정하지 않는 소리가 있어 전체 흐름은 확인하지 않음'}},
 ja:{title:'名前と命式の五行の作用経路',alternate:'もう一つの発音の作用経路',note:'名前の五行を日干と照らし合わせ、通変星の系統に対応する象徴的な関係を確認します。音や意味に特定の天干・陰陽・通変星を割り当てるものではありません。音と意味は別々に分析し、名前に点数は付けません。',sound:'発音',meaning:'意味',noMeaning:'入力した意味はありません。',noSound:'入力した発音の五行はありません。',anchor:'日干',noAnchor:'日干が確定していないため、この関係の確認を保留します。',candidates:n=>'命式候補'+n+'件',candidateNote:'命式候補を一つずつ確認し、別の候補の根拠を混ぜません。候補数は出生時刻の推定や確率を示すものではありません。',choose:'確認する命式候補',blank:'命式候補を選択',natal:'命式の根拠',name:'名前の根拠',from:'起点となる系統',to:'対象となる系統',neutral:'子音なし・五行を割り当てない',unknown:'未確定',visible:'天干',carryover:'蔵干の余気',intermediate:'蔵干の中気',principal:'蔵干の本気',none:'確定した根拠なし',flows:'発音の流れとの同時成立',forward:'発音順に相生する組が一つ以上ある',all:'名前全体の隣接音節がすべて発音順に相生',paths:{'resource-expression':'印星 → 日干 → 食傷','wealth-resource':'財星 → 印星','peer-expression':'比劫 → 食傷','authority-peer':'官星 → 比劫'},family:{resource:'印星の系統',output:'食傷の系統',wealth:'財星の系統',peer:'比劫の系統',authority:'官星の系統'},natalState:{confirmed:'命式に確認済み','checked-absent':'確定した命式に該当なし',withheld:'命式の根拠が未確定'},groups:{withinName:'名前の中の関係',natalToName:'命式 → 名前',nameToNatal:'名前 → 命式'},state:{declared:'入力した五行で確認済み','all-declared-hypotheses':'すべての仮定で成立','some-declared-hypotheses':'一部の仮定で成立',unconfirmed:'未確定','no-observed-pair':'確定したつながりなし'},joint:{coexists:'同じ仮定で同時に成立可能','separate-only':'それぞれ可能だが同時には成立しない','not-observed':'同時に確認できた根拠なし',unconfirmed:'未確定','not-applicable':'五行を割り当てない音があるため、全体の流れは未判定'}}
};
const namingGroundingCopy={
 en:{title:'Physical roots and exposure of these birth-chart witnesses',note:'These links belong to the actual birth chart, not to the name. A symbolic name phase does not have a physical stem or polarity.',none:'No corresponding physical link in the checked positions',withheld:'Birth position unconfirmed',root:'Exact stem in a hidden roster',phase:'Same phase, opposite polarity',branch:'Branch of the same phase',support:'Generating resource',exposure:'Exact stem exposed',carryover:'initial hidden stem',intermediate:'middle hidden stem',principal:'principal hidden stem',stem:'visible stem',branchSlot:'branch'},
 ko:{title:'관련 원국 근거의 통근·투간',note:'실제 원국 안의 관계입니다. 이름의 오행 자체에 천간이나 음양을 부여하는 것은 아닙니다.',none:'확인한 위치에 해당하는 관계 없음',withheld:'출생 위치 미확정',root:'같은 천간에 통근',phase:'같은 오행·다른 음양',branch:'같은 오행의 지지',support:'생해 주는 오행',exposure:'같은 천간이 투출',carryover:'지장간 여기',intermediate:'지장간 중기',principal:'지장간 본기',stem:'천간',branchSlot:'지지'},
 ja:{title:'関連する命式の根拠の通根・透干',note:'実際の命式内の関係です。名前の五行そのものに天干や陰陽を割り当てるものではありません。',none:'確認した位置に該当する関係なし',withheld:'出生位置は未確定',root:'同じ天干に通根',phase:'同じ五行・異なる陰陽',branch:'同じ五行の地支',support:'生じる五行',exposure:'同じ天干が透出',carryover:'蔵干の余気',intermediate:'蔵干の中気',principal:'蔵干の本気',stem:'天干',branchSlot:'地支'}
};
const namingGroupCopy={
 en:{title:'Name phases and natal branch groups',note:'The name is compared symbolically to existing chart groups. It cannot add a physical branch or root, complete a missing sign or determine transformation.',noGroup:'No group has two confirmed distinct branch signs in this chart basis.',unknown:'Unconfirmed natal positions',withheld:'Unconfirmed',absent:'No confirmed position',three:'Three harmony',meeting:'Seasonal meeting',status:{observed:'Complete in chart','checked-absent':'Not complete among checked positions',withheld:'Completion unconfirmed'},roles:{growth:'Growth',king:'Peak',storage:'Storage',opening:'Early season',center:'Middle season',turning:'Late season'},season:'Natal month',seasonState:{wang:'Flourishing',sang:'Supported by season',hyu:'Resting',su:'Constrained',sa:'Out of season'},roots:'Actual natal roots of the group phase',exact:'Exact stem root',same:'Same phase, opposite polarity',resource:'Generating resource',noRoots:'No confirmed exposed stem of this phase',sound:'Pronunciation',meaning:'Chosen meaning',conditional:'Experimental alternative',noPhase:'No phase assigned',relation:{'same-phase':'Same phase','forward-generation':'Name phase generates the group','reverse-generation':'Group phase generates the name phase','forward-restraint':'Name phase restrains the group','reverse-restraint':'Group phase restrains the name phase'}},
 ko:{title:'이름의 오행과 원국 삼합·방합',note:'이름의 오행을 원국에 있는 조합과 상징적으로 비교합니다. 이름이 실제 지지나 통근을 추가하거나 비어 있는 지지를 채우는 것은 아니며 합화를 결정하지 않습니다.',noGroup:'확인된 서로 다른 두 지지가 함께 나타나는 삼합·방합 구성이 없습니다.',unknown:'미확정 원국 위치',withheld:'미확정',absent:'확인된 위치 없음',three:'삼합',meeting:'방합',status:{observed:'원국에서 성립','checked-absent':'확인 결과 미성립',withheld:'성립 여부 미확정'},roles:{growth:'생지',king:'왕지',storage:'묘고지',opening:'계절의 시작',center:'계절의 중심',turning:'계절의 끝'},season:'원국 월령',seasonState:{wang:'왕(旺)',sang:'상(相)',hyu:'휴(休)',su:'수(囚)',sa:'사(死)'},roots:'조합 오행의 실제 원국 통근',exact:'같은 천간에 통근',same:'같은 오행·다른 음양',resource:'생해 주는 오행',noRoots:'확인된 천간에 해당 오행 없음',sound:'발음',meaning:'선택한 뜻',conditional:'실험적 대안',noPhase:'오행 미지정',relation:{'same-phase':'같은 오행','forward-generation':'이름의 오행이 조합을 생함','reverse-generation':'조합이 이름의 오행을 생함','forward-restraint':'이름의 오행이 조합을 극함','reverse-restraint':'조합이 이름의 오행을 극함'}},
 ja:{title:'名前の五行と命式の三合・方合',note:'名前の五行を命式にある組み合わせと象徴的に比較します。名前が地支や通根を追加したり不足する地支を補ったり、合化を決めたりするものではありません。',noGroup:'異なる二つの地支が確認できる三合・方合の構成はありません。',unknown:'未確定の命式の位置',withheld:'未確定',absent:'確認できた位置なし',three:'三合',meeting:'方合',status:{observed:'命式で成立','checked-absent':'確認の結果、不成立',withheld:'成立は未確定'},roles:{growth:'生地',king:'旺地',storage:'墓庫地',opening:'季節の始まり',center:'季節の中心',turning:'季節の終わり'},season:'命式の月令',seasonState:{wang:'旺',sang:'相',hyu:'休',su:'囚',sa:'死'},roots:'組み合わせの五行の実際の通根',exact:'同じ天干に通根',same:'同じ五行・異なる陰陽',resource:'生じる五行',noRoots:'確認した天干に該当する五行なし',sound:'発音',meaning:'選んだ意味',conditional:'試験的な別の仮定',noPhase:'五行は未指定',relation:{'same-phase':'同じ五行','forward-generation':'名前の五行が組み合わせを生じる','reverse-generation':'組み合わせが名前の五行を生じる','forward-restraint':'名前の五行が組み合わせを剋する','reverse-restraint':'組み合わせが名前の五行を剋する'}},
};
const jointNameGroupCopy={
 en:{title:'Can both name relationships hold?',note:'Select two existing chart group structures and compare their symbolic relationships to the name. Each sound uses only one proposed phase at a time. Sound and meaning remain separate.',channel:'Compare by',first:'First group',second:'Second group',firstRelation:'Relationship to first group',secondRelation:'Relationship to second group',joint:'Joint result',possible:'Possible from checked phases',notConfirmed:'Not confirmed from checked phases',witness:'Phase combinations that satisfy both',unknown:'Some name phases remain unconfirmed; this result is limited to the checked hypotheses.',noResult:'The joint evidence could not be checked on this chart.',states:{declared:'Both follow from declared phases.', 'all-declared-hypotheses':'Both hold under every checked hypothesis.', 'some-declared-hypotheses':'Both can hold under the same checked hypothesis.', 'separate-only':'Each can hold separately, but not under one consistent hypothesis.', 'not-observed':'Both are not established together in the checked phases.',unconfirmed:'Joint evidence remains unconfirmed.'}},
 ko:{title:'두 삼합·방합과 이름의 관계 분석',note:'원국에 나타난 두 삼합·방합의 구성과 이름의 오행 관계를 비교합니다. 한 소리에 여러 오행을 동시에 부여하지 않으며 발음과 뜻은 별도로 살핍니다.',channel:'분석 기준',first:'첫 번째 조합',second:'두 번째 조합',firstRelation:'첫 조합과 이름의 관계',secondRelation:'둘째 조합과 이름의 관계',joint:'동시 성립 여부',possible:'검토한 오행으로 성립 가능',notConfirmed:'검토한 오행에서 확인되지 않음',witness:'두 조건을 함께 만족하는 오행 구성',unknown:'아직 오행이 확정되지 않은 음절이나 뜻이 있어 확인된 가정만 비교합니다.',noResult:'이 명식의 두 조건을 함께 확인할 수 없습니다.',states:{declared:'입력한 오행만으로 두 조건이 함께 성립합니다.', 'all-declared-hypotheses':'검토한 모든 가정에서 두 조건이 함께 성립합니다.', 'some-declared-hypotheses':'같은 가정에서 두 조건이 함께 성립할 수 있습니다.', 'separate-only':'두 조건은 각각 가능하지만 같은 가정에서는 함께 성립하지 않습니다.', 'not-observed':'검토한 오행에서는 두 조건의 동시 성립이 확인되지 않았습니다.',unconfirmed:'두 조건의 동시 성립 여부는 아직 확정할 수 없습니다.'}},
 ja:{title:'名前と二つの組み合わせの同時成立',note:'命式にある二つの三合・方合の構成と名前の五行の関係を比較します。一つの音に複数の五行を同時に割り当てず、発音と意味は別々に分析します。',channel:'比較の基準',first:'一つ目の組み合わせ',second:'二つ目の組み合わせ',firstRelation:'一つ目と名前の関係',secondRelation:'二つ目と名前の関係',joint:'同時成立の結果',possible:'確認した五行では成立可能',notConfirmed:'確認した五行では成立を確認できない',witness:'両方の条件を満たす五行の構成',unknown:'五行がまだ確定していない音や意味があるため、確認できた仮定のみを比較します。',noResult:'この命式について二つの条件を同時に確認できません。',states:{declared:'入力した五行で二つの条件が同時に成立します。', 'all-declared-hypotheses':'確認したすべての仮定で両方が成立します。', 'some-declared-hypotheses':'同じ仮定で両方が成立する可能性があります。', 'separate-only':'それぞれ成立し得ますが、同じ仮定では同時に成立しません。', 'not-observed':'確認した五行では両方の同時成立が確認できません。',unconfirmed:'両方の同時成立は未確定です。'}}
};
function showJointNameGroup(context,basis,chart){
 if(context?.status!=='checked'||basis.groups.length<2)return null;
 const t=(tag,fn,cls)=>localizedNamingNote(tag,l=>fn(jointNameGroupCopy[l],l),cls);
 const groupName=(g,l)=>{const c=namingGroupCopy[l];return c[g.id==='three-harmony'?'three':'meeting']+' · '+localNamingPhase(g.phase,l)+' · '+c.status[g.completeness];};
 const relationKeys=['same-phase','forward-generation','reverse-generation','forward-restraint','reverse-restraint'];
 const box=el('details');box.className='tg-trace';box.dataset.namingJointGroup='';
 box.append(t('summary',c=>c.title),t('p',c=>c.note,'marker-lens'));
 const controls=el('div');controls.className='naming-joint-group-fields';box.append(controls);
 const make=(key,options,initial,host=controls)=>{
  const label=el('label'),select=el('select');select.dataset.namingJointGroupField=key;
  for(const [value,render] of options){const option=t('option',(_,l)=>render(l));option.value=value;select.append(option);}
  select.value=initial;label.append(t('span',c=>c[key]),select);host.append(label);return select;
 };
 const names=basis.groups.map(g=>[g.id+'/'+g.phase,l=>groupName(g,l)]);
 const channel=make('channel',['sound','meaning'].map(key=>[key,l=>namingGroupCopy[l][key]]),'sound');
 const first=make('first',names,names[0][0]),firstRelation=make('firstRelation',relationKeys.map(key=>[key,l=>namingGroupCopy[l].relation[key]]),'same-phase');
 const second=make('second',names,names[1][0]),secondRelation=make('secondRelation',relationKeys.map(key=>[key,l=>namingGroupCopy[l].relation[key]]),'same-phase');
 const outcome=el('section');outcome.dataset.namingJointGroupOutcome='';outcome.setAttribute('aria-live','polite');box.append(outcome);
 function paint(changed){
  if(first.value===second.value){if(changed===second)first.value=names.find(x=>x[0]!==second.value)[0];else second.value=names.find(x=>x[0]!==first.value)[0];}
  for(const opt of first.options)opt.disabled=opt.value===second.value;
  for(const opt of second.options)opt.disabled=opt.value===first.value;
  const v=jointNameGroupCondition(context,{chart,first:first.value,second:second.value,channel:channel.value,firstRelation:firstRelation.value,secondRelation:secondRelation.value});
  outcome.replaceChildren();outcome.dataset.status=v.status;outcome.dataset.together=String(v.togetherPossible??false);
  if(v.status==='withheld'){outcome.append(t('p',c=>c.noResult,'marker-lens'));return;}
  const heading=t('h5',c=>c.joint);const result=t('p',c=>c.states[v.status]);result.className='naming-joint-group-conclusion';
  outcome.append(heading,result);
  const rows=el('ul');
  for(const [side,g,state] of [['first',basis.groups.find(x=>x.id+'/'+x.phase===v.first),v.firstPossible],['second',basis.groups.find(x=>x.id+'/'+x.phase===v.second),v.secondPossible]]){
   const row=t('li',(c,l)=>groupName(g,l)+' · '+(state?c.possible:c.notConfirmed));row.dataset.namingJointGroupSide=side;row.dataset.possible=String(state);rows.append(row);
  }outcome.append(rows);
  if(v.supportingPhaseSets.length){const line=t('p',(c,l)=>c.witness+': '+v.supportingPhaseSets.map(set=>set.map(p=>localNamingPhase(p,l)).join(' + ')).join(' / '),'marker-lens');line.dataset.namingJointGroupWitness='';outcome.append(line);}
  if(v.unresolvedOccurrences.length)outcome.append(t('p',c=>c.unknown,'marker-lens'));
 }
 for(const select of [channel,first,firstRelation,second,secondRelation])select.addEventListener('change',()=>paint(select));
 box.addEventListener('toggle',()=>{if(box.open&&!outcome.childElementCount)paint();});
 return box;
}

function showNamingGroupContext(context,basis,parts,chart=null){
 if(!context||!basis)return null;
 const t=(tag,fn,cls)=>localizedNamingNote(tag,l=>fn(namingGroupCopy[l],l),cls);
 const pos=(p,l)=>namingJointWitnessCopy[l][p];
 const sign=(s,l,axis='branch')=>namingSignToken(s,l,axis);
 const panel=el('details');panel.className='tg-trace';panel.dataset.namingGroupContext='';
 panel.append(t('summary',c=>c.title),t('p',c=>c.note,'marker-lens'));
 if(basis.unknownPositions.length)panel.append(t('p',(c,l)=>c.unknown+': '+basis.unknownPositions.map(p=>pos(p,l)).join(' / '),'marker-lens'));
 if(!basis.groups.length){panel.append(t('p',c=>c.noGroup,'marker-lens'));return panel;}
 for(const g of basis.groups){
  const d=el('details');d.className='tg-trace';d.dataset.namingNatalGroup=g.id+'/'+g.phase;d.dataset.completeness=g.completeness;
  d.append(t('summary',(c,l)=>c[g.id==='three-harmony'?'three':'meeting']+' · '+localNamingPhase(g.phase,l)+' · '+c.status[g.completeness]));
  const body=el('div');d.append(body);
  d.addEventListener('toggle',()=>{if(!d.open||body.childElementCount)return;
   const list=el('ul');
   for(const [role,positions] of Object.entries(g.participants)){
    const row=t('li',(c,l)=>c.roles[role]+' '+sign(g.signRoles[role],l)+' · '+(positions.length?positions.map(p=>pos(p,l)).join(' / '):basis.unknownPositions.length?c.withheld:c.absent));
    row.dataset.namingGroupRole=role;row.dataset.sign=g.signRoles[role];row.dataset.positions=positions.join(',');list.append(row);
   }
   body.append(list);
   const month=t('p',(c,l)=>c.season+': '+(g.season.status==='checked'?sign(g.season.branch,l)+' · '+c.seasonState[g.season.state]:c.withheld),'marker-lens');month.dataset.namingGroupSeason=g.season.state??'withheld';body.append(month);
   const physical=el('details');physical.className='tg-trace';physical.dataset.namingGroupRoots='';physical.append(t('summary',c=>c.roots));body.append(physical);
   const describe=(id,c,l)=>{const w=basis.physicalWitnesses?.[id];if(!w)return c.withheld;const slot=id.split('/').at(-1);return pos(w.position,l)+' '+(w.axis==='stem'?namingGroundingCopy[l].stem:namingGroundingCopy[l][slot]??namingGroundingCopy[l].branchSlot)+' '+sign(w.stem??w.branch,l,w.axis==='branch'?'branch':'stem');};
   physical.addEventListener('toggle',()=>{if(!physical.open||physical.dataset.rendered)return;physical.dataset.rendered='true';
    if(!g.physicalExposure.length){physical.append(t('p',c=>c.noRoots));return;}
    for(const root of g.physicalExposure){
     const section=el('section');section.dataset.namingGroupRoot=root.reference;
     section.append(t('p',(c,l)=>describe(root.reference,c,l),'marker-lens'));
     const links=el('ul');for(const [kind,ids] of [['exact',root.exactInside],['same',root.samePhaseInside],['resource',root.resourceInside]])for(const id of ids){
      const line=t('li',(c,l)=>c[kind]+': '+describe(id,c,l));line.dataset.namingGroupRootWitness=id;line.dataset.kind=kind;links.append(line);
     }for(const position of root.withheld)links.append(t('li',(c,l)=>pos(position,l)+' · '+c.withheld));section.append(links);physical.append(section);
    }
   });
   const channels=context.symbolicByPhase[g.phase];
   if(!channels)return;
   for(const key of ['sound','meaning']){
    const rows=channels[key];if(!rows.length)continue;
    const section=el('section');section.dataset.namingGroupChannel=key;section.append(t('h5',c=>c[key]));const ul=el('ul');
    for(const row of rows){
     const line=el('li');line.dataset.namingGroupNameIndex=String(row.index);
     line.append(t('span',(c,l)=>(parts[row.part]?.label??'')+(key==='sound'&&Number.isInteger(row.syllable)?' #'+(row.syllable+1)+(row.symbol?' /'+row.symbol+'/':''):row.label?' · '+row.label:'')+': '));
     if(!row.options.length)line.append(t('span',c=>c.noPhase));else for(const [i,x] of row.options.entries()){
      if(i)line.append(' / ');
      const option=t('span',(c,l)=>localNamingPhase(x.phase,l)+' · '+c.relation[x.relationToGroup]+(x.status==='experimental-alternative'?' ('+c.conditional+')':''));
      option.dataset.namingGroupNamePhase=x.phase;option.dataset.relation=x.relationToGroup;option.dataset.status=x.status;line.append(option);
     }ul.append(line);
    }section.append(ul);body.append(section);
   }
  });
  panel.append(d);
 }
 const joint=showJointNameGroup(context,basis,chart);if(joint)panel.append(joint);
 return panel;
}

const namedMechanismsCopy={
 en:{title:'Exact natal Ten God paths and symbolic name phases',note:'Only the birth chart supplies exact Ten Gods, stems and hidden-stem positions. The name can refer to their phases symbolically; even matching both phases does not establish a complete pattern, strength, or outcome.',sound:'Pronunciation',meaning:'Meaning',channel:'Name evidence',mechanism:'Natal mechanism to inspect',from:'Source phase',to:'Target phase',joint:'Both phases under one hypothesis',counter:'Natal counter-role condition',withheld:'The Day Stem or whole chart is not confirmed.',noName:'No evidence entered for this name channel.',noPaths:'No confirmed exact natal pair for this mechanism.',visible:'visible stem',carryover:'initial hidden stem',intermediate:'middle hidden stem',principal:'principal hidden stem',states:{observed:'Observed natal paths','checked-absent':'Not found in checked evidence',withheld:'Unconfirmed','not-specified':'No absence condition','counter-role-observed':'A counter-role is present',declared:'Declared phase evidence','all-explicit-hypotheses':'Under every explicit hypothesis','some-explicit-hypotheses':'Under some explicit hypotheses',unconfirmed:'Unconfirmed'},role:['Peer','Rival','Eating God','Hurting Officer','Indirect Wealth','Direct Wealth','Seven Killings','Direct Officer','Indirect Resource','Direct Resource'],mechanisms:['Eating God controls Seven Killings','Hurting Officer controls Seven Killings','Resource with Hurting Officer','Direct Officer generates Resource','Seven Killings generates Resource','Eating God generates Wealth','Hurting Officer generates Wealth','Wealth generates Authority']},
 ko:{title:'원국의 십성 작용과 이름 오행',note:'실제 십성과 천간·지장간의 위치는 원국에서만 확인합니다. 이름의 오행은 그 작용을 상징적으로 참조하며, 두 오행이 함께 나타나더라도 격국 성립이나 강약·길흉을 단정하지 않습니다.',sound:'발음',meaning:'뜻',channel:'이름 정보',mechanism:'확인할 원국 작용',from:'작용을 시작하는 오행',to:'작용의 대상 오행',joint:'하나의 발음·뜻 가정에서 두 오행이 동시에 해당',counter:'원국에서 별도로 확인할 반대 작용',withheld:'일간 또는 명식이 확정되지 않았습니다.',noName:'선택한 이름 정보에 입력된 근거가 없습니다.',noPaths:'이 작용에 해당하는 원국 십성 조합이 확인되지 않았습니다.',visible:'천간',carryover:'여기',intermediate:'중기',principal:'본기',states:{observed:'원국에서 확인','checked-absent':'확인 결과 해당 없음',withheld:'미확정','not-specified':'별도의 부재 조건 없음','counter-role-observed':'반대 작용에 해당하는 십성이 있음',declared:'입력한 오행이 해당','all-explicit-hypotheses':'모든 명시적 가정에서 해당','some-explicit-hypotheses':'일부 명시적 가정에서 해당',unconfirmed:'미확정'},role:['비견','겁재','식신','상관','편재','정재','편관','정관','편인','정인'],mechanisms:['식신제살','상관제살','상관패인','관인상생','살인상생','식신생재','상관생재','재생관살']},
 ja:{title:'命式の通変星の作用と名前の五行',note:'実際の通変星・天干・蔵干の位置は命式に由来します。名前の五行はその作用を象徴的に参照するもので、両方の五行が対応していても格局の成立、強弱、吉凶を断定しません。',sound:'発音',meaning:'意味',channel:'名前の情報',mechanism:'確認する命式の作用',from:'作用する五行',to:'作用を受ける五行',joint:'一つの仮定で両方の五行に対応',counter:'命式で別に確認する反対の作用',withheld:'日干または命式が確定していません。',noName:'選択した名前の情報には入力された根拠がありません。',noPaths:'この作用に該当する命式の通変星の組は確認できません。',visible:'天干',carryover:'余気',intermediate:'中気',principal:'本気',states:{observed:'命式で確認','checked-absent':'確認の結果、該当なし',withheld:'未確定','not-specified':'別の不在条件なし','counter-role-observed':'反対作用に該当する通変星あり',declared:'入力した五行が対応','all-explicit-hypotheses':'全ての明示的な仮定で対応','some-explicit-hypotheses':'一部の明示的な仮定で対応',unconfirmed:'未確定'},role:['比肩','劫財','食神','傷官','偏財','正財','偏官','正官','偏印','印綬'],mechanisms:['食神制殺','傷官制殺','傷官佩印','官印相生','殺印相生','食神生財','傷官生財','財生官殺']}
};
const namedRoleOrder=['peer','rival','eating-god','hurting-officer','indirect-wealth','direct-wealth','seven-killings','direct-officer','indirect-resource','direct-resource'];
function showNamingNamedPaths(basis,review,chart=null,alternate=false){
 if(!basis||!review)return null;
 const t=(tag,fn,cls)=>localizedNamingNote(tag,l=>fn(namedMechanismsCopy[l],l),cls);
 const d=el('details');d.className='tg-trace';d.dataset.namingNamedRolePaths='';d.append(t('summary',c=>c.title),t('p',c=>c.note,'marker-lens'));
 const index=chart?basis.candidates?.findIndex(x=>['year','month','day','hour'].every(p=>x.chart[p]===chart[p]))??-1:null;
 const channel=el('select');channel.dataset.namingNamedRoleChannel='';for(const key of alternate?['sound']:['sound','meaning']){const opt=t('option',c=>c[key]);opt.value=key;channel.append(opt);}
 const mechanism=el('select');mechanism.dataset.namingNamedRoleMechanism='';const outcome=el('div');outcome.dataset.namingNamedRoleResult='';
 const label=(s,input)=>{const l=el('label');l.append(t('span',c=>c[s]),input);return l;};
 const channelLabel=label('channel',channel),mechanismLabel=label('mechanism',mechanism);d.append(channelLabel,mechanismLabel,outcome);
 const render=()=>{const view=namingStructuralPathAt(basis,review,index,channel.value);outcome.replaceChildren();
  channelLabel.hidden=view.status!=='compared'&&view.reason!=='invalid-name-channel';
  if(view.status!=='compared'||!view.occurrences.some(o=>o.phaseOptions.length)){mechanismLabel.hidden=true;outcome.append(t('p',c=>view.reason&&view.reason!=='invalid-name-channel'?c.withheld:c.noName,'marker-lens'));return;}
  mechanismLabel.hidden=false;if(!mechanism.options.length)for(const [i,m] of view.mechanisms.entries()){const o=t('option',c=>c.mechanisms[i]);o.value=m.id;mechanism.append(o);}
  const m=view.mechanisms.find(x=>x.id===mechanism.value)??view.mechanisms[0];outcome.append(t('p',(c)=>c.states[m.state]+' · '+c.counter+': '+c.states[m.absenceCriterion],'marker-lens'));
  if(!m.paths.length){outcome.append(t('p',c=>c.noPaths));return;}
  const describe=(w,c,l)=>namingJointWitnessCopy[l][w.position]+' '+c[w.slot]+' '+namingSignToken(w.stem,l,'stem')+(w.branch?' ('+namingSignToken(w.branch,l,'branch')+')':'')+' · '+c.role[namedRoleOrder.indexOf(w.role)];
  const list=el('ul');for(const p of m.paths){const row=el('li');row.dataset.namingNamedRolePath=p.id;row.dataset.jointReference=p.jointReference;row.append(t('strong',(c,l)=>describe(view.witnesses[p.from],c,l)+' → '+describe(view.witnesses[p.to],c,l)));const details=el('ul');for(const [key,phase,status] of [['from',p.fromPhase,p.fromReference],['to',p.toPhase,p.toReference],['joint',null,p.jointReference]]){const line=t('li',(c,l)=>c[key]+(phase?' ('+localNamingPhase(phase,l)+')':'')+': '+c.states[status]);details.append(line);}row.append(details);list.append(row);}outcome.append(list);
 };
 d.addEventListener('toggle',()=>{if(d.open&&!outcome.childNodes.length)render();});channel.addEventListener('change',render);mechanism.addEventListener('change',render);return d;
}

const namingConjunctionMechanisms=['eating-god-controls-seven-killings','hurting-officer-controls-seven-killings','hurting-officer-resource','direct-officer-resource','seven-killings-resource','eating-god-generates-wealth','hurting-officer-generates-wealth','wealth-generates-authority'];
const namingConjunctionCopy={
 en:{title:'Can several natal paths match one name hypothesis?',other:'Joint natal paths for the other pronunciation',note:'Select two to six actual Ten God paths. Every condition must refer to the same whole birth chart and the same declared sound or meaning hypothesis. Names do not add natal stems or determine outcomes.',channel:'Name evidence',condition:'Condition',mechanism:'Natal mechanism',day:'Reference Day Stem',source:'Source position',target:'Target position',side:'Phase requirement',both:'Both phases',from:'Source phase only',to:'Target phase only',choose:'Select an option',add:'Add condition',remove:'Remove last',run:'Compare conditions',invalid:'Choose distinct paths and phase requirements for every condition.',noBasis:'A checked whole-chart basis is not available.',noPath:'No checked natal path is available for these choices.',found:'Whole charts with joint evidence',countNote:'These are evaluated chart candidates and explicit phase hypotheses, not probabilities or a selected birth time.',conflicts:'Smallest sets of conflicting conditions',details:'Evidence by whole candidate chart',observed:'Supported',notObserved:'Not observed',physical:'All exact paths present',missing:'At least one exact path absent',joint:'Supporting explicit phase sets',unresolved:'Some name evidence remains unconfirmed.',states:{'joint-on-every-chart-and-explicit-hypothesis':'All conditions are supported on every evaluated chart and explicit hypothesis.','joint-on-some-chart-and-explicit-hypothesis':'At least one whole chart and explicit name hypothesis supports all conditions together.','separate-whole-charts-only':'The requested exact natal paths do not all occur on one evaluated chart.','symbolic-evidence-unconfirmed':'The exact natal paths can occur on one chart, but unresolved name evidence prevents a joint conclusion.','same-chart-separate-hypotheses-only':'On one chart, each condition can be supported separately, but no single explicit name hypothesis supports them together.','different-chart-or-hypothesis-only':'Individual support occurs on different charts or hypotheses, not one joint basis.','one-or-more-symbolic-conditions-not-observed':'At least one requirement is not supported by the entered name phases.'}},
 ko:{title:'하나의 이름 가정에서 여러 원국 작용이 함께 대응하는지 확인',other:'다른 발음 가정의 원국 복합 작용',note:'실제 원국의 십성 경로를 2~6개 선택하세요. 모든 조건은 하나의 명식과 일관된 발음 또는 뜻의 오행 가정에서 함께 대응해야 합니다. 이름이 원국에 새로운 천간을 보태거나 결과를 결정하지는 않습니다.',channel:'이름 정보',condition:'조건',mechanism:'원국 작용',day:'기준 일간',source:'작용의 출발 위치',target:'작용의 대상 위치',side:'대조할 오행',both:'두 오행 모두',from:'출발 오행만',to:'대상 오행만',choose:'선택하세요',add:'조건 추가',remove:'마지막 조건 삭제',run:'조건 비교',invalid:'각 조건에서 경로와 대조할 오행을 서로 다르게 선택하세요.',noBasis:'확인할 수 있는 전체 명식이 없습니다.',noPath:'선택한 조건에 맞는 원국 경로가 없습니다.',found:'조건이 함께 대응하는 명식 수',countNote:'확인한 명식 후보와 명시한 오행 가정의 수입니다. 출생 시각의 확률이나 추정값이 아닙니다.',conflicts:'함께 대응할 수 없는 최소 조건 묶음',details:'명식별 대조 근거',observed:'대응함',notObserved:'확인되지 않음',physical:'원국에 모든 경로가 있음',missing:'원국에 일부 경로가 없음',joint:'모든 조건에 대응하는 오행 가정',unresolved:'확정되지 않은 이름 정보가 남아 있습니다.',states:{'joint-on-every-chart-and-explicit-hypothesis':'확인한 모든 명식과 명시한 오행 가정에서 조건이 모두 함께 대응합니다.','joint-on-some-chart-and-explicit-hypothesis':'하나 이상의 명식과 명시한 오행 가정에서 모든 조건이 함께 대응합니다.','separate-whole-charts-only':'선택한 원국 경로가 모두 존재하는 하나의 명식을 확인하지 못했습니다.','symbolic-evidence-unconfirmed':'원국 경로는 한 명식에 있을 수 있지만, 미확정 이름 정보가 있어 함께 대응하는지 판단을 보류합니다.','same-chart-separate-hypotheses-only':'한 명식에서 개별 조건은 각각 대응하지만, 하나의 명시한 오행 가정에서는 모두 함께 대응하지 않습니다.','different-chart-or-hypothesis-only':'개별 근거는 서로 다른 명식 또는 오행 가정에서 확인되며 모두 함께 대응하지는 않습니다.','one-or-more-symbolic-conditions-not-observed':'입력한 이름 오행에서 하나 이상의 조건이 대응하지 않습니다.'}},
 ja:{title:'一つの名前の仮定で複数の命式の作用を照らし合わせる',other:'もう一つの発音と複数の命式の作用',note:'実際の通変星の経路を二つから六つまで選びます。すべての条件を同じ命式と、同じ発音または意味の五行の仮定で照らし合わせます。名前によって命式に天干が増えたり、結果が決まったりするものではありません。',channel:'名前の情報',condition:'条件',mechanism:'命式の作用',day:'基準の日干',source:'作用の起点',target:'作用の対象',side:'比較する五行',both:'両方の五行',from:'起点の五行のみ',to:'対象の五行のみ',choose:'選択してください',add:'条件を追加',remove:'最後の条件を削除',run:'条件を比較',invalid:'各条件で異なる経路と比較する五行を指定してください。',noBasis:'確認できる全体の命式がありません。',noPath:'指定した条件に合う命式の経路がありません。',found:'全条件が対応する命式の数',countNote:'確認した命式候補と明示した五行の仮定です。出生時刻の確率や推定値ではありません。',conflicts:'同時に対応できない最小の条件の組',details:'命式ごとの照合根拠',observed:'対応する',notObserved:'未確認',physical:'命式にすべての経路がある',missing:'命式に一部の経路がない',joint:'全条件に対応する五行の仮定',unresolved:'未確定の名前の情報が残っています。',states:{'joint-on-every-chart-and-explicit-hypothesis':'確認したすべての命式と明示した五行の仮定で全条件が対応します。','joint-on-some-chart-and-explicit-hypothesis':'一つ以上の命式と明示した五行の仮定で全条件が対応します。','separate-whole-charts-only':'選択した命式の経路がすべて存在する一つの命式は確認できません。','symbolic-evidence-unconfirmed':'一つの命式に経路があっても、名前の情報が未確定のため同時の対応は判定を保留します。','same-chart-separate-hypotheses-only':'一つの命式で各条件はそれぞれ対応しますが、一つの明示した五行の仮定ではすべてに対応しません。','different-chart-or-hypothesis-only':'各根拠は別の命式または五行の仮定で確認でき、すべてには同時に対応しません。','one-or-more-symbolic-conditions-not-observed':'入力した名前の五行では一つ以上の条件に対応しません。'}}
};
const namingBottleneckCopy={
 en:{title:'Why some positions cannot all be matched (beta)',explicitMaximum:'Maximum match across explicit phase hypotheses',includingUnresolved:'If unresolved name entries could supply any phase',minimumAssignment:'In the minimum-match assignment shown above',noShortage:'All requested positions can be covered under this condition.',needed:'Positions needed',available:'Eligible name entries',missing:'Shortfall',sites:'Natal positions',entries:'Eligible entries',none:'None',unresolved:'Unresolved',sound:'Pronunciation',meaning:'Meaning',note:'Each entry counts once even if it could represent more than one phase. The phase groups below identify limiting sets, not a prediction or rating.'},
 ko:{title:'대응이 부족한 이유 (베타)',explicitMaximum:'명시한 오행 가정의 최대 대응',includingUnresolved:'미확정 이름 요소도 모든 오행에 대응할 수 있다고 가정한 경우',minimumAssignment:'위의 최소 대응 조합 예시',noShortage:'이 조건에서는 선택한 모든 원국 위치에 각각 대응할 수 있습니다.',needed:'필요 위치',available:'대응 후보',missing:'부족',sites:'원국 위치',entries:'후보 이름 요소',none:'없음',unresolved:'미확정',sound:'발음',meaning:'뜻',note:'하나의 이름 요소가 여러 오행의 후보여도 한 번만 셉니다. 아래 오행 조합은 대응 수가 부족한 이유를 보여주며, 이름의 좋고 나쁨을 뜻하지 않습니다.'},
 ja:{title:'対応が不足する理由（ベータ）',explicitMaximum:'明示した五行の仮定での最大対応',includingUnresolved:'未確定の名前の要素がどの五行にも対応できると仮定した場合',minimumAssignment:'上に示した最小対応の組み合わせ例',noShortage:'この条件では、選んだ命式の位置すべてに個別に対応できます。',needed:'必要な位置',available:'対応候補',missing:'不足',sites:'命式の位置',entries:'名前の候補要素',none:'なし',unresolved:'未確定',sound:'発音',meaning:'意味',note:'一つの名前の要素が複数の五行の候補でも、一度だけ数えます。以下の五行の組み合わせは不足の理由を示すもので、名前の良し悪しを意味しません。'}
};
const distinctNamingCopy={
 en:{title:'Separate name evidence (beta)',note:'This optional check asks whether each distinct natal position has its own name sound or meaning entry. A shared natal position is counted once. A single ambiguous sound cannot stand for two positions. This is a symbolic comparison, not a name rating.',found:'Whole charts supported by at least one explicit hypothesis',every:'Whole charts supported by every explicit hypothesis',range:'Matching positions across explicit hypotheses',weak:'One minimum-match assignment',strong:'One maximum-match assignment',upper:'Possible only if unresolved entries support the missing phases',matched:'Maximum explicit matching',possible:'Upper bound with unresolved entries',sound:'Pronunciation entry',meaning:'Meaning entry',assignment:'One supported matching',states:{'distinct-occurrences-supported':'At least one explicit hypothesis supports separate evidence.','distinct-occurrences-unconfirmed':'Separate evidence remains unconfirmed.','insufficient-distinct-occurrences':'Too few distinct entries match the requested positions.'}},
 ko:{title:'이름 요소별 개별 대응 (베타)',note:'원국의 서로 다른 위치에 이름의 발음이나 뜻을 각각 대응할 수 있는지 확인합니다. 여러 작용에서 공통으로 참조하는 원국 위치는 한 번만 셉니다. 하나의 발음 요소가 두 위치를 동시에 대신할 수는 없습니다. 이름의 좋고 나쁨을 점수로 평가하는 기준은 아닙니다.',found:'하나 이상의 오행 가정에서 모두 대응하는 명식',every:'모든 오행 가정에서 모두 대응하는 명식',range:'오행 가정별 대응 범위',weak:'최소 대응 조합 예시',strong:'최대 대응 조합 예시',upper:'미확정 이름 요소에 따라 추가로 가능할 수 있는 명식 수',matched:'명시한 가정에서 가능한 최대 대응 수',possible:'미확정 요소를 포함한 최대 대응 수',sound:'발음 요소',meaning:'뜻 요소',assignment:'확인된 대응 조합 예시',states:{'distinct-occurrences-supported':'하나 이상의 오행 가정에서 모든 위치에 별개의 이름 요소가 대응합니다.','distinct-occurrences-unconfirmed':'각 위치에 별개로 대응하는지는 아직 확정할 수 없습니다.','insufficient-distinct-occurrences':'선택한 모든 위치에 별개로 대응할 이름 요소가 부족합니다.'}},
 ja:{title:'名前の要素ごとの個別対応（ベータ）',note:'命式の異なる位置に、名前の発音または意味の要素を一つずつ対応させられるかを確認します。複数の作用に共通する命式の位置は一度だけ数えます。一つの発音要素を二つの位置に同時に対応させることはできません。名前の良し悪しを評価する基準ではありません。',found:'一つ以上の明示した仮定ですべて対応する命式数',every:'すべての明示した仮定ですべて対応する命式数',range:'明示した五行の仮定による対応位置数の範囲',weak:'最小対応の組み合わせ例',strong:'最大対応の組み合わせ例',upper:'未確定の名前の要素によって追加で対応する可能性がある命式の数',matched:'明示した仮定での最大対応数',possible:'未確定の要素を含む対応数の上限',sound:'発音の要素',meaning:'意味の要素',assignment:'確認できた対応の一例',states:{'distinct-occurrences-supported':'一つ以上の五行の仮定で、各位置に別々の名前の要素が対応します。','distinct-occurrences-unconfirmed':'各位置に個別に対応できるかは未確定です。','insufficient-distinct-occurrences':'すべての位置に個別に対応する名前の要素が不足しています。'}}
};
function showNamingStructuralConjunction(basis,review,alternate=false){
 if(!basis||!review)return null;
 const t=(tag,fn,cls)=>localizedNamingNote(tag,l=>fn(namingConjunctionCopy[l],l),cls),d=el('details');d.className='tg-trace naming-conjunction-panel';d.dataset.namingStructuralConjunction=alternate?'alternate':'primary';d.append(t('summary',c=>alternate?c.other:c.title),t('p',c=>c.note,'marker-lens'));
 const channel=el('select');channel.dataset.namingConjunctionChannel='';for(const key of alternate?['sound']:['sound','meaning']){const o=t('option',(c,l)=>namedMechanismsCopy[l][key]);o.value=key;channel.append(o);}
 const label=(key,control)=>{const l=el('label');l.append(t('span',c=>c[key]),control);return l;};const button=key=>{const b=t('button',c=>c[key]);b.type='button';return b;};
 const body=el('div');body.dataset.namingConjunctionBody='';d.append(label('channel',channel),body);let active=null,picker=null,rows=[];
 const opt=(value,fn)=>{const o=t('option',fn);o.value=value;return o;};const populate=(control,items)=>{control.replaceChildren(opt('',c=>c.choose),...items);control.disabled=!items.length;};
 const endpointKey=x=>JSON.stringify([x.id,x.stem,x.branch]);const endpointLabel=(x,l)=>{const [pos,axis,slot]=x.id.split('/'),copy=namedMechanismsCopy[l];return namingJointWitnessCopy[l][pos]+' · '+copy[axis==='stem'?'visible':slot]+' '+namingSignToken(x.stem,l,'stem')+(x.branch?' ('+namingSignToken(x.branch,l,'branch')+')':'');};
 function appendNamingBottleneck(block,v,selectedChannel){
  const b=v.bottlenecks;if(!b)return;
  const scenarios=[];
  if(b.explicitMaximum.deficit)scenarios.push(['explicitMaximum',b.explicitMaximum]);
  if(JSON.stringify(b.includingUnresolved)!==JSON.stringify(b.explicitMaximum))scenarios.push(['includingUnresolved',b.includingUnresolved]);
  if(v.explicitRange.minimum<v.explicitRange.maximum&&b.minimumAssignment.deficit)scenarios.push(['minimumAssignment',b.minimumAssignment]);
  if(!scenarios.length)return;
  const bt=(tag,fn,cls)=>localizedNamingNote(tag,l=>fn(namingBottleneckCopy[l],l),cls);
  const region=el('section');region.className='naming-bottleneck';region.dataset.namingBottleneck='';
  region.append(bt('h6',c=>c.title),bt('p',c=>c.note,'marker-lens'));
  for(const [key,data] of scenarios){
   const group=el('div');group.className='naming-bottleneck-scenario';group.dataset.namingBottleneckScope=key;group.dataset.deficit=String(data.deficit);
   group.append(bt('strong',c=>c[key]));
   if(!data.deficit)group.append(bt('p',c=>c.noShortage,'marker-lens'));
   for(const g of data.bottlenecks){
    const item=el('div');item.className='naming-bottleneck-group';item.dataset.namingBottleneckPhase=String(g.phaseMask);item.dataset.needed=String(g.needed);item.dataset.available=String(g.available);item.dataset.missing=String(g.missing);
    const heading=bt('strong',(c,l)=>phases.filter((_,i)=>g.phaseMask&(1<<i)).map(p=>localNamingPhase(p,l)).join(' · '), 'naming-bottleneck-phases');
    const counts=el('dl');counts.className='naming-bottleneck-counts';
    for(const [label,value] of [['needed',g.needed],['available',g.available],['missing',g.missing]]){const cell=el('div'),n=el('dd');n.textContent=String(value);cell.append(bt('dt',c=>c[label]),n);counts.append(cell);}
    const sites=bt('p',(c,l)=>c.sites+': '+g.witnesses.map(w=>{const [id,stem,branch]=JSON.parse(w.id);return endpointLabel({id,stem,branch},l)}).join(' · '),'marker-lens');
    const entries=bt('p',(c,l)=>c.entries+': '+(g.occurrences.length?g.occurrences.map(o=>c[selectedChannel]+' '+(o.index+1)+(o.unresolved?' ('+c.unresolved+')':'')).join(' · '):c.none),'marker-lens');
    item.append(heading,counts,sites,entries);group.append(item);
   }
   region.append(group);
  }
  block.append(region);
 }
 const availabilityMessage=(state,c,l)=>namingAvailabilityCopy[l][({'neutral-only':'neutral','unsupported-only':'unsupported','omitted-only':'omitted','meaning-not-entered':'meaning','mixed-no-phase':'mixed'})[state.status]??'mixed'];
 const chartText=(chart,l)=>['year','month','day','hour'].map(p=>namingJointWitnessCopy[l][p]+' '+namingPillarToken(chart[p],l)).join(' / ');
 function render(){body.replaceChildren();rows=[];active=prepareNamingStructuralConjunction(basis,review,channel.value);const availability=namingChannelAvailability(review,channel.value);
  if(active.status!=='prepared-naming-structural-conjunction'){body.append(t('p',(c,l)=>active.reason==='no-comparable-symbolic-evidence'||availability.status!=='comparable'&&active.reason==='invalid-name-evidence'?availabilityMessage(availability,c,l):c.noBasis,'marker-lens'));return;}
  picker=prepareNamingStructuralPicker(active);if(picker.status!=='prepared-naming-structural-picker'||!picker.mechanisms.length){body.append(t('p',c=>c.noPath,'marker-lens'));return;}
  const controls=el('div'),actions=el('div'),out=el('div');actions.className='naming-conjunction-actions';out.dataset.namingConjunctionResult='';out.setAttribute('role','status');const add=button('add'),remove=button('remove'),run=button('run');add.dataset.namingConjunctionAdd='';remove.dataset.namingConjunctionRemove='';run.dataset.namingConjunctionRun='';actions.append(add,remove,run);body.append(controls,actions,out);
  const reset=()=>{out.replaceChildren();delete out.dataset.status;delete out.dataset.jointCandidates;delete out.dataset.distinctCandidates;delete out.dataset.distinctUpper;delete out.dataset.distinctEvery;add.disabled=rows.length>=6;remove.disabled=rows.length<=2;};
  function appendRow(){const i=rows.length,row=el('fieldset');row.className='naming-conjunction-grid';row.dataset.namingConjunctionCondition=String(i);row.append(t('legend',c=>c.condition+' '+(i+1)));const mechanism=el('select'),day=el('select'),source=el('select'),target=el('select'),side=el('select');mechanism.dataset.namingConjunctionMechanism='';day.dataset.namingConjunctionDay='';source.dataset.namingConjunctionSource='';target.dataset.namingConjunctionTarget='';side.dataset.namingConjunctionSide='';
   populate(mechanism,picker.mechanisms.map(m=>opt(m,(c,l)=>namedMechanismsCopy[l].mechanisms[namingConjunctionMechanisms.indexOf(m)])));populate(day,[]);populate(source,[]);populate(target,[]);for(const key of ['both','from','to'])side.append(opt(key,c=>c[key]));
   let sources=new Map();
   function chooseMechanism(){const found=mechanism.value?picker.choose({mechanism:mechanism.value}):null;populate(day,found?.status==='checked'?found.referenceDays.map(k=>opt(k,(c,l)=>namingSignToken(k,l,'stem'))):[]);populate(source,[]);populate(target,[]);sources=new Map();reset();}
   function chooseDay(){const found=day.value?picker.choose({mechanism:mechanism.value,day:day.value}):null;sources=new Map(found?.status==='checked'?found.sources.map(x=>[endpointKey(x),x]):[]);populate(source,[...sources].map(([key,x])=>opt(key,(c,l)=>endpointLabel(x,l))));populate(target,[]);reset();}
   function chooseSource(){const from=sources.get(source.value),found=from?picker.choose({mechanism:mechanism.value,day:day.value,from}):null;populate(target,found?.status==='checked'?found.targets.map(x=>opt(x.key,(c,l)=>endpointLabel(x.target,l))):[]);reset();}
   mechanism.addEventListener('change',chooseMechanism);day.addEventListener('change',chooseDay);source.addEventListener('change',chooseSource);target.addEventListener('change',reset);side.addEventListener('change',reset);
   row.append(label('mechanism',mechanism),label('day',day),label('source',source),label('target',target),label('side',side));controls.append(row);rows.push({row,target,side});reset();
  }
  add.addEventListener('click',()=>{if(rows.length<6)appendRow();});remove.addEventListener('click',()=>{if(rows.length>2){rows.pop().row.remove();reset();}});
  run.addEventListener('click',()=>{reset();const req=rows.map(x=>({path:x.target.value,side:x.side.value}));if(req.some(x=>!x.path)||new Set(req.map(x=>JSON.stringify([x.path,x.side]))).size!==req.length){out.append(t('p',c=>c.invalid,'marker-lens'));return;}const r=queryNamingStructuralConjunction(active,req);out.dataset.status=r.status;if(r.status==='withheld'){out.append(t('p',c=>c.invalid,'marker-lens'));return;}
   const passing=r.rows.filter(x=>x.supporting.length).length;out.dataset.jointCandidates=String(passing);out.append(t('p',c=>c.states[r.status],'marker-lens'),t('p',c=>c.found+': '+passing+' / '+active.cases.length),t('p',c=>c.countNote,'marker-lens'));if(active.unresolved)out.append(t('p',c=>c.unresolved,'marker-lens'));
   const coverage=r.distinctOccurrenceCoverage,dt=(tag,fn,cls)=>localizedNamingNote(tag,l=>fn(distinctNamingCopy[l],l),cls);
   out.dataset.distinctCandidates=String(coverage.confirmedCandidates);out.dataset.distinctUpper=String(coverage.possibleCandidatesIncludingUnknown);out.dataset.distinctEvery=String(coverage.allExplicitHypothesesCandidates);
   const distinctSummary=el('section');distinctSummary.className='naming-distinct-occurrence-summary';distinctSummary.append(dt('h5',c=>c.title),dt('p',c=>c.found+': '+coverage.confirmedCandidates+' / '+active.cases.length),dt('p',c=>c.every+': '+coverage.allExplicitHypothesesCandidates+' / '+active.cases.length),dt('p',c=>c.note,'marker-lens'));
   if(coverage.possibleCandidatesIncludingUnknown>coverage.confirmedCandidates)distinctSummary.append(dt('p',c=>c.upper+': '+(coverage.possibleCandidatesIncludingUnknown-coverage.confirmedCandidates),'marker-lens'));out.append(distinctSummary);

   if(r.minimalConflicts.length){out.append(t('h5',c=>c.conflicts));const list=el('ul');for(const group of r.minimalConflicts){const li=t('li',c=>group.map(i=>c.condition+' '+(i+1)).join(' + '));li.dataset.namingConjunctionConflict=group.map(i=>i+1).join(',');list.append(li);}out.append(list);}
   const details=el('details');details.className='tg-trace';details.append(t('summary',c=>c.details));details.addEventListener('toggle',()=>{if(!details.open||details.dataset.rendered)return;details.dataset.rendered='true';for(const row of r.rows){const c=active.cases.find(x=>x.basis===row.basis),block=el('section');block.dataset.namingConjunctionCandidate=row.basis;block.dataset.physicalAll=String(row.physicalAll);block.dataset.supporting=String(row.supporting.length);block.append(t('strong',(copy,l)=>chartText(c.chart,l)),t('p',copy=>row.physicalAll?copy.physical:copy.missing,'marker-lens'));const statuses=t('p',copy=>row.individual.map((yes,i)=>copy.condition+' '+(i+1)+': '+copy[yes?'observed':'notObserved']).join(' · '),'marker-lens');block.append(statuses);if(row.supporting.length)block.append(t('p',(copy,l)=>copy.joint+': '+row.supporting.map(m=>phases.filter((_,i)=>m&(1<<i)).map(p=>localNamingPhase(p,l)).join(' / ')).join('; '),'marker-lens'));if(row.physicalAll){const v=row.distinct;block.dataset.distinctStatus=v.status;block.dataset.distinctMatched=String(v.confirmed);block.dataset.distinctRequired=String(v.required);block.dataset.distinctUpper=String(v.upper);block.dataset.distinctMinimum=String(v.explicitRange.minimum);block.dataset.distinctMaximum=String(v.explicitRange.maximum);block.append(dt('p',copy=>copy.states[v.status]+' '+copy.matched+': '+v.confirmed+' / '+v.required,'marker-lens'),dt('p',copy=>copy.range+': '+v.explicitRange.minimum+'–'+v.explicitRange.maximum+' / '+v.required,'marker-lens'));if(v.explicitRange.minimum!==v.explicitRange.maximum){const examples=el('ul');examples.className='naming-distinct-assignment';for(const [label,arr] of [['weak',v.explicitRange.minimumAssignment],['strong',v.explicitRange.maximumAssignment]]){examples.append(dt('li',(c,l)=>c[label]+': '+arr.filter(x=>x.phaseMask!==0).map(x=>c[channel.value]+' '+(x.occurrence+1)+' ('+localNamingPhase(phases[Math.log2(x.phaseMask)],l)+')').join(' · ')));}block.append(examples);}if(v.upper>v.confirmed)block.append(dt('p',copy=>copy.possible+': '+v.upper+' / '+v.required,'marker-lens'));appendNamingBottleneck(block,v,channel.value);if(v.assignment.length){block.append(dt('p',c=>c.assignment,'marker-lens'));const list=el('ul');list.className='naming-distinct-assignment';for(const match of v.assignment){const [id,stem,branch]=JSON.parse(match.witness);list.append(dt('li',(c,l)=>endpointLabel({id,stem,branch},l)+' · '+c[channel.value]+' '+(match.occurrence+1)+' ('+localNamingPhase(phases[Math.log2(match.phaseMask)],l)+')'));}block.append(list);}}details.append(block);}});out.append(details);
  });appendRow();appendRow();
 }
 d.addEventListener('toggle',()=>{if(d.open&&!body.childElementCount)render();});channel.addEventListener('change',render);return d;
}

function showNamingBalanceContext(view,parts,alternate=false,grounding=null,groupContext=null,structuralBasis=null,structuralReview=null){
 if(!view)return null;
 const t=(tag,fn,cls)=>localizedNamingNote(tag,l=>fn(namingBalanceCopy[l],l),cls);
 const panel=el('details');panel.className='tg-trace';panel.dataset.namingBalanceContext=alternate?'alternate':'primary';
 panel.append(t('summary',c=>alternate?c.alternate:c.title),t('p',c=>c.note,'marker-lens'));
 const title=(p,l)=>namingJointWitnessCopy[l][p];
 const chartLabel=(chart,l)=>['year','month','day','hour'].map(p=>title(p,l)+' '+namingPillarToken(chart[p],l)).join(' / ');
 const render=(data,physical)=>{
  const section=el('section');section.dataset.namingBalanceAnchor=data.anchor?.stem??'withheld';
  if(!data.anchor){section.append(t('p',c=>c.noAnchor,'marker-lens'));return section;}
  section.append(t('p',(c,l)=>c.anchor+': '+namingSignToken(data.anchor.stem,l,'stem')+' · '+localNamingPhase(data.anchor.phase,l),'marker-lens'));
  for(const key of ['sound','meaning']){
   const channel=data[key];if(!channel?.routes||key==='meaning'&&!channel.occurrences.some(o=>o.status==='declared')){if(key==='meaning'&&!alternate)section.append(t('p',c=>c.noMeaning,'marker-lens'));continue;}
   if(key==='sound'&&!channel.occurrences.some(o=>o.options.length)){section.append(t('p',c=>c.noSound,'marker-lens'));continue;}
   const group=el('section');group.dataset.namingBalanceChannel=key;
   group.append(t('h4',c=>c[key]));
   // Keep the role summaries compact; exact physical and hypothetical name
   // witnesses are exposed only within the corresponding route.
   for(const route of channel.routes){
    const detail=el('details');detail.className='tg-trace';detail.dataset.namingBalanceRoute=route.id;detail.dataset.natalState=route.natalState;
    detail.append(t('summary',c=>c.paths[route.id]+' · '+c.natalState[route.natalState]));
    const states=el('ul');
    for(const [scope,g] of Object.entries(route.groups)){
     const li=t('li',c=>c.groups[scope]+': '+c.state[g.state]);li.dataset.namingBalanceSource=scope;li.dataset.state=g.state;states.append(li);
    }
    detail.append(states);
    for(const side of ['from','to']){
     const family=route[side+'Family'],known=route.natalWitnesses[side],name=route.nameOptions[side];
     const line=t('p',c=>c.natal+' · '+c.family[family]+': ','marker-lens');
     if(!known.length)line.append(t('span',c=>route.natalFamilyStates[side]==='withheld'?c.unknown:c.none));
     known.forEach((id,i)=>{
      const w=data.natalBasis.witnesses[id];if(i)line.append('; ');
      const token=t('span',(c,l)=>title(w.position,l)+' '+c[w.slot]+' '+namingSignToken(w.stem,l,'stem')+(w.branch?' ('+namingSignToken(w.branch,l,'branch')+')':''));
      token.dataset.namingBalanceNatalWitness=id;line.append(token);
     });detail.append(line);
     const nameLine=t('p',c=>c.name+' · '+c.family[family]+': ','marker-lens');
     if(!name.length)nameLine.append(t('span',c=>channel.unresolved.length?c.unknown:c.none));
     for(const [i,index] of name.entries()){
      const occurrence=channel.occurrences[index];
      const option=occurrence.options.find(p=>p.family===family);
      const text=t('span',(c,l)=>(parts[occurrence.part]?.label??'')+(Number.isInteger(occurrence.syllable)?' #'+(occurrence.syllable+1)+(occurrence.symbol?' /'+occurrence.symbol+'/':''):'')+' · '+localNamingPhase(option.phase,l));
      if(i)nameLine.append('; ');text.dataset.namingBalanceNameWitness=String(index);nameLine.append(text);
     }
     detail.append(nameLine);
    }
    const ids=[...new Set([...route.natalWitnesses.from,...route.natalWitnesses.to])];
    if(physical?.status==='compared'&&ids.length&&ids.every(id=>physical.groundedWitnesses[id])){
     const box=el('details');box.className='tg-trace';box.dataset.namingPhysicalRoots='';const tr=(tag,fn,cls)=>localizedNamingNote(tag,l=>fn(namingGroundingCopy[l],l),cls);
     box.append(tr('summary',c=>c.title));
     // Render the witnesses only when a reader opens this route's physical details.
     const list=el('ul');box.append(list);box.addEventListener('toggle',()=>{
      if(!box.open||list.childNodes.length)return;
      const labels={'exact-stem-root':'root','same-phase-root':'phase','same-phase-branch':'branch','resource-support':'support','exact-stem-exposure':'exposure','same-phase-exposure':'phase'};
      const describe=(id,c,l)=>{const w=physical.physicalWitnesses[id];if(!w)return c.withheld;
       const slot=w.axis==='stem'?'stem':w.axis==='branch'?'branchSlot':id.split('/').at(-1);
       return title(w.position,l)+' '+c[slot]+' '+namingSignToken(w.stem??w.branch,l,w.axis==='branch'?'branch':'stem');
      };
      list.append(tr('li',c=>c.note,'marker-lens'));
      for(const id of ids){
       const w=physical.groundedWitnesses[id],li=el('li');li.dataset.namingPhysicalWitness=id;
       li.append(tr('strong',(c,l)=>describe(w.physicalId,c,l)));
       const links=el('ul');
       const append=(target,kind,position)=>{if(kind==='no-match')return;
        const row=tr('li',(c,l)=>kind==='withheld'?title(position,l)+' · '+c.withheld:describe(target,c,l)+' · '+c[labels[kind]]);
        row.dataset.namingPhysicalTarget=target??position;row.dataset.kind=kind;links.append(row);
       };
       if(w.axis==='stem')for(const g of w.byBranch){
        if(g.branchKind==='withheld')append(null,'withheld',g.position);
        else{append(g.branch,g.branchKind,g.position);if(g.hidden===null)append(null,'withheld',g.position);else for(const h of g.hidden)append(h.id,h.kind,g.position);}
       }else for(const g of w.visible)append(g.id,g.kind,g.position);
       if(!links.childNodes.length)links.append(tr('li',c=>c.none));li.append(links);list.append(li);
      }
     });detail.append(box);
    }
    const flow=key==='sound'?data.soundFlow?.routes.find(r=>r.id===route.id):null;
    if(flow){
     const line=el('ul');line.dataset.namingBalanceJoint='';line.append(t('li',c=>c.flows));
     for(const [which,value] of [['forward',flow.withForwardEdge],['all',flow.allEdgesForward]]){
      const item=t('li',c=>c[which]+': '+c.joint[value.status]);item.dataset.namingBalanceFlow=which;item.dataset.status=value.status;line.append(item);
     }
     detail.append(line);
    }
    group.append(detail);
   }
   section.append(group);
  }
  return section;
 };
 panel.append(render(view.confirmed,grounding?.confirmed));
 const group=showNamingGroupContext(groupContext,groupContext?.confirmed,parts);if(group)panel.append(group);
 const named=showNamingNamedPaths(structuralBasis,structuralReview,null,alternate);if(named)panel.append(named);
 const conjunction=showNamingStructuralConjunction(structuralBasis,structuralReview,alternate);if(conjunction)panel.append(conjunction);
 if(view.candidates?.totalCases){
  const candidate=el('details');candidate.className='tg-trace';candidate.dataset.namingBalanceCandidates=String(view.candidates.totalCases);
  candidate.append(t('summary',c=>c.candidates(view.candidates.totalCases)),t('p',c=>c.candidateNote,'marker-lens'));
  const label=el('label'),prompt=t('span',c=>c.choose),select=el('select'),blank=t('option',c=>c.blank);
  select.dataset.namingBalanceCandidateSelect='';blank.value='';select.append(blank);
  for(const [index,row] of view.candidates.cases.entries()){
   const option=t('option',(_,l)=>chartLabel(row.chart,l));option.value=String(index);select.append(option);
  }
  label.append(prompt,select);candidate.append(label);
  const picked=el('div');picked.dataset.namingBalanceCandidateResult='';candidate.append(picked);
  select.addEventListener('change',()=>{picked.replaceChildren();if(select.value==='')return;const row=namingBalanceCandidateAt(view.candidates,Number(select.value));if(!row)return;picked.append(t('p',(_,l)=>chartLabel(row.chart,l),'marker-lens'),render(row,grounding?.candidates?.status==='compared'?grounding.candidates.cases[Number(select.value)]:null));const selected=namingGroupCandidateByChart(groupContext,row.chart),group=showNamingGroupContext(groupContext,selected?.basis,parts,row.chart);if(group)picked.append(group);const named=showNamingNamedPaths(structuralBasis,structuralReview,row.chart,alternate);if(named)picked.append(named);});
  panel.append(candidate);
 }
 return panel;
}
const newSoundMapNote=localizedNamingNote('p',l=>({
 en:'In this experimental map, /f/ and /v/ join the labial sounds linked to Earth; /ʃ/ and /ʒ/ join the sibilants linked to Metal. These are new symbolic associations, not established rules of English pronunciation.',
 ko:'이번 실험에서는 순치음 /f/, /v/를 입술소리와 함께 토에, 치경후 마찰음 /ʃ/, /ʒ/를 금에 연결합니다. 영어 발음에 대한 확립된 작명 규칙이 아니라 새로운 상징적 대응입니다.',
 ja:'今回の試験では唇歯音 /f/・/v/ を唇音とともに土に、後部歯茎摩擦音 /ʃ/・/ʒ/ を金に対応づけます。英語の命名における確立した規則ではなく、新しい象徴的な対応です。'
})[l],'marker-lens');
newSoundMapNote.dataset.namingArticulationExtension='';
soundGuide.insertBefore(newSoundMapNote,dictionary);
const affricateWorkedExample=localizedNamingNote('p',l=>({
 en:'Example: Charlie Bell. Declare /tʃ/ and /l/ for Charlie, and /b/ for Bell. Assuming Fire for the first sound gives Fire–Fire within Charlie; assuming Metal gives Fire restraining Metal in the opposite direction. The link to Bell remains Fire generating Earth. Neither assumption is a confirmed name phase.',
 ko:'예시: 찰리 벨(Charlie Bell). 찰리는 /tʃ/, /l/, 벨은 /b/를 입력합니다. 첫소리를 화로 가정하면 찰리의 두 음절은 같은 오행이고, 금으로 가정하면 둘째 음절의 화가 첫째 음절의 금을 극합니다. 두 가정 모두 성으로 이어지는 화생토의 흐름은 같습니다. 어느 가정도 확정된 오행이 아닙니다.',
 ja:'例：チャーリー・ベル（Charlie Bell）。チャーリーは /tʃ/・/l/、ベルは /b/ と入力します。最初の音を火と仮定すると二つの音節は同じ五行に、金と仮定すると二つ目の火が最初の金を剋します。どちらも姓につながる火生土は変わりません。いずれも確定した五行ではありません。'
})[l],'marker-lens');
affricateWorkedExample.dataset.namingAffricateWorkedExample='';
soundGuide.insertBefore(affricateWorkedExample,dictionary);
const jointAffricateExample=localizedNamingNote('p',l=>({
 en:'Compare Ben Charles Bell (/b/, /tʃ/, /b/) with Ben Charles Hill (the last onset is /h/). For Bell, both neighboring links are generation, but one always runs against the spoken order. For Hill, the Metal assumption allows Earth → Metal → Water in spoken order. This compares consistent possibilities; it does not rank names.',
 ko:'벤 찰스 벨(Ben Charles Bell)의 /b/, /tʃ/, /b/와 마지막 발음만 /h/로 바꾼 벤 찰스 힐(Ben Charles Hill)을 비교해 보세요. 벨은 어느 가정을 택해도 두 관계가 상생이지만 하나는 발음 순서의 반대 방향입니다. 힐은 금을 가정하면 토생금·금생수로 이어집니다. 이름의 우열이 아니라 가능한 오행의 흐름을 비교하는 예시입니다.',
 ja:'ベン・チャールズ・ベル（Ben Charles Bell：/b/・/tʃ/・/b/）と、最後の音だけを /h/ にしたベン・チャールズ・ヒルを比べます。ベルはどちらの仮定でも二つとも相生ですが、一方は発音順と逆向きです。ヒルで金を仮定すると、土生金・金生水が発音順に続きます。名前の優劣ではなく、成り立ち得る五行の流れを比べる例です。'
})[l],'marker-lens');
jointAffricateExample.dataset.namingJointAffricateWorkedExample='';
soundGuide.insertBefore(jointAffricateExample,dictionary);
const namingBalanceWorkedExample=localizedNamingNote('p',l=>({
 en:'For a birth chart with a Sin (辛) Day Stem, try Charles Hugh Stone (/tʃ/, /h/, /s/) and Charles Ben Stone (/tʃ/, /b/, /s/). In the former, a role combination and a forward pair can each occur under different hypotheses, but not together; the latter admits a single whole-pronunciation hypothesis for both. This is a conditional calculation, not a name recommendation.',
 ko:'일간이 신(辛)인 예시 명식에서 찰스 휴 스톤(/tʃ/, /h/, /s/)과 찰스 벤 스톤(/tʃ/, /b/, /s/)을 비교해 보세요. 앞의 이름은 관성·비겁 관계와 발음 순서의 상생이 서로 다른 가정에서 각각 성립하지만 동시에 성립하지 않습니다. 뒤의 이름은 하나의 발음 가정에서 두 조건이 함께 성립할 수 있습니다. 특정 이름을 추천하는 예시는 아닙니다.',
 ja:'日干が辛のサンプル命式で、チャールズ・ヒュー・ストーン（/tʃ/・/h/・/s/）とチャールズ・ベン・ストーン（/tʃ/・/b/・/s/）を比べます。前者は官星・比劫の関係と発音順の相生が別々の仮定で成立しますが、同時には成立しません。後者は名前全体の一つの仮定で両方が成立し得ます。特定の名前を勧める例ではありません。'
})[l],'marker-lens');
namingBalanceWorkedExample.dataset.namingBalanceWorkedExample='';
soundGuide.insertBefore(namingBalanceWorkedExample,dictionary);


function namingRelationWithMeaning(sound,meaning,relation,lang){
 const a=localNamingPhase(sound,lang),b=localNamingPhase(meaning,lang);
 if(lang==='ko'){
  const named=(who,phase)=>who+'의 '+phase;
  const subject=(who,phase)=>named(who,phase)+(['목','금'].includes(phase)?'이':'가');
  const object=(who,phase)=>named(who,phase)+(['목','금'].includes(phase)?'을':'를');
  if(relation==='same-phase')return '발음과 뜻이 모두 '+b+'에 해당합니다.';
  const reverse=relation.startsWith('reverse-');
  return (reverse?subject('뜻',b)+' '+object('발음',a):subject('발음',a)+' '+object('뜻',b))+(relation.endsWith('generation')?' 생합니다.':' 극합니다.');
 }
 if(lang==='ja'){
  if(relation==='same-phase')return '発音と意味は、ともに'+b+'です。';
  const reverse=relation.startsWith('reverse-');
  return (reverse?'意味の'+b+'は発音の'+a:'発音の'+a+'は意味の'+b)+(relation.endsWith('generation')?'を生じます。':'を剋します。');
 }
 if(relation==='same-phase')return 'The sound and meaning both map to '+b+'.';
 const reverse=relation.startsWith('reverse-');
 return (reverse?'The meaning’s '+b:'The sound’s '+a)+(relation.endsWith('generation')?' generates ':' restrains ')+(reverse?'the sound’s '+a:'the meaning’s '+b)+'.';
}
function showWholePartPronunciationPairs(view,parts,alternateRows){
 const rows=namingWholePartPronunciationPairs(view,alternateRows);
 if(!rows.length)return null;
 const copy={
  en:{title:'Compare both pronunciations and the meaning on one chart',note:'Each row applies both pronunciations and the chosen meaning to the same possible birth charts. These counts are not odds.',
   equal:'The totals match, but not always on the same chart.',visible:'All visible','hidden-included':'Includes hidden stems',missing:'A phase was not found',count:n=>n+(n===1?' chart':' charts'),example:'See the phase evidence in one chart'},
  ko:{title:'같은 명식에서 두 발음과 뜻 비교하기',note:'각 명식에 두 발음과 같은 뜻을 적용한 뒤 결과를 비교합니다. 개수는 확률이 아닙니다.',
   equal:'전체 개수는 같지만, 두 발음이 같은 명식에서 늘 같은 결과를 보이는 것은 아닙니다.',visible:'천간·지지에 모두 있음','hidden-included':'일부는 지장간에만 있음',missing:'일부 오행이 없음',count:n=>'명식 '+n+'가지',example:'이 유형의 명식과 오행 근거 보기'},
  ja:{title:'同じ命式で二つの発音と意味を比べる',note:'それぞれの命式に二つの発音と同じ意味を当てはめて比べます。件数は確率ではありません。',
   equal:'合計は同じでも、同じ命式で二つの発音がいつも一致するわけではありません。',visible:'すべて天干・地支に現れる','hidden-included':'一部は蔵干にのみ現れる',missing:'見つからない五行がある',count:n=>n+'件',example:'この組み合わせの命式と五行の根拠を見る'},
 };
 const panel=el('details');panel.dataset.namingWholePartPronunciationPairs='';panel.className='tg-trace';
 panel.append(localizedNamingNote('summary',l=>copy[l].title),localizedNamingNote('p',l=>copy[l].note,'marker-lens'));
 for(const row of rows){
  const section=el('section');section.dataset.namingWholePartPairPart=String(row.part);section.dataset.equalTotals=String(row.equalTotals);
  const title=el('h4',parts[row.part].label);title.translate=false;section.append(title);
  if(row.equalTotals)section.append(localizedNamingNote('p',l=>copy[l].equal,'marker-lens'));
  const list=el('ul');
  for(const {results,cases,example,examplePhaseEvidence} of row.pairs){
   const item=el('li');item.dataset.namingWholePartPair=results.join('/');item.dataset.caseCount=String(cases);
   item.append(localizedNamingNote('strong',l=>copy[l].count(cases)));
   for(const [index,result] of results.entries()){
    item.append(localizedNamingNote('div',l=>nameReadType(index,l)+(l==='ja'?'：':': ')+copy[l][result]));
   }
   const witness=el('details');
   witness.append(localizedNamingNote('summary',l=>copy[l].example),localizedNamingNote('p',l=>
    ['year','month','day','hour'].map(pos=>namingJointWitnessCopy[l][pos]+' '+namingPillarToken(example[pos],l)).join(l==='ja'?'、':'; ')));
   const phaseEvidence=el('ul');
   for(const [index,evidence] of examplePhaseEvidence.entries()){
    const line=el('li');line.dataset.namingExamplePronunciation=String(index);
    line.append(localizedNamingNote('strong',l=>nameReadType(index,l)+(l==='ja'?'：':': ')));
    evidence.forEach(({phase,status},i)=>{
     const token=localizedNamingNote('span',l=>{
      const labels=namingJointWitnessCopy[l];
      const key={visible:'visible','hidden-only':'hiddenOnly','not-found':'notFound'}[status];
      return (i?(l==='ja'?'・':' · '):'')+labels[phase]+(l==='ja'?'：':': ')+labels[key];
     });
     token.dataset.namingExamplePhase=phase;token.dataset.namingExampleStatus=status;
     line.append(token);
    });
    phaseEvidence.append(line);
   }
   witness.append(phaseEvidence);
   item.append(witness);list.append(item);
  }
  section.append(list);panel.append(section);
 }
 return panel;
}

function showWholeNamePronunciationPairs(view,alternateRows){
 const data=namingWholeNamePronunciationPairs(view,alternateRows);
 if(!data)return null;
 const copy={
  en:{title:'Compare both pronunciations of the whole name',note:'For each possible birth chart, keep the chosen meanings the same and check both pronunciations across all name parts. These counts are not probabilities.',
   equal:'Both pronunciations have the same totals, but the same evidence is not always found in the same chart.',visible:'All name phases appear in the visible chart','hidden-included':'Some phases only in hidden stems',missing:'At least one phase not found',count:n=>n+(n===1?' chart':' charts'),example:'See this type of chart'},
  ko:{title:'이름 전체의 두 발음 비교',note:'명식 후보마다 각 이름 부분의 뜻은 그대로 두고, 두 발음을 각각 적용합니다. 명식 후보의 개수는 확률이 아닙니다.',
   equal:'두 발음의 전체 개수는 같지만, 같은 명식에서 확인되는 근거는 다를 수 있습니다.',visible:'이름에 해당하는 오행이 모두 천간·지지에 있음','hidden-included':'일부 오행은 지장간에만 있음',missing:'일부 오행을 찾지 못함',count:n=>'명식 후보 '+n+'개',example:'이 유형의 명식 보기'},
  ja:{title:'名前全体の二つの発音を比べる',note:'命式候補ごとに、名前の各部分に選んだ意味を変えずに二つの発音を照合します。命式の件数は確率ではありません。',
   equal:'合計は同じでも、同じ命式で確認できる根拠が異なる場合があります。',visible:'名前に対応する五行はすべて天干・地支に現れる','hidden-included':'一部は蔵干にのみ現れる',missing:'見つからない五行がある',count:n=>'命式候補'+n+'件',example:'この組み合わせの命式を見る'},
 };
 const panel=el('details');panel.dataset.namingWholeNamePronunciationPairs='';panel.className='tg-trace';
 panel.dataset.caseTotal=String(data.totalCases);panel.dataset.equalTotals=String(data.equalTotals);
 panel.append(localizedNamingNote('summary',l=>copy[l].title),localizedNamingNote('p',l=>copy[l].note,'marker-lens'));
 if(data.hiddenContrastWithSameSummaries){
  const note=localizedNamingNote('p',l=>({
   en:'Every chart gives both pronunciations the same summary, but some charts show different phases in hidden stems only. The difference is in the evidence, not a better or worse reading.',
   ko:'모든 명식 후보에서 두 발음의 요약은 같습니다. 다만 일부 후보에서는 발음에 따라 지장간에만 있는 오행이 다릅니다. 발음의 우열을 뜻하지는 않습니다.',
   ja:'どの命式候補でも二つの発音の判定は同じです。ただし、蔵干にだけ現れる五行が発音によって異なる候補があります。発音の優劣を示すものではありません。',
  })[l],'marker-lens');
  note.dataset.namingHiddenContrastSameSummaries='';panel.append(note);
 }else if(data.equalTotals)panel.append(localizedNamingNote('p',l=>copy[l].equal,'marker-lens'));
 if(data.missingContrastWithSameSummaries){
  const note=localizedNamingNote('p',l=>({
   en:'The summaries agree on every chart. Where both pronunciations lack evidence, the missing phases can differ.',
   ko:'모든 명식 후보에서 두 발음의 요약은 같습니다. 다만 두 발음 모두 오행이 빠진 경우에도, 빠진 오행은 서로 다를 수 있습니다.',
   ja:'どの命式候補でも二つの発音の判定は同じですが、両方に不足がある場合でも、見つからない五行は異なることがあります。',
  })[l],'marker-lens');
  note.dataset.namingMissingContrastSameSummaries='';panel.append(note);
 }
 if(data.partVisibilityContrast){
  const {splitSide,jointSide,jointVisible}=data.partVisibilityContrast;
  const note=localizedNamingNote('p',l=>{
   const split=nameReadType(splitSide,l),joint=nameReadType(jointSide,l);
   if(l==='ko')return split+'에서는 이름의 각 부분에 필요한 오행이 천간·지지에 드러나는 후보가 각각 있지만, 이름 전체의 오행이 한 명식에 모두 드러나는 후보는 없습니다. '+joint+'에서는 '+data.totalCases+'가지 중 '+jointVisible+'가지에서 이름 전체의 오행이 천간·지지에 드러납니다. 발음의 우열을 뜻하지는 않습니다.';
   if(l==='ja')return split+'では、名前の各部分に必要な五行が天干・地支に現れる候補はそれぞれありますが、名前全体の五行が一つの命式にそろう候補はありません。'+joint+'では'+data.totalCases+'件中'+jointVisible+'件で名前全体の五行が天干・地支にそろいます。発音の優劣を示すものではありません。';
   return 'For the '+split.toLowerCase()+', each name part has a visible match somewhere, but none of the charts shows all parts together in visible signs. For the '+joint.toLowerCase()+', the whole name is visible in '+jointVisible+' of '+data.totalCases+' charts. This does not rank the pronunciations.';
  },'marker-lens');
  note.dataset.namingWholeNamePartVisibility='split-versus-joint';
  note.dataset.splitSide=String(splitSide);note.dataset.jointSide=String(jointSide);
  note.dataset.jointVisible=String(jointVisible);note.dataset.totalCases=String(data.totalCases);
  panel.append(note);
 }
 const list=el('ul');
 for(const {results,cases,example,examplePhaseEvidence,hiddenPatterns,missingPatterns} of data.pairs){
  const item=el('li');item.dataset.namingWholeNamePair=results.join('/');item.dataset.caseCount=String(cases);
  item.append(localizedNamingNote('strong',l=>copy[l].count(cases)));
  for(const [side,result] of results.entries())
   item.append(localizedNamingNote('div',l=>nameReadType(side,l)+(l==='ja'?'：':': ')+copy[l][result]));
  if(hiddenPatterns){
   const different=el('details');different.dataset.namingWholeNameHiddenPatterns='';
   different.append(localizedNamingNote('summary',l=>(hiddenPatterns.length===1?{
    en:'Compare phases found only in hidden stems',
    ko:'지장간에만 있는 오행 비교',
    ja:'蔵干だけに現れる五行を比較',
   }:{
    en:'Which phases appear only in hidden stems?',
    ko:'지장간에만 있는 오행은 명식마다 어떻게 다른가요?',
    ja:'蔵干にしか現れない五行は命式ごとにどう違いますか？',
   })[l]));
   const patterns=el('ul');
   for(const {bySide,cases:count} of hiddenPatterns){
    const line=el('li');line.dataset.namingHiddenPattern=bySide.map(x=>x.join('+')).join('/');
    line.dataset.caseCount=String(count);
    line.append(localizedNamingNote('strong',l=>copy[l].count(count)));
    for(const [side,phases] of bySide.entries())line.append(localizedNamingNote('div',l=>
     nameReadType(side,l)+(l==='ja'?'：':': ')+phases.map(phase=>namingJointWitnessCopy[l][phase]).join(l==='ja'?'・':', ')));
    patterns.append(line);
   }
   different.append(patterns);item.append(different);
  }
  if(missingPatterns){
   const different=el('details');different.dataset.namingWholeNameMissingPatterns='';
   different.append(localizedNamingNote('summary',l=>({
    en:'Which phases are missing in the same chart?',ko:'같은 명식에서 빠진 오행 비교',ja:'同じ命式で見つからない五行を比べる',
   })[l]));
   const patterns=el('ul');
   for(const {bySide,cases:count} of missingPatterns){
    const line=el('li');line.dataset.namingMissingPattern=bySide.map(x=>x.join('+')).join('/');
    line.dataset.caseCount=String(count);
    line.append(localizedNamingNote('strong',l=>copy[l].count(count)));
    for(const [side,phases] of bySide.entries())line.append(localizedNamingNote('div',l=>
     nameReadType(side,l)+(l==='ja'?'：':': ')+phases.map(phase=>namingJointWitnessCopy[l][phase]).join(l==='ja'?'・':', ')));
    patterns.append(line);
   }
   different.append(patterns);item.append(different);
  }
  const sample=el('details');sample.dataset.wholeNameExampleHour=example.hour;
  sample.append(localizedNamingNote('summary',l=>copy[l].example),localizedNamingNote('p',l=>
   ['year','month','day','hour'].map(pos=>namingJointWitnessCopy[l][pos]+' '+namingPillarToken(example[pos],l)).join(l==='ja'?'、':'; ')));
  const traces=el('ul');
  for(const [side,phases] of examplePhaseEvidence.entries()){
   const row=el('li');row.dataset.wholeNamePronunciation=String(side);
   row.append(localizedNamingNote('strong',l=>nameReadType(side,l)+(l==='ja'?'：':': ')));
   for(const [i,{phase,status}] of phases.entries()){
    const cell=localizedNamingNote('span',l=>{
     const labels=namingJointWitnessCopy[l],key={visible:'visible','hidden-only':'hiddenOnly','not-found':'notFound'}[status];
     return (i?(l==='ja'?'・':' · '):'')+labels[phase]+(l==='ja'?'：':': ')+labels[key];
    });
    cell.dataset.wholeNamePhase=phase;cell.dataset.status=status;row.append(cell);
   }
   traces.append(row);
  }
  sample.append(traces);item.append(sample);list.append(item);
 }
 panel.append(list);return panel;
}

function showPartSoundMeaning(view,parts,alternateRows){
 const rows=namingPartSoundMeaning(view,alternateRows);
 if(!rows.length)return null;
 const panel=details('Where do sound and meaning agree?');panel.dataset.namingPartSoundMeaning='';
 panel.append(el('p','This compares the sounds and your chosen meaning within each name part. It does not decide which pronunciation or name fits better.','marker-lens'));
 const split=namingAcrossNamePartsClockEvidence(view);
 if(split){
  const note=localizedNamingNote('p',l=>{
   const {withHidden,missing,totalCases}=split;
   const hasOther=Array.isArray(alternateRows);
   if(l==='ko')return (hasOther?'첫 번째 발음 기준으로, ':'')+
    '이름의 각 부분은 소리와 뜻의 오행이 천간·지지에 함께 드러나는 명식이 있습니다. 하지만 이름 전체의 오행이 한 명식에 모두 드러나는 경우는 없습니다. '+
    (withHidden?'지장간까지 보면 '+totalCases+'가지 후보 중 '+withHidden+'가지에서 모두 확인됩니다.':'지장간까지 봐도 모든 오행이 확인되는 후보는 없습니다.')+
    (withHidden&&missing?' 나머지 '+missing+'가지에서는 일부 오행이 확인되지 않습니다.':'');
   if(l==='ja')return (hasOther?'最初の発音では、':'')+
    '名前の各部分には、音と意味の五行がともに天干・地支に現れる候補があります。ただし、名前全体の五行が一つの命式ですべて表に現れる候補はありません。'+
    (withHidden?'蔵干も含めると、'+totalCases+'件中'+withHidden+'件ですべて確認できます。':'蔵干を含めても、すべての五行がそろう候補はありません。')+
    (withHidden&&missing?'残りの'+missing+'件では一部の五行が確認できません。':'');
   return (hasOther?'For the first pronunciation, each':'Each')+
    ' name part has a chart where its sound and meaning phases are visible together. No single chart shows all the phases for the whole name in its visible signs. '+
    (withHidden?'Counting hidden stems, all those phases appear in '+withHidden+' of '+totalCases+' possible charts.':'Even with hidden stems, no checked chart contains all those phases.')+
    (withHidden&&missing?' At least one phase is missing in the other '+missing+(missing===1?' chart.':' charts.'):'');
  },'marker-lens');
  note.dataset.namingAcrossPartsClock='split-visible';
  note.dataset.caseTotal=String(split.totalCases);
  note.dataset.caseWithHidden=String(split.withHidden);
  note.dataset.caseMissing=String(split.missing);
  panel.append(note);
 }

 const statuses={
  'same-checked-phase':['The checked sounds share the chosen meaning phase.','확인된 소리의 오행과 입력한 뜻의 오행이 같습니다.','確認した音の五行は、選んだ意味の五行と同じです。'],
  'meaning-and-other-sound-phases':['One checked sound phase matches the meaning, and another differs.','확인된 소리 중 뜻과 같은 오행도 있고 다른 오행도 있습니다.','確認した音には、意味と同じ五行も異なる五行もあります。'],
  'different-checked-phases':['The checked sound phases differ from the chosen meaning phase.','확인된 소리의 오행과 입력한 뜻의 오행이 다릅니다.','確認した音の五行は、選んだ意味の五行と異なります。'],
  'no-classified-sounds':['No sound in this part can be classified from the recorded inputs.','입력된 소리 중 오행을 분류할 수 있는 것이 없습니다.','入力した音には、五行を分類できるものがありません。'],
 };
 const unclassified={ko:{'unsupported-onset':'아직 오행으로 분류하지 않는 첫소리입니다.','missing-onset':'입력한 정보만으로는 첫소리를 확인하기 어렵습니다.'},ja:{'unsupported-onset':'この試験では五行に対応づけていない最初の音です。','missing-onset':'入力された情報だけでは最初の音を確認できません。'}};
 for(const row of rows){
  const section=el('section');section.dataset.namingSoundMeaningPart=row.part;
  const heading=el('h4',parts[row.part].label);heading.translate=false;
  section.append(heading,localizedNamingNote('p',lang=>{
   const phase=localNamingPhase(row.phase,lang);
   return lang==='ko'?'입력한 뜻: '+row.meaning+' ('+phase+')':lang==='ja'?'入力した意味：'+row.meaning+'（'+phase+'）':'Chosen meaning: '+row.meaning+' ('+phase+').';
  },'marker-lens'));
  for(const track of row.channels){
   const block=el('div');block.dataset.namingSoundMeaningTrack=track.kind;block.dataset.namingSoundMeaningStatus=track.status;
   block.append(el('h5',track.kind==='primary'?'Sound':'Other pronunciation'),localizedNamingNote('p',lang=>statuses[track.status][namingLocaleIndex[lang]],'marker-lens'));
   const list=el('ul');
   const syllableLead=(syllables,lang)=>{
    const nums=syllables.map(i=>i+1);
    if(lang==='ko')return nums.map(n=>n===1?'첫째':n===2?'둘째':n+'번째').join('·')+(nums.length===1?' 음절: ':' 음절들: ');
    if(lang==='ja')return '第'+nums.join('・')+'音節：';
    return (nums.length===1?'Syllable ':'Syllables ')+nums.join(', ')+': ';
   };
   for(const {phase,syllables,relation} of track.checked)
    list.append(localizedNamingNote('li',lang=>syllableLead(syllables,lang)+namingRelationWithMeaning(phase,row.phase,relation,lang)));
   for(const item of track.unclassified)list.append(localizedNamingNote('li',lang=>syllableLead([item.syllable],lang)+(
    lang==='en'?'not classified ('+human(item.status)+').':unclassified[lang][item.status]??(lang==='ko'?'이 첫소리의 오행은 분류하지 않았습니다.':'この最初の音は五行に分類していません。'))));
   if(list.childElementCount)block.append(list);
   section.append(block);
  }
  panel.append(section);
 }
 const matches=namingPartClockContrast(view,alternateRows);
 if(matches.length){
  const contrast=details('Can these sound and meaning phases appear together?');
  contrast.dataset.namingPartClockContrast='';
  contrast.append(localizedNamingNote('p',l=>nameWords(l,
   'Each row counts distinct possible charts with that pattern and gives one example. These are not counts of minutes, estimates of birth time, or probabilities.',
   '각 줄에는 같은 조합이 나타나는 명식 후보 수와 그중 한 예를 표시합니다. 출생 시각이나 확률을 추정한 수치가 아닙니다.',
   '各行には、その組み合わせが見られる命式の候補数と、その一例を示します。出生時刻や確率を推定した数値ではありません。'),'marker-lens'));
  const labels={visible:'visible','hidden-only':'hidden stems only','not-found':'not found'};
  for(const comparison of matches){
   const row=el('section');
   row.dataset.namingPartClockTrack=comparison.kind;
   row.dataset.namingPartClockPart=comparison.part;
   row.append(localizedNamingNote('h4',lang=>{
    const sound=namingPhaseLabel(comparison.sound,lang),meaning=namingPhaseLabel(comparison.meaning,lang);
    const channel=comparison.kind==='primary'?nameWords(lang,'Sound','소리','音'):nameReadType(1,lang);
    return parts[comparison.part].label+': '+channel+' '+sound+' / '+nameWords(lang,'meaning','뜻','意味')+' '+meaning;
   }));
   const total=localizedNamingNote('p',l=>nameWords(l,
    'Distinct possible charts checked: '+comparison.totalCases+'.',
    '비교한 명식 후보: '+comparison.totalCases+'가지.',
    '比較した命式の候補：'+comparison.totalCases+'件。'),'marker-lens');
   total.dataset.namingPartClockTotal=String(comparison.totalCases);
   row.append(total);
   if(comparison.eachVisible&&!comparison.visibleTogether){
    const note=el('p','Each phase can appear in visible signs, but not together in any checked chart.','marker-lens');
    note.dataset.namingPartVisibility='separate-only';row.append(note);
   }
   const list=el('ul');
   for(const {sound,meaning,example,cases,soundLocations,meaningLocations} of comparison.records){
    const item=el('li');
    item.append(localizedNamingNote('span',locale=>{
     const copy=namingJointWitnessCopy[locale];
     const presence={visible:copy.visible,'hidden-only':copy.hiddenOnly,'not-found':copy.notFound};
     return locale==='ko'?'발음의 오행: '+presence[sound]+' · 뜻의 오행: '+presence[meaning]:
      locale==='ja'?'発音の五行：'+presence[sound]+'／意味の五行：'+presence[meaning]:
      'Sound phase: '+labels[sound]+'; meaning phase: '+labels[meaning]+'.';
    }));
    item.dataset.namingPartClockPair=sound+':'+meaning;
    const count=localizedNamingNote('span',l=>nameWords(l,' · '+cases+(cases===1?' chart':' charts'),' · '+cases+'가지','・'+cases+'件'));
    count.dataset.namingPartClockCount=String(cases);item.append(count);
    const witness=el('p','Example chart: ','marker-lens');
    witness.dataset.namingPartClockWitness='';
    for(const [i,position] of ['year','month','day','hour'].entries()){
     if(i)witness.append('; ');
     const detail=localizedNamingNote('span',locale=>namingJointWitnessCopy[locale][position]+' '+namingPillarToken(example[position],locale));
     detail.dataset.namingPartClockWitnessPosition=position;witness.append(detail);
    }
    item.append(witness);
    for(const [key,phase,locations] of [['sound',comparison.sound,soundLocations],['meaning',comparison.meaning,meaningLocations]]){
     const line=el('p',null,'marker-lens');
     line.append(localizedNamingNote('span',lang=>(key==='sound'?nameWords(lang,'Sound','소리','音'):nameWords(lang,'Meaning','뜻','意味'))+' '+namingPhaseLabel(phase,lang)+': '));
     line.dataset.namingPartWitnessTrace=key;
     if(!locations.length)line.append(localizedNamingNote('span',lang=>nameWords(lang,'No checked location in this example.','이 예시에서는 확인된 위치가 없습니다.','この例には確認できる位置がありません。')));
     else for(const [i,{position,axis,sign,branch,role}] of locations.entries()){
      if(i)line.append('; ');
      const slot=localizedNamingNote('span',locale=>{
       const copy=namingJointWitnessCopy[locale];const name=namingSignToken(sign,locale,axis),target=namingSignToken(branch,locale,'branch');
       if(locale==='en')return axis==='hidden'?positionLabel(position)+' branch '+branch+' carries '+sign+' ('+role+' hidden stem)':positionLabel(position)+' '+axis+' '+sign;
       const loc={ko:{carryover:'여기',intermediate:'중기',principal:'본기'},ja:{carryover:'余気',intermediate:'中気',principal:'本気'}}[locale];
       if(locale==='ko')return axis==='hidden'?copy[position]+' 지지 '+target+'의 지장간 '+loc[role]+' '+name:copy[position]+' '+copy[axis]+' '+name;
       return axis==='hidden'?copy[position]+'の地支'+target+'、蔵干の'+loc[role]+'は'+name:copy[position]+'の'+copy[axis]+name;
      });slot.dataset.namingPartWitnessLocation=axis;line.append(slot);
     }
     item.append(line);
    }
    list.append(item);
   }
   row.append(list);contrast.append(row);
  }
  const lesson=el('a','Work through an example of sound and meaning');
  lesson.href='hidden-stems.html#naming-sound-meaning-clock';lesson.className='theory-link';
  contrast.append(lesson);panel.append(contrast);
 }
 const joint=namingWholePartClockEvidence(view,alternateRows).filter(x=>x.separatelySupported);
 if(joint.length){
  const together=el('details');together.dataset.namingWholePartClock='';together.className='tg-trace';
  const words={
   en:{title:'Check the full pronunciation and meaning on one chart',
    note:'Each sound phase is visible with the meaning phase in at least one chart. No single checked chart shows the complete set in visible signs.',
    visible:'All visible','hidden-included':'All found, some only in hidden stems',missing:'At least one phase not found',
    count:(n,total)=>n+' of '+total+' possible charts',example:'Example chart: '},
   ko:{title:'발음 전체와 뜻을 한 명식에서 확인',
    note:'발음의 오행을 하나씩 보면 각각 뜻의 오행과 함께 드러나는 명식이 있습니다. 하지만 발음 전체와 뜻의 오행이 한 명식의 천간·지지에 모두 드러나는 경우는 없습니다.',
    visible:'천간·지지에서 모두 확인','hidden-included':'모두 확인되나 일부는 지장간에만 있음',missing:'확인되지 않은 오행이 있음',
    count:(n,total)=>total+'가지 명식 후보 중 '+n+'가지',example:'명식 예시: '},
   ja:{title:'発音全体と意味を一つの命式で確認',
    note:'発音の五行は一つずつなら意味の五行とともに表に現れる候補があります。ただし、発音全体と意味の五行が一つの命式ですべて表に現れる候補はありません。',
    visible:'すべて天干・地支に現れる','hidden-included':'すべて確認できるが一部は蔵干のみ',missing:'見つからない五行がある',
    count:(n,total)=>total+'件中'+n+'件',example:'命式例：'},
  };
  together.append(localizedNamingNote('summary',l=>words[l].title),localizedNamingNote('p',l=>words[l].note,'marker-lens'));
  for(const row of joint){
   const section=el('section');section.dataset.namingWholePartTrack=row.kind;
   section.append(localizedNamingNote('h4',l=>parts[row.part].label+' · '+nameReadType(row.kind==='primary'?0:1,l)),
    localizedNamingNote('p',l=>nameWords(l,'Sound','발음','発音')+': '+
     row.sounds.map(phase=>namingPhaseLabel(phase,l)).join(l==='ja'?'・':', ')+' / '+nameWords(l,'Meaning','뜻','意味')+': '+namingPhaseLabel(row.meaning,l),'marker-lens'));
   const list=el('ul');
   for(const [key,cases] of Object.entries(row.counts)){
    const li=el('li');
    li.append(localizedNamingNote('span',l=>words[l][key]+' · '+words[l].count(cases,row.totalCases)));
    li.dataset.namingWholePartState=key;li.dataset.caseCount=String(cases);
    const witness=row.examples[key]?.example;
    if(witness){
     const detail=el('details');
     detail.append(localizedNamingNote('summary',l=>nameWords(l,'See one of these charts','이 유형의 명식 예시','この型の命式例を見る')),
      localizedNamingNote('p',l=>words[l].example+['year','month','day','hour'].map(
       pos=>namingJointWitnessCopy[l][pos]+' '+namingPillarToken(witness[pos],l)).join(l==='ja'?'、':'; ')));
     li.append(detail);
    }
    list.append(li);
   }
   section.append(list);together.append(section);
  }
  panel.append(together);
 }
 const paired=showWholePartPronunciationPairs(view,parts,alternateRows);if(paired)panel.append(paired);
 const wholeName=showWholeNamePronunciationPairs(view,alternateRows);if(wholeName)panel.append(wholeName);
 const guide=el('a','See the Sunny example');guide.href='naming.html#meaning-and-sound-within-part';guide.className='theory-link';
 panel.append(guide);return panel;
}
function renderNamingChartComparison(view,parts,alternateView=null){
 const alternateRows=alternateView?.sounds??null;
 const box=el('section');box.className='naming-chart-comparison';box.dataset.namingNatalComparison=view.chartStatus;
 box.append(el('h3','Name with your birth chart'));
 const anchors=el('dl');
 anchors.append(el('dt','Day Stem'),localizedNamingNote('dd',lang=>chartSign(view.dayStem?{...view.dayStem,sign:view.dayStem.stem}:null,lang)));
 anchors.append(el('dt','Month Branch'),localizedNamingNote('dd',lang=>chartSign(view.monthBranch?{...view.monthBranch,sign:view.monthBranch.branch}:null,lang)));
 box.append(anchors,showNamingBirthBasis(view));
 const presence=namingPersonalPresence(view,alternateRows);
 if(presence)box.append(presence);
 const clockCoverage=showNamingPhaseClockCoverage(view,alternateRows);
 if(clockCoverage)box.append(clockCoverage);
 const jointCoverage=showJointNamingPhaseCoverage(view,alternateRows);
 if(jointCoverage)box.append(jointCoverage);
 const pronunciationContrast=showNamingPronunciationClockContrast(view,alternateRows);
 if(pronunciationContrast)box.append(pronunciationContrast);
 const buildPositions=()=>buildNamingSoundPositionContrast(view,alternateRows,parts,alternateView);
 const positionContrast=buildPositions();
 if(positionContrast)box.append(refreshNamingPanelContents(positionContrast,buildPositions));
 const soundMeaning=showPartSoundMeaning(view,parts,alternateRows);
 if(soundMeaning)box.append(soundMeaning);
 if(view.chartStatus==='partial')box.append(el('p','Unconfirmed birth signs are omitted. Comparison of a confirmed anchor is still possible.'));
 const groups=[['primary','Sound phases',view.sounds],['meaning','Meaning phases',view.meanings]];
 if(alternateRows)groups.splice(1,0,['alternate','Other pronunciation with this chart',alternateRows]);
 for(const [kind,heading,rows] of groups){
  const known=rows.filter(r=>r.phase);
  if(!known.length&&kind!=='alternate')continue;
  const section=el('section');section.dataset.namingChartEvidence=kind;
  section.append(el('h4',heading));
  if(!known.length){
   section.append(el('p','No phase was established for the other pronunciation.'));box.append(section);continue;
  }
  const list=el('ul');
  for(const row of known){
   const item=el('li');item.dataset.namingChartPhase=row.phase;
   item.append(localizedNamingNote('strong',lang=>namePartCaption(row.kind,row.syllable,lang,parts[row.part].label)+' ('+namingPhaseLabel(row.phase,lang)+')'));
   const detail=el('ul');
   detail.append(localizedNamingNote('li',lang=>describeNativeNamingLink(row.phase,view.dayStem,row.dayStemRelation,lang,'name-to-day','With the Day Stem: ')),
    localizedNamingNote('li',lang=>describeNativeNamingLink(row.phase,view.monthBranch,row.monthBranchRelation,lang,'name-to-month','With the Month Branch: ')),
    localizedNamingNote('li',lang=>{
     const phase=namingPhaseLabel(row.phase,lang),listed=row.visibleInChart.map(x=>lang==='en'?positionLabel(x.position)+' '+x.axis+' '+x.sign:namePresencePosition(x.position,x.axis,x.sign,lang)).join(', ');
     return row.visibleInChart.length?nameWords(lang,phase+' already appears in confirmed signs: '+listed+'.','확정된 간지에서 '+phaseSubject(phase)+' 확인됩니다: '+listed+'.','確定した干支に'+phase+'があります：'+listed+'。'):
      nameWords(lang,phase+' does not appear in the confirmed visible signs. This is not proof that the chart needs it.','확정된 간지에서는 '+phaseObject(phase)+' 확인하지 못했습니다. 명식에 이 오행이 필요하다는 뜻은 아닙니다.','確定した干支に'+phase+'は見つかりませんが、命式に必要だという意味ではありません。');
    }));
   if(row.hiddenInChart.length)detail.append(localizedNamingNote('li',lang=>{
    const phase=namingPhaseLabel(row.phase,lang),listed=row.hiddenInChart.map(x=>lang==='en'?positionLabel(x.position)+' '+x.stem+' ('+x.role+')':namePresencePosition(x.position,'hidden',x.stem,lang,x.role)).join(', ');
    return nameWords(lang,'Confirmed hidden stems also contain '+phase+': '+listed+'.','확정된 지장간에 '+phase+'도 있습니다: '+listed+'.','確定した蔵干にも'+phase+'があります：'+listed+'。');
   }));
   else if(view.hiddenPositionsChecked)detail.append(localizedNamingNote('li',lang=>{
    const phase=namingPhaseLabel(row.phase,lang),n=view.hiddenPositionsChecked;
    return nameWords(lang,'No '+phase+' was found in the '+n+' checked branch'+(n===1?' roster.':' rosters.'),'확인한 '+n+'개 지지의 지장간에는 '+phaseSubject(phase)+' 없습니다.','確認した'+n+'つの地支の蔵干には'+phase+'がありません。');
   }));
   item.append(detail);list.append(item);
  }
  section.append(list);box.append(section);
 }
 if(![...view.sounds,...view.meanings,...(alternateRows??[])].some(row=>row.phase))box.append(el('p','No name phase was established for comparison.'));
 box.append(el('p','These are rule-based relationships to two chart anchors, not a favorable-element determination or a name recommendation.'));
 return box;
}
const flowSample=document.getElementById('naming-flow-examples');
flowSample.addEventListener('toggle',()=>{
 if(!flowSample.open||flowSample.childElementCount>1)return;
 const {birth,samples,hourContrast,meaningContrast}=namingFlowExamples();
 flowSample.append(el('p','One fictional chart: '+birth.birthDate+' at '+birth.birthTime+' in Seoul. Read the sound phases in spoken order, one adjacent pair at a time. The last sound does not loop back to the first. The listed onsets are declared for these examples, not guessed from spelling.'));
 const labels={generation:'Generation',restraint:'Restraint',mixed:'Mixed generation and restraint',phase:'Same phase repeated',unresolved:'Incomplete sound evidence'};
 const examplePicker=el('div');examplePicker.className='hidden-card naming-example-personal';
 const picker=el('select');picker.id='naming-example-for-chart';picker.setAttribute('aria-label','Example name');
 for(const [i,sample] of samples.entries()){
  const option=el('option',sample.name);option.value=String(i);picker.append(option);
 }
 const compareExample=action('Compare this example with my chart');
 sampleChartNotice=el('p');sampleChartNotice.setAttribute('role','status');
 sampleChartEvidence=el('div');sampleChartEvidence.id='naming-example-personal-evidence';
 picker.addEventListener('change',resetExampleChartEvidence);
 compareExample.addEventListener('click',()=>{
  if(birthDraft)return;
  resetExampleChartEvidence();
  if(!natal){
   if(practiceMode){practiceMode=false;showNamingMode();}
   sampleChartNotice.textContent='Calculate your birth chart first.';
   birthStep.open=true;birthForm.elements.date.focus();return;
  }
  if(practiceMode){practiceMode=false;showNamingMode();}
  const sample=samples[Number(picker.value)];
  if(!sample)return;
  const view=namingComparisonToNatal(natal,sample.review);
  const presence=summarizeNamingPhasePresence(view,view.sounds);
  const title=localizedNamingNote('h5',lang=>nameWords(lang,sample.name+' in your current birth chart',sample.name+'의 오행과 내 명식',sample.name+'の五行と自分の命式'));
  sampleChartEvidence.append(title,presence.length?namingPresenceList(presence,view.sounds):el('p','No sound phase can be checked for this example.'));
  sampleChartEvidence.append(el('p','Your written names and kept comparisons have not been changed.'));
  sampleChartNotice.replaceChildren(localizedNamingNote('span',lang=>nameWords(lang,'Compared '+sample.name+' with your current chart.','비교 완료: '+sample.name+'의 오행과 내 명식.','比較完了：'+sample.name+'の五行と自分の命式。')));
 });
 const controls=el('div');controls.className='naming-example-controls';
 controls.append(label('Example name',picker),compareExample);
 examplePicker.append(el('h4','Try an example against your own chart'),
  el('p','Use the same declared sounds with your chart. This does not fill or replace the name form.'),
  controls,sampleChartNotice,sampleChartEvidence);
 const examples=el('div');examples.className='naming-example-grid';
 flowSample.append(examplePicker,examples);
 for(const sample of samples){
  const section=el('section');section.className='hidden-card';section.dataset.namingFlowExample=sample.type;
  const orientation=namingFlowDirections(sample.edges);
  const {forward,reverse}=orientation;
  const reverseOnly=(reverse.generation||reverse.restraint)&&!forward.generation&&!forward.restraint;
  const reverseNames={
   generation:['Generation in reverse order only','발음 순서를 거꾸로 볼 때만 상생','発音と逆の順でのみ相生'],
   restraint:['Restraint in reverse order only','발음 순서를 거꾸로 볼 때만 상극','発音と逆の順でのみ相剋'],
   mixed:['Generation and restraint in reverse order only','발음 순서를 거꾸로 볼 때만 상생과 상극','発音と逆の順でのみ相生と相剋'],
  };
  const titles=reverseOnly?reverseNames[sample.type]:null;
  const title=titles?localizedNamingNote('h4',lang=>sample.name+' · '+nameWords(lang,...titles)):el('h4',sample.name+' · '+labels[sample.type]);
  section.append(title,
   el('p',sample.sequence.map(row=>row.sound+' ('+(row.phase??'not mapped')+')').join(' → ')));
  const directions=el('ul');
  for(const [i,relation] of sample.edges.entries()){
   directions.append(el('li',phaseDirection(sample.sequence[i],sample.sequence[i+1],relation)));
  }
  section.append(el('h5','Within the spoken name'),directions);
  if(orientation.reverse.generation||orientation.reverse.restraint)section.append(localizedNamingNote('p',lang=>namingDirectionSentence(orientation,lang).trim()));
  section.append(el('h5','In this example birth chart'),namingPresenceList(sample.presence));
  examples.append(section);
 }
 const clock=el('details');clock.className='hidden-card';clock.id='naming-example-hour-contrast';
 clock.append(el('summary','Sam Holt: What if the birth hour is unknown?'),
  el('p','Keep the same name, declared sounds, date and city. Withhold the birth time in the second chart. The name still has the same sound sequence; the chart no longer confirms every place to check.'));
 const sides=el('div');sides.className='naming-example-grid';
 for(const [key,title,rows,rosters] of [
  ['known','Birth hour supplied',hourContrast.known,hourContrast.knownRosters],
  ['unknown','Birth hour withheld',hourContrast.unknown,hourContrast.unknownRosters],
 ]){
  const side=el('section');side.dataset.namingExampleHour=key;
  side.append(el('h5',title),el('p',rosters+' of 4 hidden-stem rosters checked.'),namingPresenceList(rows));
  sides.append(side);
 }
 clock.append(sides,el('p','Nothing is inferred about which phase the missing hour actually contains.'));
 flowSample.append(clock,el('p','These are different patterns, not grades. For Sam Holt, Water appears in the sound sequence but not in the fully specified example chart; Metal is present in hidden stems even though it is not visible.'));
 const meanings=el('details');meanings.className='hidden-card';meanings.id='naming-example-meaning-contrast';
 meanings.append(el('summary','Hazel: one pronunciation, two meanings'),
  el('p','Keep the same practice birth chart and the declared consonants /h/ and /z/. The sound check stays Water and Metal. The two meanings below are chosen symbolic readings, not automatic translations of the name.'),
  el('h5','Sound phases in the chart'),namingPresenceList(meaningContrast[0].sounds));
 const sideBySide=el('div');sideBySide.className='naming-example-grid';
 for(const {meaning,meaningPresence} of meaningContrast){
  const side=el('section');side.dataset.namingExampleMeaning=meaning.phase;
  side.append(el('h5',meaning.label+' as '+meaning.phase),namingPresenceList(meaningPresence));
  sideBySide.append(side);
 }
 meanings.append(sideBySide,el('p','Changing a chosen meaning does not add a new sound phase or give the name a grade.'));
 flowSample.append(meanings);
});
function revealLinkedNameFlows(){
 if(location.hash==='#naming-flow-examples')flowSample.open=true;
}
window.addEventListener('hashchange',revealLinkedNameFlows);
document.querySelector('a[href="#naming-flow-examples"]').addEventListener('click',()=>{
 flowSample.open=true;
});
revealLinkedNameFlows();
const fitSample=document.getElementById('naming-fit-examples');
fitSample.addEventListener('toggle',()=>{
 if(!fitSample.open||fitSample.childElementCount>1)return;
 const {birth,dayStem,monthBranch,candidates}=namingFitExamples();
 fitSample.append(el('p','Fictional chart: '+birth.birthDate+' at '+birth.birthTime+' in Seoul. Day Stem: '+dayStem.phase+'; Month Branch: '+monthBranch.phase+'.'),
  el('p','Try one narrow goal: a name sound phase that generates the Day Stem phase in this model. These examples use sound only, without guessing a meaning.'));
 const rows=el('ul');
 for(const {name,sound,row,meetsExampleGoal} of candidates){
  const item=el('li');
  item.dataset.namingFitExample=name.toLowerCase();
  item.append(el('strong',name+' · '+sound+' · '+row.phase),
   el('p',meetsExampleGoal?'Fits this example goal.':'Does not fit this example goal.'),
   localizedNamingNote('p',lang=>describeNativeNamingLink(row.phase,dayStem,row.dayStemRelation,lang,'name-to-day','Day Stem: ')),
   localizedNamingNote('p',lang=>describeNativeNamingLink(row.phase,monthBranch,row.monthBranchRelation,lang,'name-to-month','Month Branch: ')));
  rows.append(item);
 }
 fitSample.append(rows,el('p','Notice that Sam fits the Day Stem goal but also restrains the Month Branch. Meeting one goal is not a verdict on the name. A different chart or goal can change the comparison.'));
});
function namingContrastChartLabel(example,lang){
 if(lang==='ko')return example.id==='march'?'명식 A: 서울에서 3월에 출생':'명식 B: 서울에서 5월에 출생';
 if(lang==='ja')return example.id==='march'?'命式 A：ソウルで3月に出生':'命式 B：ソウルで5月に出生';
 return example.label;
}
const sample=document.getElementById('naming-chart-contrast');
sample.addEventListener('toggle',()=>{
 if(!sample.open||sample.childElementCount>1)return;
 const {name,examples}=namingChartContrast();
 const description=el('p','The declared sounds m (Earth) and n (Fire) stay the same. Only the fictional birth chart changes. Your own form is not changed.','marker-lens');
 const chooser=el('div');chooser.className='naming-sound-actions';chooser.setAttribute('role','group');
 const updateChooserLabel=()=>chooser.setAttribute('aria-label',({en:'Fictional birth charts',ko:'비교용 가상 명식',ja:'比較用の架空の命式'})[activeNamingLanguage()]);
 updateChooserLabel();document.addEventListener('jeong:site-language',updateChooserLabel);
 const sampleResult=el('div');sampleResult.className='hidden-card';sampleResult.setAttribute('aria-live','polite');
 const buttons=examples.map(example=>{
  const button=localizedNamingNote('button',lang=>namingContrastChartLabel(example,lang));button.type='button';chooser.append(button);
  button.addEventListener('click',()=>show(example));
  return button;
 });
 function show(example){
  buttons.forEach((button,i)=>button.setAttribute('aria-pressed',String(examples[i]===example)));
  const {view,birth}=example;
  const title=localizedNamingNote('h4',lang=>lang==='en'?name+' with '+example.label:name+' · '+namingContrastChartLabel(example,lang));
  const confirmed=localizedNamingNote('p',lang=>{
   const day=namingSignToken(view.dayStem.stem,lang,'stem'),month=namingSignToken(view.monthBranch.branch,lang,'branch');
   const dayPhase=localNamingPhase(view.dayStem.phase,lang),monthPhase=localNamingPhase(view.monthBranch.phase,lang);
   const when=birth.birthDate+' '+birth.birthTime+' ('+birth.zone+')';
   return lang==='ko'?when+' · 일간 '+day+'('+dayPhase+') · 월지 '+month+'('+monthPhase+')':
    lang==='ja'?when+' · 日干 '+day+'（'+dayPhase+'） · 月支 '+month+'（'+monthPhase+'）':
    when+' · Day Stem '+day+' ('+dayPhase+') · Month Branch '+month+' ('+monthPhase+').';
  },'marker-lens');
  const list=el('ul');
  for(const row of view.sounds){
   const item=el('li');item.dataset.namingContrastPhase=row.phase;
   item.append(el('strong','Syllable '+(row.syllable+1)+' · '+row.phase));
   item.append(localizedNamingNote('p',lang=>describeNativeNamingLink(row.phase,view.dayStem,row.dayStemRelation,lang,'name-to-day','Day Stem: ')),
    localizedNamingNote('p',lang=>describeNativeNamingLink(row.phase,view.monthBranch,row.monthBranchRelation,lang,'name-to-month','Month Branch: ')));
   list.append(item);
  }
  sampleResult.dataset.namingContrastChart=example.id;
  sampleResult.replaceChildren(title,confirmed,list,el('p','These differences explain the comparison. Neither chart gives the name a grade.','marker-lens'));
 }
 sample.append(description,chooser,sampleResult);
 show(examples[0]);
});
function nameFlowLabel(relation,lang){
 const labels={
  'forward-generation':['generation in spoken order','입력한 순서의 상생','入力順の相生'],
  'reverse-generation':['generation against spoken order','반대 순서의 상생','逆順の相生'],
  'forward-restraint':['restraint in spoken order','입력한 순서의 상극','入力順の相剋'],
  'reverse-restraint':['restraint against spoken order','반대 순서의 상극','逆順の相剋'],
  'same-phase':['the same phase','같은 오행','同じ五行'],
 };
 return labels[relation]?.[namingLocaleIndex[lang]]??(lang==='en'?human(relation):nameWords(lang,'','미확정','未確定'));
}
function showHeldPhaseContrast(){
 const detail=el('details');detail.className='tg-trace';detail.dataset.namingHeldContrast='';
 detail.append(el('summary','What is shared or different?'));
 const options=heldNames.map(item=>item.name);
 const option=(i,lang)=>nameWords(lang,'Option '+(i+1),(i+1)+'번 이름','名前'+(i+1))+' ('+options[i]+')';
 const localPhaseList=(phases,lang)=>phases.map(p=>namingPhaseLabel(p,lang)).join(', ');
 const optionList=(items,lang)=>items.map(i=>option(i,lang)).join(nameWords(lang,' and ', ', ', '、'));
 for(const {channel,comparable,skipped,shared,only,partlyShared=[]} of keptNamePhaseContrast(heldNames)){
  const box=el('section');box.dataset.namingContrastChannel=channel;
  box.append(localizedNamingNote('h4',lang=>channel==='sounds'?nameWords(lang,'Mapped sound phases','소리에서 확인한 오행','音から確認した五行'):
   nameWords(lang,'Chosen meaning phases','입력한 뜻의 오행','選んだ意味の五行')));
  if(comparable.length>=2){
   box.append(localizedNamingNote('p',lang=>{
    const list=localPhaseList(shared,lang);
    return shared.length?nameWords(lang,'Shared by the checked options: '+list+'.','확인한 이름 모두에 있는 오행: '+list+'.','確認した名前に共通する五行：'+list+'。'):
     nameWords(lang,'No recorded phase is shared by all checked options.','확인한 이름 모두에 나타나는 오행은 없습니다.','確認した名前すべてに共通する五行はありません。');
   }));
   if(partlyShared.length||only.length){
    const list=el('ul');
    for(const entry of partlyShared){
     const row=localizedNamingNote('li',lang=>{
      const list=localPhaseList(entry.phases,lang),picked=optionList(entry.options,lang);
      return nameWords(lang,list+' recorded in '+picked+'.',picked+'에서 확인한 오행: '+list+'.',picked+'で確認した五行：'+list+'。');
     });
     row.dataset.namingPartlyShared=entry.options.map(i=>i+1).join(',');
     list.append(row);
    }
    for(const entry of only){
     const row=localizedNamingNote('li',lang=>{
      const picked=option(entry.index,lang),phases=localPhaseList(entry.phases,lang);
      if(entry.unresolvedOptions?.length){
       const other=optionList(entry.unresolvedOptions,lang);
       return nameWords(lang,picked+': '+phases+' confirmed. Not enough sound information to say whether '+other+' also has these phases.',
        picked+': '+phases+' 확인. '+other+'에는 확인하지 못한 소리가 있어 같은 오행이 있는지 알 수 없습니다.',
        picked+'：'+phases+'を確認。'+other+'には不明な音があるため、同じ五行があるかは分かりません。');
      }
      return nameWords(lang,'Recorded only for '+picked+': '+phases+'.',picked+'에서만 확인한 오행: '+phases+'.',picked+'だけで確認できた五行：'+phases+'。');
     });
     row.dataset.namingOnlyRecordedOption=String(entry.index+1);
     if(entry.unresolvedOptions?.length)row.dataset.namingUnresolvedAlternatives=entry.unresolvedOptions.map(i=>i+1).join(',');
     list.append(row);
    }
    box.append(list);
   }
  }else box.append(el('p','At least two options need recorded phases for this comparison.'));
  if(skipped.length)box.append(localizedNamingNote('p',lang=>nameWords(lang,'Not compared here: ','이 비교에서 제외한 이름: ','比較の対象外：')+optionList(skipped,lang),'marker-lens'));
  detail.append(box);
 }
 const placements=keptSoundPhasePlacements(heldNames);
 if(placements.length){
  const section=el('section');section.dataset.namingKeptSoundPlacement='';
  section.append(localizedNamingNote('h4',lang=>nameWords(lang,'Where the shared sound phase appears','공통 오행이 나타나는 이름 부분','共通する五行が現れる名前の部分')));
  section.append(localizedNamingNote('p',lang=>nameWords(lang,'This compares the first pronunciation of each name, not its spelling or meaning.',
   '각 후보의 첫 번째 발음만 비교합니다. 철자와 뜻은 이 비교에 넣지 않습니다.','各候補の最初の発音を比べます。つづりや意味は含めません。'),'marker-lens'));
  for(const {options,items} of placements){
   const group=el('section');group.dataset.namingPlacementOptions=options.map(i=>i+1).join(',');
   group.append(localizedNamingNote('h5',lang=>optionList(options,lang)));
   const rows=el('ul');
   for(const {phase,left,right,status} of items){
    const list=(values,lang)=>values.map(kind=>namePartCaption(kind,null,lang)).join(lang==='ja'?'、':', ');
    const row=localizedNamingNote('li',lang=>{
     const title=namingPhaseLabel(phase,lang),a=option(options[0],lang),b=option(options[1],lang);
     const l=list(left,lang),r=list(right,lang);
     const tail=status==='same-part-unresolved'?nameWords(lang,' Unchecked sounds may still put it in the same part.',
      ' 확인하지 못한 소리 때문에 같은 부분에도 있는지는 알 수 없습니다.','未確認の音があるため、同じ部分にも現れるかは分かりません。'):'';
     return nameWords(lang,title+': '+a+' in '+l+'; '+b+' in '+r+'.'+tail,
      title+': '+a+'의 '+l+', '+b+'의 '+r+'에서 확인했습니다.'+tail,
      title+'：'+a+'の'+l+'、'+b+'の'+r+'で確認しました。'+tail);
    });
    row.dataset.namingSoundPlacementStatus=status;row.dataset.namingSoundPlacementPhase=phase;rows.append(row);
   }
   group.append(rows);section.append(group);
  }
  detail.append(section);
 }
 const meaningComparisons=keptNamingMeaningClockComparison(heldNames);
 if(meaningComparisons.length){
  const section=el('section');section.dataset.namingKeptMeaningClock='';
  const words={
   en:{title:'Same pronunciation, different chosen meanings',
    scope:'Within this name part, each row compares the declared sound and one chosen meaning on the same possible chart. This does not establish a name’s etymology.',
    visible:'all visible','hidden-included':'all found with hidden stems','missing':'not all found',
    count:(n,total)=>n+' of '+total+' possible charts'},
   ko:{title:'발음은 같고 선택한 뜻이 다른 경우',
    scope:'같은 명식 후보에서 해당 이름 부분의 소리와 각각 선택한 뜻을 함께 확인합니다. 이름의 실제 어원을 판단하는 비교는 아닙니다.',
    visible:'천간·지지에서 모두 확인','hidden-included':'지장간을 포함하면 모두 확인','missing':'일부 오행은 확인되지 않음',
    count:(n,total)=>'명식 후보 '+total+'개 중 '+n+'개'},
   ja:{title:'発音が同じで選んだ意味が異なる場合',
    scope:'同じ命式候補を使い、この部分の音と選んだ意味をそれぞれ合わせて確認します。名前の実際の語源を判定するものではありません。',
    visible:'すべて天干・地支に現れる','hidden-included':'蔵干を含めるとすべて確認','missing':'確認できない五行がある',
    count:(n,total)=>'命式候補'+total+'件中'+n+'件'},
  };
  section.append(localizedNamingNote('h4',l=>words[l].title));
  for(const result of meaningComparisons){
   const group=el('section');group.dataset.namingKeptMeaningOptions=result.options.map(i=>i+1).join(',');
   const resolved=result.chartScope==='resolved';
   group.dataset.namingMeaningChartScope=resolved?'resolved':'candidate';
   group.append(localizedNamingNote('p',l=>resolved?nameWords(l,
    'Both meanings are compared against the chart calculated from the same recorded birth details.',
    '입력한 출생 정보로 계산한 같은 명식에서 두 뜻을 비교합니다.',
    '入力した出生情報から算出した同じ命式で、二つの意味を比べます。'):words[l].scope,'marker-lens'));
   const subject=heldNames[result.options[0]].parts[result.part].label;
   const heading=el('h5',subject);heading.translate=false;group.append(heading);
   const pairLabel=(index,l)=>{
    const {label,phase}=result.meanings[index];
    return label+' ('+namingPhaseLabel(phase,l)+')';
   };
   group.append(localizedNamingNote('p',l=>nameWords(l,'Sound: ','발음의 오행: ','発音の五行：')+
    localPhaseList(result.sounds,l)+' · '+result.meanings.map((_,i)=>pairLabel(i,l)).join(l==='ja'?'／':' / ')));
   if(result.resolvedContrast){
    const {evidence,meaningStates,soundStates}=result.resolvedContrast;
    const sameSummary=evidence[0]===evidence[1];
    const note=el('ul');note.dataset.namingResolvedMeaningPresence=evidence.join('/');
    if(sameSummary&&evidence[0]==='missing'){
     const missing=localizedNamingNote('p',l=>nameWords(l,
      'The unchanged sound phases are found, but neither chosen meaning phase is found in this chart.',
      '같은 발음의 오행은 확인되지만 두 뜻에 해당하는 오행은 각각 이 명식에 없습니다.',
      '共通する発音の五行は確認できますが、選んだ二つの意味に対応する五行はどちらもこの命式にありません。'),'marker-lens');
     missing.dataset.namingBothMeaningsAbsent='';group.append(missing);
    }else if(sameSummary)group.append(localizedNamingNote('p',l=>nameWords(l,
     'Both options include phases found only in hidden stems, but the meaning phases appear in different places.',
     '두 안 모두 지장간을 포함하면 발음과 뜻의 오행을 확인할 수 있습니다. 다만 뜻에 해당하는 오행이 나타나는 자리는 다릅니다.',
     'どちらも蔵干を含めると該当する五行を確認できます。ただし、意味に対応する五行が現れる位置は異なります。'),'marker-lens'));
    const format=(state,l)=>({
     visible:nameWords(l,'visible in stems or branches','천간·지지에서 확인','天干・地支で確認'),
     'hidden-only':nameWords(l,'found only in hidden stems','지장간에서만 확인','蔵干のみで確認'),
     'not-found':nameWords(l,'not found in this chart','이 명식에서 확인되지 않음','この命式には見つからない'),
    })[state];
    if(soundStates.length)note.append(localizedNamingNote('li',l=>nameWords(l,
     'Unchanged pronunciation: ','그대로 둔 발음: ','発音は同じ：')+
     soundStates.map(({phase,state})=>namingPhaseLabel(phase,l)+' ('+format(state,l)+')').join(l==='ja'?'、':', ')));
    meaningStates.forEach((state,i)=>{
     const item=localizedNamingNote('li',l=>pairLabel(i,l)+(l==='ja'?'：':': ')+format(state,l)+
      (sameSummary?(l==='ja'?'。':'.'):(l==='ja'?'。':'. ')+nameWords(l,'Sound and meaning together: ','발음과 뜻을 함께 보면: ','発音と意味を合わせると：')+words[l][evidence[i]]));
     item.dataset.namingResolvedMeaningState=state;note.append(item);
    });
    group.append(note);
   }
   const rows=el('ul');
   for(const {evidence,cases,phasePatterns} of result.candidates??[]){
    const line=el('li');
    line.append(localizedNamingNote('span',l=>words[l].count(cases,result.totalCases)+' · '+
     evidence.map((status,i)=>pairLabel(i,l)+(l==='ja'?'：':': ')+words[l][status]).join(l==='ja'?'／':'; ')));
    line.dataset.namingKeptMeaningState=evidence.join('/');line.dataset.caseCount=String(cases);
    if(phasePatterns.length>1){
     const evidenceDetail=el('details');evidenceDetail.dataset.namingKeptMeaningEvidence='';
     const captions={
      en:{visible:'visible','hidden-only':'only in hidden stems','not-found':'not found'},
      ko:{visible:'천간·지지에 나타남','hidden-only':'지장간에서만 확인','not-found':'확인되지 않음'},
      ja:{visible:'天干・地支に現れる','hidden-only':'蔵干のみで確認','not-found':'見つからない'},
     };
     evidenceDetail.append(localizedNamingNote('summary',l=>nameWords(l,
      'Which phases are visible or hidden?','오행별로 어디에서 확인되나요?','どの五行が表に現れ、どの五行が蔵干にある？')));
     const patterns=el('ul');
     for(const {states,cases:count,example} of phasePatterns){
      const item=el('li');item.dataset.namingKeptMeaningPattern=Object.values(states).join('/');item.dataset.caseCount=String(count);
      item.append(localizedNamingNote('p',l=>words[l].count(count,cases)+' · '+
       Object.entries(states).map(([phase,status])=>namingPhaseLabel(phase,l)+' '+captions[l][status]).join(l==='ja'?'、':'; ')));
      item.append(localizedNamingNote('p',l=>nameWords(l,'Example chart: ','명식 예시: ','命式例：')+
       ['year','month','day','hour'].map(pos=>namingJointWitnessCopy[l][pos]+' '+namingPillarToken(example[pos],l)).join(l==='ja'?'、':'; '),'marker-lens'));
      patterns.append(item);
     }
     evidenceDetail.append(patterns);line.append(evidenceDetail);
    }
    rows.append(line);
   }
   if(rows.children.length)group.append(rows);
   if(result.missingMeaningCases){
    const note=localizedNamingNote('p',l=>words[l].count(result.missingMeaningCases,result.totalCases)+' · '+nameWords(l,
     'The unchanged sound phases are found, but neither selected meaning phase is found in these same charts.',
     '같은 발음의 오행은 확인되지만, 이 명식 후보들에서는 두 뜻에 해당하는 오행이 각각 확인되지 않습니다.',
     '同じ発音の五行は確認できますが、これらの命式では二つの意味に対応する五行はどちらも確認できません。'),'marker-lens');
    note.dataset.namingMissingMeaningCases=String(result.missingMeaningCases);group.append(note);
   }
   if(result.meaningWitnessTies?.length){
    const note=el('ul');note.dataset.namingTiedMeaningWitnesses='';
    for(const {states,cases} of result.meaningWitnessTies){
     const line=localizedNamingNote('li',l=>{
      const paths=states.map((state,i)=>pairLabel(i,l)+': '+(state==='visible'?
       nameWords(l,'visible in stems or branches','천간·지지에 나타남','天干・地支に現れる'):
       nameWords(l,'only in hidden stems','지장간에서만 확인','蔵干のみで確認'))).join(l==='ja'?'／':'; ');
      const text=nameWords(l,'The overall finding for this name part is the same, but the chosen meanings show up differently.',
       '이름의 이 부분은 두 안 모두 지장간을 포함하면 확인됩니다. 다만 선택한 뜻의 오행은 나타나는 자리가 다릅니다.',
       'この部分では、どちらも蔵干を含めると確認できます。ただし、選んだ意味の五行が現れる位置は異なります。');
      return words[l].count(cases,result.totalCases)+' · '+text+' '+paths;
     },'marker-lens');
     line.dataset.tiedMeaningStates=states.join('/');line.dataset.caseCount=String(cases);note.append(line);
    }
    group.append(note);
   }
   if(result.hiddenPillarTies?.length){
    const note=el('ul');note.dataset.namingHiddenMeaningPillarTies='';
    for(const {cases,shared,example} of result.hiddenPillarTies){
     const item=localizedNamingNote('li',l=>{
      const same=shared.findIndex(x=>x.length);
      const places=shared[same].map(pos=>nameWords(l,
       namingJointWitnessCopy[l][pos]+' Pillar',namingJointWitnessCopy[l][pos],namingJointWitnessCopy[l][pos])).join(l==='ja'?'、':', ');
      const sameName=pairLabel(same,l),other=pairLabel(1-same,l),sound=namingPhaseLabel(result.sounds[0],l);
      return (resolved?'':words[l].count(cases,result.totalCases)+' · ')+nameWords(l,
       'All three phases are found only in hidden stems. The '+sound+' sound and '+sameName+' appear together in the '+places+'; the sound and '+other+' appear in separate pillars.',
       '세 오행 모두 지장간에만 있습니다. 발음에서 나온 오행과 '+sameName+'의 오행은 '+places+'에 함께 나타납니다. '+other+'의 오행은 발음의 오행과 같은 기둥에 나타나지 않습니다.',
       '三つの五行はすべて蔵干のみにあります。発音の'+sound+'と'+sameName+'は'+places+'にそろいますが、'+other+'と発音の五行は別の柱にあります。');
     },'marker-lens');
     item.dataset.namingHiddenMeaningPillarCase='';item.dataset.caseCount=String(cases);
     item.dataset.firstPillars=shared[0].join(',');item.dataset.secondPillars=shared[1].join(',');
     const exampleRow=localizedNamingNote('p',l=>nameWords(l,...(resolved?['Chart used: ','비교에 사용한 명식: ','比較した命式：']:['Example chart: ','명식 예시: ','命式例：']))+
      ['year','month','day','hour'].map(pos=>namingJointWitnessCopy[l][pos]+' '+namingPillarToken(example[pos],l)).join(l==='ja'?'、':'; '),'marker-lens');
     item.append(exampleRow);note.append(item);
    }
    group.append(note);
   }
   const whole=result.wholeUnchanged;
   if(whole){
    const note=el('section');note.dataset.namingWholeMeaningUnchanged='';
    note.dataset.wholeRoster=whole.roster.join('/');
    if(!resolved)note.dataset.caseCount=String(result.totalCases);
    note.append(localizedNamingNote('h6',l=>nameWords(l,'The whole name keeps the same phases',
     '이름 전체의 오행 구성은 그대로입니다','名前全体の五行の構成は変わりません')));
    note.append(localizedNamingNote('p',l=>nameWords(l,
     'With the first declared pronunciation, changing the meaning changes the evidence for that part. However, the other name parts already provide both phases.',
     '첫 번째로 입력한 발음을 기준으로 뜻을 바꾼 부분의 근거는 달라지지만, 관련 오행 두 가지는 이름의 다른 부분에도 있습니다.',
     '最初に入力した発音で比べると、意味を変えた部分の根拠は異なりますが、関係する二つの五行は名前の別の部分にもあります。'),'marker-lens'));
    const sources=el('ul');
    for(const {phase,sources:locations} of whole.phaseSources){
     const item=localizedNamingNote('li',l=>{
      const source=locations.map(({part,channel})=>{
       const kind=heldNames[result.options[0]].parts[part].kind,partName=namePartCaption(kind,null,l);
       const caption=channel==='sound'?nameWords(l,'pronunciation','발음','発音'):nameWords(l,'chosen meaning','선택한 뜻','選んだ意味');
       return l==='en'?caption+' of '+partName:partName+(l==='ja'?'の':'의 ')+caption;
      }).join(l==='ja'?'、':', ');
      return namingPhaseLabel(phase,l)+(l==='ja'?'：':': ')+source;
     });
     item.dataset.wholeMeaningPhase=phase;item.dataset.wholeMeaningSources=locations.map(x=>x.part+':'+x.channel).join(',');
     sources.append(item);
    }
    note.append(sources);
    const totals=el('ul');
    if(resolved&&whole.state){
     const item=localizedNamingNote('li',l=>nameWords(l,'On this birth chart: ','이 명식에서 이름 전체는: ','この命式では名前全体が：')+words[l][whole.state]);
     item.dataset.wholeMeaningState=whole.state;totals.append(item);
    }else for(const [state,count] of Object.entries(whole.totals??{}))if(count){
     const item=localizedNamingNote('li',l=>words[l].count(count,result.totalCases)+' · '+words[l][state]);
     item.dataset.wholeMeaningState=state;item.dataset.caseCount=String(count);totals.append(item);
    }
    note.append(totals);group.append(note);
   }
   section.append(group);
  }
  detail.append(section);
 }
 const resolvedSounds=keptResolvedNamingSoundComparison(heldNames);
 if(resolvedSounds.length){
  const resolved=el('details');resolved.dataset.namingResolvedKeptSounds='';resolved.className='tg-trace';
  resolved.append(localizedNamingNote('summary',l=>nameWords(l,'Compare the names on the applied chart','입력한 명식에서 두 이름 비교','入力した命式で名前を比較')));
  const captions={en:{visible:'visible', 'hidden-only':'hidden stems only','not-found':'not found'},
   ko:{visible:'천간·지지에서 확인','hidden-only':'지장간에서만 확인','not-found':'확인되지 않음'},
   ja:{visible:'天干・地支に現れる','hidden-only':'蔵干のみ','not-found':'見つからない'}};
  const words={
   en:{'different-summary':'The two first pronunciations have different chart coverage.','different-missing':'Both have a missing phase, but the missing phases differ.','different-hidden':'Both include hidden-only phases, but rely on different hidden phases.'},
   ko:{'different-summary':'두 이름의 첫 번째 발음에서 확인되는 오행이 다릅니다.','different-missing':'두 이름 모두 원국에 확인되지 않는 오행이 있지만, 그 오행은 서로 다릅니다.','different-hidden':'두 이름 모두 지장간에서만 확인되는 오행이 있지만, 해당 오행은 서로 다릅니다.'},
   ja:{'different-summary':'二つの名前の最初の発音では、命式で確認できる五行が異なります。','different-missing':'どちらも命式にない五行がありますが、その五行は異なります。','different-hidden':'どちらも蔵干にしか現れない五行がありますが、その五行は異なります。'},
  };
  for(const {options,sides,reason} of resolvedSounds){
   const group=el('section');group.dataset.namingResolvedSoundOptions=options.map(i=>i+1).join(',');group.dataset.reason=reason;
   group.append(localizedNamingNote('h5',l=>optionList(options,l)),localizedNamingNote('p',l=>words[l][reason],'marker-lens'));
   const rows=el('ul');
   for(const [i,side] of sides.entries()){
    const line=el('li');line.dataset.namingResolvedSoundSide=String(i);
    line.append(localizedNamingNote('strong',l=>option(options[i],l)));
    const list=el('ul');
    for(const {phase,state} of side.phases){
     const item=localizedNamingNote('li',l=>namingPhaseLabel(phase,l)+' · '+captions[l][state]);
     item.dataset.phase=phase;item.dataset.state=state;list.append(item);
    }
    line.append(list);rows.append(line);
   }
   group.append(rows);resolved.append(group);
  }
  detail.append(resolved);
 }
 const chartComparisons=keptNamingClockComparison(heldNames);
 if(chartComparisons.length){
  const clockDetail=el('details');clockDetail.dataset.namingKeptClockComparison='';clockDetail.className='tg-trace';
  clockDetail.append(localizedNamingNote('summary',l=>nameWords(l,'Compare the names on the same possible charts',
   '같은 명식 후보에서 두 이름 비교','同じ命式候補で名前を比較')));
  clockDetail.append(localizedNamingNote('p',l=>nameWords(l,
   'Only the phases of the first pronunciation are compared. Counts describe possible charts, not likelihood or a name grade.',
   '첫 번째 발음의 오행만 비교합니다. 명식 후보 수는 확률도 이름의 점수도 아닙니다.',
   '最初の発音の五行だけを比べます。候補数は確率でも名前の評価でもありません。'),'marker-lens'));
  const status={
   en:{visible:'all visible','hidden-included':'all found, including hidden stems',missing:'one or more not found'},
   ko:{visible:'천간·지지에서 모두 확인','hidden-included':'일부는 지장간에서만 확인',missing:'확인되지 않은 오행이 있음'},
   ja:{visible:'すべて表に現れる','hidden-included':'すべて確認（一部は蔵干）',missing:'一部の五行は見つからない'},
  };
  for(const {options,rosters,totalCases,candidates,sameSummaryHiddenCases,sameSummaryMissingCases,differentSummaryCases} of chartComparisons){
   const group=el('section');group.dataset.namingKeptClockOptions=options.map(i=>i+1).join(',');
   group.append(localizedNamingNote('h5',l=>optionList(options,l)));
   group.append(localizedNamingNote('p',l=>rosters.map((phases,i)=>option(options[i],l)+': '+localPhaseList(phases,l)).join(l==='ja'?'／':'; ')));
   if([0,1].every(i=>candidates.some(row=>row.evidence[i]==='visible'))&&!candidates.some(row=>row.evidence.every(x=>x==='visible'))){
    const apart=localizedNamingNote('p',l=>nameWords(l,
     'Each name has a chart where all its sound phases are visible. No single possible chart shows all the sound phases of both names.',
     '각 이름의 발음 오행이 천간·지지에 모두 나타나는 명식 후보는 따로 있습니다. 두 이름의 발음 오행이 한 명식에 모두 드러나는 경우는 없습니다.',
     '発音の五行がすべて表に出る命式候補は、それぞれにあります。ただし、両方の名前の五行が一つの命式ですべて表に出る候補はありません。'),'marker-lens');
    apart.dataset.namingKeptClockSeparate='';group.append(apart);
   }
   if(sameSummaryHiddenCases){
    const hidden=localizedNamingNote('p',l=>differentSummaryCases?nameWords(l,
     'The summaries differ on '+differentSummaryCases+' of '+totalCases+' possible charts. On '+sameSummaryHiddenCases+' other chart'+(sameSummaryHiddenCases===1?'':'s')+', the summaries agree but the names rely on different hidden-only phases.',
     '명식 후보 '+totalCases+'가지 중 '+differentSummaryCases+'가지에서는 요약 결과가 다릅니다. 나머지 중 '+sameSummaryHiddenCases+'가지는 요약 결과가 같지만, 두 이름이 지장간에서만 확인하는 오행이 다릅니다.',
     '命式候補'+totalCases+'件のうち'+differentSummaryCases+'件では要約結果が異なります。ほかの候補のうち'+sameSummaryHiddenCases+'件では要約結果は同じですが、それぞれの名前で蔵干にしか現れない五行が異なります。'):nameWords(l,
     'The summaries agree on every chart. On '+sameSummaryHiddenCases+' of '+totalCases+' possible charts, the two names rely on different hidden-only phases.',
     '모든 명식 후보에서 요약 결과는 같습니다. 다만 '+totalCases+'가지 중 '+sameSummaryHiddenCases+'가지에서는 두 이름이 지장간에서 확인하는 오행이 서로 다릅니다.',
     'どの命式候補でも要約結果は同じです。ただし'+totalCases+'件中'+sameSummaryHiddenCases+'件では、それぞれの名前で蔵干にしか現れない五行が異なります。'),'marker-lens');
    hidden.dataset.namingKeptClockHiddenContrast=String(sameSummaryHiddenCases);
    hidden.dataset.differentSummaryCases=String(differentSummaryCases);group.append(hidden);
   }
   if(sameSummaryMissingCases){
    const note=localizedNamingNote('p',l=>nameWords(l,
     'On '+sameSummaryMissingCases+' of '+totalCases+' possible charts, both names have a sound phase not found in the chart, but the missing phases differ.',
     '명식 후보 '+totalCases+'가지 중 '+sameSummaryMissingCases+'가지에서는 두 이름의 발음 오행이 각각 일부 확인되지 않으며, 확인되지 않은 오행도 서로 다릅니다.',
     '命式候補'+totalCases+'件中'+sameSummaryMissingCases+'件では、どちらの名前も発音の五行が一部見つかりませんが、見つからない五行は名前によって異なります。'),'marker-lens');
    note.dataset.namingKeptClockMissingContrast=String(sameSummaryMissingCases);
    group.append(note);
   }
   const rows=el('ul');
   for(const {evidence,cases,example,phasePatterns} of candidates){
    const li=localizedNamingNote('li',l=>{
     const count=nameWords(l,cases+' of '+totalCases+' possible charts',totalCases+'가지 명식 후보 중 '+cases+'가지',totalCases+'件中'+cases+'件');
     const pairing=evidence.map((key,i)=>option(options[i],l)+': '+status[l][key]).join(l==='ja'?'／':'; ');
     return count+' · '+pairing;
    });
    li.dataset.namingKeptClockState=evidence.join('/');li.dataset.caseCount=String(cases);
    li.append(localizedNamingNote('p',l=>{
     const names=nameWords(l,'Example chart: ','명식 예시: ','命式例：');
     return names+['year','month','day','hour'].map(pos=>namingJointWitnessCopy[l][pos]+' '+namingPillarToken(example[pos],l)).join(l==='ja'?'、':'; ');
    },'marker-lens'));
    const different=(states,key)=>rosters[0].filter(phase=>states[phase]===key).join('/')!==rosters[1].filter(phase=>states[phase]===key).join('/');
    const hiddenTie=sameSummaryHiddenCases&&evidence.every(status=>status==='hidden-included')&&phasePatterns.some(({states})=>different(states,'hidden-only'));
    const missingTie=sameSummaryMissingCases&&evidence.every(status=>status==='missing')&&phasePatterns.some(({states})=>different(states,'not-found'));
    if(phasePatterns.length>1||hiddenTie||missingTie){
     const detail=el('details');detail.dataset.namingKeptPhasePatterns='';
     detail.append(localizedNamingNote('summary',l=>nameWords(l,'Same summary, different phase evidence',
      '요약은 같지만 오행별 근거가 다른 경우','要約は同じでも五行ごとの根拠が異なる場合')));
     const patterns=el('ul');
     const captions={
      en:{visible:'visible','hidden-only':'hidden stems only','not-found':'not found'},
      ko:{visible:'천간·지지에서 확인','hidden-only':'지장간에서만 확인','not-found':'없음'},
      ja:{visible:'天干・地支で確認','hidden-only':'蔵干のみで確認','not-found':'見つからない'},
     };
     for(const pattern of phasePatterns){
      const item=el('li');item.dataset.namingKeptPhasePattern=Object.values(pattern.states).join('/');
      item.dataset.caseCount=String(pattern.cases);
      item.append(localizedNamingNote('p',l=>nameWords(l,pattern.cases+' of '+cases+' charts in this group',
       '이 유형의 '+cases+'가지 명식 중 '+pattern.cases+'가지','このグループの'+cases+'件中'+pattern.cases+'件')));
      for(const [i,phases] of rosters.entries()){
       item.append(localizedNamingNote('p',l=>option(options[i],l)+': '+phases.map(
        phase=>namingPhaseLabel(phase,l)+' · '+captions[l][pattern.states[phase]]).join(l==='ja'?'／':'; ')));
      }
      item.append(localizedNamingNote('p',l=>nameWords(l,'Example chart: ','명식 예시: ','命式例：')+
       ['year','month','day','hour'].map(pos=>namingJointWitnessCopy[l][pos]+' '+namingPillarToken(pattern.example[pos],l)).join(l==='ja'?'、':'; '),'marker-lens'));
      patterns.append(item);
     }
     detail.append(patterns);li.append(detail);
    }
    rows.append(li);
   }
   group.append(rows);clockDetail.append(group);
  }
  detail.append(clockDetail);
 }
 const fullOrder=keptNamingOrderContrast(heldNames);
 const givenOrder=keptGivenNameOrderContrast(heldNames);
 for(const [scope,order] of [['full',fullOrder],['given',givenOrder]]){
  if(!order.length)continue;
  const section=el('section');section.dataset.namingHeldOrder=scope;
  section.append(el('h4',scope==='full'?'Same phases, different spoken sequence':'Compare the given-name sequence only'),
   el('p',scope==='full'?'Only fully mapped first pronunciations of the same name-part structure are compared here. This is a flow comparison, not a name grade.':
    'The first pronunciations of the given names are mapped. At least one sound outside those parts is unmapped, so no whole-name sequence is compared here.','marker-lens'));
  for(const row of order){
   const pair=el('div');pair.dataset.namingOrderContrast=row.status;
   pair.append(localizedNamingNote('h5',lang=>optionList(row.options,lang)),
    el('p',row.status==='same-counts-different-order'?'The same phases occur equally often, but in a different order.':
     'The same phases appear, but they repeat a different number of times.'));
   const list=el('ul');
   for(const [i,trace] of row.traces.entries()){
    const side=localizedNamingNote('li',lang=>{
     const content=option(row.options[i],lang)+': '+trace.map(value=>namingPhaseLabel(value,lang)).join(' → ')+'.';
     if(!row.firstRelationChange)return content;
     return content+nameWords(lang,' First changed relation: ',' 처음 달라지는 관계: ',' 最初に異なる関係：')+nameFlowLabel(row.firstRelationChange.relations[i],lang)+'.';
    });
    list.append(side);
   }
   pair.append(list);section.append(pair);
  }
  detail.append(section);
 }
 detail.append(el('p','An unrecorded or unmapped sound is not treated as a missing phase in the name. Alternative pronunciations stay in their own cards.','marker-lens'));
 return detail;
}
function showHeldNamingInputs(entry){
 const panel=details('See the exact inputs kept');
 panel.dataset.namingKeptInputs='';
 const label=(i,lang)=>i===1?nameWords(lang,'Chosen meanings','입력한 뜻','選んだ意味'):nameReadType(i===0?0:1,lang);
 for(const [i,rows] of [entry.view.sounds,entry.view.meanings,entry.otherRows??[]].entries()){
  if(!rows.length)continue;
  const list=el('ul');
  for(const row of rows){
   list.append(localizedNamingNote('li',lang=>{
    const missing=nameWords(lang,'Not entered','입력 없음','入力なし');
    const input=i===1?(row.declaredMeaning??missing):
     row.sourceStatus==='no-consonant-onset'?nameWords(lang,'No initial consonant','첫 자음 없음','母音で始まる音節'):
     row.declaredOnset?'/'+row.declaredOnset+'/'+(row.sourceStatus==='outside-profile'?nameWords(lang,' (outside this profile)',' (지원하지 않는 소리)','（対応表にない音）'):''):missing;
    return namePartCaption(entry.parts[row.part].kind,row.syllable,lang,entry.parts[row.part].label)+': '+input;
   }));
  }
  panel.append(localizedNamingNote('h5',lang=>label(i,lang)),list);
 }
 return panel;
}
function renderHeldNames(){
 held.replaceChildren();
 held.hidden=!heldNames.length||practiceMode||!natal;
 if(held.hidden)return;
 held.append(el('h3','Names kept for this chart'),el('p','These comparisons stay on this page and are cleared when the birth chart changes. No name is ranked.','marker-lens'));
 if(heldNames.length>1)held.append(showHeldPhaseContrast());
 const cards=el('div');cards.className='naming-held-grid';
 heldNames.forEach((entry,index)=>{
  const card=el('article');card.dataset.namingHeldName='';
  const title=el('h4','Option '+(index+1)+': '+entry.name);title.tabIndex=-1;
  card.append(title,showHeldNamingInputs(entry));
  for(const [label,rows,pattern] of [['Sounds',entry.view.sounds,entry.flows.sound],['Meaning',entry.view.meanings,entry.flows.meaning],['Other pronunciation',entry.otherRows??[],entry.flows.other]]){
   const phases=[...new Map(rows.filter(row=>row.phase).map(row=>[row.phase,row])).values()];
   if(!phases.length)continue;
   const list=el('ul');
   for(const row of phases){
    const item=el('li',row.phase+': ');
    item.append(localizedNamingNote('span',lang=>describeNativeNamingLink(row.phase,entry.view.dayStem,row.dayStemRelation,lang,'name-to-day','Day Stem: ')),' ',
     localizedNamingNote('span',lang=>describeNativeNamingLink(row.phase,entry.view.monthBranch,row.monthBranchRelation,lang,'name-to-month','Month Branch: ')));
    list.append(item);
   }
   const headings={Sounds:['Sounds','소리','音'],Meaning:['Meaning','뜻','意味'],'Other pronunciation':['Other pronunciation','다른 발음','別の発音']};
   card.append(localizedNamingNote('h5',lang=>headings[label][namingLocaleIndex[lang]]));
   if(pattern&&pattern.type!=='none'){
    const narrative=localizedNamingNote('p',lang=>namingFlowSentence(pattern,lang,label==='Meaning'),'marker-lens');narrative.dataset.namingKeptFlow=label;
    card.append(narrative);
   }
   card.append(list);
  }
  const presence=namingPersonalPresence(entry.view,entry.otherRows);
  if(presence)card.append(presence);
  const remove=action('Remove');remove.setAttribute('aria-label','Remove '+entry.name+' from this comparison');
  remove.addEventListener('click',()=>{
   heldNames.splice(index,1);renderHeldNames();
   heldStatus.replaceChildren(localizedNamingNote('span',lang=>nameWords(lang,
    entry.name+' removed from the comparison.','비교 목록에서 제외: '+entry.name,
    '比較から'+entry.name+'を削除しました。')));
   // The contrast heading is not an option or a valid focus destination.
   // Continue at the next surviving card; if the last one was removed, use
   // the previous card. When the list is empty, return to the name entry.
   const remaining=held.querySelectorAll('[data-naming-held-name] > h4');
   const replacement=remaining[Math.min(index,remaining.length-1)]??entryTitle;
   replacement.focus();
  });
  card.append(remove);cards.append(card);
 });
 held.append(cards);
}
function holdNamingComparison(card,view,otherRows,parts,flows){
 if(![...view.sounds,...view.meanings,...(otherRows??[])].some(row=>row.phase))return;
 const current=natal;
 const name=parts.map(p=>p.label).join(' ');
 const key=keptNamingEvidenceKey(parts,view,otherRows);
 const add=action('Keep this name for comparison');add.dataset.keepNamingComparison='';
 card.append(add);
 add.addEventListener('click',()=>{
  if(practiceMode||birthDraft||natal!==current)return;
  if(heldNames.some(entry=>entry.key===key)){
   heldStatus.textContent='This exact comparison is already kept.';return;
  }
  if(heldNames.length>=heldLimit){
   heldStatus.textContent='Keep up to three names. Remove one before adding another.';return;
  }
  heldNames.push({key,name,parts,view,otherRows,flows});renderHeldNames();
  heldStatus.textContent=name+' kept with this chart.';
 });
}
function focusNamingField(field){
 for(let parent=field.parentElement;parent&&parent!==form;parent=parent.parentElement)if(parent.tagName==='DETAILS')parent.open=true;
 field.setAttribute('aria-invalid','true');field.setAttribute('aria-errormessage',status.id);
 field.focus();
}
function focusNamingProblem(kind,name,message){
 const field=form.elements[kind+'-'+name];
 status.textContent=namingPartLabels[kind]+': '+message;
 focusNamingField(field);
}
form.addEventListener('submit',event=>{
 event.preventDefault();if(birthDraft&&!practiceMode)return;result.replaceChildren();status.textContent='';
 if(!practiceMode&&!natal){status.textContent='Calculate a birth chart first.';return;}
 form.querySelectorAll('[aria-invalid]').forEach(clearNamingProblem);
 try{
  const data=new FormData(form);const get=key=>String(data.get(key)??'').trim();
  const keys=get('order')==='family-first'?['family','given','additional']:['given','additional','family'];
  const parts=[],primary=[],alternate=[];
  let hasAlternative=false,hasPrimary=false;
  for(const kind of keys){
   const name=get(kind+'-name'),meaning=get(kind+'-meaning'),phase=get(kind+'-phase');
   const choices=pickers.get(kind).get();
   const chosen=choices.some(Boolean)?choices.map(value=>value||'?').join(' '):'';
   const sound=parseDeclaredOnsetList(get(kind+'-sounds')||chosen),other=parseDeclaredOnsetList(get(kind+'-other'));
   if(!(name||sound.length||other.length||meaning||phase))continue;
   if(Boolean(meaning)!==Boolean(phase)){
    focusNamingProblem(kind,meaning?'phase':'meaning',meaning?'Choose a phase for this meaning.':'Enter the meaning you associate with this phase.');
    return;
   }
   if(other.length&&!sound.length){
    focusNamingProblem(kind,'sounds','Enter the first set of onsets before trying an alternative.');
    return;
   }
   const part={kind,label:name||namingPartLabels[kind],meaning:meaning?{label:meaning,phase}:null};
   const first=sound.length?sound:[null];
   parts.push(part);hasPrimary||=sound.length>0;primary.push(first);alternate.push(other.length?other:first);hasAlternative||=other.length>0;
  }
  if(!parts.some((part,i)=>part.meaning||[...primary[i],...alternate[i]].some(onset=>onset!==null))){
   status.replaceChildren(localizedNamingNote('span',lang=>({
    en:'Choose a first sound or add a meaning to start. A written name alone isn’t enough to compare.',
    ko:'첫소리를 선택하거나 이름의 뜻을 추가하세요. 이름만 적으면 비교할 수 없습니다.',
    ja:'最初の子音を選ぶか、名前の意味を追加してください。名前のつづりだけでは比較できません。',
   })[lang]));
   const firstNamed=keys.find(key=>get(key+'-name'))??'given';
   focusNamingField(pickers.get(firstNamed).first);
   return;
  }
  const review=reviewNamingParts(parts.map((part,i)=>({...part,onsets:primary[i]})));
  status.textContent='Compared '+parts.map(p=>p.label).join(' ')+' using only the details you entered.';
  const card=el('section');card.className='hidden-card';
  const firstLook=localizedNamingNote('h3',l=>({en:'Name at a glance',ko:'이름 분석 요약',ja:'名前の分析概要'})[l]);
  firstLook.dataset.namingFirstLook='';
  const sources=localizedNamingNote('p',l=>{
   const sound=review.sounds.entries.filter(entry=>entry.phase).length;
   const meaning=review.meanings.entries.filter(entry=>entry.phase).length;
   return ({
    en:'Phases identified from '+sound+' first sounds and '+meaning+' chosen meanings. Sound and meaning are shown separately.',
    ko:'첫소리 '+sound+'개와 선택한 뜻 '+meaning+'개에서 오행을 확인했습니다. 소리와 뜻의 결과는 따로 보여 드립니다.',
    ja:'最初の音'+sound+'件と選んだ意味'+meaning+'件の五行を確認しました。音と意味の結果は別々に表示します。',
   })[l];
  });
  card.append(firstLook,sources);
  const alternatives=hasAlternative?compareNamingPronunciations(parts,[primary,alternate]):null;
  let chartView=null,otherRows=null,alternateView=null;
  if(!practiceMode&&natal){
   chartView=namingComparisonToNatal(natal,review);
   alternateView=alternatives?namingComparisonToNatal(natal,{sounds:alternatives.variants[1],meanings:{entries:[]}}):null;
   otherRows=alternateView?.sounds??null;
   card.append(renderNamingChartComparison(chartView,parts,alternateView));
   const directionStamp=()=>JSON.stringify({fields:[...new FormData(form).entries()],pickers:[...pickers].map(([kind,picker])=>[kind,picker.get()])});
   const admittedStamp=directionStamp(),admittedBirth=birthRecord;
   const checkedBirth={birthDate:admittedBirth.date,birthTime:admittedBirth.time,zone:admittedBirth.zone,dayRule:admittedBirth.dayRule,fold:admittedBirth.occurrence??'',birthLongitude:admittedBirth.birthLongitude};
   const directionPanel=renderNamingDirectionPanel({birth:checkedBirth,parts:parts.map((part,i)=>({...part,onsets:primary[i]})),isCurrent:()=>!birthDraft&&!!birthRecord&&namingBirthBasis.every(key=>Object.is(birthRecord[key],admittedBirth[key]))&&directionStamp()===admittedStamp,localText:localizedNamingNote,phaseLabel:localNamingPhase,pillarLabel:namingPillarToken});
   if(directionPanel)card.append(directionPanel);

   const primaryBalance=showNamingBalanceContext(chartView.balanceContext,parts,false,chartView.groundingContext,chartView.groupContext,natal.structuralBasis,review);if(primaryBalance)card.append(primaryBalance);
   const alternativeBalance=showNamingBalanceContext(alternateView?.balanceContext,parts,true,alternateView?.groundingContext,alternateView?.groupContext,natal.structuralBasis,alternatives?{sounds:alternatives.variants[1],meanings:{entries:[]}}:null);if(alternativeBalance)card.append(alternativeBalance);
  }
  if(hasPrimary)listRows(card,'Declared sounds',review.sounds.entries,review.sounds.adjacent,parts);
  const conditionalPrimary=showConditionalAffricateContext(review.sounds,chartView,parts);if(conditionalPrimary)card.append(conditionalPrimary);
  if(parts.some(part=>part.meaning))listRows(card,'Chosen meanings',review.meanings.entries,review.meanings.adjacent,parts);
  if(!hasPrimary)card.append(el('p','No first sounds entered. This result uses meaning only.'));
  if(!parts.some(part=>part.meaning))card.append(el('p','No meaning selected. This result uses sounds only.'));
  if(alternatives){
   listRows(card,'Other declared pronunciation',alternatives.variants[1].entries,alternatives.variants[1].adjacent,parts);
   const conditionalAlternate=showConditionalAffricateContext(alternatives.variants[1],alternateView,parts,1);if(conditionalAlternate)card.append(conditionalAlternate);
   const boundaries=el('ul');boundaries.dataset.namingPronunciationBoundaries='';
   const variants=alternatives.variants.map(({entries,adjacent})=>({
    entries,edges:adjacent.filter(edge=>edge.acrossNameParts),
   }));
   for(const [index,edge] of alternatives.boundaries.entries()){
    const row=el('li');
    row.append(localizedNamingNote('span',lang=>{
     const relation=nameFlowLabel(edge.stableRelation,lang);
     const description={
      'same-phase-pair':nameWords(lang,'same phase pair and relation in both ('+relation+')','두 발음에서 오행의 짝과 관계가 같습니다('+relation+').','二つの発音で五行の組と関係は同じです（'+relation+'）。'),
      'same-flow-different-phases':nameWords(lang,'same kind of flow ('+relation+'), but the phases change','오행의 짝은 달라지지만 관계는 같습니다('+relation+').','五行の組は異なりますが、関係は同じです（'+relation+'）。'),
      'different-flow':nameWords(lang,'relation changes between these pronunciations','발음에 따라 오행의 관계가 달라집니다.','発音によって五行の関係が変わります。'),
      'different-pairs-with-gap':nameWords(lang,'checked phase pairs differ; some pronunciation evidence is missing','확인된 오행의 짝이 다르고, 일부 발음은 확인할 수 없습니다.','確認した五行の組は異なり、一部の音は確認できません。'),
     }[edge.pairStatus]??nameWords(lang,'not enough evidence to compare','비교에 필요한 정보가 부족합니다.','比較に必要な情報が足りません。');
     const from=namePartCaption(parts[edge.fromPart].kind,null,lang,parts[edge.fromPart].label);
     const to=namePartCaption(parts[edge.toPart].kind,null,lang,parts[edge.toPart].label);
     return from+nameWords(lang,' to ',' → ',' → ')+to+': '+description;
    }));
    row.dataset.namingBoundaryPair=edge.pairStatus;
    for(const [n,{entries,edges}] of variants.entries()){
     const {from,to,relation}=edges[index];
     const note=localizedNamingNote('p',lang=>nameReadType(n,lang)+': '+phaseDirection(entries[from],entries[to],relation,lang),'marker-lens');
     row.append(note);
    }
    boundaries.append(row);
   }
   if(boundaries.childElementCount)card.append(el('h3','Sound at the name boundary'),boundaries);
   const witnesses=namingPartialWitnessSection(alternatives,parts);
   if(witnesses)card.append(witnesses);
   if(alternatives.withinParts?.length){
    const section=details('What changes within one name part?');
    section.dataset.namingWithinPronunciations='';
    section.append(el('p','This compares the same declared syllable positions within each name part. It never aligns pronunciations with different syllable counts.','marker-lens'));
    for(const item of alternatives.withinParts){
     const part=el('section');part.dataset.namingWithinPart=parts[item.part].kind;part.dataset.status=item.status;
     const title=el('h4',parts[item.part].label);
     if(get(parts[item.part].kind+'-name'))title.setAttribute('translate','no');
     part.append(title);
     if(item.status==='different-syllable-counts'){
      part.append(localizedNamingNote('p',lang=>nameWords(lang,'The two pronunciations have different syllable counts ('+item.counts.join(' and ')+'). No pairs are aligned.','두 발음의 음절 수가 '+item.counts.join('개와 ')+'개로 달라, 같은 위치끼리 비교하지 않습니다.','二つの発音で音節数が'+item.counts.join('と')+'で異なるため、同じ位置同士の比較は行いません。'),'marker-lens'));
     }else{
      const list=el('ol');
      for(const edge of item.edges){
       const row=el('li');
       const [from,to]=[edge.fromSyllable+1,edge.toSyllable+1];
       row.append(localizedNamingNote('span',lang=>nameWords(lang,'Syllables '+from+' and '+to+'.',from+'번째와 '+to+'번째 음절',from+'番目と'+to+'番目の音節')));
       row.dataset.namingWithinPairStatus=edge.pairStatus;
       for(const [n,phases] of edge.phasePairs.entries()){
        row.append(localizedNamingNote('p',lang=>nameReadType(n,lang)+': '+(phases?phaseDirection({phase:phases[0]},{phase:phases[1]},edge.relations[n],lang):
         nameWords(lang,'At least one sound phase is not classified.','하나 이상의 소리에서 오행을 분류하지 못했습니다.','一方または両方の音の五行を分類できません。')),'marker-lens'));
       }
       list.append(row);
      }
      part.append(list);
     }
     section.append(part);
    }
    card.append(section);
   }
  }
  card.append(el('p','These associations are not a name grade and do not predict outcomes.'));
  if(chartView)holdNamingComparison(card,chartView,otherRows,parts,{
   sound:describeNamingFlow(review.sounds.adjacent),
   meaning:describeNamingFlow(review.meanings.adjacent),
   other:alternatives?describeNamingFlow(alternatives.variants[1].adjacent):null,
  });
  result.append(card);
  status.focus();
 }catch(error){status.textContent=error.message;}
});
form.querySelector('button[type=submit]').disabled=false;


// Fill the teaching inputs only on entry, never edit an active personal form or submit it.
const workedNaming=workedNamingExample(location.search);
if(workedNaming&&!birthForm.elements.date.value&&!hasNamingInputs()){
 const {birthDate,birthTime,zone,dayRule,name,onsets,lesson}=workedNaming;
 for(const [key,value] of Object.entries({date:birthDate,time:birthTime,zone,dayRule}))birthForm.elements[key].value=value;
 form.elements['given-name'].value=name;
 const picker=pickers.get('given');picker.first.value=onsets[0];picker.addRow().value=onsets[1];
 birthStep.open=true;
 const note=el('p');note.id='worked-naming-example';note.className='marker-lens';
 note.append(localizedNamingNote('span',l=>nameWords(l,
  'Fictional example loaded. Use the untimed chart, then compare the two declared sounds. ',
  '가상의 예시를 불러왔습니다. 생시를 비워 둔 채 명식을 조회하고, 입력된 두 소리를 비교해 보세요. ',
  '架空の例を読み込みました。出生時刻は空欄のまま命式を確認し、入力済みの二つの音を比べてください。 ')));
 const back=localizedNamingNote('a',l=>nameWords(l,'Return to the example','예제 해설로 돌아가기','例の解説に戻る'));
 back.href='hidden-stems.html#'+lesson;back.className='theory-link';note.append(back);birthForm.prepend(note);
 for(const field of [birthForm,form])field.addEventListener('input',()=>{note.hidden=true;},{once:true});
}
