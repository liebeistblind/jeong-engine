import {relationshipOverviewCue,relationshipOverviewContext} from './relationship-overview-copy.mjs';
import {bindSettingsSubmit} from './settings-dialog-submit.mjs';
import {solarTermDisplayName} from '../../docs/solar-term-display.mjs';
import {currentCalendarPeriods,currentDaeunOptions} from './current-calendar-periods.mjs';
import {modeledDaeunCalendarWindow} from './daeun-windows.mjs';
import {dateConcurrentClock,dateElapsedDuration} from './date-concurrent-clock.mjs';
import {longConditionalSolarCopy,longSolarRoleLabel,longSolarRoleName,longSolarStemLabel} from './long-conditional-solar-copy.mjs';
import {KOREAN_MANSE_REFERENCE_LONGITUDE,koreanUntimedWindowCopy,resolveBirthClockConvention,mountRegionalBirthClock} from './korean-manse-reference.mjs';
import {pairedDateWindowShareCopy} from './date-paired-window-share-copy.mjs';
import {dateDurationShareContrastCopy,dateWindowShareCopy,dateWindowSharePercent,pairedDateWindowShareLabels} from './date-window-share-copy.mjs';
import {relationshipOneDecadeSolarCopy,relationshipStaggeredDecadeSolarCopy,relationshipStaggeredDecadeDailyCopy} from './relationship-one-decade-solar-copy.mjs';
import {RELATIONSHIP_SCALE_LOCALES,RELATIONSHIP_SCALE_LOCALE_KEY,relationshipScaleCopy,relationshipScaleLocale,relationshipScaleDuration} from './relationship-scale-copy.mjs';
import { ChartInputError,chart,birthSolarMinuteBoundary,parseBirthLongitude,ilunFor,birthHourPossibilitiesFor,monthRootClockPossibilitiesFor,dayPillarReferenceFor,readCivil,natalBasicsFor,natalMarkerIndexFor,koreanLunarToGregorian,gregorianToKoreanLunar,dailyCalendarFor,periodPillarFields,cheonbokFor,civilDateAt,todayIlunAt,chartAtCalendarDay,alignedNatalPeriodsForCalendarDay,solarMonthSequenceFor,chartAtSolarMonth,civilMonthsForWolun,solarTimingAtInstant,timingAt,alignedNatalPeriods,compareTimingEndpoints,compareDaeunDirections,civilClockAt,utcOptions,daeunPeriodsAtAge,daeunObservationPossibilities,compareDaeunObservationPossibilities,compareDaeunDirectionsAtObservation,daeunCountedYearView,daeunStartingAgeView,chartAtDaeunYear } from './index.mjs';
import {compareReviewedDateEvidence,dateShortlistLane,candidateRepeatScope,MAX_CANDIDATE_DATES,reviewCandidateDates} from './date-review.mjs';
import {workedCalendarExample,workedDateExample,workedRelationshipExample,workedTimingExample} from './worked-calendar-examples.mjs';
import {analyzeRelationship,compareConditionalPairOrigins,compareConditionalRelationshipTiming,compareRelationshipTimingObservations,relationshipPairPossibilities,relationshipConditionalRoles,relationshipCueExampleLocations,relationshipCuePossibilities,relationshipNatalCuePossibilities,relationshipTimingContext} from './relationship-analysis.mjs';
import {relationshipPerspectiveRoles,relationshipReading,visibleDayPhaseBridge} from './relationship-reading.mjs';
import {traditionalPartnerSymbolFor,possibleHourPartnerSymbolsFor} from './traditional-partner-symbol.mjs';
import {analyzeTimingLayers,compareFeasibleTimingRoleObservations,comparePersonalTimingObservations,summarizeStructuralCutover} from './timing-analysis.mjs';
import {timingReadingQuestion} from './timing-reading-prompts.mjs';
import {LIFE_QUESTIONS} from './timing-life-questions.mjs';
import {natalInteractionRulesFor} from './natal-interactions.mjs';
import {coexistingQuestionFactors,conditionalLifeQuestionAgreement} from './timing-question-occupied-evidence.mjs';
import {coexistingQuestionBranchRule,questionBranchFactorChoices} from './timing-question-branch-coexistence.mjs';
import { normalizeBirthFields } from './birth-fields.mjs';
const get=id=>document.getElementById(id);
const form=get('chart-form');
let relationshipPractice=null;
const ilunTodayStatus=get('ilun-today-status');
get('use-today-ilun').addEventListener('click',()=>{
 ilunTodayStatus.textContent='';
 try{
  const fields=form.elements;
  const today=todayIlunAt(Date.now(),{zone:fields.zone.value,dayRule:resolveBirthClockConvention({zone:fields.zone.value,dayRule:fields.dayRule.value,recorded:fields.recordedBirthClock?.checked}).dayRule});
  fields.ilunDate.value=today.date;
  fields.ilunTime.value='';
  fields.ilunFold.value='';
  if(!form.reportValidity())return;
  form.requestSubmit();
  const result=get('ilun-layer'),title=get('ilun-heading');
  calendarLayout?.reveal('#ilun-layer');
  if(!result.hidden&&result.getClientRects().length){
   title.tabIndex=-1;
   title.focus({preventScroll:true});
   result.scrollIntoView({block:'start'});
  }
 }catch(error){ilunTodayStatus.textContent=error.message;}
});
function node(tag, text, cls){
 const el=document.createElement(tag);
 if(text!==null&&text!==undefined)el.textContent=text;
 if(cls)el.className=cls;
 return el;
}
const nativeAriaLabels=new WeakMap();
document.addEventListener('jeong:site-language',()=>{
 for(const element of document.querySelectorAll('[data-native-aria-label]'))nativeAriaLabels.get(element)?.();
});
function localizedA11yLabel(element,attribute,write){
 const paint=()=>element.setAttribute(attribute,write(relationshipScaleLocale(document.documentElement.lang)));
 element.dataset.nativeAriaLabel='';
 nativeAriaLabels.set(element,paint);paint();
 return element;
}
const localizedAriaLabel=(element,write)=>localizedA11yLabel(element,'aria-label',write);
function dayCycleLink(stem,branch){
 const reference=dayPillarReferenceFor(stem,branch);
 if(!reference)return null;
 const n=reference.ordinal;
 const link=dateWindowText('a',l=>({en:'Cycle '+n+'/60',ko:'육십갑자 '+n+'/60',ja:'六十干支 '+n+'/60'})[l],'day-cycle-link');
 link.href='day-pillar-directory.html#'+reference.id;
 localizedAriaLabel(link,l=>{
  const pillar=untimedPillarText(reference.pillar,l);
  return l==='ko'?pillar+', 육십갑자 '+n+'번째 항목 보기':l==='ja'?pillar+'、六十干支の第'+n+'項目を開く':pillar+', pair '+n+' of 60: open its directory entry';
 });
 return link;
}
function card(key,p){
 const h=node('article',null,'pillar-card '+key);
 const title=node('h3',null,'title'), position=node('a',key);
 position.href='reading.html#position-'+key;
 position.setAttribute('aria-label','About the '+key+' position');
 title.append(position);
 h.append(title,node('p',p?.pillar||'Unknown','roman'));
 if(p){
  const refs=node('p',null,'pillar-refs');
  for(const [type, label] of [['stem',p.stem],['branch',p.branch]]){
   const a=node('a',type==='stem'?'Stem':'Branch'); a.href=(type==='stem'?'stems.html#':'branches.html#')+type+'-'+label.toLowerCase();
   a.setAttribute('aria-label','Read about '+label+' (the '+key+' '+type+')');
   refs.append(a);
  }
  const dayReference=key==='day'?dayCycleLink(p.stem,p.branch):null;
  if(dayReference)refs.append(dayReference);
  const g=node('p',p.characters,'ideographs');g.lang='zh-Hant';
  h.append(g,node('p',p.stemPolarity+' '+p.stemElement+' · '+p.branchPolarity+' '+p.branchElement,'detail'),refs);
 }
 return h;
}
const natalDisplayDefaults={roles:true,hidden:true,stages:true,spirits:true,yearSpirits:false,voids:true,markers:false};
let natalDisplay={...natalDisplayDefaults};
try{
 const saved=JSON.parse(localStorage.getItem('jeong.manse.natal-display')||'{}');
 for(const key of Object.keys(natalDisplay))if(typeof saved?.[key]==='boolean')natalDisplay[key]=saved[key];
}catch{}
const natalDisplayText={
 en:{title:'Birth chart display',roles:'Ten Gods',hidden:'Hidden Stems',stages:'Twelve Stages',spirits:'Twelve Branch Markers',yearSpirits:'Twelve Branch Markers (year)',voids:'Void Branches',markers:'Other markers',more:'More',none:'None'},
 ko:{title:'원국 표시 설정',roles:'십성',hidden:'지장간',stages:'12운성',spirits:'12신살',yearSpirits:'연지 기준 12신살',voids:'공망',markers:'기타 신살',more:'더 보기',none:'해당 없음'},
 ja:{title:'命式の表示設定',roles:'通変星',hidden:'蔵干',stages:'十二運星',spirits:'十二神殺',yearSpirits:'年支基準の十二神殺',voids:'空亡',markers:'その他の神殺',more:'もっと見る',none:'該当なし'},
};
const natalRowGroups={'stem-role':'roles','principal-role':'roles',hidden:'hidden',stages:'stages','day-marker':'spirits',
 'year-marker':'yearSpirits','day-void':'voids','year-void':'voids',symbolic:'markers'};
const natalRowGuides={stem:'stems.html',branch:'branches.html','stem-role':'ten-gods.html','principal-role':'ten-gods.html',
 hidden:'hidden-stems.html',stages:'twelve-stages.html#cycle','day-marker':'twelve-spirits.html#derive',
 'year-marker':'twelve-spirits.html#two-anchors','day-void':'void-branches.html','year-void':'void-branches.html',symbolic:'#calendar-rule-details'};
const stageKo={Jangsaeng:'장생',Mogyok:'목욕',Gwandae:'관대',Geollok:'건록',Jewang:'제왕',Soe:'쇠',Byeong:'병',Sa:'사',Myo:'묘',Jeol:'절',Tae:'태',Yang:'양'};
const spiritsKo={jisal:'지살',nyeonsal:'년살',wolsal:'월살',mangshinsal:'망신살',jangseongsal:'장성살',banansal:'반안살',
 yeokmasal:'역마살',yukhaesal:'육해살',hwagaesal:'화개살',geopsal:'겁살',jaesal:'재살',cheonsal:'천살'};
const natalMarkerTerms={
 cheoneul:['천을귀인','天乙貴人'],munchang:['문창귀인','文昌貴人'],hakdang:['학당귀인','学堂貴人'],cheonju:['천주귀인','天厨貴人'],
 bokseong:['복성귀인','福星貴人'],taeguk:['태극귀인','太極貴人'],nakjeonggwan:['낙정관살','落井関殺'],amrok:['암록','暗禄'],
 geumyeo:['금여','金輿'],hongyeom:['홍염살','紅艶殺'],cheondeok:['천덕귀인','天徳貴人'],woldeok:['월덕귀인','月徳貴人'],geollok:['건록','建禄'],gochosal:['고초살','枯草殺'],
 hyeoprok:['협록','夾禄'],cheonbok:['천복귀인','天福貴人'],cheongwan:['천관귀인','天官貴人'],mungok:['문곡귀인','文曲貴人'],
 baekho:['백호살','白虎殺'],gwaegang:['괴강살','魁罡殺'],hyeonchim:['현침살','懸針殺'],hyosin:['효신살','梟神殺'],
 yangcha:['양차','陽差'],eumchak:['음착','陰錯'],goran:['고란살','孤鸞殺'],myeongye:['명예살','名誉殺'],
 cheonmun:['천문성','天門星'],dohwa:['도화살','桃花殺'],yeokma:['역마살','駅馬殺'],wonjin:['원진','怨嗔'],
 gwimun:['귀문','鬼門'],yangin:['양인살','羊刃'],bin:['비인살','飛刃'],cheonui:['천의성','天医'],gugin:['국인귀인','国印貴人'],
 'gwan-gwi-hakgwan':['관귀학관','官貴学館'], 'heavenly-net':['천라','天羅'],'earthly-net':['지망','地網'],
};
function natalSummaryTerm(term,kind){
 if(!term)return 'Withheld';
 const stage=kind==='stage';
 const link=dateWindowText('a',l=>l==='en'?(stage?term.label:term.name):
  l==='ja'?term.characters:(stage?stageKo[term.name]:spiritsKo[term.id])??term.name);
 link.href=(stage?'twelve-stages.html#':'twelve-spirits.html#')+term.id;
 return link;
}
function markerGuideHref(id){
 return ['yangcha','eumchak'].includes(id)?'yangcha-eumchak.html#rosters':id+'.html';
}
function natalMarkerLink(match){
 const labels=match.id==='yangin'&&match.scope==='yin-comparison'?['음인 비교','陰刃の比較']:natalMarkerTerms[match.id];
 const link=dateWindowText('a',l=>l!=='en'&&labels?labels[l==='ko'?0:1]:match.label??match.id[0].toUpperCase()+match.id.slice(1));
 link.href=match.section==='interactions-layer'?'natal-interactions.html#'+match.id:
  !labels?'#'+match.section:markerGuideHref(match.id);
 return link;
}

function renderNatalBasics(reading){
 const panel=get('natal-basic-panel'),mount=get('natal-basic-summary');
 const columns=[...natalBasicsFor(reading)].reverse(),markerIndex=natalMarkerIndexFor(reading);
 const table=node('table',null,'natal-basics-table');
 table.append(toolView==='calendar'?calendarLabel('caption',t=>t.caption):node('caption','Birth positions and their confirmed fields. An unknown or ambiguous birth sign is never filled in.'));
 const head=node('thead'),headRow=node('tr'),corner=node('th','Field');corner.scope='col';headRow.append(corner);
 for(const {position} of columns){
  const title=position[0].toUpperCase()+position.slice(1);
  const h=node('th',toolView==='calendar'?null:title);
  if(toolView==='calendar'){
   h.dataset.position=position;
   const link=node('a',title);link.href='reading.html#position-'+position;h.append(link);
  }
  h.scope='col';headRow.append(h);
 }
 head.append(headRow);table.append(head);
 const body=node('tbody'),more=node('tbody');
 const status=s=>s==='ambiguous'?'Ambiguous':'Unknown';
 const sign=(s,kind,code)=>{
  if(!s)return status(code);
  const block=node('span');
  const hanja=node('small',s.character);hanja.lang='ko-Hani';
  const label=node(toolView==='calendar'?'a':'b',s[kind]);
  if(toolView==='calendar')label.href=(kind==='stem'?'stems.html#stem-':'branches.html#branch-')+s[kind].toLowerCase();
  block.append(label,' ',hanja,node('small',s.polarity+' '+s.element,'natal-basic-quality'));
  return block;
 };
 const marker=value=>value?.name??'Withheld';
 const roleValue=role=>{
  if(!role)return 'Withheld';
  if(toolView!=='calendar')return role.label;
  const link=dateWindowText('a',l=>longSolarRoleName(role,l));link.href='ten-gods.html#'+role.id;return link;
 };
 const flag=value=>value===true?'Match':value===false?'No match':'Withheld';
 const fields=[
  ['stem','Stem',x=>sign(x.stem,'stem',x.stemStatus)],
  ['branch','Branch',x=>sign(x.branch,'branch',x.branchStatus)],
  ['stem-role','Stem Ten God',x=>x.dayMaster?'Day Master':roleValue(x.visibleRole)],
  ['principal-role','Main hidden Ten God',x=>roleValue(x.principalRole)],
  ['hidden','Hidden stems',x=>{
   if(!x.hiddenStems)return status(x.branchStatus);
   const stack=node('span',null,'natal-basic-stack');
   for(const part of x.hiddenStems){
    const line=node('small',part.stem+' '),hanja=node('span',part.character);
    hanja.lang='ko-Hani';line.append(hanja);line.title=part.role;stack.append(line);
   }
   return stack;
  }],
  ['stages','Twelve Stages',x=>{
   if(toolView==='calendar')return natalSummaryTerm(x.stages.fireEarth,'stage');
   const first=x.stages.fireEarth,other=x.stages.waterEarth;
   if(!first)return 'Withheld';
   if(!other||first.id===other.id)return first.name;
   const column=node('span',null,'natal-basic-stack');
   column.append(node('small',first.name+' (Fire)'),node('small',other.name+' (Water)'));
   return column;
  }],
  ['day-marker','Branch marker (Day)',x=>toolView==='calendar'?natalSummaryTerm(x.branchMarkers.day,'spirit'):marker(x.branchMarkers.day)],
  ['year-marker','Branch marker (Year)',x=>toolView==='calendar'?natalSummaryTerm(x.branchMarkers.year,'spirit'):marker(x.branchMarkers.year)],
  ['day-void','Void branch (Day)',x=>flag(x.voidMatches.day)],
    ['year-void','Void branch (Year)',x=>flag(x.voidMatches.year)],
  ['symbolic','Symbolic matches',x=>{
   const matches=markerIndex.byPillar[x.position];
   if(!matches.length){
    return markerIndex.targetStatus[x.position]!=='confirmed'?'Not fully known':
     markerIndex.status==='partial-input'?'None confirmed':'No match';
   }
   if(toolView==='calendar'){
    const stack=node('div',null,'natal-marker-cell');
    for(const match of matches.slice(0,2))stack.append(natalMarkerLink(match));
    if(matches.length>2){
     const rest=node('details',null,'natal-marker-more');
     rest.append(dateWindowText('summary',l=>natalDisplayText[l].more+' +'+(matches.length-2)));
     const list=node('div');for(const match of matches.slice(2))list.append(natalMarkerLink(match));
     rest.append(list);stack.append(rest);
    }
    return stack;
   }
   const group=node('ul',null,'natal-basic-matches');
   for(const match of matches){
    const title=match.label??match.id.split('-').map(word=>word.charAt(0).toUpperCase()+word.slice(1)).join(' ');
    const link=node('a',title);link.href='#'+match.section;
    const item=node('li');item.append(link);
    if(match.scope==='yin-comparison')item.append(node('small',' (Yin comparison)'));
    if(match.peers?.length)item.append(node('small',' · '+match.peers.join(', ')));
    group.append(item);
   }
   return group;
  }],
 ];
 if(toolView==='calendar'){
  fields.unshift(...fields.splice(fields.findIndex(f=>f[0]==='stem-role'),1));
  for(const id of ['day-void','year-void'])fields.splice(fields.findIndex(f=>f[0]===id),1);
 }
 for(const [field,label,format] of fields){
  const row=node('tr'),header=node('th');header.scope='row';row.dataset.natalDisplayField=field;
  const groups={stages:'stages','day-marker':'spirits','year-marker':'yearSpirits',symbolic:'markers'};
  const key=groups[field];
  const txt=key&&toolView==='calendar'?dateWindowText('span',l=>natalDisplayText[l][key]):
   toolView==='calendar'&&field==='principal-role'?calendarLabel('span',t=>t.principalRole):node('span',label);
  if(toolView==='calendar'&&natalRowGuides[field]){
   const link=node('a');link.href=natalRowGuides[field];link.append(txt);header.append(link);
  }else header.append(txt);
  row.append(header);
  for(const x of columns){
   const cell=node('td');cell.dataset.position=x.position;cell.dataset.field=field;
   cell.append(format(x));
   if(toolView==='calendar'&&field==='branch'&&x.position==='day'&&x.stem&&x.branch){
    const reference=dayCycleLink(x.stem.stem,x.branch.branch);
    if(reference){
     reference.textContent=reference.textContent.replace(/^Cycle /,'');
     reference.translate=false;
     const foot=node('small',null,'natal-basic-quality');foot.append(reference);cell.append(foot);
    }
   }
   row.append(cell);
  }
  (toolView==='calendar'&&!calendarBasicFields.has(field)?more:body).append(row);
 }
 table.append(body);mount.replaceChildren(table);
 const note=node('p','Symbolic matches list confirmed evidence only. Links lead to the original rule checks; several labels may share one sign or pair.');
 if(toolView==='calendar'){
  more.id='natal-extra-rows';table.append(more);
  const panel=get('calendar-natal-actions');
  const prior=panel.querySelector('details')?.open??false;
  const settings=node('details',null,'calendar-natal-display');settings.open=prior;
  settings.append(dateWindowText('summary',l=>natalDisplayText[l].title));
  const choices=node('div',null,'calendar-natal-display-choices');
  const render=()=>{
   for(const row of table.querySelectorAll('[data-natal-display-field]')){
    const setting=natalRowGroups[row.dataset.natalDisplayField];
    row.hidden=!!setting&&!natalDisplay[setting];
   }
   more.hidden=!Array.from(more.rows).some(row=>!row.hidden);
   get('calendar-compact-voids').hidden=!natalDisplay.voids;

  };
  for(const key of Object.keys(natalDisplayDefaults)){
   const label=node('label'),check=node('input');check.type='checkbox';check.checked=natalDisplay[key];
   check.name='natal-display-'+key;check.setAttribute('aria-controls','natal-basic-summary');
   check.addEventListener('change',()=>{
    natalDisplay[key]=check.checked;
    try{localStorage.setItem('jeong.manse.natal-display',JSON.stringify(natalDisplay));}catch{}
    render();
   });
   label.append(check,dateWindowText('span',l=>natalDisplayText[l][key]));choices.append(label);
  }
  settings.append(choices);panel.replaceChildren(settings);render();
 }else mount.append(note);
 panel.hidden=false;
}

function renderBirthClockFields(info,rows,dateLabel='Recorded local date'){
 rows.replaceChildren();
 const add=(key,value)=>rows.append(node('dt',key),node('dd',value));
 add(dateLabel,info.civilDate);
 add('Recorded local time',info.civilTime??'Unknown (not entered)');
 add('Time zone',info.zone);
 if(info.status==='resolved'){
  const seconds=Math.abs(info.utcOffsetSeconds);
  const clock=[Math.floor(seconds/3600),Math.floor(seconds%3600/60)];
  if(seconds%60)clock.push(seconds%60);
  const offset='UTC'+(info.utcOffsetSeconds<0?'−':'+')+clock.map(x=>String(x).padStart(2,'0')).join(':');
  add('UTC offset used',offset);
  add('Resolved UTC instant',info.utc.replace('T',' ').replace('.000Z',' UTC'));
  if(info.selectedOccurrence){
   const clockLabels={
    en:['Repeated local time','Earlier occurrence','Later occurrence'],
    ko:['중복 출생 시각','앞선 시각','나중 시각'],
    ja:['重複した出生時刻','早い方の時刻','遅い方の時刻'],
   };
   rows.append(dateWindowText('dt',l=>clockLabels[l][0]),
    dateWindowText('dd',l=>clockLabels[l][info.selectedOccurrence==='earlier'?1:2]));
  }
 }else{
  add('UTC instant and offset','Not selected without a birth time.');
 }
 add('Day pillar boundary','');
 rows.lastElementChild.replaceWith(dateWindowText('dd',l=>(info.thresholdLocal==='23:00'?
  {en:'23:00 (next day’s pillar)',ko:'23:00 (다음 날 일주)',ja:'23:00（翌日の日柱）'}:
  {en:'00:00 (midnight)',ko:'00:00 (자정)',ja:'00:00（午前0時）'})[l]));
 if(info.dayPillarDate&&info.dayPillarDate!==info.civilDate)add('Date used for the Day Pillar',info.dayPillarDate);
  if(info.clockBasis==='mean-solar'){
  const shift=info.longitudeCorrectionSeconds;
  const seconds=Math.abs(shift),clock=[Math.floor(seconds/3600),Math.floor(seconds%3600/60),seconds%60];
  const offset=(shift<0?'−':'+')+clock.map(x=>String(x).padStart(2,'0')).join(':');
  add('Birth longitude',String(info.birthLongitude)+'° (east positive)');
  add('Longitude / solar-time correction',offset+' from recorded civil time to local mean solar time.');
  add('Birth day/hour reference',info.pillarReferenceTime.replace('T',' ')+' (mean solar time)');
 }else if(info.clockBasis==='unknown-clock'){
  add('Longitude / solar-time correction','Not applied because the birth time is unknown.');
 }else add('Longitude / solar-time correction','Not applied.');
}
function renderBirthClock(info){
 renderBirthClockFields(info,get('birth-clock-fields'));
 get('birth-clock-trace').hidden=false;
}

const untimedEditors=new WeakMap();
const untimedLabels={
 en:{title:'Possible Hour Pillars',count:n=>n+' possible Hour Pillars. No Hour Pillar has been assigned.',times:z=>'The times are local to '+z+'. The first and last minutes are both included.',skipped:n=>n+' local minutes did not occur on this date.',repeated:'When the clock ran back, the earlier and later occurrences are listed separately.',mean:'The longitude is applied to the possible times below. It does not settle the birth time.',window:n=>n+(n===1?' time window':' time windows'),varies:a=>new Intl.ListFormat('en').format(a)+' may change within this candidate.',error:'The possible time windows could not be calculated.'},
 ko:{title:'가능한 시주 확인',count:n=>'가능한 시주는 '+n+'가지입니다. 이 가운데 하나를 시주로 확정하지 않습니다.',times:z=>'아래 시각은 '+z+' 현지 시각입니다. 각 구간의 시작 분과 끝 분을 모두 포함합니다.',skipped:n=>'시계가 앞으로 조정되면서 이 날짜에는 존재하지 않는 현지 시각이 '+n+'분 있습니다.',repeated:'시계가 뒤로 조정돼 같은 시각이 두 번 나타난 경우, 앞선 시각과 뒤 시각을 나누어 표시합니다.',mean:'입력한 경도는 아래 후보 시각을 계산할 때만 적용합니다. 출생 시각을 확정하는 것은 아닙니다.',window:n=>'시간대 '+n+'개',varies:a=>a.join('·')+'가 후보 시각에 따라 달라질 수 있습니다.',error:'가능한 시간대를 계산하지 못했습니다.'},
 ja:{title:'時柱の候補を確認',count:n=>'時柱の候補は'+n+'通りです。いずれも出生時の時柱としては確定しません。',times:z=>'以下は '+z+' の現地時刻です。各時間帯の最初と最後の分を含みます。',skipped:n=>'時計を進めたため、この日に存在しなかった現地時刻が'+n+'分あります。',repeated:'時計を戻して同じ時刻が二度現れた場合は、先の時刻と後の時刻を分けて表示します。',mean:'入力した経度は候補時刻の計算にのみ用います。出生時刻を確定するものではありません。',window:n=>n+'つの時間帯',varies:a=>a.join('・')+'は候補時刻によって変わることがあります。',error:'時刻帯の候補を計算できませんでした。'},
};
function untimedPillarText(value,locale){
 if(locale==='en')return value;
 const [stem,branch]=value.split(' ');
 const s='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' ').indexOf(stem);
 const b='Ja Chuk In Myo Jin Sa O Mi Sin Yu Sul Hae'.split(' ').indexOf(branch);
 if(s<0||b<0||s%2!==b%2)return value;
 return (locale==='ko'?'갑을병정무기경신임계':'甲乙丙丁戊己庚辛壬癸')[s]+(locale==='ko'?'자축인묘진사오미신유술해':'子丑寅卯辰巳午未申酉戌亥')[b];
}
document.addEventListener('jeong:site-language',event=>{
 const language=relationshipScaleLocale(event.detail?.language);
 for(const root of document.querySelectorAll('[data-native-untimed]'))untimedEditors.get(root)?.(language);
});
function renderBirthHourPossibilities(chartInput){
 if(chartInput.birthTime)return;
 const showKoreanWindows=chartInput.zone==='Asia/Seoul'&&!chartInput.recordedBirthClock&&!chartInput.birthLongitude;
 let locale=relationshipScaleLocale(document.documentElement.lang);
 const controls=node('details',null,'calendar-trace');controls.id='birth-hour-possibilities';
 let comparison=null;
 const editors=[];
 function paint(language){
  locale=language;
  controls.lang=language;
  if(comparison)comparison.lang=language;
  for(const apply of editors)apply();
 }
 const write=(tag,make,cls)=>{
  const element=node(tag,null,cls);
  const apply=()=>{element.textContent=make(untimedLabels[locale],koreanUntimedWindowCopy[locale],locale);};
  apply();editors.push(apply);return element;
 };
 const pillar=(value,language)=>untimedPillarText(value,language);
 controls.dataset.nativeUntimed='';
 untimedEditors.set(controls,paint);
 controls.append(write('summary',strings=>strings.title));
 const output=node('div');
 controls.append(output);
 controls.addEventListener('toggle',()=>{
  if(!controls.open||output.childNodes.length)return;
  try{
   const result=birthHourPossibilitiesFor(chartInput);
   output.append(write('p',strings=>strings.count(result.candidates.length),'marker-lens'));
   output.append(write('p',strings=>strings.times(result.zone)));
   if(result.validLabels<1440)output.append(write('p',strings=>strings.skipped(1440-result.validLabels),'marker-lens'));
   if(result.occurrences>result.validLabels)output.append(write('p',strings=>strings.repeated,'marker-lens'));
   if(result.clockBasis==='mean-solar')output.append(write('p',strings=>strings.mean,'marker-lens'));
   if(showKoreanWindows)output.append(write('p',(_,copy)=>copy.civilScope,'marker-lens'));
   for(const candidate of result.candidates){
    const group=node('details',null,'tg-trace');group.dataset.hourCandidate=candidate.hour.pillar;
    const summary=node('summary');
    summary.append(write('span',(strings,_,lang)=>pillar(candidate.hour.pillar,lang)+' · '+strings.window(candidate.windows.length)));
    if(candidate.varyingPillars.length){
     summary.append(' (',write('span',(strings,copy)=>strings.varies(candidate.varyingPillars.map(key=>copy[key]))),')');
    }
    group.append(summary);
    const windows=node('ul');
    for(const row of candidate.windows){
     const li=node('li');
     const clock=row.first===row.last?row.first:row.first+'–'+row.last;
     li.append(write('span',(_,copy)=>clock+(row.fold?' · '+copy[row.fold]+' ('+utcOffsetLabel(row.offsetSeconds)+')':''),'hour-window-label'));
     li.append(write('p',(_,copy,lang)=>['year','month','day'].map(key=>copy[key]+': '+pillar(row.pillars[key].pillar,lang)).join(' · '),'marker-lens'));
     windows.append(li);
    }
    group.append(windows);output.append(group);
   }
  }catch{output.append(write('p',strings=>strings.error,'marker-lens'));}
 });
 if(showKoreanWindows){
  comparison=node('details',null,'calendar-trace');
  comparison.dataset.koreanUntimedWindows='';
  comparison.id='korean-untimed-windows';
  comparison.append(write('summary',(_,copy)=>copy.title),write('p',(_,copy)=>copy.scope,'marker-lens'));
  const list=node('div');
  comparison.append(list);
  comparison.addEventListener('toggle',()=>{
   if(!comparison.open||list.childNodes.length)return;
   try{
    const result=birthHourPossibilitiesFor({...chartInput,birthLongitude:KOREAN_MANSE_REFERENCE_LONGITUDE});
    const startSeconds=window=>{
     const [hours,minutes]=window.first.split(':').map(Number);
     return hours*3600+minutes*60-window.offsetSeconds;
    };
    const rows=result.candidates.flatMap(candidate=>candidate.windows.map(window=>({candidate,window})))
     .sort((a,b)=>startSeconds(a.window)-startSeconds(b.window));
    const solarVaries=new Set(rows.map(({window:{pillars}})=>pillars.year.pillar+'|'+pillars.month.pillar)).size>1;
    if(solarVaries)list.append(write('p',(_,copy)=>copy.solarBoundary,'marker-lens'));
    const choices=node('ul');
    for(const {candidate,window} of rows){
     const item=node('li');
     item.dataset.hourCandidate=candidate.hour.pillar;
     item.dataset.dayCandidate=window.pillars.day.pillar;
     item.dataset.start=window.first;item.dataset.end=window.last;
     if(window.fold)item.dataset.fold=window.fold;
     const range=window.first===window.last?window.first:window.first+'–'+window.last;
     item.append(write('span',(_,copy)=>range+(window.fold?' ('+copy[window.fold]+', '+utcOffsetLabel(window.offsetSeconds)+')':''),'hour-window-label'),
      write('p',(_,copy,lang)=>copy.day+': '+pillar(window.pillars.day.pillar,lang)+' · '+copy.hour+': '+pillar(candidate.hour.pillar,lang),'marker-lens'));
     if(solarVaries){
      const solar=write('p',(_,copy,lang)=>copy.year+': '+pillar(window.pillars.year.pillar,lang)+' · '+copy.month+': '+pillar(window.pillars.month.pillar,lang),'marker-lens');
      solar.dataset.yearCandidate=window.pillars.year.pillar;solar.dataset.monthCandidate=window.pillars.month.pillar;
      item.append(solar);
     }
     choices.append(item);
    }
    list.append(choices);
   }catch{list.append(write('p',(_,copy)=>copy.unavailable,'marker-lens'));}
  });
  get('birth-clock-trace').after(controls,comparison);
 }else get('birth-clock-trace').after(controls);
 paint(locale);
}

const calendarNoonCopy={
 en:{lunar:d=>'Korean lunar date: '+d+'.',lunarMissing:'Korean lunar date unavailable.',leap:' (leap month)',day:(p,c,z)=>'Daily pillar: '+p+' ('+c+') at 12:00 in '+z+'.',dailyMissing:'Local noon did not resolve uniquely. The day pillar is withheld.',roles:(day,stem,principal,role)=>'Ten Gods from natal '+day+': visible stem '+stem+'; main hidden stem '+principal+' → '+role+'.',rolesMissing:'Ten Gods withheld: the natal day stem is unsettled.',term:isStart=>isStart?'Solar-month boundary':'Middle solar term',annual:(p,a,b)=>p+' · '+a+' to before '+b+'.',monthly:(y,n,p,a,b)=>y+' · Month '+n+' · '+p+' · '+a+' to before '+b+'.',daily:(p,clock,late)=>p+' · '+clock+' · '+(late?'23:00 day boundary.':'Midnight day boundary.'),noonDefault:' Local noon used because no time was entered.',noon:(d,z)=>' · Same calendar observation: '+d+' at local noon in '+z+'.',opened:' The calendar was opened at local noon; the birth details and manual dates were not changed.'},
 ko:{lunar:d=>'음력 '+d, lunarMissing:'음력 날짜를 확인할 수 없습니다.',leap:' (윤달)',day:(p,c,z)=>'현지 정오(12:00) 일주: '+p+'('+c+') · '+z, dailyMissing:'현지 정오에 해당하는 시각을 하나로 확정할 수 없어 일주를 표시하지 않습니다.',roles:(day,stem,principal,role)=>'원국 일간 '+day+' 기준: 천간은 '+stem+', 지장간 본기 '+principal+'의 십성은 '+role+'입니다.',rolesMissing:'원국 일간을 확정할 수 없어 십성은 표시하지 않습니다.',term:isStart=>isStart?'월주가 바뀌는 절기':'중기',annual:(p,a,b)=>p+' 세운 · '+a+'부터 '+b+' 직전까지',monthly:(y,n,p,a,b)=>y+'년 절기 기준 '+n+'번째 월운 · '+p+' · '+a+'부터 '+b+' 직전까지',daily:(p,clock,late)=>p+' 일운 · '+clock+' · '+(late?'23시에 하루가 바뀌는 야자시 기준':'자정에 하루가 바뀌는 기준'),noonDefault:' 시각을 입력하지 않아 현지 정오로 계산했습니다.',noon:(d,z)=>' · 달력에서 선택한 '+d+' 현지 정오 · '+z,opened:' 달력의 현지 정오로 열었습니다. 출생 정보와 직접 입력한 날짜는 바꾸지 않았습니다.'},
 ja:{lunar:d=>'旧暦：'+d,lunarMissing:'旧暦の日付を確認できません。',leap:'（閏月）',day:(p,_,z)=>'現地の正午（12:00）の日柱：'+p+' · '+z,dailyMissing:'現地の正午を一つに特定できないため、日柱は表示しません。',roles:(day,stem,principal,role)=>'命式の日干'+day+'を基準に、天干は'+stem+'、蔵干の本気'+principal+'は'+role+'です。',rolesMissing:'命式の日干を確定できないため、通変星は表示しません。',term:isStart=>isStart?'月柱が切り替わる節入り':'中気',annual:(p,a,b)=>p+'の年運 · '+a+'から'+b+'の直前まで',monthly:(y,n,p,a,b)=>y+'年の第'+n+'節月 · '+p+'の月運 · '+a+'から'+b+'の直前まで',daily:(p,clock,late)=>p+'の日運 · '+clock+' · '+(late?'日付は23時に切り替わります。':'日付は午前0時に切り替わります。'),noonDefault:' 時刻の入力がないため、現地の正午で計算しました。',noon:(d,z)=>' · カレンダーで選んだ '+d+' の現地の正午 · '+z,opened:' カレンダーの現地の正午を表示しました。出生情報や手入力の日付は変更していません。'},
};
const calendarNoonText=(tag,fn,cls)=>dateWindowText(tag,l=>fn(calendarNoonCopy[l],l),cls);
const calendarNoonDate=(d,l)=>new Intl.DateTimeFormat({en:'en-GB',ko:'ko-KR',ja:'ja-JP'}[l],{timeZone:'UTC',dateStyle:'long'}).format(new Date(d+'T00:00:00Z'));
const calendarNoonClock=(utc,zone,l)=>dateConcurrentClock(utc,zone,l,{includeYear:true});

const dailyMonth=get('daily-calendar-month');
let dailyCalendarContext=null;
let dailyBirthDate=null,dailySelectedDate=null,dailyDetailRequested=false;
function resetIlunResult(){
 get('ilun-layer').hidden=true;
 for(const id of ['ilun-pillar-fields','ilun-periods','ilun-marker','ilun-aligned-periods','ilun-endpoint-study'])get(id).replaceChildren();
 get('ilun-aligned-periods').hidden=true;
}
function openIlunFromCalendar(report,day){
 const status=get('daily-calendar-status');
 if(!dailyCalendarContext)return;
 try{
  const opened=chartAtCalendarDay(dailyCalendarContext.chartInput,report,day);
  resetIlunResult();
  renderIlun(opened.ilun,opened.input);syncCalendarTopics();calendarLayout?.reveal('#ilun-layer');
  get('ilun-context').append(calendarNoonText('span',t=>t.opened));
  const heading=get('ilun-heading');heading.tabIndex=-1;heading.focus({preventScroll:true});heading.scrollIntoView({block:'start'});
 }catch(error){status.textContent=error.message||'This calendar day could not be opened.';}
}
function openAlignedPeriodsFromCalendar(report,day){
 const status=get('daily-calendar-status');
 if(!dailyCalendarContext)return;
 try{
  const opened=alignedNatalPeriodsForCalendarDay(dailyCalendarContext.chartInput,report,day);
  resetSeunResult();resetWolunResult();resetIlunResult();
  renderSeun(opened.seun,report.zone,opened.input);
  renderWolun(opened.wolun,report.zone);
  renderIlun(opened.ilun,opened.input);syncCalendarTopics();calendarLayout?.reveal('#seun-layer');
  for(const key of ['seun','wolun','ilun'])get(key+'-context').append(calendarNoonText('span',(t,l)=>t.noon(calendarNoonDate(day.date,l),report.zone)));
  status.textContent='Seun, Wolun and Ilun opened from the same clock. Birth and manual inputs are unchanged.';
  const heading=get('seun-heading');heading.tabIndex=-1;heading.focus({preventScroll:true});heading.scrollIntoView({block:'start'});
 }catch(error){status.textContent=error.message||'These calendar periods could not be opened.';}
}

function koreanLunarLabel(record){
 if(!record)return 'Unavailable';
 return [record.year,String(record.month).padStart(2,'0'),String(record.day).padStart(2,'0')].join('-')+(record.leap?' (leap month)':'');
}
function showDailyCalendar(){
 const mount=get('daily-calendar-grid'), detail=get('daily-calendar-detail'), status=get('daily-calendar-status');
 mount.replaceChildren();detail.replaceChildren();detail.hidden=true;
 if(!dailyCalendarContext)return;
 const valid=/^([0-9]{4})-([0-9]{2})$/.exec(dailyMonth.value);
 if(!valid){status.textContent='Choose a valid Gregorian calendar month.';return;}
 let report;
 try{
  report=dailyCalendarFor({year:Number(valid[1]),month:Number(valid[2]),zone:dailyCalendarContext.zone,dayRule:dailyCalendarContext.dayRule,natalDayStem:dailyCalendarContext.natalDayStem});
 }catch(error){status.textContent=error.message;return;}
 const {zone,days}=report;
 if(calendarLayout){calendarLayout.dayRows=days;calendarLayout.syncDayTable?.();}
 status.textContent='Calendar zone: '+zone+' · Local noon reference';
 get('daily-calendar-prev').disabled=dailyMonth.value==='1901-01';
 get('daily-calendar-next').disabled=dailyMonth.value==='2099-12';
 const table=node('table',null,'daily-calendar-table');
 table.append(node('caption','Daily pillars for '+dailyMonth.value));
 const head=node('thead'), weekdays=node('tr');
 for(const dayName of ['Sun','Mon','Tue','Wed','Thu','Fri','Sat']){
  const th=node('th',dayName);th.scope='col';weekdays.append(th);
 }
 head.append(weekdays);table.append(head);
 const body=node('tbody'),buttons=[];
 const leading=days[0].weekday;
 const rows=Math.ceil((leading+days.length)/7);
 function select(day,button,{showDetail=true}={}){
  dailySelectedDate=day.date;dailyDetailRequested=showDetail;
  for(const cell of buttons)cell.setAttribute('aria-pressed',String(cell===button));
  detail.replaceChildren();detail.hidden=!showDetail;
  if(!showDetail)return;
  detail.append(calendarNoonText('h3',(_,l)=>calendarNoonDate(day.date,l)),calendarNoonText('p',t=>{
   const lunar=day.lunar;
   return lunar?t.lunar(koreanLunarLabel({...lunar,leap:false})+(lunar.leap?t.leap:'')):t.lunarMissing;
  }));
  detail.append(calendarNoonText('p',(t,l)=>day.pillar?t.day(untimedPillarText(day.pillar.pillar,l),day.pillar.characters,zone):t.dailyMissing));
  if(day.tenGods){
   detail.append(calendarNoonText('p',(t,l)=>t.roles(longSolarStemLabel(report.natalDayStem,l),longSolarRoleName(day.tenGods.stem,l),
    longSolarStemLabel(day.tenGods.principalStem,l),longSolarRoleName(day.tenGods.branchPrincipal,l))));
  }else if(day.pillar){
   detail.append(calendarNoonText('p',t=>t.rolesMissing));
  }
  if(day.status==='computed'){
   const open=node('button','Open Ilun at local noon','daily-calendar-open-ilun');
   open.type='button';open.setAttribute('aria-controls','ilun-layer');
   open.addEventListener('click',()=>openIlunFromCalendar(report,day));
   const aligned=node('button','Open Seun, Wolun and Ilun at local noon');
   aligned.type='button';aligned.setAttribute('aria-controls','seun-layer wolun-layer ilun-layer');
   aligned.addEventListener('click',()=>openAlignedPeriodsFromCalendar(report,day));
   const actions=node('div',null,'daily-calendar-controls');
   actions.append(open,aligned);detail.append(actions);
  }
  for(const term of day.terms){
   const line=node('p');
   const utc=calendarNoonText('time',(_,l)=>calendarNoonClock(term.utc,zone,l));utc.dateTime=term.utc;
   line.append(calendarNoonText('span',(t,l)=>solarTermDisplayName(term.name,l)+' · '+t.term(term.kind==='month-boundary')),' · ',utc);
   detail.append(line);
  }
 }
 for(let w=0;w<rows;w++){
  const row=node('tr');
  for(let n=0;n<7;n++){
   const day=days[w*7+n-leading],cell=node('td');
   if(day){
    const btn=node('button',null,'daily-calendar-cell');btn.type='button';btn.dataset.date=day.date;
    const lunar=day.lunar?day.lunar.month+'/'+day.lunar.day+(day.lunar.leap?'*':''):'?';
    const accessible=()=>{
     const l=relationshipScaleLocale(document.documentElement.lang);
     const t=({ko:['음력','일진 확인 불가'],ja:['旧暦','日干支は未確定'],en:['Korean lunar','Day pillar unavailable']})[l];
     btn.setAttribute('aria-label',[day.date,t[0]+' '+lunar,
      day.pillar?untimedPillarText(day.pillar.pillar,l):t[1],...day.terms.map(term=>solarTermDisplayName(term.name,l))].join('; '));
    };
    btn.dataset.nativeDateWindowText='';dateWindowTextBindings.set(btn,accessible);accessible();
    btn.setAttribute('aria-pressed','false');
    btn.append(node('b',String(day.day)),node('small',lunar),
     dateWindowText('span',l=>day.pillar?untimedPillarText(day.pillar.pillar,l):'?'));
    if(day.terms.length)btn.append(dateWindowText('span',l=>day.terms.map(t=>solarTermDisplayName(t.name,l)).join(', '),'daily-term-label'));
    btn.addEventListener('click',()=>{
     if(calendarLayout?.selectObservation&&day.status==='computed')calendarLayout.selectObservation(Date.parse(day.observationUtc),'ilun');
     else select(day,btn);
    });
    cell.append(btn);buttons.push(btn);
   }
   row.append(cell);
  }
  body.append(row);
 }
 table.append(body);mount.append(table,node('p','Small numbers are Korean lunar dates; * marks a leap month.'));
 const keep=days.find(day=>day.date===dailySelectedDate);
 if(keep)select(keep,buttons.find(button=>button.dataset.date===keep.date),{showDetail:!calendarLayout||dailyDetailRequested});
}
function moveDailyMonth(delta){
 const m=/^([0-9]{4})-([0-9]{2})$/.exec(dailyMonth.value);if(!m)return;
 const next=new Date(Date.UTC(Number(m[1]),Number(m[2])-1+delta,1)).toISOString().slice(0,7);
 if(next<'1901-01'||next>'2099-12')return;
 dailyMonth.value=next;showDailyCalendar();
}
dailyMonth.addEventListener('change',showDailyCalendar);
get('daily-calendar-prev').addEventListener('click',()=>moveDailyMonth(-1));
get('daily-calendar-next').addEventListener('click',()=>moveDailyMonth(1));
get('daily-calendar-today').addEventListener('click',()=>{
 if(!dailyCalendarContext)return;
 try{
  const now=Date.now();
  if(calendarLayout?.selectObservation){calendarLayout.selectObservation(now,'');return;}
  const date=civilDateAt(now,dailyCalendarContext.zone);
  dailyMonth.value=date.slice(0,7);
  dailySelectedDate=date;dailyDetailRequested=true;
  showDailyCalendar();
  const cell=get('daily-calendar-grid').querySelector('[aria-pressed="true"]');
  cell?.focus({preventScroll:true});
 }catch(error){get('daily-calendar-status').textContent=error.message||'Today could not be opened in this zone.';}
});

function counts(id,values){
 get(id).replaceChildren(...Object.entries(values).map(([k,v])=>{
   const d=node('div');d.append(node('dt',k),node('dd',v));return d;
 }));
}
function showMonthRootClockEvidence(input){
 const detail=node('details',null,'tg-trace');detail.dataset.monthRootClockEvidence='';
 detail.append(node('summary','Compare possible Day and Month evidence'));
 const content=node('div');detail.append(content);
 let done=false;
 detail.addEventListener('toggle',()=>{
  if(!detail.open||done)return;
  done=true;
  let view;
  try{view=monthRootClockPossibilitiesFor(input);}catch{
   content.append(node('p','Possible Month context could not be checked. No birth time has been chosen.','marker-lens'));return;
  }
  content.dataset.monthRootClockStatus=view.status;
  if(view.status!=='conditional'){
   content.append(node('p',view.reason==='confirmed-signs-would-change'?
    'The alternate clock convention would change a sign already confirmed in this chart, so the comparison is withheld.':
    'No unsettled Month comparison can be shown from these inputs.','marker-lens'));return;
  }
  content.append(node('p','Each Day Stem and Month Branch occurred together in a possible birth chart. Principal roles and roots can differ. No time, strength or preferred chart is chosen.','marker-lens'));
  const relation={
   'same-phase':'The Day and the Month principal share a phase.',
   'day-generates-target':'The Day phase generates the Month principal phase.',
   'day-restrains-target':'The Day phase restrains the Month principal phase.',
   'target-generates-day':'The Month principal phase generates the Day phase.',
   'target-restrains-day':'The Month principal phase restrains the Day phase.',
  };
  const agreement=node('p',null,'marker-lens');agreement.dataset.monthRootClockAgreement='';
  if(view.agreement.phaseRelation)agreement.append('Across all shown charts: '+relation[view.agreement.phaseRelation]);
  if(view.agreement.phaseRelation&&!view.agreement.principalRole)agreement.append(' The exact Ten Gods role still changes.');
  if(view.agreement.principalRole){
   const common=node('a',view.options[0].month.principalRole.label,'theory-link');common.href='ten-gods.html#'+view.agreement.principalRole;
   agreement.append(agreement.textContent?' Common principal role: ':'Across all shown charts, the principal role is ',common,'.');
  }
  const commonRoot={'same-stem':'Every possible Month contains its exact Day Stem.','same-phase-only':'Every possible Month contains the same phase as its Day Stem, without the exact stem.','no-same-phase':'None of the possible Month rosters contains its Day Stem phase.'};
  if(view.agreement.rooting===null)agreement.append(agreement.textContent?' Rooting also differs.':'Rooting differs across the possible charts.');
  else agreement.append((agreement.textContent?' ':'')+commonRoot[view.agreement.rooting]);
  if(agreement.textContent)content.append(agreement);
  const cards=node('div',null,'hidden-pillars');
  for(const {dayStem,month,matches} of view.options){
   const card=node('section',null,'hidden-card');card.dataset.monthRootClockOption=dayStem.stem+'-'+month.branch;
   card.append(node('h4',dayStem.stem+' Day Stem / '+month.branch+' Month'));
   const principal=node('p','Principal Hidden Stem '+month.principal.stem+': ');
   const role=node('a',month.principalRole.label,'theory-link');role.href='ten-gods.html#'+month.principalRole.id;
   principal.append(role);card.append(principal);
   const labels={'same-stem':'The Month contains the exact Day Stem.','same-phase-only':'The Month contains the same phase, not the exact Day Stem.','no-same-phase':'The Month contains no stem of the same phase.'};
   card.append(node('p',labels[month.rosterStatus],'marker-lens'));
   if(matches.length)card.append(node('p','Root evidence: '+matches.map(x=>x.stem+' ('+x.role+')').join(', ')+'.','marker-lens'));
   cards.append(card);
  }
  const link=node('a','Worked Month and Day alternatives','theory-link');link.href='hidden-stems.html#month-root-clock-alternatives';
  content.append(cards,link);
 });
 return detail;
}

function renderDayStemRoots(info,input){
 const panel=get('day-stem-roots');
 panel.replaceChildren();
 if(!info){panel.hidden=true;return;}
 panel.hidden=false;
 const title=node('summary','Day-stem roots in the branches');
 const intro=node('p',info.anchor
  ?'Compare '+info.anchor.stem+' ('+info.anchor.polarity+' '+info.anchor.element+') with the hidden stems in each branch.'
  :'The day stem is not settled. Root comparisons are withheld.');
 const rule=node('a','Follow the worked rooting examples','theory-link');rule.href='hidden-stems.html#day-stem-roots';
 panel.append(title,intro,rule);
 const month=info.monthContext;
 panel.append(node('p',month?.principal
  ?'Solar Month context only: '+month.branch+' has '+month.principal.stem+' as its principal hidden stem. This is not a strength rating.'
  :'Solar Month context is not available from the agreed input.'));
 if(month?.principalRole){
  const relation=month.principalRole;
  const phaseDescriptions={'same-phase':'Both stems share the same phase.',
   'day-generates-target':'The Day Stem phase generates the Month principal phase.',
   'day-restrains-target':'The Day Stem phase restrains the Month principal phase.',
   'target-restrains-day':'The Month principal phase restrains the Day Stem phase.',
   'target-generates-day':'The Month principal phase generates the Day Stem phase.'};
  const roots={ 'same-stem':'The Month roster includes the exact Day Stem.',
   'same-phase-only':'The Month roster includes the same phase, but not the exact Day Stem.',
   'no-same-phase':'The Month roster has no hidden stem of the same phase.'};
  const comparison=node('div',null,'hidden-card');comparison.id='month-principal-evidence';
  comparison.append(node('h3','Month principal and rooting are separate'));
  const line=node('p',phaseDescriptions[relation.relation]+' ');
  const link=node('a',relation.label,'theory-link');link.href='ten-gods.html#'+relation.id;line.append(link);
  const evidence=node('p',roots[month.rosterStatus],'marker-lens');evidence.dataset.monthRootStatus=month.rosterStatus;
  const lesson=node('a','Compare Month principal and rooting in two charts','theory-link');lesson.href='hidden-stems.html#month-principal-context';
  comparison.append(line,evidence,lesson);panel.append(comparison);
 }else if(month?.principal&&!info.anchor){
  panel.append(node('p','The Month principal is known, but its relation to the unsettled Day Stem cannot be read.','marker-lens'));
 }
 if(input&&!input.birthTime&&!month?.principalRole)panel.append(showMonthRootClockEvidence(input));
 if(!info.anchor)return;
 const grid=node('div',null,'hidden-pillars');
 for(const [position,row] of Object.entries(info.byPillar)){
  const card=node('article',null,'hidden-card '+position);
  const heading=node('h3',position);
  if(row.branch){
   const branch=node('a',row.branch);
   branch.href='hidden-stems.html#hidden-'+row.branch.toLowerCase();
   heading.append(' · ',branch);
  }
  card.append(heading);
  if(row.matches===null){
   card.append(node('p',row.status==='ambiguous'
    ?'Candidates disagree on this branch. Comparison withheld.':'Birth hour unknown. No branch was compared.'));
  }else if(!row.matches.length){
   card.append(node('p','No same-phase hidden stem in this known branch.'));
  }else{
   const list=node('dl',null,'hidden-roles');
   for(const match of row.matches){
    const stem=node('a',match.stem+' '+match.character);
    stem.href='stems.html#stem-'+match.stem.toLowerCase();
    const value=node('dd');
    value.append(stem,node('span',match.polarity+' '+match.element+' · '+match.role,'hidden-phase'));
    list.append(node('dt',match.relation==='same-stem'?'Same stem':'Same phase, other polarity'),value);
   }
   card.append(list);
  }
  grid.append(card);
 }
 panel.append(grid);
}

function renderHiddenStemVisibility(info){
 const panel=get('hidden-stem-visibility');
 panel.replaceChildren();
 if(!info){panel.hidden=true;return;}
 panel.hidden=false;
 const rule=node('a','Follow the worked comparison','theory-link');
 rule.href='hidden-stems.html#visible-counterparts';
 const title=key=>key[0].toUpperCase()+key.slice(1);
 panel.append(node('summary','Where a hidden stem is visible'),
  node('p','Look for the exact hidden stem in the visible Year, Month, Day and Hour stems. A same-phase match is not enough.'),rule);
 if(info.unresolvedVisible.length){
  const missing=info.unresolvedVisible.map(k=>title(k)+' ('+info.visibleByPillar[k].status+')');
  panel.append(node('p','Visible positions still unresolved: '+missing.join(', ')+'. Confirmed matches remain valid.'));
 }
 const grid=node('div',null,'hidden-pillars');
 for(const [position,branch] of Object.entries(info.byPillar)){
  const card=node('article',null,'hidden-card '+position);
  const heading=node('h3',title(position));
  if(branch.branch){
   const chartBranch=node('a',branch.branch);
   chartBranch.href='hidden-stems.html#hidden-'+branch.branch.toLowerCase();
   heading.append(' · ',chartBranch);
  }
  card.append(heading);
  if(!branch.rows){
   card.append(node('p',branch.status==='ambiguous'?'Branch disputed. No hidden stems compared.':'Branch unavailable. No hidden stems compared.'));
  }else{
   const list=node('dl',null,'hidden-roles');
   for(const row of branch.rows){
    const term=node('dt',row.role);
    const value=node('dd');
    const link=node('a',row.stem+' '+row.character);
    link.href='stems.html#stem-'+row.stem.toLowerCase();
    const state=row.status==='visible'?'Visible in '+row.visiblePositions.map(title).join(', '):
     row.status==='undetermined'?'No confirmed visible match; unresolved positions remain.':'No visible match in any of the four stems.';
    value.append(link,node('span',state,'hidden-phase'));
    list.append(term,value);
   }
   card.append(list);
  }
  grid.append(card);
 }
 panel.append(grid);
}

function renderHidden(info,roots,visibility,input){
 const list=get('hidden-pillars'), coverage=get('hidden-coverage');
 if(info.positionStatus){
  coverage.hidden=false;
  coverage.textContent='Only branches shared by every candidate reveal their Hidden Stems. The rest of the chart is unresolved.';
 }
 for (const [position,stems] of Object.entries(info.byPillar)){
  const block=node('article',null,'hidden-card '+position);
  const title=node('h3',position);
  if(!stems){
   block.append(title,node('p',info.positionStatus?.[position]==='ambiguous'?
    'Candidates give different branches. Hidden Stems withheld.':'Birth hour unknown.'));
   list.append(block);continue;
  }
  const branch=info.branches[position];
  const heading=node('a',branch);
  heading.href='hidden-stems.html#hidden-'+branch.toLowerCase();
  title.append(document.createTextNode(' · '),heading);
  const roles=node('dl',null,'hidden-roles');
  for(const s of stems){
   const label=node('dt',s.role), value=node('dd');
   const a=node('a',s.stem);
   a.href='stems.html#stem-'+s.stem.toLowerCase();
   const char=node('small',s.character);
   char.lang='ko-Hani';
   a.append(document.createTextNode(' '),char);
   value.append(a,node('span',s.polarity+' '+s.element,'hidden-phase'));
   roles.append(label,value);
  }
  block.append(title,roles);list.append(block);
 }
 renderDayStemRoots(roots,input);
 renderHiddenStemVisibility(visibility);
 get('hidden-layer').hidden=false;
}

const relationText = {
 'same-phase':(d,t)=>d+' and '+t+' share a phase',
 'day-generates-target':(d,t)=>d+' (day) generates '+t+' (target)',
 'day-restrains-target':(d,t)=>d+' (day) restrains '+t+' (target)',
 'target-restrains-day':(d,t)=>t+' (target) restrains '+d+' (day)',
 'target-generates-day':(d,t)=>t+' (target) generates '+d+' (day)',
};
function renderTenGods(info){
 const grid=get('ten-gods-pillars');
 const family=get('ten-gods-family-summary'), note=get('ten-gods-count-note');
 family.hidden=!info.familyCounts;
 if(info.familyCounts){
  const {visible,principal,unknownPositions}=info.familyCounts;
  counts('ten-gods-visible-counts',visible);
  counts('ten-gods-principal-counts',principal);
  note.textContent='Counts are separate. The day stem is the reference and is not counted.'+
   (unknownPositions.length?' Birth hour unknown; neither hour slot was counted.':'');
 }else{
  note.textContent='Day stem confirmed. Only agreed targets are compared; family counts are withheld.';
 }
 get('ten-gods-anchor').textContent='Day stem: '+info.anchor.stem+' · '+info.anchor.polarity+' '+info.anchor.element;
 for(const [key,p] of Object.entries(info.byPillar)){
  const card=node('article',null,'hidden-card '+key);
  card.append(node('h3',key));
  if(!p){card.append(node('p','Birth hour unknown.'));grid.append(card);continue;}
  if(p.principal){
   const {branch,role}=p.principal;
   const link=node('a',role.label,'theory-link');
   link.href='ten-gods.html#'+role.id;
   const summary=node('p','Principal branch role: '+branch+' → '+role.target.stem+' → ','marker-lens');
   summary.append(link);
   card.append(summary);
  }
  if(key==='day')card.append(node('p','The day stem is the reference, not a separate visible target.','tg-anchor-note'));
  else if(p.targetStatus&&p.targetStatus.stem!=='confirmed'){
   card.append(node('p',p.targetStatus.stem==='ambiguous'?'Visible stem disputed. Comparison withheld.':'Visible stem unknown.','tg-anchor-note'));
  }
  if(p.targetStatus&&p.targetStatus.branch!=='confirmed'){
   card.append(node('p',p.targetStatus.branch==='ambiguous'?'Branch disputed. Hidden targets withheld.':'Branch unknown.','tg-anchor-note'));
  }
  const rows=node('div',null,'tg-rows');
  for(const row of [p.visible,...p.hidden].filter(Boolean)){
   const disclosure=node('details',null,'tg-trace');
   const caption=node('summary');
   caption.append(node('span',(row.slot??'visible')+' · '+row.target.stem,'tg-key'),node('b',row.label));
   const link=node('a','Read about '+row.label,'theory-link');
   link.href='ten-gods.html#'+row.id;
   const line=relationText[row.relation](row.day.element,row.target.element)+'; '+(row.samePolarity?'same':'opposite')+' polarity ('+row.day.polarity+' and '+row.target.polarity+').';
   disclosure.append(caption,node('p',line),link);rows.append(disclosure);
  }
  card.append(rows);grid.append(card);
 }
 get('ten-gods-layer').hidden=false;
}

const spiritAnchor=get('spirits-anchor');
let activeSpirits=null;
function renderSpirits(){
 const info=activeSpirits;
 if(!info)return;
 for(const option of spiritAnchor.options)option.disabled=!info.views[option.value];
 if(!info.views[spiritAnchor.value])spiritAnchor.value=info.defaultAnchor;
 const view=info.views[spiritAnchor.value];
 const coverage=get('spirits-coverage');
 coverage.hidden=!info.positionStatus;
 if(info.positionStatus){
  const withheld=['day','year'].filter(position=>!info.views[position]);
  coverage.textContent='Only branches shared by every candidate are compared.'+
   (withheld.length?' Anchor withheld: '+withheld.join(', ')+'.':'');
 }
 const list=get('spirits-pillars');list.replaceChildren();
 const anchorRow=view.byPillar[view.position];
 get('spirits-context').textContent=(view.position==='day'?'Day':'Year')+' branch: '+view.anchor+' · group '+anchorRow.group.join(' / ')+' · starts at '+anchorRow.start;
 for(const [position,marker] of Object.entries(view.byPillar)){
  const block=node('article',null,'hidden-card '+position);
  block.append(node('h3',position));
  if(!marker){block.append(node('p',info.positionStatus?.[position]==='ambiguous'?'Candidates give different branches. Marker withheld.':'Birth hour unknown.'));list.append(block);continue;}
  const a=node('a',marker.name,'theory-link');
  a.href='twelve-spirits.html#'+marker.id;
  const symbol=node('small',marker.characters);symbol.lang='ko-Hani';
  a.append(document.createTextNode(' '),symbol);
  block.append(node('p','Target: '+marker.target+' · cycle position '+(marker.step+1)),a,node('p',marker.lens,'marker-lens'));
  list.append(block);
 }
 get('spirits-layer').hidden=false;
}
spiritAnchor.addEventListener('change',renderSpirits);

const stageProfile=get('stages-profile');
let activeStages=null;
function renderStages(){
 if(!activeStages)return;
 const view=activeStages.views[stageProfile.value]??activeStages.views[activeStages.defaultView];
 const list=get('stages-pillars');
 list.replaceChildren();
 const sample=Object.values(view.byPillar).find(Boolean);
 const partial=Boolean(activeStages.positionStatus);
 get('stages-context').textContent='Day stem: '+activeStages.anchor+
  (sample?' · starts at '+sample.start+' · '+sample.direction:'')+
  (partial?' · Only branches shared by every candidate are compared.':'');
 for(const [position,stage] of Object.entries(view.byPillar)){
  const card=node('article',null,'hidden-card '+position);
  card.append(node('h3',position));
  if(!stage){card.append(node('p',activeStages.positionStatus?.[position]==='ambiguous'?'Candidates give different branches. Stage withheld.':'Birth hour unknown.'));list.append(card);continue;}
  const link=node('a',stage.label,'theory-link');
  link.href='twelve-stages.html#'+stage.id;
  const han=node('small',stage.characters);han.lang='ko-Hani';
  link.append(document.createTextNode(' '),han);
  card.append(link,node('p','Target: '+stage.branch+' · '+stage.step+' steps from '+stage.start,'marker-lens'));
  list.append(card);
 }
 get('stages-layer').hidden=false;
}
stageProfile.addEventListener('change',renderStages);

const chartRelationNames={
 'three-harmony':['삼합','三合'],'seasonal-meeting':['방합','方合'],
 'three-wonders-heaven':['천상삼기','天上三奇'],'three-wonders-human':['인중삼기','人中三奇'],
 'three-wonders-earth':['지하삼기','地下三奇'],'punishment-trio':['삼형','三刑'],
};
function chartPositionName(p,l){
 return ({en:{year:'Year',month:'Month',day:'Day',hour:'Hour'},
  ko:{year:'년주',month:'월주',day:'일주',hour:'시주'},
  ja:{year:'年柱',month:'月柱',day:'日柱',hour:'時柱'}})[l][p];
}
function compactNatalRelationships(info){
 const mount=get('calendar-compact-relations');
 mount.replaceChildren();
 const groups=new Map();
 for(const e of info.events){
  const key=e.kind+' '+e.participants.map(p=>p.position).join('/');
  if(!groups.has(key))groups.set(key,[]);
  groups.get(key).push(e);
 }
 const list=node('dl',null,'calendar-compact-natal-list');mount.append(list);
 for(const events of groups.values()){
  const e=events[0];
  const term=dateWindowText('dt',l=>e.participants.map(p=>chartPositionName(p.position,l)
   +' '+contextDecadeSign(p.sign,e.kind,l)).join(' · '));
  const links=node('dd');
  for(const r of events){
   const a=dateWindowText('a',l=>l==='en'?r.label:(chartRelationNames[r.id]??contextualPairNames[r.id])?.[l==='ko'?0:1]??r.characters);
   a.href='natal-interactions.html#'+r.id;links.append(a);
  }
  list.append(term,links);
 }
 if(!groups.size)mount.append(dateWindowText('p',l=>({
  en:'No matches among confirmed positions.',ko:'확인된 기둥끼리 대조한 결과, 해당하는 관계가 없습니다.',ja:'確定した柱の間に該当する関係はありません。',
 })[l]));
 if(info.unknownPositions?.length||Object.values(info.positionStatus??{}).some(x=>x!=='confirmed'))
  mount.append(dateWindowText('p',l=>({
   en:'Unresolved birth signs are not compared.',ko:'확인되지 않은 기둥은 비교에서 제외했습니다.',ja:'未確定の柱は比較に含めていません。',
  })[l]));
}
function showCompactNatalVoids(info){
 const mount=get('calendar-compact-voids');mount.replaceChildren();
 const rows=node('dl',null,'calendar-compact-natal-list');
 for(const p of ['day','year']){
  const v=info.views[p]??info.confirmedBlocks?.[p];
  const term=node('dt'),a=dateWindowText('a',l=>({en:p==='day'?'Day void branches':'Year void branches',
   ko:p==='day'?'일주 기준 공망':'년주 기준 공망',ja:p==='day'?'日柱の空亡':'年柱の空亡'})[l]);
  a.href='void-branches.html';term.append(a);
  const value=dateWindowText('dd',l=>{
   if(!v)return ({en:'Not confirmed',ko:'확인 불가',ja:'未確定'})[l];
   const pair=v.branches.map(r=>contextDecadeSign(r.branch,'branch',l)).join(' · ');
   const matches=Object.entries(v.byPillar).filter(([,item])=>item?.match).map(([p])=>chartPositionName(p,l));
   if(!matches.length)return pair;
   return pair+' ('+({en:'in ',ko:'해당: ',ja:'該当：'})[l]+matches.join(' · ')+')';
  });
  rows.append(term,value);
 }
 mount.append(rows);mount.hidden=!natalDisplay.voids;
}
function renderInteractions(info){
 if(toolView==='calendar'){compactNatalRelationships(info);return;}
 const counts=get('interaction-count'), area=get('interaction-results');
 if(info.positionStatus){
  const confirmed=Object.keys(info.positionStatus).filter(p=>info.positionStatus[p]==='confirmed');
  const ambiguous=Object.keys(info.positionStatus).filter(p=>info.positionStatus[p]==='ambiguous');
  get('interactions-layer').hidden=false;
  counts.textContent='Confirmed across every candidate: '+(confirmed.join(', ')||'none')+'.'+
   (ambiguous.length?' Candidates disagree: '+ambiguous.join(', ')+'.':'')+
   (info.positionStatus.hour==='unknown'?' Birth hour unknown.':'');
  if(confirmed.length<2){
   counts.textContent+=' Fewer than two positions are confirmed, so no natal pair can be compared.';
   return;
  }
  counts.textContent+=' '+info.events.length+' matches within those confirmed positions only.';
 }else{
  counts.textContent=info.events.length+' matches in known positions.'+(info.unknownPositions.length?' Birth hour unknown; no hour relations were evaluated.':'');
 }
 for(const [title,predicate] of [
  ['Visible stem pairs',e=>e.kind==='stem'&&e.participants.length===2],['Branch pairs',e=>e.kind==='branch'&&e.participants.length===2&&e.category!=='symbolic-marker'],
  ['Complete branch groups',e=>e.kind==='branch'&&e.participants.length===3],
  ['Korean symbolic markers',e=>e.category==='symbolic-marker'],
 ]){
  const section=node('article',null,'hidden-card');
  section.append(node('h3',title));
  const found=info.events.filter(predicate);
  if(!found.length)section.append(node('p','No matches in the known positions.','marker-lens'));
  else for(const event of found){
   const detail=node('details',null,'tg-trace');
   const summary=node('summary');
   summary.append(node('span',event.participants.map(p=>p.sign).join(' · '),'tg-key'),node('b',event.label));
   const trace=event.participants.map(p=>p.position+' '+p.sign).join(' / ')+'. '+(event.adjacent?'Adjacent chart positions.':'Non-adjacent chart positions.');
   const link=node('a','Read the rule','theory-link');link.href='natal-interactions.html#'+event.id;
   detail.append(summary,node('p',trace));
   if(event.hiddenEvidence?.length){
    const evidence=node('ul');
    for(const pair of event.hiddenEvidence){
     const text=pair.participants.map(p=>p.sign+' ('+p.position+' '+p.slot+')').join(' + ');
     evidence.append(node('li',text+(pair.associatedPhase?' · linked to '+pair.associatedPhase:'')));
    }
    detail.append(evidence);
   }
   detail.append(link);
   section.append(detail);
  }
  area.append(section);
 }
 get('interactions-layer').hidden=false;
}

function renderVoids(info){
 if(toolView==='calendar'){showCompactNatalVoids(info);return;}
 const grid=get('void-results'), coverage=get('void-coverage');
 if(info.positionStatus){
  coverage.hidden=false;
  coverage.textContent='A block can agree across different candidate anchors. Each target check still needs an agreed branch.';
 }
 for(const [position,title] of [['year','Year anchor'],['day','Day anchor']]){
  const view=info.views[position]??info.confirmedBlocks?.[position],card=node('article',null,'hidden-card '+position);
  card.append(node('h3',title));
  if(!view){
   card.append(node('p',info.positionStatus?.[position]==='ambiguous'
    ?'Candidates disagree on this anchor. Its block is withheld.':'This anchor is unknown.'));
   grid.append(card);
   continue;
  }
    const start='Gap '+view.blockStart.branch;
  card.append(node('p',view.anchor?view.anchor.stem+' '+view.anchor.branch+' · block starts at '+start:
   'Confirmed block starts at '+start+' · Exact anchor withheld','marker-lens'));
  const list=node('p',null,'marker-lens');
  list.append(document.createTextNode('Void pair: '));
  view.branches.forEach(({branch,character},i)=>{
   if(i)list.append(document.createTextNode(' · '));
   const glyph=node('small',character);glyph.lang='ko-Hani';
   const label=node('span',branch+' ');label.dataset.jaSignSource=branch;label.dataset.jaSign='';
   label.append(glyph);list.append(label);
  });
  card.append(list);
  const details=node('details',null,'tg-trace void-block');
  details.append(node('summary','Show the ten pairings'));
  const block=node('ol');
  view.blockPairs.forEach(({stem,branch},i)=>{
   const item=node('li',stem+' '+branch+(i===view.step?' · Anchor':''));
   if(i===view.step)item.setAttribute('aria-current','true');
   block.append(item);
  });
  details.append(block,node('p','The only branches not used by these ten pairings are '+view.branches.map(x=>x.branch).join(' and ')+'.'));
  card.append(details);
  const slots=node('dl',null,'hidden-roles');
  for(const [key,slot] of Object.entries(view.byPillar)){
   slots.append(node('dt',key),node('dd',!slot?(info.targetStatus?.[key]==='ambiguous'?'Comparison withheld':'Unknown'):slot.branch+(slot.match?' · Match':' · No match')));
  }
  card.append(slots);
  grid.append(card);
 }
 get('void-layer').hidden=false;
}

function renderBranchEvidence(layer,view){
 const result=get(layer+'-results'),t=view.targets,dohwa=layer==='dohwa';
 const partial=Object.values(view.anchors).some(value=>!value);
 get(layer+'-context').textContent='Day branch group: '+(t.dayGroupTarget??'Withheld')+' · Year branch group: '+(t.yearGroupTarget??'Withheld')+' · Day stem: '+(view.anchors.dayStem??'Unsettled')+' · '+(t.dayStemBranches===null?'Auxiliary check withheld':t.dayStemBranches.join(' / ')||'No auxiliary target');
 const labels={'day-branch-group':'Day branch group','year-branch-group':'Year branch group','day-stem-roster':dohwa?'Day stem roster':'Auxiliary day stem','own-stem-roster':'Own stem roster','fixed-cardinal':'Fixed cardinal branch','fixed-opening-branch':'Fixed opening branch'};
 for(const [position,pillar] of Object.entries(view.byPillar)){
  const card=node('article',null,'hidden-card '+position);
  card.append(node('h3',position[0].toUpperCase()+position.slice(1)));
  if(pillar){
   card.append(node('p',dohwa?(pillar.stem??'Unsettled stem')+' '+pillar.branch+' · Own stem target: '+(pillar.ownStemTarget??'Withheld'):pillar.branch,'marker-lens'));
   const list=node('ul');
   for(const kind of pillar.reasons)list.append(node('li',labels[kind]));
   card.append(pillar.reasons.length?list:node('p',partial?'No match among the available checks.':'No match in this profile.'));
  }else card.append(node('p',position==='hour'?'Birth hour unknown.':'Birth branch is unsettled.'));
  result.append(card);
 }
 get(layer+'-layer').hidden=false;
}

function renderCheonmun(view){
 const result=get('cheonmun-results');
 if(view.positionStatus)result.append(node('p','The fixed roster uses only agreed branches. A disputed branch is not a negative check.','period-coverage-note'));
 const fixed=node('ul');
 for(const [position,target] of Object.entries(view.byPillar)){
  const label=target?target.branch+' · '+(target.match?'Match':'No match'):view.positionStatus?.[position]==='ambiguous'?'Comparison withheld':'Birth hour unknown';
  fixed.append(node('li',position[0].toUpperCase()+position.slice(1)+': '+label));
 }
 result.append(fixed);
 const comparison=node('details');
 comparison.append(node('summary','Expanded two-position comparison'));
 const {occurrences,match}=view.comparison;
 comparison.append(node('p',match===true?'Threshold met':match===false?'Threshold not met':(view.positionStatus?'Not enough agreed branches to decide':'Undecided with an unknown hour'),'marker-lens'));
 if(occurrences.length)comparison.append(node('p',occurrences.map(o=>o.position+' '+o.branch).join(' · '),'marker-lens'));
 result.append(comparison);
 get('cheonmun-layer').hidden=false;
}

function calendarUnconfirmedCell(tag,status,hour=false){
 return dateWindowText(tag,l=>{
  if(status==='ambiguous')return ({
   en:'Candidates disagree. Comparison withheld.',
   ko:'명식 후보에 따라 달라 비교를 보류했습니다.',
   ja:'命式の候補によって異なるため比較を保留しました。',
  })[l];
  if(hour)return ({en:'Birth hour unknown.',ko:'출생 시각을 알 수 없습니다.',ja:'出生時刻は不明です。'})[l];
  return ({en:'Unknown',ko:'미확정',ja:'未確定'})[l];
 });
}

function renderDayStemMarkers(markers,positionStatus=null){
 const result=get('day-stem-marker-results'), coverage=get('day-stem-marker-coverage');
 coverage.hidden=!positionStatus;
 const targetCell=(position,target)=>target?node('dd',target.branch+(target.match?' · Match':' · No match')):
  calendarUnconfirmedCell('dd',positionStatus?.[position]);
 for(const marker of markers){
  const card=node('article',null,'hidden-card');
  const [label,href,characters]={
   cheoneul:['Cheoneul · Heavenly Helper','cheoneul.html','天乙貴人'],
   munchang:['Munchang · Literary Marker','munchang.html','文昌貴人'],
   hakdang:['Hakdang · Study Hall','hakdang.html','學堂貴人'],
   yangin:marker.scope==='yin-comparison'
    ?['Yin Capping · Comparison','yangin.html','冠帶']
    :['Yangin · Peak','yangin.html','羊刃'],
   hongyeom:['Hongyeom · Warmth and Attention','hongyeom.html','紅艶'],
   geumyeo:['Geumyeo · Golden Carriage','geumyeo.html','金輿'],
   cheonju:['Cheonju · Heavenly Kitchen','cheonju.html','天廚貴人'],
   amrok:['Amrok · Hidden Provision','amrok.html','暗祿'],
   hyeoprok:['Hyeoprok · Geollok Neighbors','hyeoprok.html','夾祿'],
   bin:['Bin · Opposite Branch','bin.html','飛刃'],
   gugin:['Gugin · State Seal','gugin.html','國印貴人'],
   bokseong:['Bokseong · Fortune Star','bokseong.html','福星貴人'],
   cheongwan:['Cheongwan · Heavenly Officer','cheongwan.html','天官貴人'],
   'gwan-gwi-hakgwan':['Gwan-gwi Hakgwan · Study and Office','gwan-gwi-hakgwan.html','官貴學館'],
   nakjeonggwan:['Nakjeonggwan · Well-Gate Marker','nakjeonggwan.html','落井關'],
   geollok:['Geollok · Established Role','geollok.html','建祿'],
   taeguk:['Taeguk · Great Pivot','taeguk.html','太極貴人'],
   mungok:['Mungok · Literary Expression','mungok.html','文曲貴人'],
  }[marker.id];
  const link=node('a',label,'theory-link');
  link.href=href;
  const h=node('small',' '+characters);h.lang='ko-Hani';link.append(h);
  const title=node('h3');title.append(link);
  card.append(title,node('p','Day stem: '+marker.anchor.stem+' · Targets: '+marker.branches.join(' / '),'marker-lens'));
  if(marker.neighbors){
   const entries=Object.entries(marker.byPillar);
   for(const [side,sign] of Object.entries(marker.neighbors)){
    const found=entries.filter(([,p])=>p?.branch===sign).map(([position])=>position);
    const result=found.length?found.join(', '):entries.some(([,p])=>!p)?'Not seen in known positions':'No match';
    card.append(node('p',(side==='before'?'Previous':'Following')+' branch '+sign+': '+result,'marker-lens'));
   }
  }
  if(marker.id==='bin')card.append(node('p','Reference: '+marker.referenceBranch+' · '+(marker.referenceScope==='yang-marker'?'Yangin Peak':'Yin Capping comparison'),'marker-lens'));
  if(marker.id==='gugin')card.append(node('p','Geollok: '+marker.geollokBranch+' · Four branches back','marker-lens'));
  if(marker.id==='amrok')card.append(node('p','Geollok: '+marker.geollokBranch+' · Checks its Six Harmony partner','marker-lens'));
  if(marker.id==='cheonju')card.append(node('p','Eating God stem: '+marker.outputStem+' · Uses that stem’s fixed Geollok','marker-lens'));
  if(marker.scope==='yin-comparison')card.append(node('p','Supplementary Yin comparison, not a five-Yang Yangin match.','marker-lens'));
  const rows=node('dl',null,'hidden-roles');
  for(const [position,target] of Object.entries(marker.byPillar)){
   rows.append(node('dt',position),targetCell(position,target));
  }
  card.append(rows);
  if(marker.comparisons){
   const comparison=node('details',null,'tg-trace');
   comparison.append(node('summary','Compare teaching rosters'));
   for(const [index,view] of marker.comparisons.entries()){
    const box=node('div');
    box.append(node('h4',index===0?'Hae for Earth':'Sin for Earth'));
    box.append(node('p','Target: '+view.branches[0],'marker-lens'));
    const list=node('dl',null,'hidden-roles');
    for(const [position,target] of Object.entries(view.byPillar)){
     list.append(node('dt',position),targetCell(position,target));
    }
    box.append(list);comparison.append(box);
   }
   card.append(comparison);
  }
  result.append(card);
 }
 get('day-stem-markers').hidden=false;
}

function renderPillarPairMarkers(markers,coverage=null){
 const result=get('pillar-pair-marker-results');
 if(coverage)result.append(node('p','Whole-pillar rosters need both signs. Hyosin compares an agreed day stem with each agreed branch separately.','period-coverage-note'));
 const unavailable=(position,states)=>states?.[position]==='ambiguous'?'Comparison withheld':'Birth hour unknown';
 for(const marker of markers){
  const label={baekho:['Baekho · White Tiger','baekho.html','白虎'],gwaegang:['Gwaegang','gwaegang.html','魁罡'],hyeonchim:['Hyeonchim · Hanging Needle','hyeonchim.html','懸針'],hyosin:['Hyosin · Day-stem Indirect Resource','hyosin.html','梟神'],yangcha:['Yangcha · Day and Hour','yangcha-eumchak.html','陽差'],eumchak:['Eumchak · All Pillars','yangcha-eumchak.html','陰錯'],goran:['Goran · Five Exact Pairs','goran.html','孤鸞'],myeongye:['Myeongye · Earth-branch Roster','myeongye.html','名譽殺']}[marker.id];
  if(!label)continue;
  const [name,href,characters]=label;
  const card=node('article',null,'hidden-card');
  const title=node('h3');
  const link=node('a',name,'theory-link');link.href=href;
  const symbol=node('small',characters);symbol.lang='ko-Hani';
  title.append(link,' ',symbol);
  const list=node('ul');
  for(const [position,target] of Object.entries(marker.byPillar)){
   const description=target?.status==='out-of-scope'?'Outside this rule’s scope':target?target.stem+' '+target.branch+' · '+(target.match?'Match':'No match'):unavailable(position,coverage?.positionStatus);
   list.append(node('li',position[0].toUpperCase()+position.slice(1)+': '+description));
  }
  card.append(title);
  if(marker.dayStemView){
   const {anchor,byPillar}=marker.dayStemView;
   card.append(node('p','Uses the '+anchor+' day stem for every branch. Only Indirect Resource matches.','marker-lens'));
   const main=node('ul',null,'hyosin-day-results');
   for(const [position,entry] of Object.entries(byPillar)){
    const trace=entry?entry.stem+' · '+entry.role+' · '+(entry.match?'Match':'No match'):unavailable(position,coverage?.branchStatus);
    main.append(node('li',position[0].toUpperCase()+position.slice(1)+': '+trace));
   }
   card.append(main);
   const legacy=node('details');legacy.append(node('summary','Legacy whole-pillar roster'),list);card.append(legacy);
  }else if(coverage&&marker.id==='hyosin'){
   card.append(node('p','Day-stem comparison withheld: no agreed day stem.','marker-lens'));
   const legacy=node('details');legacy.append(node('summary','Legacy whole-pillar roster'),list);card.append(legacy);
  }else card.append(list);
  if(marker.dayComparison){
   const comparison=marker.dayComparison;
   card.append(node('p','Six-pair day comparison: '+comparison.stem+' '+comparison.branch+' · '+(comparison.match?'Match':'No match'),'marker-lens'));
  }
  if(marker.principalComparison){
   const view=node('details');
   view.append(node('summary','Own-stem Resource comparison'));
   const rows=node('ul');
   for(const [position,entry] of Object.entries(marker.principalComparison.byPillar)){
    const trace=entry?entry.stem+' · '+entry.role+' · '+(entry.match?'Match':'No match'):unavailable(position,coverage?.positionStatus);
    rows.append(node('li',position[0].toUpperCase()+position.slice(1)+': '+trace));
   }
   view.append(rows);card.append(view);
  }
  if(marker.signComparison){
   const {occurrences,minimum,match,unknownPositions}=marker.signComparison;
   const status=match===null?(coverage?'Undecided with unresolved signs':'Undecided without the missing pillar'):match?'Threshold met':'Threshold not met';
   card.append(node('p','Written-sign comparison: '+occurrences.length+' known of '+minimum+' needed · '+status,'marker-lens'));
   if(occurrences.length)card.append(node('p',occurrences.map(s=>s.position+' '+s.kind+' '+s.sign).join(' · '),'marker-lens'));
   if(unknownPositions.length&&match===true)card.append(node('p','Unresolved signs could add matches, but the threshold is already met.','marker-lens'));
  }
  result.append(card);
 }
 get('pillar-pair-markers').hidden=false;
}

function renderMonthBranchMarkers(markers,positionStatus=null){
 const result=get('month-branch-marker-results');
 if(positionStatus)result.append(node('p','All candidates share the month branch. A check needs agreement only on the type of sign it compares.','period-coverage-note'));
 for(const marker of markers){
  const card=node('article',null,'hidden-card');
  const [name,href,characters]={
   cheondeok:['Cheondeok · Heavenly Virtue','cheondeok.html','天德貴人'],
   woldeok:['Woldeok · Monthly Virtue','woldeok.html','月德貴人'],
   cheonui:['Cheonui · Previous Branch','cheonui.html','天醫星'],
   gochosal:['Gochosal · Seasonal Branch','gochosal.html','枯焦殺'],
  }[marker.id];
  const title=node('h3'),link=node('a',name,'theory-link');
  link.href=href;
  const h=node('small',' '+characters);h.lang='ko-Hani';link.append(h);title.append(link);
  const kind=marker.target.kind==='stem'?'Stem':'Branch';
  card.append(title,node('p','Month branch: '+marker.anchor.branch+' · Target: '+kind+' '+marker.target.sign,'marker-lens'));
  const rows=node('dl',null,'hidden-roles');
  for(const [position,target] of Object.entries(marker.byPillar)){
   rows.append(node('dt',position),target?node('dd',target.sign+(target.match?' · Match':' · No match')):
    calendarUnconfirmedCell('dd',positionStatus?.[position]?.[marker.target.kind]));
  }
  card.append(rows);result.append(card);
 }
 get('month-branch-markers').hidden=false;
}

function renderCheonbok(marker){
 const line=node('p',null,'marker-lens');line.dataset.periodMarkerCaption='';
 const link=node('a','Cheonbok','theory-link');
 link.href='cheonbok.html';
 line.append(link,document.createTextNode(' · Natal '+marker.anchor.stem+' targets '+marker.targetBranch+
  '; period '+marker.periodBranch+(marker.match?' · Match':' · No match')));
 return line;
}

function daeunPossibleAgeRange(range,order=1){
 const offset=(order-1)*10;
 const low=(Math.floor((range.minYears+offset)*100)/100).toFixed(2);
 const high=(Math.ceil((range.maxYears+offset)*100)/100).toFixed(2);
 return low+'–'+high;
}
function daeunPossibleAge(range,order=1){
 return 'Possible start age: '+daeunPossibleAgeRange(range,order)+' years';
}

function daeunTheoryValue(value,anchor){
 const link=node('a',String(value),'theory-link');link.href='daeun.html#'+anchor;return link;
}

const daeunCalendarCopy={
 en:{elapsed:n=>n+' years',first:'Daeun starting number: ',maybeFirst:'Possible Daeun starting number: ',age:'. Estimated elapsed start age: ',ages:'. Possible elapsed start age: ',noAssumption:' No birth time was assumed.',stop:'.',period:n=>'Period '+n,option:(n,p)=>'Period '+n+': '+p,start:n=>'Estimated start age: '+n,range:n=>'Possible start age: '+n+' years',unavailable:'Start age unavailable',choice:'Compare one period with the birth chart ',forward:'Forward',reverse:'Reverse',unknown:'Birth hour unknown; the sequence is shown without a start age.',unresolved:'The possible birth times give different month pillars. No single Daeun sequence or starting age can be shown.',selected:'The same birth information is used for both directions. Neither direction is selected as the reading.',differs:' All candidates share this month pillar, but their day stems differ. Day-stem markers are withheld.',context:(d,p)=>d+' from '+p+'. ',boundary:(term,clock,days)=>'Boundary: '+term+' ('+clock+'), '+days+' days from birth. Three days correspond to one estimated year.',rangeBoundary:(term,clock)=>'Birth hour unknown. All eligible clock times use '+term+' ('+clock+'). Start ages are shown as ranges, not exact ages.'},
 ko:{elapsed:n=>n+'세',first:'대운수: ',maybeFirst:'가능한 대운수: ',age:' · 첫 대운이 시작할 때의 추정 만 나이: ',ages:' · 첫 대운 시작 나이 범위: ',noAssumption:' 출생 시각은 추정하지 않았습니다.',stop:'',period:n=>n+'번째 대운',option:(n,p)=>n+'번째 대운 · '+p,start:n=>'시작 나이: 약 만 '+n+'세',range:n=>'시작 나이 범위: 만 '+n+'세',unavailable:'시작 나이 미확정',choice:'원국과 비교할 대운 ',forward:'순행',reverse:'역행',unknown:'생시가 없어 순서만 표시합니다. 시작 나이는 확정하지 않습니다.',unresolved:'가능한 출생 시각에 따라 월주가 달라집니다. 대운의 순서나 시작 나이를 하나로 확정할 수 없습니다.',selected:'같은 출생 정보로 순행과 역행을 비교합니다. 어느 한 방향도 확정하지 않습니다.',differs:' 모든 후보의 월주는 같지만 일간이 달라, 일간 기준 신살은 표시하지 않습니다.',context:(d,p)=>p+' 월주에서 '+d+'합니다. ',boundary:(term,clock,days)=>'기준 절입은 '+term+'('+clock+')입니다. 출생 시각과 '+days+'일 차이이며, 3일을 약 1년으로 환산합니다.',rangeBoundary:(term,clock)=>'생시가 미상입니다. 가능한 출생 시각에 공통으로 적용되는 절입은 '+term+'('+clock+')입니다. 시작 나이는 범위로 표시합니다.'},
 ja:{elapsed:n=>n+'歳',first:'大運数：',maybeFirst:'大運数の候補：',age:' · 最初の大運が始まる推定満年齢：',ages:' · 最初の大運が始まる年齢の範囲：',noAssumption:' 出生時刻は推定していません。',stop:'',period:n=>'第'+n+'大運',option:(n,p)=>'第'+n+'大運・'+p,start:n=>'推定開始年齢：満'+n+'歳',range:n=>'開始年齢の範囲：満'+n+'歳',unavailable:'開始年齢は未確定',choice:'命式と比較する大運 ',forward:'順行',reverse:'逆行',unknown:'出生時刻が不明のため、順序のみを表示し、開始年齢は確定しません。',unresolved:'出生時刻の候補によって月柱が異なるため、大運の順序や開始年齢を一つに絞れません。',selected:'同じ出生情報から順行と逆行を比較します。どちらも確定しません。',differs:' 月柱は共通ですが日干が異なるため、日干を基準とする神殺は表示しません。',context:(d,p)=>'月柱'+p+'から'+d+'します。',boundary:(term,clock,days)=>'基準の節入りは'+term+'（'+clock+'）です。出生時刻との差は'+days+'日で、3日をおよそ1年に換算します。',rangeBoundary:(term,clock)=>'出生時刻は不明です。候補に共通する節入りは'+term+'（'+clock+'）です。開始年齢は範囲で示します。'},
};
const daeunCalendarText=(tag,fn,cls)=>dateWindowText(tag,l=>fn(daeunCalendarCopy[l],l),cls);
function daeunStartingAges(info){
 const ages=daeunStartingAgeView(info);
 if(!ages)return null;
 const line=node('p',null,'period-coverage-note');line.dataset.daeunStartingAge=ages.kind;
 const range=(a,b)=>a===b?String(a):String(a)+'–'+String(b);
 const exact=ages.kind==='exact';
 const counted=exact?ages.countedAge:range(ages.minCountedAge,ages.maxCountedAge);
 const elapsed=exact?ages.years.toFixed(2):range((Math.floor(ages.minYears*100)/100).toFixed(2),(Math.ceil(ages.maxYears*100)/100).toFixed(2));
 const number=daeunTheoryValue(counted,'counted-years');
 const localAge=daeunCalendarText('a',t=>t.elapsed(elapsed),'theory-link');
 localAge.href='daeun.html#distance';
 line.append(daeunCalendarText('span',t=>exact?t.first:t.maybeFirst),number,
  daeunCalendarText('span',t=>exact?t.age:t.ages),localAge,daeunCalendarText('span',t=>t.stop));
 if(!exact)line.append(daeunCalendarText('span',t=>t.noAssumption));
 return line;
}

const daeunConditionalCopy={
 en:{split:(term,clock)=>term+' at '+clock+' separates these two cases. Neither is assumed to be the birth time.',
  before:p=>'Before the solar term · '+p,after:p=>'At or after the solar term · '+p,
  year:(s,p)=>'Birth-year stem '+s+' ('+p+'): ',yang:'Yang',yin:'Yin',
  clocks:(first,last)=>'Possible birth times: '+first+' to '+last+'.',
  boundary:(term,clock)=>'Solar term used to estimate the starting age: '+term+' ('+clock+').',
  inspect:'Inspect a Daeun pillar in this case',choose:'Daeun period to inspect '},
 ko:{split:(term,clock)=>clock+'에 '+term+'이 들어 가능한 월주와 대운을 두 경우로 나눕니다. 어느 쪽도 실제 출생 시각으로 확정하지 않습니다.',
  before:p=>'절입 전 · '+p+' 월주',after:p=>'절입 시각부터 · '+p+' 월주',
  year:(s,p)=>'태어난 해의 천간 '+s+'('+p+') 기준: ',yang:'양',yin:'음',
  clocks:(first,last)=>'가능한 출생 시각: '+first+'부터 '+last+'까지',
  boundary:(term,clock)=>'대운 시작 나이 계산에 쓰는 절입: '+term+'('+clock+')',
  inspect:'이 경우의 대운 간지 살펴보기',choose:'살펴볼 대운 '},
 ja:{split:(term,clock)=>clock+'の'+term+'を境に、月柱と大運の候補が二つに分かれます。実際の出生時刻は確定しません。',
  before:p=>'節入り前：'+p+'の月柱',after:p=>'節入り以降：'+p+'の月柱',
  year:(s,p)=>'出生年の天干'+s+'（'+p+'）を基準に：',yang:'陽',yin:'陰',
  clocks:(first,last)=>'出生時刻の候補：'+first+'から'+last+'まで',
  boundary:(term,clock)=>'開始年齢の計算に使う節入り：'+term+'（'+clock+'）',
  inspect:'この場合の大運の干支を見る',choose:'確認する大運 '},
};
function renderDaeunAlternatives(info,zone,slot){
 if(!info.conditionalSequences?.length)return;
 const word=(tag,fn,klass)=>dateWindowText(tag,l=>fn(daeunConditionalCopy[l],l),klass);
 const show=(utc,l)=>calendarNoonClock(utc,zone,l);
 const intro=word('p',(t,l)=>t.split(solarTermDisplayName(info.cutover.name,l),show(info.cutover.utc,l)),'period-coverage-note');
 intro.dataset.daeunAlternativeCutover=info.cutover.utc;slot.append(intro);
 for(const alternative of info.conditionalSequences){
  const group=node('details',null,'hidden-card daeun-alternative');group.dataset.daeunAlternative=alternative.condition;
  const when=alternative.condition==='before'?'before':'after';
  group.append(word('summary',(t,l)=>t[when](untimedPillarText(alternative.monthPillar,l))));
  if(alternative.direction){
   const basis=node('p',null,'marker-lens');
   const direction=daeunCalendarText('a',t=>t[alternative.direction],'theory-link');
   direction.href='daeun.html#direction';
   basis.append(word('span',(t,l)=>t.year(branchOverlapGlyph(alternative.yearStem,l,false),t[alternative.yearStemPolarity==='Yang'?'yang':'yin'])),direction);
   group.append(basis);
  }
  group.append(word('p',(t,l)=>t.clocks(show(alternative.firstClockUtc,l),show(alternative.lastClockUtc,l)),'marker-lens'));
  const ages=daeunStartingAges(alternative);if(ages)group.append(ages);
  const bound=alternative.firstAgeRange.boundary;
  group.append(word('p',(t,l)=>t.boundary(solarTermDisplayName(bound.name,l),show(bound.utc,l)),'marker-lens'));
  const list=node('ol');
  for(const period of alternative.periods)list.append(daeunCalendarText('li',(t,l)=>untimedPillarText(period.pillar.pillar,l)
   +' · '+t.range(daeunPossibleAgeRange(alternative.firstAgeRange,period.order))));
  const fieldStudy=node('details',null,'calendar-trace');
  fieldStudy.append(word('summary',t=>t.inspect));
  const label=node('label'),choice=node('select');choice.dataset.daeunAlternativeChoice='';
  label.append(word('span',t=>t.choose));
  for(const p of alternative.periods){
   const option=daeunCalendarText('option',(t,l)=>t.option(p.order,untimedPillarText(p.pillar.pillar,l)));
   option.value=String(p.order);choice.append(option);
  }
  label.append(choice);
  const fields=node('div',null,'daeun-current-fields');
  const render=()=>{
   fields.replaceChildren();
   const selected=alternative.periods.find(p=>String(p.order)===choice.value);
   if(selected)renderObservedPillarFields(selected.pillar,selected.fields,fields,'Daeun');
  };
  choice.addEventListener('change',render);render();
  fieldStudy.append(label,fields);
  group.classList.add('daeun-period-detail');
  group.append(list,fieldStudy);slot.append(group);
 }
}

const daeunDirectionStudyCopy={
 en:{compare:'Compare Forward and Reverse side by side',wait:'Natal comparisons are withheld until there is a settled month anchor in the birth chart.',natal:'Compare natal evidence at the same sequence order',order:'Sequence order ',age:'Compare at the same modeled age',ageHelp:'Enter the same age for both directions. This compares modeled ages, not birthdays or predictions.',ageLabel:'Modeled age (years) ',submit:'Compare age',invalid:'Enter a nonnegative modeled age.',at:n=>'At modeled age '+n+':',span:(a,b)=>'Starts at about '+a+'; next boundary about '+b+'.',evidence:(d,n)=>'Natal evidence for '+d+' Period '+n,before:n=>'Before the first period (starts at about '+n+').',outside:n=>'Outside the ten shown periods (coverage ends at about '+n+').',changed:'Age changed. Compare again to update both directions.',anchor:p=>'Both directions begin beside the same month pillar: '+p+'.',boundary:d=>d+' boundary',sequence:'Sequence order, not equal calendar ages.',period:'Period',inspect:n=>'Inspect evidence for period '+n,conditional:'There is no single birth-month anchor. Each condition is a separate pair of sequences.',termBefore:'Before the solar term',termAfter:'At or after the solar term',clockLead:'Selectable birth clocks: ',clockBetween:' to ',clockEnd:'. The offset identifies each actual instant.',unavailable:'No shared or conditional month anchor could be compared.',error:'The directions could not be compared.'},
 ko:{compare:'순행과 역행 나란히 비교',wait:'원국의 월주가 확정되지 않아 원국과 대조할 수 없습니다.',natal:'같은 순서의 대운이 원국과 맺는 관계',order:'대운 순서 ',age:'같은 추정 나이로 비교',ageHelp:'같은 추정 나이에 각 방향에서 어느 대운에 해당하는지 비교합니다. 생일이나 앞으로의 일을 예측하는 기능은 아닙니다.',ageLabel:'추정 만 나이 ',submit:'나이로 비교',invalid:'0 이상의 나이를 입력하세요.',at:n=>'추정 만 '+n+'세 비교',span:(a,b)=>'약 만 '+a+'세에 시작하며, 다음 대운은 약 만 '+b+'세에 시작합니다.',evidence:(d,n)=>d+' '+n+'번째 대운과 원국의 관계',before:n=>'첫 대운이 시작되기 전입니다. (약 만 '+n+'세 시작)',outside:n=>'표시한 10개 대운의 범위를 벗어납니다. (약 만 '+n+'세까지)',changed:'나이를 바꿨습니다. 다시 비교하면 두 방향의 결과가 갱신됩니다.',anchor:p=>'순행과 역행은 모두 '+p+' 월주를 기준으로 합니다.',boundary:d=>d+' 기준 절입',sequence:'대운의 순서가 같은 항목을 보여 줍니다. 시작 나이는 서로 다릅니다.',period:'순서',inspect:n=>n+'번째 대운의 원국 대조 결과 보기',conditional:'월주가 하나로 확정되지 않습니다. 조건마다 순행과 역행을 따로 보여 줍니다.',termBefore:'절입 전',termAfter:'절입 시각부터',clockLead:'가능한 출생 시각: ',clockBetween:'부터 ',clockEnd:'까지. 표준시와의 시차를 함께 표시합니다.',unavailable:'비교할 수 있는 월주가 없습니다.',error:'대운 방향을 비교할 수 없습니다.'},
 ja:{compare:'順行と逆行を並べて比較',wait:'命式の月柱が確定していないため、命式との照合は行いません。',natal:'同じ順番の大運と命式の関係を比較',order:'大運の順番 ',age:'同じ推定年齢で比較',ageHelp:'同じ推定年齢に当たる大運を両方向で比較します。誕生日や将来の出来事を予測するものではありません。',ageLabel:'推定満年齢 ',submit:'年齢で比較',invalid:'0歳以上の年齢を入力してください。',at:n=>'推定満'+n+'歳での比較',span:(a,b)=>'満'+a+'歳頃に始まり、次の大運は満'+b+'歳頃に始まります。',evidence:(d,n)=>d+'の第'+n+'大運と命式の関係',before:n=>'最初の大運が始まる前です（満'+n+'歳頃に開始）。',outside:n=>'表示した10期の範囲外です（満'+n+'歳頃まで）。',changed:'年齢を変更しました。もう一度比較すると両方向の結果が更新されます。',anchor:p=>'順行・逆行ともに月柱の'+p+'を基準とします。',boundary:d=>d+'の基準となる節入り',sequence:'大運の順番で並べています。開始年齢は一致しません。',period:'順番',inspect:n=>'第'+n+'大運と命式の関係を開く',conditional:'一つの月柱に確定できないため、条件ごとに順行と逆行を示します。',termBefore:'節入り前',termAfter:'節入り以降',clockLead:'出生時刻の候補：',clockBetween:'から',clockEnd:'まで。標準時との時差も表示します。',unavailable:'比較できる月柱がありません。',error:'大運の方向を比較できません。'},
};
const daeunStudyText=(tag,read,cls)=>dateWindowText(tag,l=>read(daeunDirectionStudyCopy[l],daeunCalendarCopy[l],l),cls);
function renderDaeunDirectionStudy(input,zone,open){
 const details=node('details',null,'calendar-trace daeun-directions-study');
 details.append(daeunStudyText('summary',t=>t.compare));
 const content=node('div',null,'daeun-direction-comparison');
 details.append(content);get('daeun-directions').append(details);
 const timeMark=utc=>{
  const time=dateWindowText('time',l=>calendarNoonClock(utc,zone,l));
  time.dateTime=utc;return time;
 };
 function directionNatalComparison(section,group){
  const ready=group.forward.periods.some(period=>period.byPillar||period.confirmedByPillar)&&
   group.reverse.periods.some(period=>period.byPillar||period.confirmedByPillar);
  if(!ready){
   section.append(daeunStudyText('p',t=>t.wait,'period-coverage-note'));
   return;
  }
  const review=node('details',null,'daeun-natal-direction-study');
  review.append(daeunStudyText('summary',t=>t.natal));
  const label=node('label');label.append(daeunStudyText('span',t=>t.order));
  const select=node('select');
  for(const row of group.rows){
   const option=daeunCalendarText('option',t=>t.period(row.order));option.value=String(row.order);select.append(option);
  }
  label.append(select);review.append(label);
  const slot=node('div',null,'hidden-pillars');
  slot.setAttribute('aria-live','polite');
  review.append(slot);section.append(review);
  function render(){
   const i=Number(select.value)-1;
   slot.replaceChildren();
   for(const key of ['forward','reverse']){
    const layer=group[key],period=layer.periods[i];
    if(!period)continue;
    const card=node('section',null,'hidden-card daeun-natal-'+key);
    card.append(daeunCalendarText('h4',(t,l)=>t[key]+' · '+untimedPillarText(period.pillar.pillar,l)));
    renderPeriodRows(layer.positionStatus?{positionStatus:layer.positionStatus,confirmedByPillar:period.confirmedByPillar}:
     {byPillar:period.byPillar},card,'period','periodSign','div');
    slot.append(card);
   }
  }
  select.addEventListener('change',render);
  review.addEventListener('toggle',()=>{if(review.open)render();});
  return order=>{
   review.open=true;
   select.value=String(order);
   render();
   select.focus({preventScroll:true});
   review.scrollIntoView({block:'center'});
  };
 }
 function directionAgeStudy(section,group){
  if(!Number.isFinite(group.forward.firstAgeYears)||!Number.isFinite(group.reverse.firstAgeYears))return;
  const panel=node('details',null,'calendar-trace daeun-age-study');
  panel.append(daeunStudyText('summary',t=>t.age));
  const help=daeunStudyText('p',t=>t.ageHelp);
  const label=node('label');label.append(daeunStudyText('span',t=>t.ageLabel));
  const age=node('input'); age.type='number';age.min='0';age.step='any';age.placeholder='15';age.inputMode='decimal';
  label.append(age);
  const action=daeunStudyText('button',t=>t.submit);action.type='button';
  const status=node('p');status.setAttribute('role','status');
  const result=node('div',null,'hidden-pillars');
  panel.append(help,label,action,status,result);section.append(panel);
  function render(){
   const value=age.valueAsNumber;
   result.replaceChildren();
   if(!Number.isFinite(value)||value<0){status.replaceChildren(daeunStudyText('span',t=>t.invalid));return;}
   const evidence=daeunPeriodsAtAge(group,value);
   status.replaceChildren(daeunStudyText('span',t=>t.at(value)));
   const format=n=>Number(n.toFixed(4)).toString();
   for(const key of ['forward','reverse']){
    const row=evidence[key],card=node('section',null,'hidden-card daeun-age-'+key);
    card.append(daeunCalendarText('h4',t=>t[key]));
    if(row.status==='active'){
     card.append(daeunCalendarText('p',(t,l)=>t.option(row.order,untimedPillarText(row.pillar.pillar,l))));
     card.append(daeunStudyText('p',t=>t.span(format(row.startAgeYears),format(row.endAgeYearsExclusive))));
     const chosen=group[key].periods[row.order-1];
     const detail=node('details',null,'daeun-age-evidence');
     detail.append(daeunStudyText('summary',(t,d)=>t.evidence(d[key],row.order)));
     renderPeriodRows({byPillar:chosen.byPillar},detail,'period','periodSign','div');
     card.append(detail);
    }else if(row.status==='before-first'){
     card.append(daeunStudyText('p',t=>t.before(format(row.startAgeYears))));
    }else{
     card.append(daeunStudyText('p',t=>t.outside(format(row.endAgeYearsExclusive))));
    }
    result.append(card);
   }
  }
  age.addEventListener('input',()=>{
   if(result.childElementCount)status.replaceChildren(daeunStudyText('span',t=>t.changed));
   else status.replaceChildren();
   result.replaceChildren();
  });
  age.addEventListener('keydown',event=>{if(event.key==='Enter'){event.preventDefault();render();}});
  action.addEventListener('click',render);
 }
 function showPair(section,group){
  const summary=daeunStudyText('p',(t,_,l)=>t.anchor(untimedPillarText(group.birthMonth,l)));
  section.append(summary);
  const sources=node('dl',null,'daeun-direction-terms');
  for(const key of ['forward','reverse']){
   const meta=group[key].boundary??group[key].firstAgeRange?.boundary;
   const record=node('dd');
   if(meta){
    record.append(daeunCalendarText('span',(_,l)=>solarTermDisplayName(meta.name,l)+' · '),timeMark(meta.utc));
   }else record.append(daeunCalendarText('span',t=>t.unavailable));
   const ages=daeunStartingAges(group[key]);if(ages)record.append(ages);
   const boundaryLabel=node('dt'),link=daeunStudyText('a',(t,d)=>t.boundary(d[key]),'theory-link');
   link.href='daeun.html#direction';boundaryLabel.append(link);sources.append(boundaryLabel,record);
  }
  const table=node('table',null,'daeun-direction-table');
  let openOrder=null;
  const canInspect=group.forward.periods.some(p=>p.byPillar||p.confirmedByPillar)&&group.reverse.periods.some(p=>p.byPillar||p.confirmedByPillar);
  table.append(daeunStudyText('caption',t=>t.sequence));
  const header=node('tr');
  for(const key of ['period','forward','reverse']){
   const col=daeunStudyText('th',(t,d)=>key==='period'?t.period:d[key]);col.scope='col';header.append(col);
  }
  const thead=node('thead');thead.append(header);table.append(thead);
  const tbody=node('tbody');
  for(const row of group.rows){
   const tr=node('tr'),label=node('th');label.scope='row';
   if(canInspect){
    const jump=node('button',String(row.order),'daeun-order-link');
    jump.type='button';localizedAriaLabel(jump,l=>daeunDirectionStudyCopy[l].inspect(row.order));
    jump.addEventListener('click',()=>openOrder?.(row.order));
    label.append(jump);
   }else label.textContent=String(row.order);
   tr.append(label);
   for(const side of [row.forward,row.reverse]){
    const cell=node('td'),age=daeunCalendarText('small',t=>side.startsAtAgeYears!==null?t.start(side.startsAtAgeYears.toFixed(1)):
     side.startAgeRange?t.range(daeunPossibleAgeRange(side.startAgeRange)):t.unavailable);
    cell.append(daeunCalendarText('b',(_,l)=>untimedPillarText(side.pillar.pillar,l)),age);tr.append(cell);
   }
   tbody.append(tr);
  }
  table.append(tbody);section.append(sources,table);
  openOrder=directionNatalComparison(section,group);
  directionAgeStudy(section,group);
 }
 let rendered=false;
 const render=()=>{
  if(!details.open||rendered)return;
  rendered=true;
  try{
   const comparison=compareDaeunDirections(input);
   if(comparison.status==='shared-anchor')showPair(content,comparison);
   else if(comparison.status==='conditional'){
    content.append(daeunStudyText('p',t=>t.conditional));
    for(const group of comparison.conditions){
     const block=node('details',null,'hidden-card daeun-direction-condition');
     block.append(daeunStudyText('summary',(t,_,l)=>t[group.condition==='before'?'termBefore':'termAfter']+' · '+untimedPillarText(group.birthMonth,l)));
     const clocks=node('p',null,'daeun-direction-clocks');
     clocks.append(daeunStudyText('span',t=>t.clockLead),timeMark(group.firstClockUtc),
      daeunStudyText('span',t=>t.clockBetween),timeMark(group.lastClockUtc),daeunStudyText('span',t=>t.clockEnd));
     block.append(clocks);
     showPair(block,group);content.append(block);
    }
   }else content.append(daeunStudyText('p',t=>t.unavailable));
  }catch{content.append(daeunStudyText('p',t=>t.error));}
 };
 details.addEventListener('toggle',render);
 if(open){details.open=true;render();}
}
function daeunYearPicker(info,input,years){
 const block=node('div',null,'marker-select daeun-year-picker');
 const periodLabel=node('label','Daeun period for annual browsing '),period=node('select');
 const yearLabel=node('label','Seun cycle year within the displayed label '),year=node('select');
 const action=node('button','Open selected Seun year','daily-calendar-open-ilun');action.type='button';
 const status=node('p');status.setAttribute('role','status');
 for(const row of years){
  const item=node('option','Period '+row.order+' ('+row.startYear+'–'+row.endYearInclusive+')');
  item.value=String(row.order);period.append(item);
 }
 const render=()=>{
  year.replaceChildren();
  const row=years.find(x=>String(x.order)===period.value);
  for(let y=Math.max(1901,row.startYear);y<=Math.min(2099,row.endYearInclusive);y++){
   const option=node('option',String(y));option.value=String(y);year.append(option);
  }
  action.disabled=year.disabled=!year.options.length;
  status.textContent=year.disabled?'No supported Seun years in this label.':'';
 };
 period.addEventListener('change',render);render();
 action.setAttribute('aria-controls','seun-layer');
 action.addEventListener('click',()=>{
  try{
   const opened=chartAtDaeunYear(input,info,Number(period.value),Number(year.value));
   resetSeunResult();renderSeun(opened.seun,input.zone,opened.input);
   get('seun-context').append(' · Opened from a counted Daeun year label. The Seun cycle still begins at Ipchun.');
   const result=get('seun-heading');
   result.tabIndex=-1;result.focus({preventScroll:true});result.scrollIntoView({block:'start'});
   status.textContent='';
  }catch(error){status.textContent=error.message||'This Seun year could not be opened.';}
 });
 periodLabel.append(period);yearLabel.append(year);block.append(periodLabel,yearLabel,action,status);
 return block;
}

function renderDaeunCountedYears(info,input,slot){
 const view=daeunCountedYearView(input.birthDate,info);
 if(view.status!=='available')return;
 const details=node('details',null,'calendar-trace daeun-period-detail daeun-counted-year-view');
 details.append(node('summary','Korean counted-age years (optional)'),
  node('p','Divide the selected term distance by three days and round down, with a minimum age of one. Birth year counts as age one. These are year labels, not exact transition dates. The estimated ages above do not change.'));
 const table=node('table',null,'daeun-direction-table');
 const header=node('tr');
 for(const title of ['Period','Pillar','Counted age','Gregorian years']){
  const th=node('th',title);th.scope='col';header.append(th);
 }
 const head=node('thead');head.append(header);
 const body=node('tbody');
 for(const y of view.years){
  const row=node('tr');
  for(const value of [y.order,y.pillar.pillar,y.countedAge,y.startYear+'–'+y.endYearInclusive])row.append(node('td',String(value)));
  body.append(row);
 }
 table.append(head,body);details.append(table,daeunYearPicker(info,input,view.years));slot.append(details);
}

function renderDaeun(info,zone,input,studyOnly,year,currentOrder=null){
 if(!info&&!studyOnly)return;
 renderDaeunDirectionStudy(input,zone,studyOnly);
 if(!studyOnly){
  const basis=node('p',null,'period-coverage-note');
  basis.dataset.daeunDirectionBasis='true';
  const alternatives=[...new Set(info.conditionalSequences?.map(row=>row.direction).filter(Boolean))];
  const selected=info.direction??(alternatives.length===1?alternatives[0]:null);
  const sex=input.daeunSex==='male'?'Male':'Female';
  if(selected){
   const direction=daeunTheoryValue(selected==='forward'?'Forward':'Reverse','direction');
   if(input.daeunDirection)basis.append('Manual selection: ',direction,'. This overrides the traditional direction rule.');
   else if(year)basis.append('Traditional direction: '+year.stem+' ('+year.stemPolarity+' birth-year stem) + '+sex+' gives ',direction,'.');
   else basis.append('The traditional direction shared by all shown conditions is ',direction,'.');
   basis.append(selected==='forward'?' The sequence advances from the birth month; the distance is measured to the next solar-month boundary.':' The sequence steps back from the birth month; the distance is measured from the previous solar-month boundary.');
  }else{
   basis.append('The selected '+sex+' category uses the birth-year stem. No single ',daeunTheoryValue('direction','direction'),' is selected; check the conditions below.');
  }
  get('daeun-directions').prepend(basis);
 }
 if(studyOnly){
  get('daeun-context').replaceChildren(daeunCalendarText('span',t=>t.selected));
  get('daeun-layer').hidden=false;
  return;
 }
 const slot=get('daeun-periods');
 const intro=get('daeun-context');
 if(info.status==='chart-unresolved'){
  intro.replaceChildren(daeunCalendarText('span',t=>t.unresolved));
  renderDaeunAlternatives(info,zone,slot);
  get('daeun-layer').hidden=false;
  return;
 }
 const range=info.firstAgeRange;
 const ages=daeunStartingAges(info);if(ages)get('daeun-directions').before(ages);
 intro.replaceChildren(daeunCalendarText('span',(t,l)=>{
  const month=untimedPillarText(info.monthPillar,l);
  const boundary=info.boundary;
  const mark=b=>[solarTermDisplayName(b.name,l),calendarNoonClock(b.utc,zone,l)];
  const context=t.context(info.direction==='forward'?t.forward:t.reverse,month)+(boundary
   ?t.boundary(...mark(boundary),boundary.distanceDays.toFixed(2))
   :range?t.rangeBoundary(...mark(range.boundary)):t.unknown);
  return context+(info.dayStemUnavailable?t.differs:'');
 }));
 for(const p of info.periods){
  const card=node('article',null,'hidden-card');
  card.dataset.daeunOrder=String(p.order);
  if(currentOrder===p.order)card.dataset.currentDaeun='';
  card.append(daeunCalendarText('h3',t=>t.period(p.order)),daeunCalendarText('p',(_,l)=>untimedPillarText(p.pillar.pillar,l)),
   daeunCalendarText('p',t=>{
    if(p.startsAtAgeYears!==null)return t.start(p.startsAtAgeYears.toFixed(1));
    if(!range)return t.unavailable;
    const offset=(p.order-1)*10;
    return t.range(Math.floor((range.minYears+offset)*100)/100+'–'+Math.ceil((range.maxYears+offset)*100)/100);
   },'marker-lens'));
  if(toolView!=='calendar'&&p.cheonbok)card.append(renderCheonbok(p.cheonbok));
  if(toolView==='calendar'&&currentOrder!==p.order)card.hidden=true;
  slot.append(card);
 }
 renderDaeunCountedYears(info,input,slot);
 if(info.periods.some(p=>p.byPillar||p.confirmedByPillar)){
  const controls=node('div',null,'marker-select daeun-period-detail');
  const label=node('label'),choice=node('select');
  choice.dataset.daeunDetailChoice='';
  label.append(daeunCalendarText('span',t=>t.choice),choice);controls.append(label);
  const useReference=node('button','Use this decade as a timing reference');
  useReference.type='button';
  useReference.addEventListener('click',()=>{
   const selected=info.periods.find(p=>String(p.order)===choice.value);
   if(selected)selectTimingDaeunReference(info.direction,selected.order);
  });
  if(toolView==='timing')controls.append(useReference);
  const view=node('div',null,'hidden-pillars daeun-period-detail');
  view.setAttribute('role','region');
  view.setAttribute('aria-label','Selected Daeun comparison');
  view.setAttribute('aria-live','polite');
  if(toolView==='calendar'&&currentOrder==null){
   const noCurrent=calendarLabel('option',t=>t.unknown);noCurrent.value='';choice.append(noCurrent);
  }
  for(const p of info.periods){
   const option=daeunCalendarText('option',(t,l)=>t.option(p.order,untimedPillarText(p.pillar.pillar,l)));
   option.value=String(p.order);
   choice.append(option);
  }
  const render=()=>{
   view.replaceChildren();
      const selected=info.periods.find(p=>String(p.order)===choice.value);
   if(selected?.fields){
    const fields=node('div',null,'daeun-period-detail daeun-current-fields');
    renderObservedPillarFields(selected.pillar,selected.fields,fields,'Daeun');
    view.append(fields);
   }
   if(!selected)return;
   renderPeriodRows(info.positionStatus?{
    positionStatus:info.positionStatus,confirmedByPillar:selected.confirmedByPillar,
   }:{byPillar:selected.byPillar},view,'period','periodSign','div');
  };
  choice.addEventListener('change',render);
  if(currentOrder!=null&&info.periods.some(p=>p.order===currentOrder))choice.value=String(currentOrder);
  render();
  slot.append(controls,view);
 }else{
  slot.append(node('p','The birth chart is unresolved. Full comparisons with individual birth pillars are withheld.','daeun-period-detail'));
 }
 get('daeun-layer').hidden=false;
}

const periodPositions=['year','month','day','hour'];
function renderPeriodRows(info,slot,periodLabel,signKey='periodSign',rowTag='article'){
 const partial=Boolean(info.positionStatus);
 if(partial){
  const note=node('p','Only positions shared by every candidate are compared.','period-coverage-note');
  slot.append(note);
 }else if(!info.byPillar){
  slot.append(node('p','Natal chart unresolved. No natal positions are compared.'));
  return;
 }
 for(const position of periodPositions){
  const row=partial?info.confirmedByPillar[position]:info.byPillar[position];
  const card=node(rowTag,null,'hidden-card '+position);
  card.append(node('h3',position));
  if(!row){
   card.append(calendarUnconfirmedCell('p',info.positionStatus?.[position],true));
  }else if(!row.relations.length){
   card.append(node('p','No supported pair match.'));
  }else{
   const list=node('dl',null,'hidden-roles');
   for(const e of row.relations){
    const term=node('dt');
    const link=node('a',e.label);
    link.href='natal-interactions.html#'+e.id;
    link.target='_blank';link.rel='noopener noreferrer';
    link.setAttribute('aria-label',e.label+' rule table (opens in a new tab)');
    term.append(link);
    const evidence=node('dd',e.natalSign+' · '+periodLabel+' '+e[signKey]);
    evidence.dataset.periodSignAxis=e.kind;
    list.append(term,evidence);
   }
   card.append(list);
  }
  slot.append(card);
 }
}

function renderPeriodCheonbok(info,slot){
 const result=info.cheonbok??info.confirmedCheonbok;
 if(result){
  slot.append(renderCheonbok(result));
  if(info.confirmedCheonbok)slot.append(node('p','All candidate charts share this day stem. The other birth signs need not be settled for this check.','period-coverage-note'));
 }else if(info.positionStatus){
  slot.append(node('p','Cheonbok withheld: candidate charts have different natal day stems.','period-coverage-note'));
 }
}

function syncCalendarTopics(){
 if(!calendarLayout)return;
 for(const topic of document.querySelectorAll('[data-calendar-topic]')){
  topic.hidden=get(topic.dataset.calendarTopic).hidden;
 }
}
function resetSeunResult(){
 get('seun-layer').hidden=true;
 for(const id of ['seun-periods','seun-pillar-fields','seun-marker','seun-month-sequence'])get(id).replaceChildren();
}

function resetWolunResult(){
 get('wolun-layer').hidden=true;
 for(const id of ['wolun-periods','wolun-pillar-fields','wolun-marker','wolun-civil-months'])get(id).replaceChildren();
}

function renderSolarMonthSequence(info,show,input,selectedMonth=null){
 const detail=node('details',null,'calendar-trace seun-month-sequence');
 detail.append(node('summary','Browse the twelve solar months'));
 const table=node('table',null,'daeun-direction-table');
 table.append(node('caption','Solar months of '+info.year+' in '+input.zone+'. Each starts at its term; the next boundary is excluded.'));
 const header=node('tr');
 for(const [i,label] of ['Month','Pillar','Starts at'].entries()){
  const th=toolView==='calendar'?dateWindowText('th',l=>({
   en:['Month','Pillar','Starts at'],ko:['절기월','간지','절입 시각'],ja:['節月','干支','節入り'],
  })[l][i]):node('th',label);
  th.scope='col';header.append(th);
 }
 const thead=node('thead');thead.append(header);
 const body=node('tbody'),status=node('p');status.setAttribute('role','status');
 let active=null;
 for(const month of solarMonthSequenceFor(info.year)){
  const row=node('tr'),cell=node('td'),action=node('button',String(month.ordinal),'daeun-order-link');
  action.type='button';action.setAttribute('aria-label','Open solar month '+month.ordinal+' in Wolun');
  const selected=selectedMonth?.cycleYear===info.year&&selectedMonth.ordinal===month.ordinal;
  action.dataset.solarMonth=String(month.ordinal);
  action.setAttribute('aria-pressed',String(selected));
  if(selected)active=action;
  action.addEventListener('click',()=>{
   try{
    const {wolun}=chartAtSolarMonth(input,info,month.ordinal);
    resetWolunResult();renderWolun(wolun,input.zone);syncCalendarTopics();
    calendarLayout?.reveal('#wolun-layer');
    active?.setAttribute('aria-pressed','false');
    action.setAttribute('aria-pressed','true');active=action;
    status.textContent='';
    get('wolun-context').append(dateWindowText('span',l=>({
     en:' · Opened from Seun '+info.year+'. Manual inputs were not changed.',
     ko:' · '+info.year+'년 세운 표에서 선택한 월운입니다. 직접 입력한 날짜는 바꾸지 않았습니다.',
     ja:' · '+info.year+'年の年運から開いた月運です。手入力の日付は変更していません。',
    })[l]));
    const heading=get('wolun-heading');
    heading.tabIndex=-1;heading.focus({preventScroll:true});heading.scrollIntoView({block:'start'});
   }catch(error){status.textContent=error.message||'This solar month could not be opened.';}
  });
  cell.append(action);
  const start=node('td');
  start.append(toolView==='calendar'?dateWindowText('span',l=>solarTermDisplayName(month.startTerm,l)):node('span',month.startTerm));
  const local=toolView==='calendar'?dateWindowText('time',l=>calendarNoonClock(month.startUtc,input.zone,l)):node('time',show(month.startUtc));
  local.dateTime=month.startUtc;
  const note=node('small');note.append(local);start.append(note);
  row.append(cell,node('td',month.pillar.pillar),start);body.append(row);
 }
 table.append(thead,body);detail.append(table,status);get('seun-month-sequence').append(detail);
}

function renderSeun(info,zone,input,selectedMonth=null){
 if(!info)return;
 const slot=get('seun-periods');
 const fmt=new Intl.DateTimeFormat('en-GB',{timeZone:zone,day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
 const show=value=>fmt.format(new Date(value));
 const context=get('seun-context');
 if(toolView==='calendar')context.replaceChildren(calendarNoonText('span',(t,l)=>t.annual(
  untimedPillarText(info.pillar.pillar,l),calendarNoonClock(info.startUtc,zone,l),calendarNoonClock(info.endExclusiveUtc,zone,l))));
 else context.textContent=info.pillar.pillar+' · '+show(info.startUtc)+' until '+show(info.endExclusiveUtc)+' (end excluded).';
 renderPeriodCheonbok(info,get('seun-marker'));
 renderObservedPillarFields(info.pillar,info.fields,get('seun-pillar-fields'),'Annual');
 get('seun-layer').dataset.selectedPillar=info.pillar.pillar;
 get('seun-layer').dataset.selectedYear=String(info.year);
 renderPeriodRows(info,slot,'annual','annualSign');
 renderSolarMonthSequence(info,show,input,selectedMonth);
 get('seun-layer').hidden=false;
}

function renderWolunCivilMonths(info,zone){
 const panel=node('details',null,'calendar-trace wolun-civil-months');
 const {months,startLocalDate,lastLocalDate}=civilMonthsForWolun(info.cycleYear,info.ordinal,zone);
 panel.append(node('summary','Browse the Gregorian calendar for this interval'),
  toolView==='calendar'?dateWindowText('p',l=>({
   en:'This solar month covers local dates '+startLocalDate+' to '+lastLocalDate+'. Each link opens the whole Gregorian month.',
   ko:'이 절기월은 '+startLocalDate+'부터 '+lastLocalDate+'까지 걸쳐 있습니다. 달력을 열면 해당 양력 월 전체를 볼 수 있습니다.',
   ja:'この節月は現地時間の'+startLocalDate+'から'+lastLocalDate+'までにまたがります。暦を開くとグレゴリオ暦の月全体が表示されます。',
  })[l]):node('p','Touches local civil dates '+startLocalDate+' through '+lastLocalDate+' in '+zone+
   '. Each link opens the whole Gregorian month, including days outside this solar interval.'));
 const controls=node('div',null,'daily-calendar-controls');
 for(const {month,available} of months){
  if(!available){
   controls.append(node('small',month+' is outside the daily calendar range (1901–2099).'));
   continue;
  }
  const button=node('button','Open '+month+' in the daily calendar');
  button.type='button';button.setAttribute('aria-controls','daily-calendar-layer');
  button.addEventListener('click',()=>{
   if(!dailyCalendarContext)return;
   if(dailyMonth.value!==month)dailySelectedDate=null;
   dailyMonth.value=month;showDailyCalendar();
   const heading=get('daily-calendar-title');
   heading.tabIndex=-1;heading.focus({preventScroll:true});heading.scrollIntoView({block:'start'});
  });
  controls.append(button);
 }
 panel.append(controls);get('wolun-civil-months').append(panel);
}

function renderWolun(info,zone){
 if(!info)return;
 const slot=get('wolun-periods');
 const fmt=new Intl.DateTimeFormat('en-GB',{timeZone:zone,day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit',hourCycle:'h23'});
 const show=value=>fmt.format(new Date(value));
 const context=get('wolun-context');
 if(toolView==='calendar')context.replaceChildren(calendarNoonText('span',(t,l)=>{
  const term=(name,utc)=>solarTermDisplayName(name,l)+' ('+calendarNoonClock(utc,zone,l)+')';
  return t.monthly(info.cycleYear,info.ordinal,untimedPillarText(info.pillar.pillar,l),term(info.startTerm,info.startUtc),term(info.endTerm,info.endExclusiveUtc));
 }));
 else context.textContent=info.cycleYear+' · Month '+info.ordinal+' · '+info.pillar.pillar+' · '+
  info.startTerm+' ('+show(info.startUtc)+') to '+info.endTerm+' ('+show(info.endExclusiveUtc)+', end excluded).';
 renderPeriodCheonbok(info,get('wolun-marker'));
 renderObservedPillarFields(info.pillar,info.fields,get('wolun-pillar-fields'),'Solar-month');
 get('wolun-layer').dataset.selectedPillar=info.pillar.pillar;
 get('wolun-layer').dataset.selectedYear=String(info.cycleYear);
 get('wolun-layer').dataset.selectedMonth=String(info.ordinal);
 renderPeriodRows(info,slot,'monthly','periodSign');
 renderWolunCivilMonths(info,zone);
 get('wolun-layer').hidden=false;
}

function alignedNatalComparison(input){
 const detail=node('details',null,'tg-trace aligned-natal-comparison');
 detail.append(node('summary','Compare this year and month with the birth chart'));
 let rendered=false;
 detail.addEventListener('toggle',()=>{
  if(!detail.open||rendered||!detail.isConnected)return;
  rendered=true;
  try{
   const {seun,wolun}=alignedNatalPeriods(input);
   for(const [heading,overlay,kind,key] of [
    ['Annual',seun,'annual','annualSign'],['Solar month',wolun,'monthly','periodSign'],
   ]){
    const group=node('section');
    group.append(node('h3',heading+' · '+overlay.pillar.pillar));
    const rows=node('div',null,'hidden-pillars');
    renderPeriodRows(overlay,rows,kind,key);
    group.append(rows);
    detail.append(group);
   }
  }catch(error){detail.append(node('p','The aligned comparison is unavailable: '+error.message));}
 });
 return detail;
}

const conditionalIlunWitnessCopy={
 en:{title:'See examples from the same birth sign',scope:'Each example uses one possible natal sign for both observations. It is not an assigned birth time.',
  contrast:'Both dates still match, but under different rules',natal:'Possible natal sign',first:'First observation',second:'Second observation',none:'No checked rule matches',
  neither:'Neither observation','only-a':'First observation only','only-b':'Second observation only','at-both':'Both observations'},
 ko:{title:'같은 원국 글자로 두 시점 비교',scope:'각 예시는 가능한 원국 글자 하나를 두 시점에 똑같이 적용한 경우입니다. 실제 출생 시각을 뜻하지 않습니다.',
  contrast:'두 시점 모두 성립하지만 적용된 규칙은 다릅니다',natal:'원국 글자 후보',first:'첫 시점',second:'두 번째 시점',none:'해당 관계 없음',
  neither:'두 시점 모두 해당 없음','only-a':'첫 시점만 해당','only-b':'두 번째 시점만 해당','at-both':'두 시점 모두 해당'},
 ja:{title:'命式の同じ文字で二つの時点を比較',scope:'各例では、命式に入り得る一つの文字を両方の時点に用いています。実際の出生時刻を示すものではありません。',
  contrast:'両時点で成立しますが、適用される規則は異なります',natal:'命式に入り得る文字',first:'最初の時点',second:'二番目の時点',none:'該当する関係なし',
  neither:'どちらも該当なし','only-a':'最初の時点だけ該当','only-b':'二番目の時点だけ該当','at-both':'両時点で該当'},
};
function conditionalIlunWitness(rows,position,axis){
 const {examples,bothDayContrast}=rows?.find(item=>item.position===position&&item.axis===axis)??{};
 if(!examples?.length)return null;
 const detail=node('details',null,'tg-trace');
 detail.dataset.ilunConditionalWitness=position+'-'+axis;
 const copy=(tag,key,cls)=>dateWindowText(tag,l=>conditionalIlunWitnessCopy[l][key],cls);
 detail.append(copy('summary','title'),copy('p','scope','marker-lens'));
 const list=node('ul');
 for(const entry of [...examples,...(bothDayContrast?[bothDayContrast]:[])]){
  const row=node('li');
  if(entry===bothDayContrast){
   row.dataset.ilunConditionalContrast='at-both';
   row.append(copy('p','contrast','marker-lens'));
  }else row.dataset.ilunConditionalExample=entry.outcome;
  row.append(dateWindowText('strong',l=>{
   const c=conditionalIlunWitnessCopy[l];
   return c[entry.outcome]+' · '+c.natal+' '+contextDecadeSign(entry.natal,axis,l);
  }));
  const times=node('dl',null,'birth-date-pair');
  for(const key of ['first','second']){
   const evidence=entry[key],rules=node('dd');
   rules.dataset.ilunConditionalObservation=key;
   rules.append(dateWindowText('span',l=>contextDecadeSign(evidence.observed,axis,l)+' · '));
   if(!evidence.rules.length)rules.append(copy('span','none'));
   for(const [i,rule] of evidence.rules.entries()){
    if(i)rules.append(' · ');
    const cite=dateWindowText('a',l=>l==='en'?rule.label:contextualPairNames[rule.id]?.[l==='ko'?0:1]??rule.label,'theory-link');
    cite.href='natal-interactions.html#'+rule.id;cite.dataset.ilunConditionalRule=rule.id;rules.append(cite);
   }
   times.append(copy('dt',key),rules);
  }
  row.append(times);list.append(row);
 }
 detail.append(list);return detail;
}

function renderWithheldIlunLocations(rows,witnesses){
 if(!rows?.length)return null;
 const detail=node('details',null,'tg-trace');
 detail.dataset.ilunWithheldLocations='true';
 const native={
  en:{title:'See possible matches at unresolved birth positions',
   body:'Each row shows what can happen at that birth position. If it lists just one outcome, every compatible birth time gives that result there. Outcomes from different rows may not occur at the same birth time. None of these results changes the confirmed score.',
   neither:'No match at either','only-a':'A only','only-b':'B only','at-both':'Both A and B',guide:'See what can be known without a birth time'},
  ko:{title:'출생 시각을 모를 때 성립할 수 있는 관계',
   body:'각 줄은 그 자리에서 가능한 결과입니다. 결과가 하나뿐이라면 가능한 어느 출생 시각에서도 그 자리의 결과는 같습니다. 서로 다른 줄의 결과가 동시에 성립한다는 뜻은 아니며, 이미 확인한 점수에는 더하지 않습니다.',
   neither:'두 시점 모두 해당 없음','only-a':'A만 해당','only-b':'B만 해당','at-both':'A와 B 모두 해당',guide:'출생 시각이 없는 비교 예제 보기'},
  ja:{title:'出生時刻が不明な位置で成立し得る関係',
   body:'各行はその位置であり得る結果を示します。結果が一つだけなら、どの出生時刻の候補でもその位置の結果は同じです。別の行の結果が同時に成り立つとは限らず、確認済みの件数には加えません。',
   neither:'どちらも該当なし','only-a':'Aのみ','only-b':'Bのみ','at-both':'A・Bともに該当',guide:'出生時刻が不明な場合の比較例を見る'},
 };
 const copy=(tag,key,cls)=>dateWindowText(tag,l=>native[l][key],cls);
 detail.append(copy('summary','title'),copy('p','body','marker-lens'));
 const list=node('ul');
 for(const {position,axis,possible} of rows){
  const row=node('li');
  row.append(dateWindowText('span',l=>chartPositionName(position,l)+' '+jointCueAxis(axis,l)+(l==='ja'?'：':': ')+
   possible.map(key=>native[l][key]).join(l==='ja'?'、':' / ')));
  row.dataset.conditionalLocation=position+'-'+axis;
  const example=conditionalIlunWitness(witnesses,position,axis);if(example)row.append(example);
  list.append(row);
 }
 const example=copy('a','guide','theory-link');
 example.href='ilun.html#withheld-location-outcomes';
 const exampleLine=node('p');exampleLine.append(example);detail.append(list,exampleLine);
 return detail;
}

function dailySignalChange(view){
 const block=node('section',null,'hidden-card');block.id='ilun-activation-change';
 const title=node('h4','Daily activation at A and B');title.id='ilun-activation-change-title';
 block.setAttribute('aria-labelledby',title.id);
 const points=data=>data.score!==null?data.score+' / '+data.possible:
  data.confirmed?data.activated+' active in '+data.confirmed+' checked':'No confirmed checks';
 const scores=node('dl',null,'birth-date-pair');
 scores.append(node('dt','Observation A'),node('dd',points(view.a)),node('dt','Observation B'),node('dd',points(view.b)));
 block.append(title,scores);
 for(const [label,data] of [['A',view.a],['B',view.b]]){
  const range=data.possibleScoreRange;
  if(range)block.append(node('p','Observation '+label+': bounds '+range.min+' to '+range.max+' of '+data.possible+' possible matched locations.','marker-lens'));
 }
 if(view.a.possibleScoreRange||view.b.possibleScoreRange)block.append(node('p','The bounds leave birth signs unchecked. They are not a score or a list of all attainable totals.','marker-lens'));
 const {delta}=view;
 if(delta===null){
  const shared=view.shared;
  const line=shared?'Among the same '+shared.checked+' confirmed birth '+(shared.checked===1?'sign':'signs')+
   ', A has '+shared.matchedA+' '+(shared.matchedA===1?'match':'matches')+' and B has '+shared.matchedB+' '+
   (shared.matchedB===1?'match':'matches')+'. These are not full scores.':
   'There are no confirmed birth signs in common to compare.';
  block.append(node('p',line,'marker-lens'));
 }
 const sensitivity=view.clockSensitivity;
 if(sensitivity){
  const scenario=node('div',null,'marker-lens');
  scenario.dataset.ilunClockSensitivity='true';
  const formatted=sensitivity.possibleDifferences.map(n=>n>0?'+'+n:String(n)).join(', ');
  scenario.append(node('p','Possible differences in matched locations (B minus A): '+formatted+'.'));
  const clock=sensitivity.clockBasis==='mean-solar'?'birth longitude and time-zone settings':'birth time zone and day-boundary settings';
  scenario.append(node('p','Each comparison uses the same possible birth time for A and B, with your '+clock+'.'));
  const count=sensitivity.distinctCharts;
  scenario.append(node('p',count+' distinct '+(count===1?'chart':'charts')+' across '+sensitivity.clockOccurrences.toLocaleString('en-US')+
   ' clock-minute occurrences. These are possibilities, not probabilities or a confirmed result.'));
  const example=node('a','See how a single birth time changes both counts','theory-link');
  example.href='ilun.html#paired-clock-sensitivity';
  const exampleLine=node('p');exampleLine.append(example);scenario.append(exampleLine);
  block.append(scenario);
 }
 const unresolved=renderWithheldIlunLocations(view.withheldLocationOutcomes,view.withheldLocationWitnesses);
 if(unresolved)block.append(unresolved);
 const direction=delta>0?'more':'fewer';
 const changed=view.positions.filter(x=>x.status==='only-a'||x.status==='only-b');
 block.append(node('p',delta===null?'No overall change shown because some birth signs are unresolved.':
  delta===0?(changed.length?'Same total, different locations.':view.changedAtBoth.length?'Same total and locations, different evidence.':'Same total and matched locations.'):
   Math.abs(delta)+' '+direction+' '+(Math.abs(delta)===1?'location':'locations')+' matched at B.', 'marker-lens'));
 if(changed.length){
  const list=node('ul');
  for(const p of changed)list.append(node('li',positionName(p.position)+' '+p.axis+' matched only at '+(p.status==='only-a'?'A':'B')+'.'));
  block.append(list);
 }
 if(view.changedAtBoth.length){
  const detail=node('details',null,'tg-trace');detail.dataset.sameLocationChanges='true';
  detail.append(node('summary','Changed evidence at locations active both times'));
  const lesson=node('a','See a worked example with the same score and locations','theory-link');lesson.href='ilun.html#changed-rule-evidence';
  const lessonLine=node('p');lessonLine.append(lesson);detail.append(lessonLine);
  const list=node('ul');
  for(const p of view.changedAtBoth){
   const row=node('li',positionName(p.position)+' '+p.axis+(p.changedRules?' has different matching rules.':' has different signs under the same rule.'));
   row.dataset.sameLocation=p.position+'-'+p.axis;
   if(p.cueGroupChange){
    const labels={coordinationOnly:'coordination only',adjustmentOnly:'adjustment only',
     both:'coordination and adjustment together',otherOnly:'other structural evidence only'};
    row.append(node('p','A: '+labels[p.cueGroupChange.a]+'; B: '+labels[p.cueGroupChange.b]+'. This location still counts once at each observation.','marker-lens'));
   }
   for(const [slot,item] of [['A',p.a],['B',p.b]]){
    const line=node('p',slot+': '+item.natal+' / '+item.observed+'; ','marker-lens');
    for(const [i,rule] of item.rules.entries()){
     if(i)line.append('; ');
     const link=node('a',rule.label,'theory-link');link.href='natal-interactions.html#'+rule.id;line.append(link);
    }
    row.append(line);
   }
   list.append(row);
  }
  detail.append(list);block.append(detail);
 }
 block.append(node('p','This is a change in matched locations, not an improvement or decline in luck.','marker-lens'));
 return block;
}

function renderEndpointStarts(view,zone){
 if(!view.starts.length&&!view.unresolved.length)return null;
 const details=node('details',null,'tg-trace');details.id='ilun-endpoint-starts';
 details.append(node('summary','When the later periods began'),
  node('p','Observation '+view.later+' is later. This lists only the starts of its periods that differ from the earlier observation, not every boundary in the gap.','marker-lens'));
 const format=new Intl.DateTimeFormat('en-GB',{timeZone:zone,day:'numeric',month:'short',year:'numeric',
  hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23',timeZoneName:'shortOffset'});
 const list=node('ul');
 for(const {name,atUtc,levels,kind} of view.starts){
  const line=node('li',name+' ('+levels.map(level=>timingLabels[level]).join(' and ')+'): ');
  line.dataset.endpointStartKind=kind;
  const stamp=node('time',format.format(new Date(atUtc)));stamp.dateTime=atUtc;
  line.append(stamp);list.append(line);
 }
 for(const {clock,reason} of view.unresolved){
  const cause={'clock-gap':'did not occur on the local clock','clock-ambiguous':'occurred more than once',
   'outside-bracket':'does not give a unique boundary inside these observations'}[reason];
  const line=node('li','Ilun start time withheld: '+clock.date+' '+clock.time+' '+cause+'.');
  line.dataset.endpointStartKind='withheld';list.append(line);
 }
 details.append(list);
 const example=node('a','See two examples of a clock boundary','theory-link');example.href='ilun.html#endpoint-starts';
 const note=node('p');note.append(example);details.append(note);
 return details;
}
function renderTimingEndpointRows(result,zone,output,changedOnly=false){
 output.replaceChildren();
 const when=node('dl',null,'aligned-time-rows');
 for(const [key,endpoint] of [['A',result.a],['B',result.b]]){
  const row=node('div');
  const stamp=dateWindowText('time',l=>{
   const fmt=new Intl.DateTimeFormat({en:'en-GB',ko:'ko-KR',ja:'ja-JP'}[l],{
    timeZone:zone,year:'numeric',month:l==='en'?'short':'numeric',day:'numeric',
    hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23',timeZoneName:'shortOffset',
   });
   const noon={en:' (local noon)',ko:' (현지 정오)',ja:'（現地の正午）'}[l];
   return fmt.format(new Date(endpoint.utc))+(endpoint.timeMode==='local-noon'?noon:'');
  });
  stamp.dateTime=endpoint.utc;
  const label=node('dd');label.append(stamp,' · '+zone);
  row.dataset.ilunComparisonClock=key.toLowerCase();
  const title=dateWindowText('dt',l=>({en:'Observation '+key,ko:key+' 시점',ja:'観測'+key})[l]);
  row.append(title,label);when.append(row);
 }
 output.append(when);
 const periodStarts=renderEndpointStarts(result.periodStarts,zone);if(periodStarts)output.append(periodStarts);
 if(result.sameInstant)output.append(node('p','A and B refer to the same instant. There is no timing difference between these observations.','marker-lens'));
 for(const [kind,label,signKey] of [['seun','Seun · Year','annualSign'],['wolun','Wolun · Solar month','periodSign'],['ilun','Ilun · Day','periodSign']]){
  const layer=result.layers[kind], section=node('section',null,'endpoint-layer');
  const title=node('h3',label);
  section.append(title,node('p',layer.samePillar?'Same pillar at A and B: '+layer.a.pillar:'A: '+layer.a.pillar+' · B: '+layer.b.pillar,'marker-lens'));
  if(kind==='ilun')section.append(dailySignalChange(result.dailySignal));
  const grid=node('div',null,'hidden-pillars');
  for(const [position,status] of Object.entries(layer.positions)){
   if(changedOnly&&status.status==='compared'&&!status.onlyA.length&&!status.onlyB.length)continue;
   const card=node('article',null,'hidden-card '+position);card.append(node('h4',position));
   if(status.status!=='compared'){
    card.append(node('p',status.status==='withheld'?'Birth candidates disagree. Comparison withheld.':'Birth hour unknown.'));
   }else{
    const list=node('dl',null,'hidden-roles');
    const groups=[['Only at A',status.onlyA],['Only at B',status.onlyB]];
    if(!changedOnly)groups.unshift(['At both',status.retained]);
    for(const [name,relations] of groups){
     for(const relation of relations){
      list.append(node('dt',name),node('dd',relation.label+' · '+relation.natalSign+' / '+relation[signKey]));
     }
    }
    card.append(list.childNodes.length?list:node('p','No supported pair match at either observation.'));
   }
   grid.append(card);
  }
  section.append(grid.childNodes.length?grid:node('p','No changed rule evidence in the comparable positions.'));output.append(section);
 }
}

function timingEndpointComparison(input){
 const detail=node('details',null,'tg-trace endpoint-study');
 detail.append(node('summary','Compare with another Ilun observation'));
 detail.append(node('p','A is the Ilun clock above. Enter a second date in the same time zone. A and B are snapshots, not a record of what occurred between them.'));
 const controls=node('form',null,'endpoint-controls');
 const field=(label,widget)=>{const wrap=node('label',label);wrap.append(widget);controls.append(wrap);};
 const date=node('input'),time=node('input'),fold=node('select');
 date.type='date';date.name='comparisonDate';date.required=true;date.value=input.ilunDate;
 date.min='1901-01-01';date.max='2099-12-31';
 time.type='time';time.name='comparisonTime';
 for(const [value,label] of [['','Ask if ambiguous'],['earlier','Earlier occurrence'],['later','Later occurrence']]){
  const option=node('option',label);option.value=value;fold.append(option);
 }
 fold.name='comparisonFold';
 field('Observation B date ',date);field('Observation B time (optional) ',time);field('Observation B clock occurrence ',fold);
 const button=node('button','Compare observations');button.type='submit';controls.append(button);
 const shortcuts=node('div',null,'endpoint-controls');
 const reference=readCivil(input.ilunDate);
 for(const [label,offset] of [['Compare the previous day',-1],['Compare the next day',1]]){
  const shortcut=node('button',label);shortcut.type='button';
  const target=new Date(reference+offset*86400000).toISOString().slice(0,10);
  if(target<date.min||target>date.max)continue;
  shortcut.addEventListener('click',()=>{
   date.value=target;time.value=input.ilunTime||'';fold.value='';
   controls.requestSubmit();
  });
  shortcuts.append(shortcut);
 }
 const status=node('p');status.setAttribute('role','status');status.id='ilun-comparison-status';
 const notices={
  en:{stale:'Showing the previous comparison. Select Compare observations to apply the new date or time.',previous:'The previous comparison is still shown.',gap:'This time did not occur in the selected time zone. Choose a different time.',repeat:'This time occurred twice. Choose the earlier or later occurrence.',invalid:'Check the observation date and time.',done:'Observations compared. Manual overlays are unchanged.'},
  ko:{stale:'이전 비교 결과입니다. 바꾼 날짜나 시각으로 보려면 ‘두 시각 비교’를 누르세요.',previous:'이전 비교 결과는 그대로 표시됩니다.',gap:'선택한 시간대에 이 시각은 없었습니다. 다른 시각을 입력하세요.',repeat:'같은 시각이 두 번 있었습니다. 앞선 시각이나 나중 시각을 선택하세요.',invalid:'비교할 날짜와 시각을 확인하세요.',done:'두 시점을 비교했습니다. 직접 설정한 운은 바뀌지 않았습니다.'},
  ja:{stale:'前回の比較結果を表示しています。変更を反映するには「観測時刻を比較」を押してください。',previous:'前回の比較結果をそのまま表示しています。',gap:'選んだタイムゾーンにこの時刻はありません。別の時刻を入力してください。',repeat:'同じ時刻が二度ありました。早い方か遅い方を選んでください。',invalid:'比較する日付と時刻を確認してください。',done:'二つの日時を比較しました。手動で設定した運は変わりません。'},
 };
 const notice=key=>dateWindowText('span',l=>notices[l][key]);
 for(const control of [time,fold])control.setAttribute('aria-describedby',status.id);
 const resetClockWarning=()=>{for(const control of [time,fold])control.removeAttribute('aria-invalid');};
 const results=node('div',null,'endpoint-results');
 const filter=node('label','Show changed rule evidence only','endpoint-filter');
 const changes=node('input');changes.type='checkbox';filter.prepend(changes);filter.hidden=true;
 let compared=null,applied=null;
 const wallClock=()=>date.value+'T'+time.value;
 let editedClock=wallClock();
 const fingerprint=()=>wallClock()+'|'+fold.value;
 changes.addEventListener('change',()=>{
  if(compared)renderTimingEndpointRows(compared,input.zone,results,changes.checked);
 });
 detail.append(controls);
 if(shortcuts.children.length)detail.append(
  node('p','Day shortcuts keep the same local time as A. If that time occurs twice on B, choose its occurrence separately.','marker-lens'),shortcuts);
 detail.append(status,filter,results);
 const invalidate=()=>{
  if(editedClock!==wallClock()){editedClock=wallClock();fold.value='';}
  resetClockWarning();
  const stale=!!compared&&applied!==fingerprint();
  results.toggleAttribute('data-ilun-comparison-previous',stale);
  status.replaceChildren(...(stale?[notice('stale')]:[]));
 };
 controls.addEventListener('input',invalidate);
 controls.addEventListener('change',invalidate);
 controls.addEventListener('submit',event=>{
  event.preventDefault();resetClockWarning();
  try{
   const a={date:input.ilunDate,time:input.ilunTime,fold:input.ilunFold};
   const b={date:date.value,time:time.value,fold:fold.value};
   const next=compareTimingEndpoints(input,a,b);
   const draft=document.createDocumentFragment();
   renderTimingEndpointRows(next,input.zone,draft,changes.checked);
   results.replaceChildren(draft);
   compared=next;applied=fingerprint();editedClock=wallClock();
   filter.hidden=false;results.removeAttribute('data-ilun-comparison-previous');
   status.replaceChildren(notice('done'));
  }catch(error){
   if(!(error instanceof ChartInputError))throw error;
   const key=error.code==='clock-gap'?'gap':error.code==='clock-ambiguous'?'repeat':'invalid';
   status.replaceChildren(notice(key));
   results.toggleAttribute('data-ilun-comparison-previous',!!compared);
   if(compared)status.append(' ',notice('previous'));
   const field=key==='gap'?time:key==='repeat'?fold:null;
   if(field){field.setAttribute('aria-invalid','true');field.focus();}
  }
 });
 return detail;
}

function renderObservedPillarFields(pillar,fields,slot,period='Daily'){
 if(!fields)return;
 const details=node('details',null,'calendar-trace observed-pillar-fields');
 details.open=true;
 details.append(node('summary',period+' pillar fields: Ten Gods, hidden stems, stages and markers'));
 const add=(list,label,value)=>{const dd=node('dd');dd.dataset.observedField=label;dd.append(value);list.append(node('dt',label),dd);};
 const rows=node('dl',null,'birth-date-pair');
  add(rows,'Observed pillar',pillar.pillar+' ('+pillar.characters+')');
 add(rows,'Visible stem quality',pillar.stem+' · '+pillar.stemPolarity+' '+pillar.stemElement);
 add(rows,'Branch quality',pillar.branch+' · '+pillar.branchPolarity+' '+pillar.branchElement);
 add(rows,'Natal day stem',fields.anchors.dayStem??'Unsettled');
 add(rows,'Visible stem Ten God',fields.stemTenGod?.label??'Withheld');
 add(rows,'Principal hidden stem Ten God',fields.principalStem+' · '+(fields.principalTenGod?.label??'withheld'));
 for(const item of fields.hiddenStems){
  add(rows,'Hidden stem · '+item.role,item.stem+' '+item.character+' · '+(item.tenGod?.label??'Ten God withheld'));
 }
 add(rows,toolView==='calendar'?'Twelve Stages':'Twelve Stages · Earth follows Fire',
  toolView==='calendar'?natalSummaryTerm(fields.stages?.fireEarth,'stage'):fields.stages?.fireEarth?.name??'Withheld');
 if(toolView!=='calendar'&&fields.stages&&fields.stages.waterEarth.id!==fields.stages.fireEarth.id){
  add(rows,'Twelve Stages · Earth follows Water',fields.stages.waterEarth.name);
 }
 add(rows,'Twelve Branch Markers · natal Day',fields.branchMarkers.day
  ?fields.branchMarkers.day.anchor+' → '+fields.branchMarkers.day.name:'Withheld');
 add(rows,'Twelve Branch Markers · natal Year',fields.branchMarkers.year
  ?fields.branchMarkers.year.anchor+' → '+fields.branchMarkers.year.name:'Withheld');
 if(fields.symbolic){
  const confirmed=(list,missing)=>{
   if(list===null)return 'Withheld: '+missing+' unsettled';
   const matches=list.filter(rule=>rule.evidence?.match);
   if(!matches.length)return 'No match in these checks';
   const body=node('span');
   for(const [i,rule] of matches.entries()){
    if(i)body.append(' · ');
    const label=rule.id.split('-').map(word=>word[0].toUpperCase()+word.slice(1)).join(' ');
    const a=toolView==='calendar'?natalMarkerLink({id:rule.id,label}):node('a',label);
    a.href=markerGuideHref(rule.id);
    if(rule.target)localizedA11yLabel(a,'title',l=>{
     const branch=rule.target.kind==='branch',sign=branchOverlapGlyph(rule.target.sign,l,branch);
     return l==='ko'?'운의 '+(branch?'지지':'천간')+': '+sign:l==='ja'?'運の'+(branch?'地支':'天干')+'：'+sign:'Period '+rule.target.kind+': '+sign;
    });
    body.append(a);
    if(rule.scope==='yin-comparison'&&toolView!=='calendar')body.append(' (Yin comparison)');
   }
   return body;
  };
  add(rows,'Day-stem symbolic checks',confirmed(fields.symbolic.dayStem,'natal day stem'));
  add(rows,'Month-branch symbolic checks',confirmed(fields.symbolic.monthBranch,'natal month branch'));
  if(fields.symbolic.movement){
   const names={'day-branch-group':'natal Day branch group','year-branch-group':'natal Year branch group',
    'day-stem-roster':'natal day stem','own-stem-roster':'period stem','fixed-cardinal':'fixed cardinal branch',
    'fixed-opening-branch':'fixed opening branch'};
   for(const [id,label] of [['dohwa','Dohwa'],['yeokma','Yeokma']]){
    const check=fields.symbolic.movement[id],line=node('span'),link=node('a',label);
    link.href=id+'.html';line.append(link,': ');
    const reasons=check.evidence.reasons;
    line.append(reasons.length?reasons.map(reason=>names[reason]).join(' · '):'No match among available checks');
    if(Object.values(check.anchors).some(value=>value===null))line.append(' (unsettled natal anchors withheld)');
    add(rows,label+' evidence',line);
   }
  }
  if(fields.symbolic.targetPair&&fields.symbolic.cheonmun){
   add(rows,'Fixed period checks',confirmed([...fields.symbolic.targetPair,{id:'cheonmun',evidence:fields.symbolic.cheonmun}]));
   const hyosin=fields.symbolic.hyosin;
   if(hyosin){
    const detail=node('span'),link=node('a','Hyosin');link.href='hyosin.html';
    detail.append(link,': natal '+hyosin.anchor+' → period principal '+hyosin.principal+' · '+hyosin.role+' · '+(hyosin.match?'Match':'No match'));
    add(rows,'Hyosin from natal day stem',detail);
   }else add(rows,'Hyosin from natal day stem','Withheld: natal day stem unsettled');
  }
 }
 details.append(rows);
 slot.append(details);
}

function renderDailySignal(signal,slot){
 if(!signal)return;
 const card=node('section',null,'hidden-card');
 card.id='ilun-activation';
 card.setAttribute('aria-labelledby','ilun-activation-title');
 const title=node('h3','Daily activation score');title.id='ilun-activation-title';
 card.append(title);
 const headline=signal.status==='complete'?signal.score+' / '+signal.possible+' checks active':
  signal.status==='partial'?signal.activated+' active, '+signal.confirmed+' of '+signal.possible+' checked':
   'Not enough confirmed birth signs';
 card.append(node('p',headline),node('p','This counts where the day touches the birth chart. A higher score means more matched locations, not a better or worse day.','marker-lens'));
 if(signal.status==='partial'){
  const {min,max}=signal.possibleScoreRange;
  card.append(node('p','Overall score withheld; some birth signs are unresolved.','marker-lens'),
   node('p','Bounds: '+min+' to '+max+' of '+signal.possible+' possible matched locations. No missing signs were filled in.','marker-lens'));
 }
 if(signal.activated){
  const {coordinationOnly,adjustmentOnly,both,otherOnly}=signal.footprint;
  const parts=[coordinationOnly+' coordination only',adjustmentOnly+' adjustment only',both+' with both'];
  if(otherOnly)parts.push(otherOnly+' with other structural matches only');
  const line=node('p','Among the confirmed matched locations: '+parts.join('; ')+'. A location with both still counts once.','marker-lens');
  line.dataset.dailyCueFootprint='true';card.append(line);
  const supported=signal.checks.filter(row=>row.status==='active');
  const examples=node('ul',null,'daily-evidence-examples');examples.dataset.dailyEvidenceExamples='true';
  const labels={
   en:{stem:' stem',branch:' branch',start:'Start with the matches',natal:'Birth chart',observed:'Day'},
   ko:{stem:' 천간',branch:' 지지',start:'어디에서 맞물렸나요?',natal:'원국',observed:'일진'},
   ja:{stem:'の天干',branch:'の地支',start:'一致した箇所',natal:'命式',observed:'日運'},
  };
  const exampleTitle=dateWindowText('h4',l=>labels[l].start,'daily-evidence-title');
  for(const row of supported.slice(0,2)){
   const item=node('li');item.dataset.dailyEvidencePosition=row.position;item.dataset.dailyEvidenceAxis=row.axis;
   const marker=dateWindowText('strong',l=>chartPositionName(row.position,l)+labels[l][row.axis]+': ');
   const pair=dateWindowText('span',l=>labels[l].natal+' '+contextDecadeSign(row.natal,row.axis,l)+
    ' / '+labels[l].observed+' '+contextDecadeSign(row.observed,row.axis,l)+' · ');
   item.append(marker,pair);
   row.matches.forEach((match,i)=>{
    if(i)item.append(', ');
    const link=dateWindowText('a',l=>l==='en'?match.label:(chartRelationNames[match.id]??contextualPairNames[match.id])?.[l==='ko'?0:1]??match.label,'theory-link');
    link.href='natal-interactions.html#'+match.id;item.append(link);
   });
   examples.append(item);
  }
  card.append(exampleTitle,examples);
 }
 const lesson=node('a','See how two days can have the same score','theory-link');
 lesson.href='ilun.html#activation-score';
 card.append(lesson);
 const details=node('details',null,'tg-trace');
 details.append(node('summary','See the eight checks'));
 const rules=node('ul');
 for(const row of signal.checks){
  const line=node('li',positionName(row.position)+' '+row.axis+': ');
  if(row.status==='active'){
   line.append(row.natal+' / '+row.observed+'; ');
   row.matches.forEach((match,index)=>{
    if(index)line.append(', ');
    const link=node('a',match.label,'theory-link');link.href='natal-interactions.html#'+match.id;line.append(link);
   });
  }else line.append(row.status==='withheld'?'Birth sign not confirmed':'No supported structural match');
  rules.append(line);
 }
 details.append(rules,node('p','Each position and axis counts once. The listed rules are not given positive or negative weights.','marker-lens'));
 card.append(details);slot.append(card);
}

function renderIlun(info,input){
 if(!info)return;
 const boundary=info.dayRule==='late-rat'?'23:00 day boundary':'Midnight day boundary';
 const context=get('ilun-context');
 if(toolView==='calendar'||toolView==='timing')context.replaceChildren(calendarNoonText('span',(t,l)=>t.daily(untimedPillarText(info.pillar.pillar,l),
  calendarNoonClock(info.observationUtc,info.zone,l),info.dayRule==='late-rat')+(info.timeMode==='local-noon'?t.noonDefault:'')));
 else context.textContent=info.pillar.pillar+' · '+info.date+' '+info.time+' ('+info.zone+') · '+boundary+
  (info.timeMode==='local-noon'?' · Local noon used because no time was entered.':'.');
 if(toolView==='timing')renderDailySignal(info.signal,get('ilun-pillar-fields'));
 renderObservedPillarFields(info.pillar,info.fields,get('ilun-pillar-fields'));
 const related=get('ilun-aligned-periods');
 related.hidden=false;
 try {
  const when=info.timeMode==='current'?solarTimingAtInstant(Date.parse(info.observationUtc)):
   timingAt({date:info.date,time:input.ilunTime,zone:info.zone,dayRule:info.dayRule,fold:input.ilunFold});
  const container=node('dl',null,'aligned-time-rows');
  const add=(name,value)=>{
   const row=node('div');row.append(node('dt',name),node('dd',value));container.append(row);
  };
  if(toolView==='calendar'){
   const words={en:['Annual cycle','Solar month','These periods contain the same observation. Manually selected periods are separate.'],
    ko:['세운','월운','같은 시각에 해당하는 세운·월운입니다. 날짜를 직접 골라 비교한 결과와는 별개입니다.'],
    ja:['年運','月運','同じ時刻の年運と月運です。日付を指定した比較結果とは別に表示します。']};
   const addLocal=(i,n,value)=>{
    const row=node('div');
    row.append(dateWindowText('dt',l=>words[l][i]+' '+n),dateWindowText('dd',value));container.append(row);
   };
   if(when.seun)addLocal(0,when.seun.year,l=>untimedPillarText(when.seun.pillar.pillar,l));
   if(when.wolun)addLocal(1,when.wolun.ordinal,l=>untimedPillarText(when.wolun.pillar.pillar,l)+' · '+
    solarTermDisplayName(when.wolun.startTerm,l)+' → '+solarTermDisplayName(when.wolun.endTerm,l));
   related.append(container,dateWindowText('p',l=>words[l][2]));
  }else{
   add('Seun cycle '+when.seun.year,when.seun.pillar.pillar);
   add('Wolun month '+when.wolun.ordinal,when.wolun.pillar.pillar+' · '+when.wolun.startTerm+' → '+when.wolun.endTerm);
   related.append(container,node('p','These are the intervals containing the Ilun observation above. They do not replace manual Seun or Wolun selections.'));
  }
  if(toolView==='timing')related.append(alignedNatalComparison(input));
 } catch (error) {
  related.append(node('p','The year and month for this observation are unavailable: '+error.message));
 }
 get('ilun-layer').dataset.selectedPillar=info.pillar.pillar;
 get('ilun-layer').dataset.observationUtc=info.observationUtc;
 get('ilun-layer').dataset.observationMode=info.timeMode;
 const slot=get('ilun-periods');
 renderPeriodCheonbok(info,get('ilun-marker'));
 renderPeriodRows(info,slot,'daily','periodSign');
 if(toolView==='timing')get('ilun-endpoint-study').append(timingEndpointComparison(input));
 get('ilun-layer').hidden=false;
}

function unknownClockDetails(trace,zone){
 const block=node('details',null,'tg-trace');
 block.append(node('summary','Why more than one chart is possible'));
 const fmt=new Intl.DateTimeFormat('en-GB',{timeZone:zone,day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23',timeZoneName:'shortOffset'});
 const list=node('ul');
 for(const change of trace.changes){
  const title=change.kind==='solar-term'?change.name:'Late Rat boundary';
  const when=fmt.format(new Date(change.atUtc));
  list.append(node('li',title+' · '+when+' ('+zone+') · '+change.changesPillars.join(' and ')+' can change'));
 }
 if(list.childNodes.length)block.append(list);
 block.append(node('p','The calculator has not selected a birth time or an hour pillar.'));
 return block;
}

const analysisPanel=get('layered-timing-panel');
const analysisForm=get('layered-timing-form');
const observationZoneSelect=analysisForm.elements.observationZone;
if(observationZoneSelect){
 const zones=[...form.elements.zone.children].map(group=>group.cloneNode(true));
 for(const group of zones)for(const option of group.querySelectorAll('option'))option.removeAttribute('selected');
 observationZoneSelect.append(...zones);
}

const analysisStatus=get('layered-timing-status');
const analysisResults=get('layered-timing-results');
let timingAppliedBirthFields=null,timingBirthDraft=false,timingBirthDraftPanel=null;
const timingBirthDraftCopy={
 en:{edit:'Birth details changed. Apply the new chart before comparing again.',previous:'The previous chart’s timing is still shown below.',discard:'Discard birth edits'},
 ko:{edit:'출생 정보를 수정했습니다. 먼저 변경한 사주를 적용하세요.',previous:'아래에는 이전 사주의 운세가 그대로 남아 있습니다.',discard:'출생 정보 수정 취소'},
 ja:{edit:'出生情報を変更しました。先に変更後の命式を適用してください。',previous:'下には前回の命式での運勢が表示されています。',discard:'出生情報の編集を取り消す'},
};
function paintTimingBirthDraft(){
 if(!timingBirthDraftPanel)return;
 timingBirthDraftPanel.hidden=!timingBirthDraft;
 analysisForm.querySelector('button[type=submit]').disabled=timingBirthDraft;
 const previous=timingBirthDraftPanel.querySelector('.timing-previous-note');
 previous.hidden=!analysisResults.childElementCount;
 if(!timingBirthDraft)for(const warning of analysisResults.querySelectorAll('[data-timing-birth-draft-warning]'))warning.remove();
}
const timingLabels={daeun:'Daeun',seun:'Seun',wolun:'Wolun',ilun:'Ilun'};
const timingFrames={daeun:'Ten-year flow',seun:'Yearly theme',wolun:'Monthly pattern',ilun:'Daily reading'};

function modeledDecadeCalendar(window,zone){
 const region=node('section');region.dataset.daeunCalendarWindow=String(window.order);
 region.append(node('h4','Estimated calendar span for observation decade '+window.order));
 const values=node('dl',null,'birth-date-pair');
 const bounds={en:{startUtc:'Starts at an estimated instant',endExclusiveUtc:'Next boundary, not included'},ko:{startUtc:'예상 시작 시각',endExclusiveUtc:'다음 대운 시작 시각 (구간에 포함하지 않음)'},ja:{startUtc:'推定開始時刻',endExclusiveUtc:'次の大運の開始時刻（区間には含まない）'}};
 for(const key of ['startUtc','endExclusiveUtc']){
  const dd=node('dd'),stamp=dateWindowText('time',l=>new Intl.DateTimeFormat({en:'en-GB',ko:'ko-KR',ja:'ja-JP'}[l],{timeZone:zone,day:'numeric',month:l==='en'?'short':'numeric',year:'numeric',hour:'2-digit',minute:'2-digit',hourCycle:'h23',timeZoneName:'shortOffset'}).format(new Date(window[key])));
  stamp.dateTime=window[key];dd.append(stamp);values.append(dateWindowText('dt',l=>bounds[l][key]),dd);
 }
 region.append(values,resultNative('p',{
  en:'Shown in '+zone+' to the minute. These dates use the '+window.yearDays+'-day model year, not counted-age year labels or a forecast. The interval belongs to the observation, not the chosen comparison decade.',
  ko:zone+' 현지 시각으로 분 단위까지 표시합니다. 1년을 '+window.yearDays+'일로 환산한 값이며, 세는나이로 표시한 연도나 예측값이 아닙니다. 비교용으로 고른 대운이 아니라 조회 시각에 해당하는 대운의 기간입니다.',
  ja:zone+' の現地時刻で分まで表示します。1年を'+window.yearDays+'日とした換算値で、数え年の年表示や予測ではありません。この期間は比較用に選んだ大運ではなく、観測時点の大運に対応します。',
 },'marker-lens'));
 const lesson=node('a','See how modeled ages become calendar dates','theory-link');lesson.href='daeun.html#modeled-calendar-span';
 const line=node('p');line.append(lesson);region.append(line);
 return region;
}

const nativeTimingLevel={en:timingLabels,ko:{daeun:'대운',seun:'세운',wolun:'월운',ilun:'일운'},
 ja:{daeun:'大運',seun:'年運',wolun:'月運',ilun:'日運'}};
function timingBoundaryPillars(before,after,lang){
 return untimedPillarText(before,lang)+' → '+untimedPillarText(after,lang);
}
function timingSolarBoundaryTime(iso,zone){
 const instant=new Date(iso);
 const stamp=dateWindowText('time',lang=>new Intl.DateTimeFormat({en:'en-GB',ko:'ko-KR',ja:'ja-JP'}[lang],{
  timeZone:zone,year:'numeric',month:lang==='en'?'short':'numeric',day:'numeric',
  hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23',timeZoneName:'shortOffset',
  ...(instant.getUTCMilliseconds()?{fractionalSecondDigits:3}:{}),
 }).format(instant));
 stamp.dateTime=iso;
 return stamp;
}
function renderBirthSolarMinuteNote(clock){
 const boundary=birthSolarMinuteBoundary(clock);
 if(!boundary)return null;
 const note=node('p',null,'marker-lens');
 note.dataset.birthSolarMinute='';
 const text=copy=>dateWindowText('span',l=>copy[l]);
 const clockLabel=clock.civilTime+':00';
 const changesYear=boundary.before.year!==boundary.after.year;
 note.append(text({
  en:'Chart calculated at '+clockLabel+'. If the birth record does not give seconds, the '+(changesYear?'year and month pillars may':'month pillar may')+' differ. The calculated solar-term boundary is ',
  ko:'원국은 '+clockLabel+' 기준입니다. 출생 기록에 초가 없다면 '+(changesYear?'년주와 월주가':'월주가')+' 달라질 수 있습니다. 계산상 절입 시각: ',
  ja:'命式は'+clockLabel+'で計算しています。出生記録に秒の記載がない場合、'+(changesYear?'年柱と月柱':'月柱')+'が異なることがあります。計算上の節入りは',
 }),timingSolarBoundaryTime(boundary.utc,clock.zone),dateWindowText('span',l=>{
  const names={en:['Year','Month'],ko:['년주','월주'],ja:['年柱','月柱']}[l];
  const next=[...(changesYear?[names[0]+' '+untimedPillarText(boundary.after.year,l)]:[]),names[1]+' '+untimedPillarText(boundary.after.month,l)].join(' · ');
  return {en:'. From that instant: '+next+'.',ko:'. 이 시각부터 '+next+'입니다.',ja:'。この時刻から'+next+'になります。'}[l];
 }));
 return note;
}

function timingSolarOutlookInterval(bounds,zone){
 const line=node('p',null,'marker-lens');
 line.dataset.timingSolarInterval='';
 const text=copy=>dateWindowText('span',lang=>copy[lang]);
 line.append(
  text({en:'Calculated solar-term interval: ',ko:'절입 시각 기준: ',ja:'節入りで区切った期間：'}),
  timingSolarBoundaryTime(bounds.startUtc,zone),
  text({en:' up to (but not including) ',ko:'부터 ',ja:'から'}),
  timingSolarBoundaryTime(bounds.endExclusiveUtc,zone),
  text({en:'.',ko:' 직전까지.',ja:'の直前まで。'}),
 );
 return line;
}

function appendTimingBounds(value,bounds,zone,fit,observationPeriod,observationWindow){
 if(!bounds)return;
 const details=node('details',null,'tg-trace');
 details.append(node('summary','When this period changes'));
 const age=x=>x.toFixed(2);
 if(bounds.kind==='solar-term-interval'){
  const interval=node('dl',null,'birth-date-pair');
  const line=(labels,iso)=>{
   const dd=node('dd');dd.append(timingSolarBoundaryTime(iso,zone));
   interval.append(dateWindowText('dt',lang=>labels[lang]),dd);
  };
  line({en:'Starts at the calculated solar term',ko:'이 운의 시작',ja:'この運の始まり'},bounds.startUtc);
  line({en:'Next period starts',ko:'다음 운의 시작',ja:'次の運の始まり'},bounds.endExclusiveUtc);
  details.append(interval);
 }else if(bounds.kind==='civil-day-rule'){
  const late=bounds.rule==='late-rat';
  details.append(resultNative('p',{
   en:'Local date '+bounds.date+' in '+bounds.zone+'. '+(late?'With Late Rat, the daily pillar advances at 23:00.':'The daily pillar advances at local midnight.'),
   ko:bounds.date+' ('+bounds.zone+') · 일주는 현지 시각 '+(late?'23:00':'00:00')+'에 바뀝니다.',
   ja:bounds.date+'（'+bounds.zone+'）・日柱は現地時刻の'+(late?'23:00':'00:00')+'に切り替わります。',
  }));
 }else if(bounds.kind==='modeled-age'){
  details.append(dateWindowText('p',l=>({en:'Estimated start age '+age(bounds.startAgeYears)+'; the next decade starts around age '+age(bounds.endAgeYearsExclusive)+'.',ko:'시작은 약 '+age(bounds.startAgeYears)+'세, 다음 대운 시작은 약 '+age(bounds.endAgeYearsExclusive)+'세입니다.',ja:'開始は約'+age(bounds.startAgeYears)+'歳、次の大運は約'+age(bounds.endAgeYearsExclusive)+'歳からです。'})[l]));
 }else if(bounds.kind==='modeled-age-range'){
  const {min,max}=bounds.startAgeYears;
  details.append(dateWindowText('p',l=>({en:'Estimated start age '+age(min)+' to '+age(max)+'. The birth time is unknown, so there is no single start age.',ko:'추정 시작 나이는 '+age(min)+'~'+age(max)+'세입니다. 출생 시각을 몰라 한 나이로 확정하지 않습니다.',ja:'推定開始年齢は'+age(min)+'～'+age(max)+'歳です。出生時刻が不明のため開始年齢は一つに確定しません。'})[l]));
 }else{
  details.append(node('p','The sequence is known but the start age cannot be estimated from the information entered.'));
 }
 if(fit){
  const status=fit.status==='withheld'?'No comparison to the observation age without a known start age and birth clock.':({
   'within-reference':'The observation falls inside this modeled age band.',
   'before-reference':'The observation precedes this modeled age band.',
   'after-reference':'The observation follows this modeled age band.',
   'before-birth':'The observation predates the recorded birth.',
  })[fit.status];
  if(status)details.append(dateWindowText('p',l=>{
   const statuses={ko:{withheld:'대운의 시작 나이와 출생 시각이 있어야 조회 시각의 나이와 비교할 수 있습니다.','within-reference':'조회 시각의 나이가 계산한 대운 구간에 포함됩니다.','before-reference':'조회 시각의 나이가 계산한 대운 구간보다 앞섭니다.','after-reference':'조회 시각의 나이가 계산한 대운 구간보다 뒤입니다.','before-birth':'조회 시각이 기록된 출생 시각보다 앞섭니다.'},ja:{withheld:'開始年齢と出生時刻がなければ、観測時点の年齢とは比較できません。','within-reference':'観測時点の年齢は算出した大運の区間内です。','before-reference':'観測時点の年齢は算出した大運の区間より前です。','after-reference':'観測時点の年齢は算出した大運の区間より後です。','before-birth':'観測時刻は記録された出生時刻より前です。'}};
   return l==='en'?status+' The selected decade remains the comparison reference.':statuses[l][fit.status]+(l==='ko'?' 비교 기준은 선택한 대운 그대로입니다.':' 比較には引き続き選択した大運を使います。');
  },'marker-lens'));
  const periodText=observationPeriod?.status==='active'?
   'At the observation age, this direction places the chart in decade '+observationPeriod.order+' ('+observationPeriod.pillar.pillar+').':
   observationPeriod?.status==='before-first'?'The observation is before the first modeled decade.':
   observationPeriod?.status==='after-coverage'?'The observation is beyond the ten decades shown.':null;
  if(periodText){
   const note=dateWindowText('p',l=>l==='en'?periodText:observationPeriodCopy(observationPeriod,l),'marker-lens');note.dataset.daeunObservationPeriod=observationPeriod.status;
   details.append(note);
  }
  if(observationWindow)details.append(modeledDecadeCalendar(observationWindow,zone));
  const link=node('a','See a worked comparison of two decades','theory-link');
  link.href='daeun.html#observation-reference';
  const note=node('p',null,'marker-lens');note.append(link);details.append(note);
  if(fit.modeledAgeYears!==null&&fit.modeledAgeYears>=0)details.append(resultNative('p',{
   en:'Elapsed age at observation: about '+age(fit.modeledAgeYears)+' years on a '+fit.yearDays+'-day scale.',
   ko:'출생부터 조회 시각까지 약 '+age(fit.modeledAgeYears)+'년이 지났습니다. (1년을 '+fit.yearDays+'일로 환산)',
   ja:'出生から観測時刻までは約'+age(fit.modeledAgeYears)+'年です。（1年を'+fit.yearDays+'日として換算）',
  },'marker-lens'));
 }
 value.append(details);
}

function appendTimingRoles(pillars,layer){
 const trace=layer.roleTrace;
 if(!trace)return;
 const details=node('details',null,'tg-trace');
 details.append(node('summary','Ten Gods: visible and principal stems'));
 if(!trace.dayStem){
  details.append(node('p','Roles are withheld because the birth Day Stem is not settled.'));
 }else{
  details.append(node('p','Both roles are read from your birth Day Stem: '+trace.dayStem+'.'));
  const list=node('dl',null,'birth-date-pair');
  for(const [label,stem,role] of [['Visible stem',trace.visibleStem,trace.visible],['Principal hidden stem',trace.principalStem,trace.principal]]){
   const dd=node('dd',stem?stem+' / ':'');
   if(role){
    const link=node('a',role.label,'theory-link');
    link.href='ten-gods.html#'+role.id;
    dd.append(link);
   }else dd.append('Not available');
   list.append(node('dt',label),dd);
  }
  details.append(list);
 }
 pillars.append(details);
}
function renderLongerQuestions(items){
 const details=node('details',null,'tg-trace');details.id='timing-reflection-questions';
 details.append(node('summary','Questions for each longer period'));
 details.append(node('p','Use the time scale to choose a question. The Ten Gods describe the source of the question, not what will happen.','marker-lens'));
 for(const [level,item] of Object.entries(items)){
  const title=timingFrames[level]+' ('+timingLabels[level]+')';
  details.append(node('h4',title),node('p',item.horizon,'marker-lens'));
  if(item.status!=='available'){
   const message=item.status==='not-selected'?'No reference decade selected.':
    item.status==='withheld'?'Decade reference withheld because the birth month is unsettled.':
    'Role-based questions withheld because the birth Day Stem is unsettled.';
   details.append(resultNative('p',{en:message,
    ko:item.status==='not-selected'?'비교할 기준 대운을 선택하지 않았습니다.':item.status==='withheld'?'월주가 확정되지 않아 기준 대운을 표시하지 않습니다.':'일간이 확정되지 않아 십성에 따른 질문은 보류합니다.',
    ja:item.status==='not-selected'?'基準の大運が未選択です。':item.status==='withheld'?'月柱が未確定のため基準の大運は表示しません。':'日干が未確定のため通変星に基づく問いは保留します。'}));
   continue;
  }
  const list=node('ul');
  for(const entry of item.questions){
   const questions={ko:{participation:'내가 당연하게 여기는 것을 다른 시각으로 보려면 누구의 이야기를 들어보면 좋을까요?',expression:'무엇을 만들거나 설명하거나 전해 줄 준비가 되었나요?',allocation:'시간과 에너지를 더 잘 쓰려면 무엇을 우선하는 편이 좋을까요?',constraints:'어떤 기대를 확인하고, 어떤 제약을 조정할 수 있을까요?',support:'어떤 도움을 받을 수 있고, 어떻게 하면 더 쉽게 도움을 요청할 수 있을까요?'},
    ja:{participation:'当たり前だと思っていることを見直すには、誰の考えを聞くとよいでしょうか。',expression:'何かをつくる、説明する、または伝える準備はできていますか。',allocation:'時間とエネルギーをよりよく使うために、何を優先するとよいでしょうか。',constraints:'どのような期待を確認し、どの制約なら調整できるでしょうか。',support:'どんな助けがあり、どうすれば頼みやすくなるでしょうか。'}};
   const li=node('li');li.append(dateWindowText('span',l=>(questions[l]?.[entry.id]??entry.question)+' '));
   for(const [i,basis] of entry.basis.entries()){
    if(i)li.append('; ');
    li.append(dateWindowText('span',l=>resultRoleSlot(basis.slot,l)+' '+resultSign(basis.observedStem,'stem',l)+(l==='en'?' from ':' / ')+resultSign(basis.natalStem,'stem',l)+': '));
    const link=node('a',basis.roleLabel,'theory-link');link.href='ten-gods.html#'+basis.roleId;li.append(link);
   }
   list.append(li);
  }
  details.append(list);
 }
 return details;
}
function renderLongRolePatterns(view){
 const details=node('details',null,'tg-trace');details.id='long-flow-role-patterns';
 details.append(node('summary','Where Ten Gods repeat across longer periods'));
 details.append(node('p','Compare the visible stem with other visible stems, and the principal hidden stem with other principal hidden stems. A repeat is not a stronger result. Ilun is not included.','marker-lens'));
 const lesson=node('a','See a worked example across longer periods','theory-link');lesson.href='seun.html#role-patterns';
 const lessonLine=node('p');lessonLine.append(lesson);details.append(lessonLine);
 if(view.available.length<2){
  details.append(node('p','At least two comparable periods are needed. No role is assumed when the birth Day Stem is unresolved.'));
  return details;
 }
 const slotLabel={visible:'Visible stem',principal:'Principal hidden stem'};
 const relations={'same-phase':'Same phase','day-generates-target':'Birth phase generates period phase','day-restrains-target':'Birth phase restrains period phase','target-restrains-day':'Period phase restrains birth phase','target-generates-day':'Period phase generates birth phase'};
 const listGroup=(id,title,items)=>{
  const group=node('div');group.dataset.longRoleGroup=id;
  group.append(node('h4',title));
  if(!items.length){group.append(node('p','None in the comparable periods.','marker-lens'));details.append(group);return;}
  const list=node('ul');
  for(const entry of items){
const line=node('li');line.dataset.longRoleSlot=entry.slot;
   const descriptions={en:relations,ko:{'same-phase':'같은 오행','day-generates-target':'일간이 운을 생함','day-restrains-target':'일간이 운을 극함','target-restrains-day':'운이 일간을 극함','target-generates-day':'운이 일간을 생함'},ja:{'same-phase':'同じ五行','day-generates-target':'日干が運を生じる','day-restrains-target':'日干が運を剋す','target-restrains-day':'運が日干を剋す','target-generates-day':'運が日干を生じる'}};
   line.append(dateWindowText('span',l=>(l==='en'?slotLabel[entry.slot]:resultRoleSlot(entry.slot,l))+(id==='same-relation'?' ('+descriptions[l][entry.relation]+')':'')+': '));
   for(const [i,source] of entry.evidence.entries()){
    if(i)line.append('; ');
    line.append(dateWindowText('span',l=>nativeTimingLevel[l][source.level]+(source.level==='daeun'?({en:' (chosen reference)',ko:' (선택한 기준)',ja:'（選択した基準）'})[l]:'')+' '+resultSign(source.observedStem,'stem',l)+' / '));
    const link=node('a',source.label,'theory-link');link.href='ten-gods.html#'+source.roleId;line.append(link);
   }
   list.append(line);
  }
  group.append(list);details.append(group);
 };
 listGroup('same-role','Same Ten God',view.sameRole);
 listGroup('same-relation','Same Five-Phase relation, different Ten Gods',view.sameRelation);
 return details;
}

function renderNamedPeriodNeeds(named){
 if(!named?.length)return null;
 const trace=node('div',null,'marker-lens');
 trace.dataset.namedPeriodNeeds='true';
 trace.append(node('p','Which periods could still be needed across compatible birth clocks:'));
 const list=node('ul');
 for(const choice of named){
  list.append(dateWindowText('li',l=>{
   const labels=choice.map(level=>nativeTimingLevel[l][level]);
   if(!labels.length)return {en:'None (already in the birth chart)',ko:'추가로 필요한 운 없음 (원국에서 이미 성립)',ja:'追加で必要な運はなし（命式ですでに成立）'}[l];
   return labels.length===1?labels[0]+{en:' only',ko:'만 필요',ja:'のみ必要'}[l]:labels.join(toolResultCopy[l].levelJoin);
  }));
 }
 const example=node('a','See why the required period can change','theory-link');
 example.href='natal-interactions.html#named-timing-needs';
 const exampleLine=node('p');exampleLine.append(example);trace.append(list,exampleLine);
 return trace;
}

function renderConcurrentSolarGroups(view){
 const details=node('details',null,'tg-trace');details.id='concurrent-solar-trios';
 details.append(node('summary','Compare year and month contributions together'));
 const example=node('a','See how the same year combines with two months','theory-link');example.href='natal-interactions.html#concurrent-solar-trios';
 const exampleLine=node('p');exampleLine.append(example);details.append(exampleLine);
 const {seun,wolun}=view.observed;
 details.append(node('p','At the observation: Seun '+seun+' and Wolun '+wolun+'. Each check uses these signs and one confirmed birth branch.','marker-lens'));
 const {checked,total}=view.coverage;
 const coverage=node('p','Checked '+checked+' of '+total+' birth positions.','marker-lens');
 coverage.dataset.concurrentSolarCoverage=checked+'/'+total;details.append(coverage);
 if(seun===wolun)details.append(node('p','One repeated sign cannot fill two different places in a three-branch group.','marker-lens'));
 else if(!view.groups.length)details.append(node('p','No supported group from the confirmed positions.','marker-lens'));
 const states={'already-natal':'All three branches are already present at birth.',
  'one-solar-layer-suffices':'Only one of these solar periods supplies an additional sign.',
  'both-solar-layers-needed':'Both solar periods supply a sign missing from the birth chart.',
  'natal-completeness-unknown':'An unsettled birth position may change how much the solar periods contribute.'};
 const list=node('ul');
 for(const group of view.groups){
  const item=node('li');item.dataset.concurrentSolarStatus=group.status;
  const link=dateWindowText('a',l=>resultRule(group.label,l),'theory-link');link.href='natal-interactions.html#'+group.id;
  item.append(link,dateWindowText('span',l=>': '+resultGroupSigns(group.signs,l)+'. '+resultGroupState(states,group.status,l)));
  item.append(dateWindowText('p',l=>({en:'Confirmed ',ko:'확인한 원국: ',ja:'確認した命式：'})[l]+group.anchors.map(x=>resultPositionSign(x,l)).join('; ')+'; '+resultSolarBranch(view,'seun',l)+'; '+resultSolarBranch(view,'wolun',l)+(l==='ja'?'。':'.'),'marker-lens'));
  if(group.status==='natal-completeness-unknown'){
   const {minimum,maximum}=group.neededPeriodSigns;
   const noneFits=group.namedPeriodNeeds&&!group.namedPeriodNeeds.some(choice=>choice.length===0);
   item.append(resultNative('p',{
    en:minimum>0?'At least '+minimum+' solar '+(minimum===1?'sign is':'signs are')+' needed, even if every unsettled birth position contributes.':noneFits?'The count bound allows zero, but none of the compatible birth clocks has all three branches.':'The group could already be present at birth.',
    ko:minimum>0?'미확인 원국 자리에서 지지를 모두 채워도 세운·월운에서 최소 '+minimum+'개가 필요합니다.':noneFits?'개수만 보면 운이 필요 없을 수 있으나, 확인한 출생 시각 후보 중 세 지지가 모두 있는 원국은 없습니다.':'원국에서 이미 세 지지가 성립했을 수 있습니다.',
    ja:minimum>0?'未確認の命式の位置をすべて使っても、年運・月運から最低'+minimum+'個の地支が必要です。':noneFits?'個数の下限はゼロですが、確認した出生時刻の候補に三つの地支がそろう命式はありません。':'命式ですでに三つの地支がそろっていた可能性があります。',
   },'marker-lens'));
   item.append(resultNative('p',{en:'Up to '+maximum+' solar '+(maximum===1?'sign may':'signs may')+' be needed. These are bounds, not reconstructed birth charts.',ko:'세운·월운에서 최대 '+maximum+'개가 필요할 수 있습니다. 가능한 범위이며 출생 명식을 추정한 값이 아닙니다.',ja:'年運・月運から最大'+maximum+'個の地支が必要になる場合があります。可能性の範囲を示すもので、命式の推定ではありません。'},'marker-lens'));
   const named=renderNamedPeriodNeeds(group.namedPeriodNeeds);if(named)item.append(named);
  }
  if(group.addedBy.length&&group.status!=='natal-completeness-unknown'){
   item.append(dateWindowText('p',l=>({en:'Additional: ',ko:'보태진 지지: ',ja:'加わった地支：'})[l]+group.addedBy.map(level=>resultSolarBranch(view,level,l)).join(toolResultCopy[l].levelJoin)+(l==='ja'?'。':'.'),'marker-lens'));
  }
  list.append(item);
 }
 if(view.groups.length)details.append(list);
 details.append(node('p','This is a separate comparison. It does not use a Daeun reference, infer transformation, or change the daily score.','marker-lens'));
 return details;
}

function renderDailySolarGroups(views){
 const details=node('details',null,'tg-trace');details.id='daily-solar-groups';
 details.append(node('summary','Compare the day with its year and month'),
  node('p','Each check joins the Ilun branch, one longer-period branch, and one confirmed birth branch. It does not change the daily score or predict an outcome.','marker-lens'));
 const example=node('p');const link=node('a','Follow a worked day-and-month comparison','theory-link');
 link.href='ilun.html#daily-solar-groups';example.append(link);details.append(example);
 const states={'already-natal':'All three branches are already present at birth.',
  'one-daily-context-layer-suffices':'Only one period supplies an additional sign.',
  'both-daily-context-layers-needed':'Each period supplies a different sign missing at birth.',
  'natal-completeness-unknown':'An unsettled birth position may change how much the periods contribute.'};
 for(const [level,view] of Object.entries(views)){
  const area=node('div');area.dataset.dailySolarLevel=level;
  area.append(node('h4',timingLabels[level]+' + Ilun'));
  const first=view.observed[level],day=view.observed.ilun;
  area.append(node('p',timingLabels[level]+' '+first+'; Ilun '+day+'. Checked '+view.coverage.checked+' of '+view.coverage.total+' birth positions.','marker-lens'));
  if(!view.groups.length)area.append(node('p',first===day?'A repeated sign cannot fill two places in a three-branch group.':
   'No supported group from the confirmed birth branches.','marker-lens'));
  else{
   const list=node('ul');
   for(const group of view.groups){
    const li=node('li');li.dataset.dailySolarStatus=group.status;
    const link=dateWindowText('a',l=>resultRule(group.label,l),'theory-link');link.href='natal-interactions.html#'+group.id;
    li.append(link,dateWindowText('span',l=>{
     const words={en:states,ko:{'already-natal':'세 지지가 모두 원국에 있습니다.','one-daily-context-layer-suffices':'한 운에서만 지지가 보태집니다.','both-daily-context-layers-needed':'두 운에서 서로 다른 지지가 보태집니다.','natal-completeness-unknown':'미확인 원국 자리에 따라 운에서 보태지는 글자가 달라질 수 있습니다.'},ja:{'already-natal':'三つの地支はすべて命式にあります。','one-daily-context-layer-suffices':'一方の運からだけ地支が加わります。','both-daily-context-layers-needed':'二つの運が異なる地支を補います。','natal-completeness-unknown':'未確認の命式の位置により、運が補う地支が変わる場合があります。'}};
     return ': '+group.signs.map(sign=>resultSign(sign,'branch',l)).join(' / ')+'. '+words[l][group.status];
    }));
    li.append(dateWindowText('p',l=>({en:'Birth: ',ko:'원국: ',ja:'命式：'})[l]+group.anchors.map(x=>resultPositionSign(x,l)).join('; ')+(l==='ja'?'。':'.'),'marker-lens'));
    if(group.status==='natal-completeness-unknown'){
     const {minimum,maximum}=group.neededPeriodSigns;
     li.append(resultNative('p',{
      en:'Additional signs needed from these periods: '+minimum+' to '+maximum+'. No missing birth branch is assumed.',
      ko:'이들 운에서 '+minimum+'~'+maximum+'개의 지지가 더 필요할 수 있습니다. 확인하지 못한 원국의 지지는 임의로 채우지 않습니다.',
      ja:'これらの運から'+minimum+'～'+maximum+'個の地支がさらに必要となる場合があります。未確認の命式の地支は補いません。',
     },'marker-lens'));
     const named=renderNamedPeriodNeeds(group.namedPeriodNeeds);if(named)li.append(named);
    }else if(group.addedBy.length){
     li.append(dateWindowText('p',l=>({en:'Additional: ',ko:'보태진 지지: ',ja:'加わった地支：'})[l]+group.addedBy.map(source=>resultSolarBranch(view,source,l)).join(toolResultCopy[l].levelJoin)+(l==='ja'?'。':'.'),'marker-lens'));
    }
    list.append(li);
   }
   area.append(list);
  }
  details.append(area);
 }
 return details;
}
function renderLongBranchGroups(view){
 const details=node('details',null,'tg-trace');details.id='longer-branch-groups';
 details.append(node('summary','Three-branch groups across longer periods'));
 const lesson=node('a','See a worked three-branch comparison','theory-link');lesson.href='natal-interactions.html#timing-trios';
 const lessonLine=node('p');lessonLine.append(lesson);details.append(lessonLine);
 details.append(node('p','Check one period branch with two confirmed birth branches. A detected structure does not automatically transform an element, change the chart, or add to the daily score.','marker-lens'));
 const states={'period-provides-branch':'This period supplies a branch not present at birth.',
  'already-natal':'All three branches are already present at birth.',
  'natal-completeness-unknown':'An unsettled birth branch could already complete this group.'};
 for(const [level,result] of Object.entries(view.byHorizon)){
  const segment=node('div');segment.dataset.branchGroupLevel=level;
  segment.append(node('h4',timingLabels[level]+(level==='daeun'?' (chosen reference)':'')));
  if(result.status!=='checked'||!result.groups.length){
   segment.append(node('p',result.status==='not-selected'?'No reference decade selected.':result.status!=='checked'?
    'This period is not available.':'No supported group from the confirmed branches.','marker-lens'));
   details.append(segment);continue;
  }
  const list=node('ul');
  for(const item of result.groups){
   const row=node('li');row.dataset.branchGroupStatus=item.status;
   const link=dateWindowText('a',l=>resultRule(item.label,l),'theory-link');link.href='natal-interactions.html#'+item.id;
   row.append(link,dateWindowText('span',l=>': '+resultGroupSigns(item.signs,l)+'. '+resultGroupState(states,item.status,l)));
   for(const pair of item.natalPairs){
    row.append(dateWindowText('p',l=>pair.map(x=>resultPositionSign(x,l)).join(' + ')+' + '+nativeTimingLevel[l][level]+' '+resultSign(item.observed,'branch',l)+(l==='ja'?'。':'.'),'marker-lens'));
   }
   list.append(row);
  }
  segment.append(list);details.append(segment);
 }
 if(view.unsettled.length)details.append(node('p','Unsettled birth branches not used: '+view.unsettled.map(x=>positionName(x.position)).join(', ')+'.','marker-lens'));
 return details;
}

function renderObservedDaeunGroups(view){
 const details=node('details',null,'tg-trace');details.id='observed-daeun-trios';
 details.dataset.observedDaeunState=view.status;
 details.append(node('summary','Check the decade that contains the observation'));
 const example=node('a','See a worked observation-decade comparison','theory-link');example.href='daeun.html#observed-decade-groups';
 const exampleLine=node('p');exampleLine.append(example);details.append(exampleLine);
 if(view.status!=='compared'){
  const state={'before-birth':'The observation is before this birth.',
   'before-first':'The observation is before the first modeled decade in this sequence.',
   'after-coverage':'The observation is beyond the modeled decades in this sequence.',
   'birth-time-required':'No decade can be located in this sequence without a resolved birth time.'};
  details.append(dateWindowText('p',l=>(l==='en'?(state[view.status]??'No modeled decade was located for this observation.'):(resultDecadeFallback[l][view.status]??resultDecadeFallback[l].unknown)+(l==='ja'?'。':'.')),'marker-lens'));
  return details;
 }
 const p=dateWindowText('p',l=>({en:'In the selected '+view.direction+' sequence, modeled decade '+view.period.order+' supplies '+view.period.branch+'.',ko:resultTimingDirection(view.direction,l)+' '+view.period.order+'번째 대운의 지지: '+resultSign(view.period.branch,'branch',l),ja:resultTimingDirection(view.direction,l)+view.period.order+'番目の大運の地支：'+resultSign(view.period.branch,'branch',l)})[l],'marker-lens');
 p.dataset.observedDaeunPeriod=view.period.order;details.append(p);
 const referenceNote=view.referenceOrder==null?
  'No comparison decade was selected. Only the modeled decade at the observation is used here.':
  view.period.order!==view.referenceOrder?
   'The chosen reference remains decade '+view.referenceOrder+' and is not used here.':
   'The chosen reference is the same decade. These are observed-period comparisons.';
 details.append(resultNative('p',{en:referenceNote,ko:view.referenceOrder==null?'비교 기준 대운을 선택하지 않았습니다. 이 관측 시점에 해당하는 대운만 사용합니다.':view.period.order!==view.referenceOrder?'비교 기준인 '+view.referenceOrder+'번째 대운은 여기서 사용하지 않습니다.':'비교 기준과 관측 시점의 대운이 같습니다. 이 항목은 관측 시점을 기준으로 비교합니다.',
  ja:view.referenceOrder==null?'比較の基準となる大運は未選択です。この観測時点の大運だけを使います。':view.period.order!==view.referenceOrder?'比較の基準である'+view.referenceOrder+'番目の大運はここでは使いません。':'比較の基準と観測時点の大運が同じです。この項目は観測時点を基準に照合します。'},'marker-lens'));
 const states={'already-natal':'Already present at birth.',
  'one-modeled-layer-suffices':'One of the two periods supplies the missing branch.',
  'both-modeled-layers-needed':'Both periods supply different branches missing at birth.',
  'natal-completeness-unknown':'An unsettled birth position can change the exact contribution.'};
 for(const [level,result] of Object.entries(view.comparisons)){
  const section=node('section');section.dataset.observedDaeunComparison=level;
  section.append(node('h4','Modeled Daeun with '+timingLabels[level]));
  section.append(dateWindowText('p',l=>resultSolarBranch(result,'daeun',l)+'; '+resultSolarBranch(result,level,l)+({en:'. Checked '+result.coverage.checked+' of '+result.coverage.total+' birth positions.',ko:' · 원국 '+result.coverage.total+'곳 중 '+result.coverage.checked+'곳을 확인했습니다.',ja:'・命式'+result.coverage.total+'か所中'+result.coverage.checked+'か所を確認しました。'})[l],'marker-lens'));
  if(!result.groups.length){section.append(node('p','No supported group among the confirmed positions.','marker-lens'));details.append(section);continue;}
  const list=node('ul');
  for(const row of result.groups){
   const line=node('li');line.dataset.observedDaeunGroup=row.status;
   const link=dateWindowText('a',l=>resultRule(row.label,l),'theory-link');link.href='natal-interactions.html#'+row.id;
   line.append(link,dateWindowText('span',l=>': '+resultGroupSigns(row.signs,l)+'. '+resultGroupState(states,row.status,l)));
   line.append(dateWindowText('p',l=>({en:'Birth: ',ko:'원국: ',ja:'命式：'})[l]+row.anchors.map(a=>resultPositionSign(a,l)).join('; ')+(l==='ja'?'。':'.'),'marker-lens'));
   const periods=row.addedBy.map(level=>timingLabels[level]+' '+result.observed[level]);
   const note=node('p',periods.length?'Period signs not confirmed at birth: '+periods.join(' and ')+'.':
    'No additional period signs are needed for this group.','marker-lens');
   note.dataset.observedDaeunAdditional=row.addedBy.join(' ');
   line.append(note);list.append(line);
  }
  section.append(list);details.append(section);
 }
 details.append(node('p','This uses an explicit sequence convention, not a prediction. It does not combine these pairs with the daily score.','marker-lens'));
 return details;
}

function renderTimingBoundaryTimeline(view,zone){
 const section=node('details',null,'tg-trace');section.id='timing-boundary-timeline';
 section.append(node('summary','See the timing changes on one clock'),
  node('p','These are calendar and model boundaries in '+zone+', not dates when particular events will happen. Two periods share a row only if their computed instants match.','marker-lens'));
 for(const [side,label] of [['next','Upcoming boundaries'],['entered','Boundaries already crossed']]){
  const block=node('section');block.dataset.timingBoundarySide=side;
  block.append(node('h4',label));
  const entries=view.groups.filter(g=>g.side===side);
  if(side==='entered')entries.reverse();
  if(!entries.length)block.append(node('p','No exact boundaries checked for this section.','marker-lens'));
  for(const group of entries){
   const detail=node('details',null,'tg-trace');
   detail.dataset.timelineLevels=group.events.map(({level})=>level).join(' ');
   const summary=node('summary'),stamp=timingSolarBoundaryTime(group.utc,zone);
   summary.append(dateWindowText('span',l=>group.events.map(({level})=>nativeTimingLevel[l][level]).join(' · ')+' · '),stamp);
   const list=node('ul');
   for(const row of group.events)list.append(dateWindowText('li',l=>nativeTimingLevel[l][row.level]+': '+timingBoundaryPillars(row.before.pillar,row.after.pillar,l)));
   detail.append(summary,list,node('p','Computed instant: '+group.utc,'marker-lens'));block.append(detail);
  }
  section.append(block);
 }
 if(view.withheld.length){
  const detail=node('details',null,'tg-trace');
  detail.append(node('summary','Why some boundaries are not on this clock'));
  const reasons={'not-selected':'No Daeun direction selected.','birth-time-required':'Daeun birth time is not resolved.',
   'no-adjacent-decade':'No adjacent modeled decade in that direction.','clock-gap':'The named local cutoff was skipped.',
   'clock-repeated':'The named local cutoff was repeated.','outside-supported-range':'Outside the supported calendar range.',
   'before-first':'Before the first modeled decade.','after-coverage':'Beyond the modeled decade range.',
   'before-birth':'Before the recorded birth.','non-adjacent':'No unique adjacent day change.'};
  const list=node('ul');
  for(const row of view.withheld){
   const local=row.local?row.local.date+' at '+row.local.time+' in '+row.local.zone+'. ':'';
   list.append(dateWindowText('li',l=>{
    if(l==='en')return timingLabels[row.level]+(row.side==='next'?' next':' entered')+': '+local+(reasons[row.reason]??'Not confirmed for this observation.');
    const label=l==='ko'?(row.side==='next'?'다음 ':'현재 '):(row.side==='next'?'次の':'現在の');
    const cause=row.reason==='no-adjacent-decade'||row.reason==='non-adjacent'?(l==='ko'?'인접한 운을 확정할 수 없습니다':'隣接する運を特定できません'):
     row.reason==='clock-gap'||row.reason==='clock-repeated'?(l==='ko'?'현지 경계 시각이 없거나 겹칩니다':'現地の境界時刻が存在しないか重複しています'):(resultDecadeFallback[l][row.reason]??resultDecadeFallback[l].unknown);
    const localLabel=row.local?row.local.date+' '+row.local.time+' ('+row.local.zone+') · ':'';
    return label+nativeTimingLevel[l][row.level]+': '+localLabel+cause+(l==='ja'?'。':'.');
   }));
  }
  detail.append(list);section.append(detail);
 }
 return section;
}

function showTimingCueOverlap(overlap){
 if(!overlap.length)return null;
 const box=node('div');box.dataset.timingCueOverlap='true';
 box.append(node('h5','Both cues in the same comparison'));
 const list=node('ul');
 for(const row of overlap){
  const item=node('li',positionName(row.position)+' '+row.axis+' '+row.natal+' / '+row.observed+': ');
  for(const [i,rule] of [...row.coordination,...row.adjustment].entries()){
   const link=node('a',rule.label,'theory-link');link.href='natal-interactions.html#'+rule.id;
   if(i)item.append('; ');
   item.append(link);
  }
  list.append(item);
 }
 const note=node('p','These rules describe the same pair. Neither cancels the other. ','marker-lens');
 const lesson=node('a','Read a worked daily example','theory-link');lesson.href='ilun.html#same-pair-cues';
 note.append(lesson);box.append(list,note);
 return box;
}

function renderObservedIlunActivation(signal,possibilities,examples){
 const box=node('div');box.id='timing-observed-ilun-activation';box.dataset.activationStatus=signal.status;
 box.append(node('h4','Daily activation at this observation'));
 const headline=signal.status==='complete'?signal.score+' of '+signal.possible+' locations have a structural match.':
  signal.status==='partial'?signal.activated+' matched among '+signal.confirmed+' of '+signal.possible+
   ' locations checked. The full count is withheld.':
   'No confirmed birth signs are available for an activation count.';
 box.append(node('p',headline));
 if(possibilities){
  const line=node('p','Possible totals across the recorded birth-time candidates: '+
   new Intl.ListFormat('en',{type:'disjunction'}).format(possibilities.counts.map(String))+' out of '+signal.possible+'. No birth time is selected.','marker-lens');
  line.dataset.dailyActivationPossibilities='';box.append(line);
  if(examples?.length){
   const explain=node('details',null,'tg-trace');explain.dataset.dailyCandidateChecks='';
   explain.append(node('summary','See an example of how each count occurs'),
    node('p','These possible birth signs fill only the unconfirmed locations. The confirmed count above stays the same. No birth time is chosen.','marker-lens'));
   for(const example of examples){
    const group=node('section');group.dataset.dailyCandidateTotal=String(example.count);
    group.append(resultNative('h5',{en:'Example with '+example.count+' of '+signal.possible+' matched locations',ko:signal.possible+'곳 중 '+example.count+'곳에서 관계가 성립하는 예',ja:signal.possible+'か所中'+example.count+'か所で関係が成立する例'}));
    const describe=(entries,alternate=false)=>{
     const rows=node('ul');
     for(const row of entries){
      const item=dateWindowText('li',l=>resultPair(row,l,l==='en'?' with ':' / ')+' — '+(row.status==='active'?row.matches.map(r=>resultRule(r.label,l)).join(', '):{en:'No supported structural match',ko:'해당 관계 없음',ja:'該当する関係なし'}[l])+(l==='ja'?'。':'.'));
      item.dataset[alternate?'dailyAlternativeMatch':'dailyCandidateMatch']=row.status;
      rows.append(item);
     }
     return rows;
    };
    group.append(describe(example.checks));
    if(example.alternative){
     const different=node('details',null,'tg-trace');different.dataset.dailyAlternativeExample='';
     if(example.alternativeReason==='same-locations-different-rules'){
      different.dataset.dailyAlternativeReason=example.alternativeReason;
      different.append(
       resultNative('summary',{en:'Same total and locations, different rules',ko:'같은 수와 위치, 다른 관계',ja:'件数と位置は同じ、成立する関係は別'}),
       resultNative('p',{en:'The same positions match in both possible charts, but at least one rule is different. Read the two charts separately; neither is a guess at the birth time.',
        ko:'두 명식 후보에서 관계가 성립하는 위치는 같지만, 그중 적어도 한 곳에서 성립하는 관계가 다릅니다. 두 후보는 따로 읽으며, 어느 쪽도 생시를 추정한 결과가 아닙니다.',
        ja:'二つの命式候補では該当する位置は同じですが、少なくとも一か所で成立する関係が異なります。それぞれを分けて読み、どちらも出生時刻の推定には使いません。'},'marker-lens'));
     }else different.append(node('summary','Same total, different matched locations'),
      node('p','This separate possible chart gives the same count but matches a different location. Do not combine signs from the two examples.','marker-lens'));
     different.append(describe(example.alternative,true));
     group.append(different);
    }
    explain.append(group);
   }
   box.append(explain);
  }
 }
 if(signal.activated){
  const {coordinationOnly,adjustmentOnly,both,otherOnly}=signal.footprint;
  const items=[coordinationOnly+' coordination only',adjustmentOnly+' adjustment only',both+' with both'];
  if(otherOnly)items.push(otherOnly+' with other structural matches only');
  box.append(node('p',items.join('; ')+'. An overlapping location counts once.','marker-lens'));
 }
 const link=node('a','How the daily count works','theory-link');link.href='ilun.html#activation-score';
 const note=node('p','This counts checked rule matches, not how good the day will be. ','marker-lens');
 note.append(link);box.append(note);return box;
}
function renderLongerStructuralContrasts(view){
 if(!view?.groups.length)return null;
 const panel=node('details',null,'tg-trace');panel.dataset.longerStructuralContrasts='';
 panel.append(node('summary','Where the decade, year or month give different cues'),
  node('p','Both cues involve the same birth sign at the same position. They come from different observed signs in active periods. Neither cue cancels the other.','marker-lens'));
 for(const group of view.groups){
  const line=node('details',null,'tg-trace');line.dataset.longerContrastPair=group.wider+'-'+group.nearer;line.dataset.natalPosition=group.position;
  line.append(dateWindowText('summary',l=>resultLevels([group.wider,group.nearer],l)+' / '+({en:'birth ',ko:'원국 ',ja:'命式の'})[l]+resultPlace(group.position,group.axis,l)+' '+resultSign(group.natal,group.axis,l)));
  const list=node('ul');
  for(const row of group.contrasts){
   const item=node('li');
   for(const key of ['wider','nearer']){
    const evidence=row[key],level=group[key];
    const link=node('a',evidence.label,'theory-link');link.href='natal-interactions.html#'+evidence.id;
    item.append(key==='wider'?'':' / ',dateWindowText('span',l=>nativeTimingLevel[l][level]+' '+resultSign(evidence.observed,group.axis,l)+' ('+toolResultCopy[l].lanes[evidence.lane]+'): '),link);
   }
   list.append(item);
  }
  line.append(list);panel.append(line);
 }
 const unchecked=Object.entries(view.coverage).filter(([,value])=>value.status==='unavailable');
 if(unchecked.length)panel.append(dateWindowText('p',l=>({en:'Unresolved timing periods not used: ',ko:'확인하지 못해 비교에서 뺀 운: ',ja:'未確認のため比較から除いた運：'})[l]+unchecked.map(([level])=>nativeTimingLevel[l][level]).join(', ')+(l==='ja'?'。':'.'),'marker-lens'));
 const lesson=node('a','Read the worked longer-period contrast','theory-link');lesson.href='seun.html#contrasting-longer-periods';
 const guide=node('p');guide.append(lesson);panel.append(guide);
 return panel;
}

function renderContextualRolePairs(view,caption='Read Ten Gods alongside structural rules'){
 const groups=Object.entries(view??{}).filter(([,items])=>items?.length);
 if(!groups.length)return null;
 const panel=node('details',null,'tg-trace');panel.dataset.timingContextualRolePairs='';
 panel.append(node('summary',caption),
  node('p','At the same birth position, a familiar Ten God can coincide with a clash or another relationship between signs. The two observations explain different parts of the reading.','marker-lens'));
 for(const [level,items] of groups){
  const block=node('div');block.dataset.contextualRolePeriod=level;
  block.append(node('h5',timingLabels[level]));
  const list=node('ul');
  for(const item of items){
   const row=node('li');row.dataset.contextualRolePosition=item.position;row.dataset.roleBasis=item.basis;
   row.append(dateWindowText('span',l=>resultPlace(item.position,item.axis,l)+': '));
   const roleLink=id=>{
    const label=id.split('-').map(word=>word[0].toUpperCase()+word.slice(1)).join(' ');
    const link=dateWindowText('a',l=>resultRole(label,l),'theory-link');link.href='ten-gods.html#'+id;return link;
   };
   if(item.basis==='exact')row.append(resultNative('span',{en:'Same Ten God, ',ko:'같은 십성: ',ja:'同じ通変星：'}),roleLink(item.role.observed));
   else row.append(resultNative('span',{en:'Same Five-Phase direction, different roles: birth ',ko:'오행 관계는 같지만 십성은 다름: 원국 ',ja:'五行の関係は同じですが、通変星が異なります：命式 '}),roleLink(item.role.natal),resultNative('span',{en:' / period ',ko:' / 운 ',ja:' / 運 '}),roleLink(item.role.observed));
   row.append(dateWindowText('span',l=>(l==='en'?'. ':l==='ja'?'。 ':' · ')+resultSign(item.signs.natal,item.axis,l)+(l==='en'?' and ':' / ')+resultSign(item.signs.observed,item.axis,l)+': '));
   for(const [index,cue] of item.structural.entries()){
    const rule=dateWindowText('a',l=>resultRule(cue.label,l),'theory-link');rule.href='natal-interactions.html#'+cue.id;
    if(index)row.append(', ');
    row.append(rule);
   }
   row.append('.');list.append(row);
  }
  block.append(list);panel.append(block);
 }
 return panel;
}

const lifeQuestionFactorNames={
  'support-available':'Support available','shared-pace':'Shared pace','pressure-or-boundaries':'Pressure or boundaries',
  'preparation':'Preparation','transferable-output':'Transferable work','new-requirements':'New requirements',
  'resources-for-transition':'Resources needed to make the change','clear-roles':'Clear roles','visible-contribution':'Visible contribution',
  'overlapping-roles':'Overlapping roles','resource-allocation':'Allocation of resources','competing-demands':'Competing demands',
  'fixed-obligations':'Fixed obligations','learning-support':'Learning support','practice-and-output':'Practice and output',
  'local-support':'Support in the new place','relocation-capacity':'Resources to make a move',
 'external-conditions':'Conditions outside your control','existing-ties':'Existing ties to weigh',
 'making-and-sharing':'Making and sharing the work','tools-and-learning':'Tools and learning',
 'project-resources':'Resources the project would take','schedule-obligations':'Obligations that compete for time',
 'training-constraints':'Training constraints','help-and-support':'Help and support','active-care':'Support you can offer',
  'expectations':'Expectations','overlapping-care':'Overlapping responsibilities',
 };

const occupiedTimingDuration=(ms,l)=>ms<60000?({en:'less than 1 minute',ko:'1분 미만',ja:'1分未満'})[l]:
 dateElapsedDuration(Math.floor(ms/60000)*60000,l,{includeDays:false});

function renderQuestionFactorCoexistence(report,zone){
 const lens=LIFE_QUESTIONS[report.id];
 if(!lens||report.status==='path-unavailable')return null;
 const panel=node('details',null,'tg-trace');panel.dataset.occupiedQuestionCoexistence=report.id;
 const controls=node('div',null,'endpoint-controls');controls.dataset.occupiedCoexistenceControls='';
 panel.append(node('summary','Compare a focus with a point to check'),
  node('p','See when the two factors appear together or separately in the same checked chart. One does not cancel the other.','marker-lens'));
 const picker=(name,ids)=>{
  const label=node('label',name);
  const select=node('select');select.setAttribute('aria-label',name);
  const empty=node('option','Choose one');empty.value='';select.append(empty);
  for(const id of ids){const option=node('option',lifeQuestionFactorNames[id]);option.value=id;select.append(option);}
  label.append(select);controls.append(label);return select;
 };
 const focus=picker('Focus factor',Object.values(lens.leads)),check=picker('Point to check',Object.values(lens.checks));
 const results=node('div');results.setAttribute('aria-live','polite');
 const practice=resultNative('a',{en:'Try this with a worked example',ko:'예제로 두 요인 비교하기',ja:'例で二つの要素を比べる'},'theory-link');
 practice.href='wolun.html#focus-check-change-spans';
 panel.append(controls,results,practice);
 const duration=occupiedTimingDuration;
 const statusLabels={
  together:{en:'Both factors observed',ko:'두 요인 모두 확인',ja:'両方の要素を確認'},
  'focus-only':{en:'Focus factor only',ko:'중점 요인만 확인',ja:'着目点のみ確認'},
  'check-only':{en:'Point to check only',ko:'점검 요인만 확인',ja:'確認すべき点のみ該当'},
  'not-observed':{en:'Neither factor observed',ko:'두 요인 모두 해당 없음',ja:'両方とも該当なし'},
  unresolved:{en:'Not enough verified information',ko:'확인할 정보가 부족함',ja:'確認できた情報が不足'},
 };
 let intervalsOpen=false;
 const render=()=>{
  const lastIntervals=results.querySelector('[data-question-factor-intervals]');
  if(lastIntervals)intervalsOpen=lastIntervals.open;
  results.replaceChildren();
  if(!focus.value||!check.value)return;
  const evidence=coexistingQuestionFactors(report,focus.value,check.value);
  const list=node('ul');
  for(const [status,elapsedMs] of Object.entries(evidence.totals)){
   if(!elapsedMs)continue;
   const line=dateWindowText('li',l=>statusLabels[status][l]+(l==='ja'?'：':': ')+duration(elapsedMs,l));
   line.dataset.coexistingQuestionState=status;
   line.dataset.elapsedMs=String(elapsedMs);list.append(line);
  }
  results.append(list);
  if(evidence.totals.together){
   const source=node('details',null,'tg-trace');
   source.dataset.questionFactorPeriodSources='';
   const copy={
    en:{title:'Check which periods supply both factors',scope:'These times break down the confirmed overlap above. They are not additional time.',
     'same-period':'At least one period supplies both factors','different-periods-only':'Only different periods supply the two factors','period-unresolved':'Both factors are confirmed, but a common period could not be checked'},
    ko:{title:'두 요인의 근거가 어느 운에서 나왔나요?',scope:'위에서 두 요인이 함께 확인된 시간만 나눠 봅니다. 위 시간에 더하지 않습니다.',
     'same-period':'같은 운에서 두 요인 모두 확인','different-periods-only':'서로 다른 운에서만 두 요인이 각각 확인','period-unresolved':'두 요인은 확인됐지만 같은 운에서 나온 것인지는 미확정'},
    ja:{title:'二つの要素の根拠はどの運にありますか？',scope:'上で両方の要素を確認した時間の内訳です。上の時間には加えません。',
     'same-period':'少なくとも一つの運で両方を確認','different-periods-only':'異なる運でのみそれぞれを確認','period-unresolved':'両方を確認したが、同じ運かは未確認'},
   };
   source.append(dateWindowText('summary',l=>copy[l].title),dateWindowText('p',l=>copy[l].scope,'marker-lens'));
   const items=node('ul');
   for(const [state,ms] of Object.entries(evidence.periodSources)){
    if(!ms)continue;
    const line=dateWindowText('li',l=>copy[l][state]+(l==='ja'?'：':': ')+duration(ms,l));
    line.dataset.questionFactorPeriodSource=state;line.dataset.elapsedMs=String(ms);items.append(line);
   }
   source.append(items);
   const ranges=node('ul');ranges.dataset.questionFactorSourceRanges='';
   for(const interval of evidence.sourceIntervals){
    const row=node('li');row.dataset.questionFactorSourceRange=interval.status;row.dataset.elapsedMs=String(interval.elapsedMs);
    row.append(dateWindowText('strong',l=>copy[l][interval.status]+
     (interval.commonPeriods.length?' ('+interval.commonPeriods.map(level=>nativeTimingLevel[l][level]).join(l==='ja'?'、':', ')+')':'')),
     ' · ',timingSolarBoundaryTime(interval.startUtc,zone),
     dateWindowText('span',l=>({en:' to ',ko:'부터 ',ja:'から'})[l]),timingSolarBoundaryTime(interval.endExclusiveUtc,zone),
     dateWindowText('span',l=>({en:' (end excluded)',ko:' 직전까지',ja:'の直前まで'})[l]));
    ranges.append(row);
   }
   source.append(ranges);results.append(source);
  }
  if(evidence.intervals.length>1){
   const periods=node('details',null,'tg-trace');periods.dataset.questionFactorIntervals='';
   periods.dataset.questionFactorZone=zone;
   periods.open=intervalsOpen;
   periods.append(resultNative('summary',{en:'When the comparison changes',ko:'비교 결과가 달라지는 시각',ja:'比較結果が変わる時刻'}));
   periods.append(dateWindowText('p',l=>({en:'Observation time zone: ',ko:'관측 기준 시간대: ',ja:'観測のタイムゾーン：'})[l]+zone,'marker-lens'));
   const rows=node('ul');
   const time=utc=>timingSolarBoundaryTime(utc,zone);

   for(const interval of evidence.intervals){
    const row=node('li');row.dataset.questionFactorInterval=interval.status;row.dataset.elapsedMs=String(interval.elapsedMs);
    row.append(resultNative('strong',statusLabels[interval.status]),' · ',time(interval.startUtc),
     dateWindowText('span',l=>({en:' to ',ko:'부터 ',ja:'から'})[l]),time(interval.endExclusiveUtc),
     dateWindowText('span',l=>({en:' (end excluded)',ko:' 직전까지',ja:'の直前まで'})[l]));rows.append(row);
   }
   periods.append(rows);results.append(periods);
  }
  if(evidence.status==='partial'&&evidence.coverage){
   const coverage=node('div',null,'marker-lens');coverage.dataset.questionFactorCoverage='';
   coverage.append(resultNative('p',{en:'What can still be confirmed separately?',
    ko:'요인별로 확인된 범위',ja:'要素ごとに確認できた範囲'}));
   const rows=node('ul');
   const names={focus:focus.value,check:check.value};
   const copy={
    en:{together:'Both in the same interval',none:'No confirmed match',observed:t=>t+' confirmed',
     unresolved:t=>t+' still unresolved',absent:t=>t+' without a match in the model'},
    ko:{together:'같은 구간에서 두 요인 모두',none:'확인된 일치 없음',observed:t=>t+' 동안 해당',
     unresolved:t=>t+' 동안 확인하지 못함',absent:t=>t+' 동안 확인했으나 해당 없음'},
    ja:{together:'同じ区間に両方の要素が該当',none:'該当を確認できた時間なし',observed:t=>t+'で該当',
     unresolved:t=>t+'は未確認',absent:t=>t+'は確認済み（該当なし）'},
   };
   for(const key of ['focus','check','together']){
    const row=evidence.coverage[key],li=node('li');
    li.dataset.questionCoverageLane=key;
    li.dataset.observedMs=String(row.observedMs);
    li.dataset.ruledOutMs=String(row.ruledOutMs);
    li.dataset.unresolvedMs=String(row.unresolvedMs);
    li.append(dateWindowText('strong',l=>(key==='together'?copy[l].together:longConditionalSolarCopy[l].names[names[key]])+
     (l==='ja'?'：':': ')));
    li.append(dateWindowText('span',l=>{
     const words=copy[l],parts=[row.observedMs?words.observed(duration(row.observedMs,l)):words.none];
     if(row.unresolvedMs)parts.push(words.unresolved(duration(row.unresolvedMs,l)));
     if(row.ruledOutMs)parts.push(words.absent(duration(row.ruledOutMs,l)));
     return parts.join(l==='ja'?'、':'; ')+(l==='ja'?'。':'.');
    }));
    rows.append(li);
   }
   coverage.append(rows,resultNative('p',{
    en:'These are separate views of the same time. Do not add the rows. An unchecked role is not a negative result.',
    ko:'같은 구간을 요인별로 나눠 본 결과이므로 각 줄의 시간을 더하지 않습니다. 확인하지 못한 경우를 해당 없음으로 보지 않습니다.',
    ja:'同じ区間を要素ごとに見た結果なので、各行の時間は合計しません。未確認の時間は「該当なし」には含めません。'}));
   results.append(coverage);
  }
 };
 focus.addEventListener('change',render);check.addEventListener('change',render);
 return panel;
}

const branchOverlapPresentations=new WeakMap();
const branchOverlapState=new WeakMap();
const branchOverlapCopy={
 en:{
  title:'When do a branch rule and a role factor overlap?',
  guide:'Read a worked example with a branch rule and a role factor',
  guideConditional:'Read the worked example with a known branch and two Day Stems',
  names:['Role factor','Period sign and branch rule','Periods to check'],
  choose:['Choose a role factor','Choose a period and branch rule'],
  periods:{'all-periods':'All four periods','year-month-day':'Year, month and day only','decade-year-month':'Decade, year and month only','year-month':'Year and month only'},
  note:['Compare the birth branch with the branch in a selected period. The branch rule and evidence from the Ten Gods can come from the same period or different ones. Neither causes the other.','Choose what to check. A checked rule that did not match is different from a rule we could not check.'],
  conditional:'This birth branch and role factor apply only to the displayed Day Stem case. Neither the branch nor the birth time is confirmed.',
  none:'None of the named branch rules matched in this case. The birth branch and birth time are still unconfirmed.',
  missing:'The birth branch used for this question is unconfirmed. The checked role evidence above still applies.',
  scopeMiss:'Choose a branch rule from a period included in this comparison.',
  trace:'Check sources and other branch matches by interval',
  statuses:['Rule and role both matched in the same period','Rule and role matched in different periods','Role matched in the rule’s period and another period','Role matched; the checked branch rule did not','Branch rule matched; the role did not','Neither matched in the checked evidence','Not enough information to check both'],
  relevant:['Checked sign','Role evidence','Other matched branch rules'],
  originCoverage:d=>'Both matched. For '+d+' of that overlap, we could not confirm all periods that might supply the role.',
  originLimit:{other:'Other periods were not fully checked for this role.',same:'The rule’s own period was not fully checked for this role.'},
 },
 ko:{
  title:'지지 관계와 십성의 근거가 함께 나타난 때',
  guide:'지지 관계와 십성을 함께 보는 예제 읽기',
  guideConditional:'한 지지와 두 일간 후보를 비교한 예제 읽기',
  names:['십성으로 볼 항목','운의 지지와 비교할 관계','살펴볼 운'],
  choose:['십성에서 살펴볼 항목을 고르세요','운과 지지 관계를 고르세요'],
  periods:{'all-periods':'대운·세운·월운·일운','year-month-day':'세운·월운·일운만','decade-year-month':'대운·세운·월운만','year-month':'세운·월운만'},
  note:['원국의 기준 지지와 선택한 운의 지지를 비교합니다. 지지 관계와 십성이 같은 운에서 나타날 수도, 서로 다른 운에서 나타날 수도 있습니다. 한쪽이 다른 쪽의 원인이라는 뜻은 아닙니다.','확인해 보니 해당하지 않는 경우와, 정보가 부족해 확인하지 못한 경우를 구분합니다.'],
  conditional:'이 지지와 십성은 화면에 표시한 일간 후보를 가정했을 때만 해당합니다. 원국의 지지와 출생 시각은 아직 확정되지 않았습니다.',
  none:'이 후보에서 확인한 지지 가운데 해당 관계가 없었습니다. 원국의 지지와 출생 시각은 아직 확정되지 않았습니다.',
  missing:'이 질문에서 기준이 되는 원국 지지를 확정할 수 없어 지지 관계는 비교하지 않습니다. 위에서 확인한 십성 근거는 그대로입니다.',
  scopeMiss:'위에서 선택한 운에 포함된 지지 관계를 골라 주세요.',
  trace:'시간대별 근거와 함께 나타난 지지 관계 보기',
  statuses:['같은 운에서 지지 관계와 십성 확인','서로 다른 운에서 지지 관계와 십성 확인','지지 관계가 성립한 운과 다른 운에서 모두 십성 확인','십성은 확인했지만 지지 관계는 해당하지 않음','지지 관계는 확인했지만 십성은 나타나지 않음','확인한 범위에서 둘 다 해당하지 않음','정보가 부족해 두 조건을 모두 확인하지 못함'],
  relevant:['비교한 운의 지지','십성의 근거','함께 확인된 다른 지지 관계'],
  originCoverage:d=>'두 조건은 함께 확인됐지만, 그중 '+d+' 동안에는 십성의 근거가 어느 운에 있었는지 모두 확인하지 못했습니다.',
  originLimit:{other:'다른 운에서도 이 십성이 나타났는지는 확인하지 못했습니다.',same:'지지 관계가 나타난 운에서도 이 십성이 있었는지는 확인하지 못했습니다.'},
 },
 ja:{
  title:'地支の関係と通変星が重なる時間帯',
  guide:'地支の関係と通変星を合わせて読む例を見る',
  guideConditional:'地支が一つで日干候補が二つある例を見る',
  names:['通変星から見る観点','運の地支と、照合する関係','照合する運'],
  choose:['通変星から見る観点を選択','運と地支の関係を選択'],
  periods:{'all-periods':'大運・年運・月運・日運','year-month-day':'年運・月運・日運のみ','decade-year-month':'大運・年運・月運のみ','year-month':'年運・月運のみ'},
  note:['命式の基準となる地支と、選んだ運の地支を照合します。地支の関係と通変星の根拠は、同じ運にも別々の運にも現れます。一方が他方を引き起こすという意味ではありません。','照合して該当しなかった場合と、情報が足りず判定できない場合を分けて表示します。'],
  conditional:'この地支と通変星は、表示中の日干候補を仮定した場合に限ります。出生時刻も命式の地支も確定していません。',
  none:'この候補で確認した範囲では、該当する地支の関係がありません。命式の地支と出生時刻は確定していません。',
  missing:'この問いで基準にする地支が不明なため、地支の比較は行いません。上に表示した通変星の根拠は変わりません。',
  scopeMiss:'比較対象に含めた運から、地支の関係を選んでください。',
  trace:'時間帯ごとの根拠と、同時に当てはまる地支の関係を見る',
  statuses:['同じ運で地支の関係と通変星を確認','別々の運で地支の関係と通変星を確認','地支の関係が成立する運と別の運の両方で通変星を確認','通変星は確認、地支の関係は該当なし','地支の関係は確認、通変星は該当なし','確認した範囲ではどちらも該当なし','情報が足りず両方は確認できない'],
  relevant:['照合した運の地支','通変星の根拠','同時に当てはまる別の地支の関係'],
  originCoverage:d=>'両方の成立は確認できましたが、そのうち'+d+'については、通変星の根拠となる運をすべては確認できていません。',
  originLimit:{other:'別の運にもこの通変星が現れたかどうかは未確認です。',same:'地支の関係が成立する運にもこの通変星が現れたかどうかは未確認です。'},
 },
};
const branchOverlapStatusOrder=['same-horizon','other-horizon','both-horizons','factor-only','branch-only','neither','unresolved'];
const branchOverlapDecisionCopy={
 en:{label:'Whether both conditions hold',observedMs:'Confirmed together',ruledOutMs:'Cannot occur together',unresolvedMs:'Not yet established',
  ruledOut:'One checked condition did not match, so the two cannot overlap in this interval.'},
 ko:{label:'두 조건이 동시에 성립하는지',observedMs:'동시 성립 확인',ruledOutMs:'동시에 성립하지 않음',unresolvedMs:'동시 성립 미확인',
  ruledOut:'확인한 조건 중 하나가 해당하지 않으므로 이 구간에서는 두 조건이 함께 성립하지 않습니다.'},
 ja:{label:'二つの条件が同時に成り立つか',observedMs:'同時に成立',ruledOutMs:'同時には成立しない',unresolvedMs:'同時に成立するかは未確認',
  ruledOut:'確認した条件の一方が該当しないため、この時間帯では同時に成り立ちません。'},
};

const branchOverlapRules={
 'Six harmony':['육합','六合'],'Six clash':['육충','六冲'],'Six harm':['육해','六害'],'Six break':['육파','六破'],
 'Two-branch punishment':['자묘형','子卯の刑'],'Repeated-branch punishment':['자형','自刑'],'Pair within a punishment trio':['삼형에 속하는 두 지지','三刑に含まれる二支'],
 'Half combination':['반합','半会'],'Three harmony':['삼합','三合'],'Seasonal meeting':['방합','方合'],
 Wonjin:['원진','怨嗔'],Gwimun:['귀문','鬼門関殺'],'Hidden combination':['암합','暗合'],'Heavenly Net':['천라','天羅'],'Earthly Net':['지망','地網'],
};
const branchOverlapRoles={
 Peer:['비견','比肩'],Rival:['겁재','劫財'],'Eating God':['식신','食神'],'Hurting Officer':['상관','傷官'],
 'Direct Wealth':['정재','正財'],'Indirect Wealth':['편재','偏財'],'Direct Officer':['정관','正官'],'Seven Killings':['편관','偏官'],
 'Direct Resource':['정인','印綬'],'Indirect Resource':['편인','偏印'],
};
function branchOverlapGlyph(value,lang,branch){
 if(lang==='en')return value;
 const i=(branch?'Ja Chuk In Myo Jin Sa O Mi Sin Yu Sul Hae':'Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye').split(' ').indexOf(value);
 const names=branch?(lang==='ko'?'자축인묘진사오미신유술해':'子丑寅卯辰巳午未申酉戌亥'):(lang==='ko'?'갑을병정무기경신임계':'甲乙丙丁戊己庚辛壬癸');
 return names[i]??value;
}
document.addEventListener('jeong:site-language',()=>{
 for(const panel of document.querySelectorAll('[data-question-branch-overlap]'))branchOverlapPresentations.get(panel)?.();
});
function restoreBranchOverlap(panel,state){branchOverlapState.get(panel)?.restore(state);}
function renderQuestionBranchOverlap(report){
 const branch=report.branchEvidence;
 if(!branch)return null;
 const lang=()=>relationshipScaleLocale(document.documentElement.lang);
 const translatedNote=(key,leaveName)=>{
  const out=node('p',null,'marker-lens');
  if(leaveName)out.dataset.conditionalBranchNone=branch.natal;
  out.dataset.questionBranchOverlap='';
  const paint=()=>{const locale=lang();out.lang=locale;out.textContent=branchOverlapCopy[locale][key];};
  branchOverlapPresentations.set(out,paint);paint();return out;
 };
 if(branch.status==='anchor-unconfirmed')return translatedNote('missing');
 if(!branch.choices.length&&report.conditionalBranchAnchor)return translatedNote('none',true);
 const factors=questionBranchFactorChoices(report.id);
 if(!branch.choices.length||!factors.length)return null;
 const panel=node('details',null,'tg-trace');panel.dataset.questionBranchOverlap='';
 const conditional=report.conditionalBranchEvidence;
 if(conditional)panel.dataset.conditionalBranchOverlap=branch.natal;
 const summary=node('summary'),note=node('p',null,'marker-lens'),note2=node('p',null,'marker-lens');
 panel.append(summary,note,note2);
 const basis=conditional?node('p',null,'marker-lens'):null;
 if(basis)panel.append(basis);
 const factor=node('select'),relation=node('select'),scope=node('select');
 scope.dataset.questionBranchOverlapScope='';
 const factorOptions=[['',node('option')]],relationOptions=[['',node('option')]];
 for(const id of factors)factorOptions.push([id,node('option')]);
 for(const rule of branch.choices)relationOptions.push([rule.key,node('option'),rule]);
 const isLong=['solar-only','without-ilun'].includes(report.scope);
 const allowed=conditional?[isLong?'year-month':'year-month-day']:['all-periods',...(isLong&&report.scope==='without-ilun'?['decade-year-month']:[]),isLong?'year-month':'year-month-day'];
 const scopeOptions=allowed.map(id=>[id,node('option')]);
 [factorOptions,relationOptions,scopeOptions].forEach((options,i)=>{
  const select=[factor,relation,scope][i];
  for(const [id,option] of options){option.value=id;select.append(option);}
 });
 const controls=node('div',null,'analysis-controls');
 const labels=[node('span'),node('span'),node('span')];
 [factor,relation,scope].forEach((field,i)=>{const label=node('label');label.append(labels[i],field);controls.append(label);});
 panel.append(controls);
 const result=node('div');result.setAttribute('aria-live','polite');panel.append(result);
 const guide=node('a',null,'theory-link');
 guide.href=conditional?'ilun.html#confirmed-branch-conditional-role':'ilun.html#overlap-with-role-factors';panel.append(guide);
 const word=(table,word,locale)=>locale==='en'?word:(table[word]?.[locale==='ko'?0:1]??word);
 const level=(id,locale)=>({ko:{daeun:'대운',seun:'세운',wolun:'월운',ilun:'일운'},ja:{daeun:'大運',seun:'年運',wolun:'月運',ilun:'日運'}})[locale]?.[id]??timingLabels[id];
 const paint=()=>{
  const locale=lang(),copy=branchOverlapCopy[locale],names=longConditionalSolarCopy[locale].names;
  panel.lang=locale;summary.textContent=copy.title;
  [note,note2].forEach((p,i)=>{p.textContent=copy.note[i];});
  if(basis)basis.textContent=report.conditionalBranchAnchor?copy.conditional:
   ({ko:'기준 지지는 일간과 별개로 확인했습니다. 여기에 보이는 십성은 지금 표시한 일간 후보에서만 성립합니다.',ja:'基準の地支は日干とは別に確認できています。表示中の通変星は、この日干候補に限って成り立ちます。'}[locale]??'The birth branch for this question is confirmed independently of the possible Day Stem. The role factor in this row still belongs only to the displayed birth case.');
  [factor,relation,scope].forEach((field,i)=>{
   labels[i].textContent=copy.names[i]+' ';
   field.setAttribute('aria-label',i<2&&locale==='en'?['Role factor to compare with a branch rule','Branch rule to compare with a role factor'][i]:copy.names[i]);
  });
  for(const [id,o] of factorOptions)o.textContent=id?(names[id]??lifeQuestionFactorNames[id]??id):copy.choose[0];
  for(const [id,o,rule] of relationOptions)o.textContent=id?(level(rule.level,locale)+' '+branchOverlapGlyph(rule.observed,locale,true)+(locale==='en'?' / ':' · ')+word(branchOverlapRules,rule.label,locale)):copy.choose[1];
  for(const [id,o] of scopeOptions)o.textContent=copy.periods[id];
  guide.textContent=conditional?copy.guideConditional:copy.guide;
  render();
 };
 function render(){
  const locale=lang(),copy=branchOverlapCopy[locale];
  const previous=result.querySelector('details')?.open??false;
  result.replaceChildren();
  if(!factor.value||!relation.value)return;
  const view=coexistingQuestionBranchRule(report,factor.value,relation.value,scope.value);
  if(!view){
   result.append(node('p',copy.scopeMiss,'marker-lens'));
   return;
  }
  const statusName=id=>copy.statuses[branchOverlapStatusOrder.indexOf(id)];
  if(view.scope!=='all-periods'&&copy.periods[view.scope]){
   const label=copy.periods[view.scope];
   result.append(node('p',locale==='ko'?'비교에 포함한 운: '+label:locale==='ja'?'比較に含めた運：'+label:'Included in this comparison: '+label+'.','marker-lens'));
  }
  const decisionCopy=branchOverlapDecisionCopy[locale];
  if(view.totals.unresolved){
   const summary=node('p',null,'marker-lens');
   summary.dataset.questionBranchOverlapCoverage='';
   summary.append(node('strong',decisionCopy.label+(locale==='ja'?'：':': ')));
   const entries=Object.entries(view.overlapCoverage).filter(([,ms])=>ms);
   for(const [i,[state,ms]] of entries.entries()){
    if(i)summary.append(' · ');
    const exactDuration=relationshipScaleDuration(ms,locale);
    const displayDuration=locale==='ja'?exactDuration.replace(/(\d)\s+(?=[日時間分秒])/gu,'$1'):exactDuration;
    const stateText=node('span',decisionCopy[state]+(locale==='ja'?'：':': ')+displayDuration);
    stateText.dataset.overlapDecision=state;stateText.dataset.elapsedMs=String(ms);summary.append(stateText);
   }
   result.append(summary);
  }
  const totals=node('ul');
  for(const [status,ms] of Object.entries(view.totals)){
   // The decision line already splits the incomplete cases; do not group
   // them into a second, visually conflicting duration.
   if(!ms||status==='unresolved')continue;
   const line=node('li',statusName(status)+': '+relationshipScaleDuration(ms,locale));
   line.dataset.questionBranchOverlapTotal=status;line.dataset.elapsedMs=String(ms);totals.append(line);
  }
  if(totals.childElementCount)result.append(totals);
  if(view.originUnresolvedMs){
   const coverage=node('p',copy.originCoverage(occupiedTimingDuration(view.originUnresolvedMs,locale)),'marker-lens');
   coverage.dataset.questionBranchOriginUnresolved=String(view.originUnresolvedMs);result.append(coverage);
  }
  const provenance=node('details');provenance.open=previous;
  provenance.append(node('summary',copy.trace));
  const list=node('ul');
  const part=o=>o.slot==='visible'?longConditionalSolarCopy[locale].visible:longConditionalSolarCopy[locale].principal;
  for(const span of view.spans){
   const row=node('li');row.dataset.questionBranchOverlapInterval=span.status;
   for(const [i,utc] of [span.startUtc,span.endExclusiveUtc].entries()){
    const stamp=node('time',utc.replace('T',' ').replace(/\.000Z$/,'Z').replace('Z',' UTC'));stamp.dateTime=utc;
    if(i)row.append(locale==='ko'?' ~ ':locale==='ja'?' 〜 ':' to before ');
    row.append(stamp);
   }
   row.append((locale==='ko'?' (종료 시각 제외) · ':locale==='ja'?'（終了時刻は含まない）・':': ')+statusName(span.status)+(locale==='ja'?'。':'. '));
   if(span.status==='unresolved'&&span.overlapState==='ruled-out'){
    const explanation=node('p',decisionCopy.ruledOut,'marker-lens');
    explanation.dataset.overlapDecisionReason='ruled-out';row.append(explanation);
   }
   if(span.unresolvedOrigins){
    const limit=node('p',copy.originLimit[span.unresolvedOrigins],'marker-lens');
    limit.dataset.questionBranchOriginLimit=span.unresolvedOrigins;row.append(limit);
   }
   if(span.observed)row.append(copy.relevant[0]+': '+branchOverlapGlyph(span.observed,locale,true)+'. ');
   const origins=[...new Set(span.evidence.flatMap(x=>x.origins.map(o=>{
    const role=word(branchOverlapRoles,x.role.label,locale)+' '+branchOverlapGlyph(x.role.stem,locale,false);
    const source=level(o.level,locale)+' '+part(o);
    return locale==='en'?role+' from '+source:role+' ('+source+')';
   })))];
   if(origins.length)row.append(copy.relevant[1]+': '+origins.join('; ')+'. ');
   if(span.otherRules.length)row.append(copy.relevant[2]+': '+span.otherRules.map(x=>word(branchOverlapRules,x.label,locale)).join(', ')+'.');
   list.append(row);
  }
  provenance.append(list);result.append(provenance);
 }
 factor.addEventListener('change',render);relation.addEventListener('change',render);scope.addEventListener('change',render);
 branchOverlapPresentations.set(panel,paint);
 branchOverlapState.set(panel,{
  snapshot:()=>({open:panel.open,trace:result.querySelector('details')?.open,values:[factor.value,relation.value,scope.value]}),
  restore:state=>{
   if(!state)return;
   panel.open=state.open;
   [factor,relation,scope].forEach((field,i)=>{if([...field.options].some(o=>o.value===state.values[i]))field.value=state.values[i];});
   render();
   const trace=result.querySelector('details');
   if(trace&&state.trace)trace.open=true;
  },
 });
 paint();return panel;
}

function modeledDaeunEvidenceLesson(){
 const guide=node('a','Compare examples at both ends of modeled Daeun','theory-link');
 guide.href='daeun.html#modeled-decade-edges';return guide;
}
function renderOccupiedQuestionEvidence(report,zone){
 if(!report||report.status==='path-unavailable')return null;
 const appendTime=(line,utc)=>line.append(timingSolarBoundaryTime(utc,'UTC'));
 const appendInterval=(line,start,end)=>{
  appendTime(line,start);
  line.append(resultNative('span',{en:' to before ',ko:'부터 다음 시각 직전까지: ',ja:'から次の時刻の直前まで：'}));
  appendTime(line,end);
 };
 const details=node('details',null,'hidden-card');details.dataset.occupiedQuestionEvidence=report.id;
 details.append(node('summary','Role evidence between the two observations'),
  node('p','The same role and stem at several levels count once while they overlap. Different rows may still overlap. These are elapsed chart intervals, not an estimate of how long an event will last.','marker-lens'));
 if(report.held){
  const example=node('a','Follow a one-hour example','theory-link');example.href='wolun.html#held-question-hour';
  details.append(node('p','No verified period changed between these clocks. The report checks which roles stayed present, not when an event began.','marker-lens'),example);
 }
 if(report.firstDaeunEntryUtc){
  const note=node('p','Daeun evidence starts at the first modeled decade. The earlier time keeps its checked evidence, but it does not count as a Daeun non-match.','marker-lens');
  note.dataset.firstModeledDaeunEntry=report.firstDaeunEntryUtc;
  note.append(' ',node('span','First modeled start:'),' ');appendTime(note,report.firstDaeunEntryUtc);
  details.append(note,modeledDaeunEvidenceLesson());
 }
 if(report.lastDaeunCoverageUtc){
  const note=node('p','The last modeled Daeun ends here. Later periods keep their checked evidence, but they do not count as Daeun non-matches.','marker-lens');
  note.dataset.lastModeledDaeunEnd=report.lastDaeunCoverageUtc;
  note.append(' ',node('span','End of modeled Daeun:'),' ');appendTime(note,report.lastDaeunCoverageUtc);
  details.append(note,modeledDaeunEvidenceLesson());
 }
 if(report.scope==='without-ilun')
  details.append(node('p','This range is too long for the daily timeline. Only verified decade, annual and monthly evidence is shown.','marker-lens'));
 else if(report.scope==='solar-only')
  details.append(node('p','Only verified annual and monthly evidence is shown. No decade evidence was verified for this range. The range is too long for the daily timeline.','marker-lens'));
 else if(report.scope==='without-daeun')
  details.append(node('p','Annual, monthly and daily roles are shown. No decade evidence was verified for this range, so a role not shown could still come from Daeun.','marker-lens'));
 else if(report.status==='partial')
  details.append(node('p','Some role slots could not be verified. Shown durations cover only checked evidence.','marker-lens'));
 if(!report.factors.length){
  details.append(node('p','No role evidence for this question matched in the checked intervals.','marker-lens'));
  const branchOverlap=renderQuestionBranchOverlap(report);
  if(branchOverlap)details.append(branchOverlap);
  return details;
 }
 const list=node('ul');
 for(const row of report.factors){
  const label=dateWindowText('strong',l=>{
   const prefix={en:['Relevant','Check'],ko:['중점 요인','점검 요인'],ja:['着目点','確認点']}[l][row.lane==='check'?1:0];
   return prefix+(l==='ja'?'：':': ')+longConditionalSolarCopy[l].names[row.id];
  });
  const item=node('li');item.dataset.occupiedQuestionFactor=row.id;item.dataset.elapsedMs=String(row.elapsedMs);item.dataset.role=row.role.id;
  const link=dateWindowText('a',l=>resultRole(row.role.label,l),'theory-link');link.href='ten-gods.html#'+row.role.id;
  item.append(label,' · ',link,dateWindowText('span',l=>' '+resultSign(row.role.stem,'stem',l)+' · '+
   occupiedTimingDuration(row.elapsedMs,l)+' · '+row.origins.map(level=>nativeTimingLevel[l][level]).join(l==='ja'?'、':', ')));
  const only=row.runs?.length===1?row.runs[0]:null;
  if(only&&zone&&(only.startUtc!==report.spans[0]?.startUtc||only.endExclusiveUtc!==report.spans.at(-1)?.endExclusiveUtc)){
   const interval=node('p',null,'marker-lens');interval.dataset.occupiedQuestionSingleRun='';
   const labels={
    en:{heading:'Confirmed from ',until:' to just before ',end:'.'},
    ko:{heading:'성립이 확인된 구간: ',until:'부터 ',end:' 직전까지.'},
    ja:{heading:'成立を確認した時間帯：',until:'から',end:'の直前まで。'},
   };
   interval.append(dateWindowText('span',l=>labels[l].heading),timingSolarBoundaryTime(only.startUtc,zone),
    dateWindowText('span',l=>labels[l].until),timingSolarBoundaryTime(only.endExclusiveUtc,zone),
    dateWindowText('span',l=>labels[l].end));
   item.append(interval);
  }
  if(row.runs?.length>1){
   const runs=node('details');runs.dataset.occupiedQuestionRuns=String(row.runs.length);
   runs.append(dateWindowText('summary',l=>({en:'See '+row.runs.length+' separate matching intervals (UTC)',
    ko:'떨어져 있는 '+row.runs.length+'개 성립 구간 보기 (UTC)',ja:'分かれた'+row.runs.length+'件の該当区間を見る（UTC）'})[l]));
   const spans=node('ul');
   for(const span of row.runs){
    const line=node('li');line.dataset.elapsedMs=String(span.elapsedMs);
    appendInterval(line,span.startUtc,span.endExclusiveUtc);spans.append(line);
   }
   runs.append(spans);item.append(runs);
  }
  if(row.originIntervals?.length>row.runs?.length){
   const changes=node('details');changes.dataset.occupiedQuestionOrigins=String(row.originIntervals.length);
   changes.append(node('summary','See which period and slot supplied this role (UTC)'),
    node('p','The source can change without ending the match. Overlapping sources are not extra time.','marker-lens'));
   const intervals=node('ul');
   for(const span of row.originIntervals){
    const line=node('li');line.dataset.elapsedMs=String(span.elapsedMs);
    appendInterval(line,span.startUtc,span.endExclusiveUtc);
    const origins=dateWindowText('span',l=>' · '+span.origins.map(({level,slot})=>
     nativeTimingLevel[l][level]+(l==='ja'?'の':' ')+resultRoleSlot(slot,l)).join(l==='ja'?'、':'; '));
    origins.dataset.occupiedQuestionOriginList='';line.append(origins);intervals.append(line);
   }
   changes.append(intervals);item.append(changes);
  }
  list.append(item);
 }
 details.append(list);
 const handoffs=renderQuestionRoleHandoffs(report,zone);if(handoffs)details.append(handoffs);
 const sources=renderQuestionSourceHandoffs(report,zone);if(sources)details.append(sources);
 const retained=renderQuestionRetainedSourceChanges(report,zone);if(retained)details.append(retained);
 const paired=renderQuestionFactorCoexistence(report,zone);
 if(paired)details.append(paired);
 const branchOverlap=renderQuestionBranchOverlap(report);
 if(branchOverlap)details.append(branchOverlap);
 return details;
}

function renderQuestionRoleHandoffs(report,zone){
 if(!zone||!report.roleHandoffs?.length)return null;
 const words={
  en:{title:'The same factor, a different Ten God',note:'The factor stays present in the same period and stem position at these boundaries. Its Ten God changes.'},
  ko:{title:'같은 단서라도 십성이 바뀌는 시점',note:'같은 운의 같은 자리에서 단서는 이어지지만, 그 근거가 되는 십성이 바뀝니다.'},
  ja:{title:'同じ手がかりを支える通変星が変わるとき',note:'同じ運の同じ位置で手がかりは続きますが、根拠となる通変星が切り替わります。'},
 };
 const detail=node('details',null,'tg-trace');detail.dataset.questionRoleHandoffs='';
 detail.append(dateWindowText('summary',l=>words[l].title),dateWindowText('p',l=>words[l].note,'marker-lens'));
 const rows=node('ul');
 for(const {utc,level,slot,factorId,before,after} of report.roleHandoffs){
  const item=node('li');item.dataset.questionRoleHandoff=factorId;
  item.dataset.handoffSource=level+':'+slot;item.dataset.roleBefore=before.id;item.dataset.roleAfter=after.id;
  const caption=dateWindowText('span',l=>' · '+longConditionalSolarCopy[l].names[factorId]+' · '+nativeTimingLevel[l][level]+
   (l==='ja'?'の':' ')+resultRoleSlot(slot,l));
  item.append(timingSolarBoundaryTime(utc,zone),caption,' · ');
  const role=value=>{
   const link=dateWindowText('a',l=>resultRole(value.label,l)+' ('+resultSign(value.stem,'stem',l)+')','theory-link');
   link.href='ten-gods.html#'+value.id;return link;
  };
  item.append(role(before),' → ',role(after));rows.append(item);
 }
 detail.append(rows);return detail;
}

function renderQuestionSourceHandoffs(report,zone){
 if(!zone||!report.sourceHandoffs?.length)return null;
 const words={
  en:{title:'Same stem and Ten God, new source',note:'The evidence continues, but none of the verified positions carries it on both sides of the change.',partial:'Some positions could not be checked.'},
  ko:{title:'천간과 십성은 그대로, 근거가 된 자리는 바뀜',note:'같은 천간과 십성이 이어지지만, 전후에 공통으로 확인된 자리는 없습니다.',partial:'확인하지 못한 자리도 있습니다.'},
  ja:{title:'干と通変星は同じまま、根拠の位置が変わるとき',note:'同じ干と通変星が続きますが、前後で共通して確認できた位置はありません。',partial:'確認できなかった位置もあります。'},
 };
 const detail=node('details',null,'tg-trace');detail.dataset.questionSourceHandoffs='';
 detail.append(dateWindowText('summary',l=>words[l].title),dateWindowText('p',l=>words[l].note,'marker-lens'));
 const list=node('ul');
 const originKey=({level,slot})=>level+':'+slot;
 const originText=(items,l)=>items.map(({level,slot})=>nativeTimingLevel[l][level]+(l==='ja'?'の':' ')+resultRoleSlot(slot,l)).join(l==='ja'?'、':'; ');
 for(const {utc,factorId,role,before,after,partial} of report.sourceHandoffs){
  const item=node('li');item.dataset.questionSourceHandoff=factorId;
  item.dataset.originBefore=before.map(originKey).join(',');item.dataset.originAfter=after.map(originKey).join(',');
  item.dataset.partial=String(partial);
  const link=dateWindowText('a',l=>resultRole(role.label,l)+' ('+resultSign(role.stem,'stem',l)+')','theory-link');
  link.href='ten-gods.html#'+role.id;
  item.append(timingSolarBoundaryTime(utc,zone),dateWindowText('span',l=>' · '+longConditionalSolarCopy[l].names[factorId]+' · '),link,
   dateWindowText('span',l=>' · '+originText(before,l)+' → '+originText(after,l)));
  if(partial)item.append(dateWindowText('span',l=>' · '+words[l].partial));
  list.append(item);
 }
 detail.append(list);return detail;
}

function renderQuestionRetainedSourceChanges(report,zone){
 if(!zone||!report.retainedSourceChanges?.length)return null;
 const copy={
  en:{title:'One source stays while others change',note:'The same stem and Ten God stay in at least one checked position. Other positions can start or stop supplying them.',retained:'Still present',gained:'Newly present',lost:'No longer present',unresolvedBefore:'Unchecked before',unresolvedAfter:'Unchecked after'},
  ko:{title:'같은 근거가 이어지는 자리와 달라진 자리',note:'같은 천간과 십성이 한 자리 이상에서 이어집니다. 다른 자리에서는 새로 나타나거나 더 이상 확인되지 않을 수 있습니다.',retained:'계속 확인된 자리',gained:'새로 나타난 자리',lost:'더 이상 나타나지 않는 자리',unresolvedBefore:'이전에는 확인하지 못한 자리',unresolvedAfter:'이후에는 확인하지 못한 자리'},
  ja:{title:'根拠が続く位置と変わる位置',note:'同じ干と通変星が一つ以上の位置で続きます。ほかの位置では、新たに現れる場合と現れなくなる場合があります。',retained:'引き続き確認できる位置',gained:'新たに現れた位置',lost:'現れなくなった位置',unresolvedBefore:'変化前に確認できなかった位置',unresolvedAfter:'変化後に確認できなかった位置'},
 };
 const detail=node('details',null,'tg-trace');detail.dataset.questionRetainedSources='';
 detail.append(dateWindowText('summary',l=>copy[l].title),dateWindowText('p',l=>copy[l].note,'marker-lens'));
 const list=node('ul');
 for(const change of report.retainedSourceChanges){
  const {utc,factorId,role}=change;
  const item=node('li');item.dataset.questionRetainedSource=factorId;item.dataset.role=role.id;
  const link=dateWindowText('a',l=>resultRole(role.label,l)+' ('+resultSign(role.stem,'stem',l)+')','theory-link');
  link.href='ten-gods.html#'+role.id;
  item.append(timingSolarBoundaryTime(utc,zone),dateWindowText('span',l=>' · '+longConditionalSolarCopy[l].names[factorId]+' · '),link);
  const positions=node('ul');
  for(const key of ['retained','gained','lost','unresolvedBefore','unresolvedAfter']){
   const origins=change[key];
   if(!origins.length)continue;
   const row=dateWindowText('li',l=>copy[l][key]+(l==='ja'?'：':': ')+origins.map(({level,slot})=>
    nativeTimingLevel[l][level]+(l==='ja'?'の':' ')+resultRoleSlot(slot,l)).join(l==='ja'?'、':'; '));
   row.dataset.sourceChange=key;row.dataset.origins=origins.map(({level,slot})=>level+':'+slot).join(',');
   positions.append(row);
  }
  item.append(positions);list.append(item);
 }
 detail.append(list);return detail;
}

const conditionalOriginAgreementCopy={
 en:{title:'Did the evidence come from the same places?',scope:'Agreement on a factor does not mean the same Ten God was present. This checks which period and stem slot supplied the evidence.',
  sharedSlotMs:'At least one common period and slot',differentSlotMs:'Different period or stem slots only',unresolvedSlotMs:'Evidence slots not fully checked'},
 ko:{title:'근거가 같은 자리에서 나왔나요?',scope:'같은 단서가 확인돼도 같은 십성이라는 뜻은 아닙니다. 어느 운의 천간 또는 지장간 본기에서 근거가 나왔는지 비교합니다.',
  sharedSlotMs:'같은 운의 같은 자리에 공통 근거가 있음',differentSlotMs:'서로 다른 자리에서만 근거가 확인됨',unresolvedSlotMs:'근거가 나오는 자리를 모두 확인하지 못함'},
 ja:{title:'根拠は同じ位置から出ていますか？',scope:'同じ要素が確認されても、同じ通変星とは限りません。どの運の天干または蔵干の本気に根拠があるかを比べます。',
  sharedSlotMs:'同じ運の同じ位置に共通の根拠あり',differentSlotMs:'異なる位置にのみ根拠あり',unresolvedSlotMs:'根拠の位置をすべて確認できていない'},
};
function renderConditionalOriginAgreement(factor,zone){
 if(!factor.allMs||!factor.originAgreement)return null;
 const detail=node('details',null,'tg-trace');
 detail.dataset.conditionalOriginAgreement=factor.id;
 const copy=(tag,key,cls)=>dateWindowText(tag,l=>conditionalOriginAgreementCopy[l][key],cls);
 detail.append(copy('summary','title'),copy('p','scope','marker-lens'));
 const list=node('ul');
 for(const [key,ms] of Object.entries(factor.originAgreement)){
  if(!ms)continue;
  const item=dateWindowText('li',l=>conditionalOriginAgreementCopy[l][key]+(l==='ja'?'：':': ')+dateElapsedCaption(ms,l));
  item.dataset.conditionalOriginState=key;item.dataset.elapsedMs=String(ms);list.append(item);
 }
 detail.append(list);
 const runs=factor.sharedSourceRuns??[];
 if(zone&&runs.length>1){
  const timeline=node('details',null,'tg-trace');timeline.dataset.conditionalSourceRuns='';
  const overview={
   en:{title:'When did the common evidence change?',note:'Only the time confirmed in every birth case is shown. Times are in ',until:' to just before ',different:'No common period',unknown:'Common period not fully resolved'},
   ko:{title:'공통 근거는 언제 달라졌나요?',note:'모든 일간 후보에서 확인된 구간만 표시합니다. 시간대: ',until:'부터 ',different:'같은 운에서 확인된 근거 없음',unknown:'같은 운에서 나온 근거인지는 미확정'},
   ja:{title:'共通の根拠はいつ変わりましたか？',note:'すべての日干候補で確認できた時間帯だけを表示します。タイムゾーン：',until:'から',different:'共通の運はなし',unknown:'共通の運があるかは未確認'},
  };
  timeline.append(dateWindowText('summary',l=>overview[l].title),dateWindowText('p',l=>overview[l].note+zone,'marker-lens'));
  const rows=node('ul');
  for(const {startUtc,endExclusiveUtc,elapsedMs,origins} of runs){
   const item=node('li');item.dataset.conditionalSourceRun=origins.periods.state;
   item.dataset.commonPeriods=origins.periods.shared.join(',');item.dataset.elapsedMs=String(elapsedMs);
   item.append(timingSolarBoundaryTime(startUtc,zone),dateWindowText('span',l=>overview[l].until),
    timingSolarBoundaryTime(endExclusiveUtc,zone),dateWindowText('span',l=>{
     const labels={en:{visible:'visible stem',principal:'principal hidden stem'},ko:{visible:'천간',principal:'지장간 본기'},ja:{visible:'天干',principal:'蔵干の本気'}}[l];
     const joint=origins.periods.shared.map(level=>nativeTimingLevel[l][level]).join(l==='ja'?'・':', ');
     const places=origins.shared.map(({level,slot})=>nativeTimingLevel[l][level]+' / '+labels[slot]).join(l==='ja'?'、':'; ');
     return (l==='ko'?' 직전까지':l==='ja'?'の直前まで':'')+' · '+
      (joint||overview[l][origins.periods.state==='unresolvedPeriod'?'unknown':'different'])+
      (places?' · '+places: '');
    }));
   rows.append(item);
  }
  timeline.append(rows);detail.append(timeline);
 }
 const periodOnly=new Map();
 for(const interval of factor.intervals){
  const origins=interval.origins;
  if(!origins?.periods?.shared.length||origins.state==='sharedSlot')continue;
  const group=periodOnly.get(origins.state)??{elapsed:0,levels:new Map()};
  group.elapsed+=interval.elapsedMs;
  for(const level of origins.periods.shared){
   const source=group.levels.get(level)??{elapsed:0,profiles:new Map()};
   source.elapsed+=interval.elapsedMs;
   const rows=interval.byStem.map(({dayStem,evidence})=>({
    dayStem,
    slots:['visible','principal'].filter(slot=>evidence.some(item=>item.origins.some(o=>o.level===level&&o.slot===slot))),
   }));
   const key=JSON.stringify(rows);
   const profile=source.profiles.get(key)??{rows,elapsed:0};
   profile.elapsed+=interval.elapsedMs;
   source.profiles.set(key,profile);
   group.levels.set(level,source);
  }
  periodOnly.set(origins.state,group);
 }
 for(const [state,{elapsed,levels}] of periodOnly){
  const heading=dateWindowText('p',l=>{
   const copy={
    en:{differentSlot:'Same period, different supporting positions',unresolvedSlot:'Same period confirmed, positions not yet resolved'},
    ko:{differentSlot:'같은 운에서 나왔지만 근거의 자리는 다릅니다',unresolvedSlot:'같은 운에서 나왔지만 근거의 자리까지는 확인하지 못했습니다'},
    ja:{differentSlot:'同じ運の中で根拠の位置が異なります',unresolvedSlot:'同じ運に根拠はありますが、位置までは確認できていません'},
   }[l];
   return copy[state]+(l==='ja'?'：':': ')+dateElapsedCaption(elapsed,l);
  },'marker-lens');
  heading.dataset.conditionalPeriodOnly=state;heading.dataset.elapsedMs=String(elapsed);
  detail.append(heading);
  if(levels.size>1)detail.append(dateResultText('p','The periods can cover the same minutes. Do not add their times together.',
   '같은 시간에 여러 운이 해당될 수 있어 각 시간을 더하지 않습니다.',
   '同じ時間帯に複数の運が該当するため、時間は合計しません。','marker-lens'));
  const sources=node('ul');
  for(const [level,{elapsed:ms,profiles}] of levels){
   const item=node('li');
   const evidence=node('details',null,'tg-trace');
   evidence.append(dateWindowText('summary',l=>nativeTimingLevel[l][level]+(l==='ja'?'：':': ')+dateElapsedCaption(ms,l)));
   evidence.append(dateResultText('p','These are the checked supporting positions for each possible Day Stem.',
    '일간 후보마다 확인된 근거의 자리만 보여 줍니다.',
    '日干候補ごとに、根拠が確認できた位置だけを示します。','marker-lens'));
   const details=node('ul');
   for(const {rows,elapsed} of profiles.values()){
    const pattern=node('li');pattern.dataset.conditionalPeriodPositionProfile='';pattern.dataset.elapsedMs=String(elapsed);
    pattern.append(dateWindowText('p',l=>dateElapsedCaption(elapsed,l)));
    const values=node('dl',null,'birth-date-pair');
    for(const {dayStem,slots} of rows){
     const heading=dateWindowText('dt',l=>contextDecadeSign(dayStem,'stem',l));
     const value=dateWindowText('dd',l=>{
      const label={en:{visible:'visible stem',principal:'principal hidden stem'},ko:{visible:'천간',principal:'지장간 본기'},
       ja:{visible:'天干',principal:'蔵干の本気'}}[l];
      return slots.map(slot=>label[slot]).join(l==='ja'?'・':', ');
     });
     value.dataset.conditionalPeriodPosition=dayStem;value.dataset.slots=slots.join(',');
     values.append(heading,value);
    }
    pattern.append(values);details.append(pattern);
   }
   evidence.append(details);item.append(evidence);
   item.dataset.conditionalSharedPeriod=level;item.dataset.conditionalPeriodGroup=state;item.dataset.elapsedMs=String(ms);
   sources.append(item);
  }
  detail.append(sources);
 }
 const sharedBySlot=new Map();
 for(const interval of factor.intervals)for(const origin of interval.origins?.shared??[]){
  const key=origin.level+':'+origin.slot;
  const slot=sharedBySlot.get(key)??{...origin,elapsedMs:0};
  slot.elapsedMs+=interval.elapsedMs;sharedBySlot.set(key,slot);
 }
 if(sharedBySlot.size){
  detail.append(dateResultText('p','Common supporting slots. These durations can overlap; do not add them together.',
   '공통 근거가 확인된 자리입니다. 서로 겹치는 시간이 있어 합산하지 않습니다.',
   '共通の根拠を確認した位置です。時間帯が重なるため合計しません。','marker-lens'));
  const slots=node('ul');
  for(const [key,{level,slot,elapsedMs}] of sharedBySlot){
   const item=dateWindowText('li',l=>{
    const label={en:{visible:'visible stem',principal:'principal hidden stem'},ko:{visible:'천간',principal:'지장간 본기'},
     ja:{visible:'天干',principal:'蔵干の本気'}}[l][slot];
    return nativeTimingLevel[l][level]+' · '+label+(l==='ja'?'：':': ')+dateElapsedCaption(elapsedMs,l);
   });
   item.dataset.conditionalSharedOrigin=key;item.dataset.elapsedMs=String(elapsedMs);slots.append(item);
  }
  detail.append(slots);
 }
 return detail;
}

function renderConditionalJointCases(agreement,zone){
 const pairs=agreement.pairs.flatMap(pair=>{
  const runs=[];
  for(const row of pair.intervals){
   const counts=row.caseCounts;
   if(!counts.confirmed||(!counts.excluded&&!counts.unresolved))continue;
   const last=runs.at(-1);
   if(last?.endExclusiveUtc===row.startUtc&&['present','unresolved'].every(key=>
      last[key].length===row[key].length&&last[key].every((stem,i)=>stem===row[key][i]))){
    last.endExclusiveUtc=row.endExclusiveUtc;
   }else runs.push({...row});
  }
  return runs.length?[{...pair,runs}]:[];
 });
 if(!pairs.length)return null;
 const details=node('details',null,'tg-trace');details.dataset.conditionalJointCases='';
 details.append(dateResultText('summary','When both factors occur in the same birth case',
  '두 단서가 같은 명식 후보에서 함께 나타날 때','二つの手がかりが同じ命式候補に現れる時間帯'));
 details.append(dateResultText('p','These are counts of birth cases, not probabilities. An unchecked case is not counted as a match.',
  '명식 후보의 개수입니다. 출생 시각의 확률을 뜻하지 않으며, 미확인 후보는 일치한 것으로 세지 않습니다.',
  '命式候補の数であり、出生時刻の確率ではありません。未確認の候補は一致に含めません。','marker-lens'));
 const list=node('ul');
 for(const pair of pairs){
  const item=node('li');item.dataset.conditionalJointPair=pair.focusId+':'+pair.checkId;
  item.append(dateWindowText('strong',l=>[pair.focusId,pair.checkId].map(id=>
   longConditionalSolarCopy[l].names[id]??lifeQuestionFactorNames[id]).join(' / ')));
  const times=node('ul');
  for(const row of pair.runs){
   const span=node('li');const {confirmed,excluded,unresolved}=row.caseCounts;
   span.dataset.confirmedCases=String(confirmed);span.dataset.excludedCases=String(excluded);
   span.dataset.unresolvedCases=String(unresolved);
   span.append(timingSolarBoundaryTime(row.startUtc,zone),' → ',timingSolarBoundaryTime(row.endExclusiveUtc,zone));
   span.append(dateWindowText('span',l=>{
    const stems=row.present.map(stem=>longSolarStemLabel(stem,l)).join(l==='ja'?'・':', ');
    return ({
     en:' · Confirmed: '+confirmed+' ('+stems+') · Ruled out: '+excluded+' · Unresolved: '+unresolved,
     ko:' · 성립 '+confirmed+'개('+stems+') · 불성립 '+excluded+'개 · 미확인 '+unresolved+'개',
     ja:' · 成立 '+confirmed+'件（'+stems+'） · 不成立 '+excluded+'件 · 未確認 '+unresolved+'件',
    })[l];
   }));
   times.append(span);
  }
  item.append(times);list.append(item);
 }
 details.append(list);return details;
}

function renderConditionalPairPeriods(agreement,zone){
 const pairs=agreement.pairs.flatMap(pair=>{
  const runs=[];
  for(const row of pair.intervals){
   if(row.periodCases.length<2)continue;
   const cross=row.acrossCasePeriods;
   const key=JSON.stringify([row.periodCases.map(({dayStem,status,commonPeriods})=>[dayStem,status,commonPeriods]),cross]),last=runs.at(-1);
   const outcomes=new Set(row.periodCases.map(({status,commonPeriods})=>status+':'+commonPeriods.join(',')));
   if(cross?.status!=='shared'&&
      (outcomes.size<2||!row.periodCases.some(x=>x.status==='same-period')))continue;
   if(last?.endExclusiveUtc===row.startUtc&&last.key===key)last.endExclusiveUtc=row.endExclusiveUtc;
   else runs.push({...row,key});
  }
  return runs.length?[{...pair,runs}]:[];
 });
 if(!pairs.length)return null;
 const labels={
  en:{title:'Do both factors come from the same period?',note:'Both factors were found in each case shown. The periods that support them can differ by birth case.',
   'same-period':'Same period: ','different-periods-only':'Different periods only','period-unresolved':'A common period could not be verified'},
  ko:{title:'두 단서가 같은 운에서 나오나요?',note:'아래의 명식 후보에서는 두 단서가 모두 확인됐습니다. 다만 어느 운에서 나오는지는 후보마다 다를 수 있습니다.',
   'same-period':'같은 운: ','different-periods-only':'서로 다른 운에서만 확인','period-unresolved':'같은 운에서 나오는지는 미확인'},
  ja:{title:'二つの手がかりは同じ運から出ていますか？',note:'以下の命式候補には二つの手がかりがともにありますが、根拠となる運は候補によって異なることがあります。',
   'same-period':'同じ運：','different-periods-only':'別々の運でのみ確認','period-unresolved':'同じ運から出ているかは未確認'},
 };
 const details=node('details',null,'tg-trace');details.dataset.conditionalPairPeriods='';
 details.append(dateWindowText('summary',l=>labels[l].title),dateWindowText('p',l=>labels[l].note,'marker-lens'));
 const list=node('ul');
 for(const pair of pairs){
  const item=node('li');item.dataset.conditionalPeriodPair=pair.focusId+':'+pair.checkId;
  item.append(dateWindowText('strong',l=>[pair.focusId,pair.checkId].map(id=>
   longConditionalSolarCopy[l].names[id]??lifeQuestionFactorNames[id]).join(' / ')));
  const times=node('ul');
  for(const row of pair.runs){
   const span=node('li');span.dataset.conditionalPairPeriodInterval='';
   span.append(timingSolarBoundaryTime(row.startUtc,zone),' → ',timingSolarBoundaryTime(row.endExclusiveUtc,zone));
   const cross=row.acrossCasePeriods;
   if(cross){
    const summary=dateWindowText('p',l=>{
     const periodNames=levels=>new Intl.ListFormat(l,{type:'conjunction'}).format(levels.map(level=>nativeTimingLevel[l][level]));
     const shared=periodNames(cross.shared),unchecked=periodNames(cross.unchecked);
     const messages={
      en:{shared:'Both factors appear in every birth case in: '+shared+'.',
       none:'No single period supplies both factors in every birth case.',
       unresolved:'A shared period cannot be confirmed yet.',
       extra:' Still unchecked across cases: '+unchecked+'.'},
      ko:{shared:'모든 명식 후보에서 두 단서가 함께 나오는 운: '+shared+'.',
       none:'모든 명식 후보에서 두 단서가 함께 나오는 운은 없습니다.',
       unresolved:'모든 명식 후보에 공통으로 적용되는 운은 아직 확인할 수 없습니다.',
       extra:' 모든 후보에 공통인지 확인하지 못한 운: '+unchecked+'.'},
      ja:{shared:'全候補で二つの手がかりがそろう運：'+shared+'。',
       none:'全候補で二つの手がかりがそろう運はありません。',
       unresolved:'全候補に共通する運があるかは、まだ確認できません。',
       extra:' 全候補に共通するか未確認の運：'+unchecked+'。'},
     }[l];
     return messages[cross.status]+(cross.unchecked.length?messages.extra:'');
    },'marker-lens');
    summary.dataset.conditionalAcrossCasePeriods=cross.status;
    summary.dataset.sharedPeriods=cross.shared.join(',');
    summary.dataset.uncheckedPeriods=cross.unchecked.join(',');
    span.append(summary);
   }
   const cases=node('ul');
   for(const {dayStem,status,commonPeriods} of row.periodCases){
    const role=dateWindowText('li',l=>longSolarStemLabel(dayStem,l)+(l==='ja'?'：':': ')+labels[l][status]+
     commonPeriods.map(level=>nativeTimingLevel[l][level]).join(l==='ja'?'・':', '));
    role.dataset.conditionalPairPeriodStem=dayStem;role.dataset.sourceState=status;role.dataset.commonPeriods=commonPeriods.join(',');
    cases.append(role);
   }
   span.append(cases);times.append(span);
  }
  item.append(times);list.append(item);
 }
 details.append(list);return details;
}

function renderConditionalPairDayBasis(agreement,zone){
 const pairs=agreement.pairs.flatMap(pair=>{
  const runs=[];
  for(const row of pair.intervals){
   if(!row.dayBasis.some(x=>x.status.endsWith('needs-day')||x.status==='both-need-day'))continue;
   const key=JSON.stringify(row.dayBasis),last=runs.at(-1);
   if(last?.endExclusiveUtc===row.startUtc&&last.key===key)last.endExclusiveUtc=row.endExclusiveUtc;
   else runs.push({...row,key});
  }
  return runs.length?[{...pair,runs}]:[];
 });
 if(!pairs.length)return null;
 const copy={
  en:{title:'Which factors need Ilun?',note:'For each birth case where both factors were found, check whether Seun and Wolun already show them. Daeun is not included.',
   'without-day':'Both are found without Ilun','focus-needs-day':n=>n+' needs Ilun','check-needs-day':n=>n+' needs Ilun',
   'both-need-day':'Both factors need Ilun','unverified':'Seun or Wolun evidence is still unchecked'},
  ko:{title:'어느 단서에 일운이 필요한가요?',note:'두 단서가 함께 나타난 각 명식에서 세운과 월운만으로도 확인되는지 살폈습니다. 대운은 포함하지 않습니다.',
   'without-day':'세운·월운만으로 두 단서 모두 확인','focus-needs-day':n=>n+' 단서에 일운이 필요','check-needs-day':n=>n+' 단서에 일운이 필요',
   'both-need-day':'두 단서 모두 일운이 필요','unverified':'세운·월운의 일부 근거가 미확인'},
  ja:{title:'どの手がかりに日運が必要ですか？',note:'二つの手がかりがそろった命式ごとに、年運と月運だけで確認できるかを比べます。大運は含みません。',
   'without-day':'年運と月運だけで両方を確認','focus-needs-day':n=>n+'の手がかりには日運が必要','check-needs-day':n=>n+'の手がかりには日運が必要',
   'both-need-day':'両方の手がかりに日運が必要','unverified':'年運または月運の根拠が未確認'},
 };
 const label=(id,l)=>longConditionalSolarCopy[l].names[id]??lifeQuestionFactorNames[id];
 const details=node('details',null,'tg-trace');details.dataset.conditionalPairDayBasis='';
 details.append(dateWindowText('summary',l=>copy[l].title),dateWindowText('p',l=>copy[l].note,'marker-lens'));
 const guide=dateWindowText('a',l=>({en:'See the worked Ilun example',ko:'일운 근거 예제 보기',ja:'日運の根拠を確かめる例題'})[l],'theory-link');
 guide.href='ilun.html#conditional-ilun-witness';details.append(guide);
 const list=node('ul');
 for(const {focusId,checkId,runs} of pairs){
  const item=node('li');item.dataset.conditionalDayBasisPair=focusId+':'+checkId;
  item.append(dateWindowText('strong',l=>[focusId,checkId].map(id=>label(id,l)).join(' / ')));
  const times=node('ol');
  for(const row of runs){
   const line=node('li');line.dataset.conditionalDayBasisInterval='';
   line.append(timingSolarBoundaryTime(row.startUtc,zone),' → ',timingSolarBoundaryTime(row.endExclusiveUtc,zone));
   const cases=node('ul');
   for(const {dayStem,status,witnesses=[]} of row.dayBasis){
    const evidence=dateWindowText('li',l=>{
     const words=copy[l][status],id=status==='focus-needs-day'?focusId:checkId;
     return longSolarStemLabel(dayStem,l)+(l==='ja'?'：':': ')+(typeof words==='function'?words(label(id,l)):words);
    });
    evidence.dataset.conditionalDayBasisStem=dayStem;evidence.dataset.scopeStatus=status;
    if(witnesses.length){
     const sources=node('ul');
     for(const {factorId,slot,role} of witnesses){
      const witness=dateWindowText('li',l=>label(factorId,l)+(l==='ja'?'：':': ')+
       longConditionalSolarCopy[l][slot]+' · '+longSolarRoleLabel(role,l));
      witness.dataset.conditionalIlunWitness=factorId;witness.dataset.slot=slot;
      witness.dataset.role=role.id;witness.dataset.stem=role.stem;sources.append(witness);
     }
     evidence.append(sources);
    }
    cases.append(evidence);
   }
   line.append(cases);times.append(line);
  }
  item.append(times);list.append(item);
 }
 details.append(list);return details;
}

function renderConditionalFactorPairs(agreement,zone){
 const pairs=agreement.pairs.filter(pair=>pair.totals.split);
 if(!pairs.length)return null;
 const details=node('details',null,'tg-trace');details.dataset.conditionalSplitFactors='';
 details.append(dateWindowText('summary',l=>({
  en:'Factors found in separate birth cases',
  ko:'서로 다른 명식 후보에서 나타난 단서',
  ja:'別々の命式候補で見つかった手がかり',
 })[l]));
 details.append(dateWindowText('p',l=>({
  en:'In the intervals below, both factors appear at the same time, but no single birth case supports both.',
  ko:'아래 시간대에는 두 단서가 같은 시간에 나타나지만, 두 가지가 함께 확인되는 명식 후보는 없습니다.',
  ja:'以下の時間帯では二つの手がかりが同時に現れますが、両方を満たす命式候補はありません。',
 })[l]));
 const list=node('ul');
 for(const pair of pairs){
  const item=node('li');item.dataset.conditionalSplitPair=pair.focusId+':'+pair.checkId;
  item.dataset.elapsedMs=String(pair.totals.split);
  item.append(dateWindowText('strong',l=>{
   const label=id=>longConditionalSolarCopy[l].names[id]??lifeQuestionFactorNames[id];
   return label(pair.focusId)+' / '+label(pair.checkId);
  }));
  const times=node('ul');
  const runs=[];
  for(const row of pair.intervals.filter(x=>x.status==='split')){
   const previous=runs.at(-1);
   if(previous?.endExclusiveUtc===row.startUtc&&
      ['focusCases','checkCases'].every(key=>previous[key].join(',')===row[key].join(','))){
    previous.endExclusiveUtc=row.endExclusiveUtc;
   }else runs.push({...row});
  }
  for(const row of runs){
   const span=node('li');
   span.append(timingSolarBoundaryTime(row.startUtc,zone),' → ',timingSolarBoundaryTime(row.endExclusiveUtc,zone));
   span.append(dateWindowText('span',l=>{
    const labels=[row.focusCases,row.checkCases].map(cases=>cases.map(stem=>longSolarStemLabel(stem,l)).join(l==='ja'?'・':', '));
    return ' · '+labels.join(' / ');
   }));
   times.append(span);
  }
  item.append(times);list.append(item);
 }
 details.append(list);return details;
}

const localizedLongSolarPanels=new WeakMap();
function renderLongConditionalQuestionEvidence(view,id,zone){
 const agreement=conditionalLifeQuestionAgreement(view.alternatives,id,{scope:'year-month'});
 if(!agreement)return null;
 const panel=node('section',null,'hidden-card');panel.dataset.conditionalLongSolarEvidence=id;
 const redraw=()=>{
  const locale=relationshipScaleLocale(get('timing-locale')?.value);
  const copy=longConditionalSolarCopy[locale],factorName=id=>copy.names[id]??lifeQuestionFactorNames[id]??id;
  const wasOpen=panel.querySelector(':scope > details')?.open??false;
  const oldBranches=new Map([...panel.querySelectorAll('[data-conditional-long-solar-stem]')].map(group=>[
   group.dataset.conditionalLongSolarStem,branchOverlapState.get(group.querySelector('[data-question-branch-overlap]'))?.snapshot(),
  ]));
  panel.lang=locale;panel.replaceChildren(node('h5',copy.heading),node('p',copy.note,'marker-lens'));
  const details=node('details',null,'tg-trace');details.open=wasOpen;details.append(node('summary',copy.show));
  const list=node('ul');
  for(const factor of agreement.factors.filter(x=>x.allMs||x.someMs||x.unresolvedMs)){
   const line=node('li',factorName(factor.id)+': ');
   line.dataset.conditionalLongSolarFactor=factor.id;line.dataset.allMs=String(factor.allMs);
   line.dataset.someMs=String(factor.someMs);line.dataset.unresolvedMs=String(factor.unresolvedMs);
   const text=[[factor.allMs,copy.all],[factor.someMs,copy.some],[factor.unresolvedMs,copy.unknown]]
    .filter(([ms])=>ms).map(([ms,label])=>label+' ('+relationshipScaleDuration(ms,locale)+')');
   line.append(text.join('; '));
   const origins=renderConditionalOriginAgreement(factor,zone);if(origins)line.append(origins);
   list.append(line);
  }
  details.append(list.childElementCount?list:node('p',copy.none,'marker-lens'));
  const split=renderConditionalFactorPairs(agreement,zone);if(split)details.append(split);
  const joint=renderConditionalJointCases(agreement,zone);if(joint)details.append(joint);
  const pairPeriods=renderConditionalPairPeriods(agreement,zone);if(pairPeriods)details.append(pairPeriods);
  for(const option of view.alternatives){
   const report=option.questions.find(row=>row.id===id);
   if(!report)continue;
   const group=node('section');group.dataset.conditionalLongSolarStem=option.dayStem;
   group.append(node('h6',copy.case+' '+longSolarStemLabel(option.dayStem,locale)));
   const values=node('ul');
   for(const row of report.factors){
    const item=node('li',factorName(row.id)+': ');
    item.dataset.factor=row.id;item.dataset.elapsedMs=String(row.elapsedMs);
    const link=node('a',longSolarRoleLabel(row.role,locale),'theory-link');link.href='ten-gods.html#'+row.role.id;
    const layers=row.origins.map(level=>level==='seun'?copy.year:copy.month).join(', ');
    item.append(link,' · '+layers+' · '+relationshipScaleDuration(row.elapsedMs,locale));
    if(row.originIntervals?.length){
     const source=node('details');source.dataset.conditionalLongSolarOrigins='';
     source.append(node('summary',copy.role+' (UTC)'));
     const list=node('ul');
     for(const span of row.originIntervals){
      const line=node('li');line.dataset.elapsedMs=String(span.elapsedMs);
      for(const [index,utc] of [span.startUtc,span.endExclusiveUtc].entries()){
       if(index)line.append(' → ');
       const stamp=node('time',utc);stamp.dateTime=utc;line.append(stamp);
      }
      line.append(' · '+span.origins.map(({level,slot})=>(level==='seun'?copy.year:copy.month)+' / '+(slot==='visible'?copy.visible:copy.principal)).join('; '));
      list.append(line);
     }
     source.append(list);item.append(source);
    }
    values.append(item);
   }
   group.append(values.childElementCount?values:node('p',copy.none,'marker-lens'));
   const handoffs=renderQuestionRoleHandoffs(report,zone);if(handoffs)group.append(handoffs);
   const sources=renderQuestionSourceHandoffs(report,zone);if(sources)group.append(sources);
   const retained=renderQuestionRetainedSourceChanges(report,zone);if(retained)group.append(retained);
   const branchOverlap=renderQuestionBranchOverlap({...report,scope:'solar-only'});
   if(branchOverlap){group.append(branchOverlap);restoreBranchOverlap(branchOverlap,oldBranches.get(option.dayStem));}
   details.append(group);
  }
  panel.append(details);
 };
 localizedLongSolarPanels.set(panel,redraw);redraw();
 return panel;
}



function renderConditionalQuestionEvidence(view,id,zone){
 if(view?.scope==='solar-only')return renderLongConditionalQuestionEvidence(view,id,zone);
 if(!view?.alternatives?.length)return null;
 const panel=node('section',null,'hidden-card');panel.dataset.conditionalQuestionEvidence=id;
 panel.append(node('h5','Read this question for each possible birth Day Stem'),
  node('p','Each reading holds the same observation clocks fixed and shows only its own role evidence. Birth time was not inferred and the decade is not included.','marker-lens'));
 const agreement=conditionalLifeQuestionAgreement(view.alternatives,id);
 if(agreement){
  const section=node('section');section.dataset.conditionalQuestionAgreement=id;
  section.append(node('h6','What the possible birth charts agree on'),
   node('p','This compares checked annual, monthly and daily evidence only. A shared factor can have different sources; it does not settle the birth time.','marker-lens'));
  const list=node('ul');
  for(const factor of agreement.factors.filter(x=>x.allMs||x.someMs)){
   const item=node('li');
   item.append(dateWindowText('span',l=>{
    const f=longConditionalSolarCopy[l].names[factor.id]??lifeQuestionFactorNames[factor.id];
    const labels={
     en:['verified in every case','verified only in some cases','unresolved within these three periods'],
     ko:['모든 후보에서 확인','일부 후보에서 확인','세 운에서 미확정'],
     ja:['すべての候補で確認','一部の候補で確認','三つの運で未確認'],
    }[l];
    const values=[factor.allMs,factor.someMs,factor.unresolvedMs].flatMap((ms,i)=>ms?[dateElapsedCaption(ms,l)+' '+labels[i]]:[]);
    return f+': '+values.join('; ')+(l==='ja'?'。':'.');
   }));
   const origins=renderConditionalOriginAgreement(factor,zone);if(origins)item.append(origins);
   item.dataset.conditionalAgreementFactor=factor.id;
   item.dataset.allMs=String(factor.allMs);item.dataset.someMs=String(factor.someMs);item.dataset.unresolvedMs=String(factor.unresolvedMs);
   list.append(item);
  }
  if(list.childElementCount){
   const split=renderConditionalFactorPairs(agreement,zone);if(split)section.append(split);
   const joint=renderConditionalJointCases(agreement,zone);if(joint)section.append(joint);
   const pairPeriods=renderConditionalPairPeriods(agreement,zone);if(pairPeriods)section.append(pairPeriods);
   const dayBasis=renderConditionalPairDayBasis(agreement,zone);if(dayBasis)section.append(dayBasis);
   const guide=node('a','Work through a daily change with two birth cases','theory-link');guide.href='ilun.html#conditional-ilun-agreement';
   const note=node('p');note.append(guide);section.append(list,note);panel.append(section);
  }
 }
 for(const option of view.alternatives){
  const report=option.questions.find(row=>row.id===id);
  const details=report?renderOccupiedQuestionEvidence({...report,scope:view.scope,...(view.held?{held:true}:{})},zone):null;
  if(!details)continue;
  const stem=node('section');stem.dataset.conditionalQuestionStem=option.dayStem;
  stem.append(node('h6','If the birth Day Stem is '+option.dayStem),details);panel.append(stem);
 }
 return panel.childElementCount>2?panel:null;
}

const careerReadingCopy={
 en:{heading:'A work transition: read the birth chart, then the timing',
  focus:['Birth chart','Longer background · Daeun, Seun and Wolun','Near-term movement · Ilun'],
  prompt:{'support-and-caution':'There is support for a transition and a separate constraint to address. Read both before treating the timing as an opening.',
   'support-only-seen':'The checked evidence points to support for a transition. It does not settle how the change will turn out.',
   'caution-only-seen':'The checked evidence raises a constraint first. Identify what the change would require before treating a quiet day as an answer.',
   'no-focused-evidence':'No factor for this question was present in the checked slots.','not-established':'There is not enough checked evidence for this part of the reading.'},
  lanes:['Support to build on','Conditions to check'],limit:'Some sources are not confirmed; their absence from this reading is not evidence against a change.',
  why:'See how the natal and timing evidence connect',when:'What changed between the observations?',comparisonLimit:'Only the same natal basis can be used for the comparison.',
  connections:['same role as in the birth chart','related theme but a different natal role','seen in timing, not in the checked birth chart','birth-chart precedent unconfirmed'],
  change:{'retained-source':'same timing source','changed-sources':'which period or role supplies it changed','no-longer-seen':'no longer seen in the checked periods',
   'after-unconfirmed':'not established at the later observation','newly-seen':'appears in the later checked periods','before-unconfirmed':'earlier status was not established','not-seen':'not seen at either observation','unresolved':'not established at either observation'}},
 ko:{heading:'직업 변화: 원국에서 운의 흐름까지',
  focus:['원국에서 보이는 바탕','긴 흐름: 대운·세운·월운','당장의 변화: 일운'],
  prompt:{'support-and-caution':'변화를 도울 근거와 먼저 살펴야 할 조건이 함께 보입니다. 어느 한쪽만 보고 기회라고 단정하지 않습니다.',
   'support-only-seen':'확인한 범위에서는 변화를 도울 근거가 보입니다. 변화의 결과까지 알 수 있는 것은 아닙니다.',
   'caution-only-seen':'확인한 범위에서는 먼저 살펴야 할 조건이 보입니다. 하루의 흐름만으로 결정하지 말고 무엇이 필요한지 짚어보세요.',
   'no-focused-evidence':'확인한 자리에서는 이 질문에 해당하는 근거가 없었습니다.','not-established':'이 부분은 근거가 충분하지 않아 판단을 보류합니다.'},
  lanes:['살려볼 강점','먼저 확인할 조건'],limit:'확인하지 못한 근거가 있습니다. 이 풀이에 나오지 않았다고 해서 변화에 불리하다는 뜻은 아닙니다.',
  why:'원국과 운의 근거가 어떻게 이어지는지 보기',when:'두 시점 사이에 무엇이 달라졌나',comparisonLimit:'같은 원국의 근거를 확인할 수 있을 때만 비교합니다.',
  connections:['원국에 같은 십성이 있음','주제는 같지만 원국의 십성은 다름','운에서 확인됐고 확인한 원국에는 없음','원국에서 같은 근거가 있는지는 미확인'],
  change:{'retained-source':'근거가 된 운과 십성이 같음','changed-sources':'근거가 된 운이나 십성이 달라짐','no-longer-seen':'둘째 시점에서 더는 확인되지 않음',
   'after-unconfirmed':'둘째 시점의 근거는 미확인','newly-seen':'둘째 시점에서 새로 확인됨','before-unconfirmed':'첫 시점에 있었는지는 미확인','not-seen':'두 시점에서 확인되지 않음','unresolved':'두 시점 모두 확인할 근거가 부족함'}},
 ja:{heading:'仕事の転機：命式を起点に運の流れを読む',
  focus:['命式の土台','長い流れ：大運・年運・月運','目先の変化：日運'],
  prompt:{'support-and-caution':'変化を後押しする根拠と、先に確かめたい条件が両方あります。片方だけで好機とは判断しません。',
   'support-only-seen':'確認できた範囲では、変化を後押しする根拠があります。結果まで分かるわけではありません。',
   'caution-only-seen':'確認できた範囲では、まず確かめたい条件があります。一日の流れで決めず、何が必要かを見てみましょう。',
   'no-focused-evidence':'確認した位置には、この問いに該当する根拠がありませんでした。','not-established':'確認できる根拠が足りないため、ここでの判断は保留します。'},
  lanes:['生かせる点','先に確かめたい条件'],limit:'未確認の根拠があります。この読み方に現れないことを、不利の根拠にはしません。',
  why:'命式と運をつなぐ根拠を見る',when:'二つの時点で変わったこと',comparisonLimit:'同じ命式の根拠を使える場合に限り比較します。',
  connections:['命式に同じ通変星がある','テーマは共通しても命式の通変星は異なる','運には現れ、確認済みの命式にはない','命式にも同じ根拠があるかは未確認'],
  change:{'retained-source':'根拠となる運と通変星は同じ','changed-sources':'根拠となる運や通変星が変化','no-longer-seen':'二つ目の時点では確認されない',
   'after-unconfirmed':'二つ目の時点は未確認','newly-seen':'二つ目の時点で新たに確認','before-unconfirmed':'一つ目の時点は未確認','not-seen':'どちらの時点にも該当なし','unresolved':'両時点とも根拠が不足'}},
};

const careerThreadCopy={
 en:{title:'How the signals fit together',echo:(name,periods)=>name+': the same Ten God appears in the birth chart and '+periods+'.',
  daily:name=>name+': seen today, but not in the checked longer periods.',
  uncertain:name=>name+': seen today; the longer-period basis is not fully checked.',
  mixed:(level,support,caution)=>'At the same '+level+' observation, consider '+support+' alongside '+caution+'. One does not cancel the other.'},
 ko:{title:'함께 읽어야 할 근거',echo:(name,periods)=>name+': 원국에서 확인한 것과 같은 십성이 '+periods+'에서도 나타납니다.',
  daily:name=>name+': 일운에서 보이지만 확인한 긴 흐름에는 나타나지 않습니다.',
  uncertain:name=>name+': 일운에서 보입니다. 긴 흐름에도 있는지는 아직 모두 확인하지 못했습니다.',
  mixed:(level,support,caution)=>'같은 시점의 '+level+'에서 '+support+'와 함께 '+caution+'도 살펴야 합니다. 한쪽이 다른 쪽을 없애지 않습니다.'},
 ja:{title:'根拠をつなげて読む',echo:(name,periods)=>name+'：命式で確認したものと同じ通変星が'+periods+'にも現れます。',
  daily:name=>name+'：日運には現れますが、確認できた長い流れには見られません。',
  uncertain:name=>name+'：日運には現れています。長い流れにも現れるかは未確認です。',
  mixed:(level,support,caution)=>'同じ時点の'+level+'では、'+support+'と合わせて'+caution+'も確認します。片方がもう片方を打ち消すわけではありません。'},
};
const careerTimelineCopy={
 en:{title:'When the longer and daily signals pull in different directions',
  note:'Each row describes an interval checked between your two observations. Daily evidence does not cancel what the longer periods show.',
  missing:'There is no verified continuous daily timeline between these observations. The two observations can still be read separately.',
  leads:['Longer-term support with a daily caution','Daily support with a longer-term caution'],
  states:{observed:'Both confirmed',ruledOut:'Did not coincide',unresolved:'Could not verify the overlap'},
  reason:'Check the intervals and sources',source:['Support','Caution'],none:'No matching source was confirmed.',
  withheld:'Some sources are unconfirmed.',until:' to before ',natal:'Same role also checked in the birth chart'},
 ko:{title:'긴 흐름과 일운이 엇갈리는 때',
  note:'두 조회 시점 사이에서 실제로 확인한 구간만 표시합니다. 일운에서 다른 근거가 보여도 긴 흐름의 근거가 사라지는 것은 아닙니다.',
  missing:'두 시점 사이의 일운을 끊김 없이 확인하지 못했습니다. 각 시점의 해석은 따로 볼 수 있습니다.',
  leads:['긴 흐름은 뒷받침하지만 일운에서 주의할 점이 있는 때','일운은 뒷받침하지만 긴 흐름에서 확인할 조건이 있는 때'],
  states:{observed:'두 근거가 함께 확인됨',ruledOut:'두 근거가 겹치지 않음',unresolved:'두 근거가 겹쳤는지 미확인'},
  reason:'시간대와 근거 확인',source:['뒷받침하는 근거','살펴볼 조건'],none:'확인된 근거가 없습니다.',
  withheld:'확인하지 못한 근거가 있습니다.',until:'부터 다음 시각 직전까지: ',natal:'원국에서도 같은 십성 확인'},
 ja:{title:'長い流れと日運が異なる方向を示すとき',
  note:'二つの時点の間で、連続して確認できた区間だけを表示します。日運の根拠が長い流れを打ち消すわけではありません。',
  missing:'二つの時点の間の日運を連続して確認できません。各時点の読み方は個別に確認できます。',
  leads:['長い流れの後押しと日運の確認点','日運の後押しと長い流れの確認点'],
  states:{observed:'両方を確認',ruledOut:'同時には成立しない',unresolved:'重なるかは未確認'},
  reason:'時間帯と根拠を確認',source:['後押しする根拠','確認したい条件'],none:'該当を確認できた根拠はありません。',
  withheld:'未確認の根拠があります。',until:'から次の時刻の直前まで：',natal:'命式にも同じ通変星を確認'},
};

const careerSlotChangeCopy={
 en:{visible:'visible stem',principal:'main hidden stem',label:(level,slot)=>level+' '+slot,
  appeared:'this factor is present here at the later observation, but not earlier.',ended:'this factor is no longer present here at the later observation.',
  'earlier-unchecked':'it is present here later, but this slot could not be checked earlier.',
  'later-unchecked':'it is present here earlier, but this slot could not be checked later.'},
 ko:{visible:'천간',principal:'지장간 본기',label:(level,slot)=>level+' '+slot,
  appeared:'첫 시점에는 없었고 둘째 시점에는 확인됩니다.',ended:'둘째 시점에 이 근거가 더는 나타나지 않습니다.',
  'earlier-unchecked':'둘째 시점에 이 근거가 보이지만 첫 시점의 같은 자리는 확인하지 못했습니다.',
  'later-unchecked':'첫 시점에 이 근거가 보이지만 둘째 시점의 같은 자리는 확인하지 못했습니다.'},
 ja:{visible:'天干',principal:'蔵干の本気',label:(level,slot)=>level+'の'+slot,
  appeared:'一つ目の時点にはなく、二つ目の時点でこの位置に確認できます。',ended:'二つ目の時点では、この位置に根拠が見られなくなりました。',
  'earlier-unchecked':'二つ目の時点に根拠はありますが、一つ目の時点の同じ位置は未確認です。',
  'later-unchecked':'一つ目の時点に根拠はありますが、二つ目の時点の同じ位置は未確認です。'},
};

const integratedTimelineCoverage={
 en:{title:'Periods not fully checked',time:(scope,duration)=>scope+': '+duration,
  note:'Both cues may still be confirmed when their sources are present. An unchecked period is not an absent cue.'},
 ko:{title:'확인하지 못한 근거가 있는 시간대',time:(scope,duration)=>scope+': '+duration,
  note:'다른 운에서 두 근거가 확인되면 함께 표시합니다. 확인하지 못한 운을 해당 없음으로 세지 않습니다.'},
 ja:{title:'確認しきれなかった運の時間帯',time:(scope,duration)=>scope+'：'+duration,
  note:'ほかの運で二つの根拠が確認できれば両方を表示します。未確認の運を「該当なし」には数えません。'},
};
function renderRecurringRootContacts(roots){
 const changed=roots.flatMap(root=>root.pairs.filter(x=>
   ['different-structural-rules','same-rule-different-branch'].includes(x.status)||
   x.status==='unconfirmed'&&Boolean(x.background.rules?.length||x.short.rules?.length)).map(pair=>({root,pair})));
 if(!changed.length)return null;
 const copy={
  en:{title:'How each period meets the same natal root',common:'In both periods',before:'Longer period only',after:'Daily period only',known:'Checked matches',missing:'The other period branch is unconfirmed.'},
  ko:{title:'같은 통근 자리에 각 운이 맺는 관계',common:'두 운에 공통',before:'긴 흐름에만 해당',after:'일운에만 해당',known:'확인한 관계',missing:'다른 운의 지지는 확인하지 못했습니다.'},
  ja:{title:'同じ通根の位置と、それぞれの運の関係',common:'両方の運に共通',before:'長い流れのみ',after:'日運のみ',known:'確認できた関係',missing:'もう一方の運の地支は未確認です。'},
 };
 const t=(tag,fn)=>dateWindowText(tag,l=>fn(copy[l],l));
 const list=node('ul');list.dataset.recurringRootContacts='';
 for(const {root,pair} of changed){
  const item=node('li');
  item.dataset.recurringRootContact=[root.position,pair.background.level,pair.short.level].join(':');
  item.dataset.rootContactStatus=pair.status;
  const sign=(x,l)=>nativeTimingLevel[l][x.level]+(x.branch?' '+resultSign(x.branch,'branch',l):'');
  item.append(t('p',(_,l)=>resultPosition(root.position,l)+' '+resultSign(root.branch,'branch',l)+' · '+
   sign(pair.background,l)+' / '+sign(pair.short,l)));
  const rows=node('ul');
  const groups=pair.status==='unconfirmed'
   ?[['known',[...(pair.background.rules??[]),...(pair.short.rules??[])]]]
   :[['common',pair.inBoth],['before',pair.backgroundOnly],['after',pair.dailyOnly]];
  for(const [kind,rules] of groups){
   if(!rules.length)continue;
   const line=node('li');line.dataset.rootContactRuleScope=kind;
   line.append(t('span',(c,l)=>c[kind]+(l==='ja'?'：':': ')));
   for(const [i,rule] of rules.entries()){
    if(i)line.append(t('span',(_,l)=>l==='ja'?'、':', '));
    line.append(pairedDateRuleLink(rule));
   }
   rows.append(line);
  }
  if(pair.status==='unconfirmed')rows.append(t('li',c=>c.missing));
  item.append(rows);list.append(item);
 }
 const card=node('details',null,'tg-trace');
 card.append(t('summary',c=>c.title),list);
 return card;
}

function recurringRootGroupRule(rule){
 const link=dateWindowText('a',l=>l==='en'?rule.label:chartRelationNames[rule.id][l==='ko'?0:1],'theory-link');
 link.href='natal-interactions.html#'+rule.id;return link;
}
function renderPairedRootGroupEvidence(frame){
 if(!frame?.pairings?.length)return null;
 const copy={
  en:{title:'When grouping and punishment coexist',needed:'Needed within the periods checked',options:'Alternative sets that can form both',or:' or ',and:' + ',scope:{both:'both patterns',grouping:'the grouping only',tension:'the punishment only'},same:'Confirmed root in common',different:'Different confirmed natal roots',
   basis:{'shared-source-in-every-route':'Both patterns draw on the same period in every verified combination.',
    'shared-source-in-some-routes':'The two patterns can draw on the same period, but they do not have to.',
    'distinct-checked-sources':'Each pattern draws on a different set of verified periods.'}},
  ko:{title:'삼합·방합과 삼형이 함께 성립할 때',needed:'확인한 운 중 꼭 필요한 것',options:'두 관계가 함께 성립하는 데 필요한 운의 조합',or:' 또는 ',and:' + ',scope:{both:'두 관계 모두',grouping:'삼합·방합만',tension:'삼형만'},same:'공통으로 확인된 통근 자리',different:'확인된 통근 자리가 서로 다릅니다',
   basis:{'shared-source-in-every-route':'확인한 경로에서는 두 관계가 같은 운의 지지를 함께 씁니다.',
    'shared-source-in-some-routes':'같은 운의 지지를 함께 쓰는 경로와 따로 쓰는 경로가 모두 있습니다.',
    'distinct-checked-sources':'확인한 경로에서 두 관계를 이루는 운의 지지가 서로 다릅니다.'}},
  ja:{title:'三合・方合と三刑が同時に成立するとき',needed:'確認した中で欠かせない運',options:'二つの関係が同時に成立する別の組み合わせ',or:' または ',and:' ＋ ',scope:{both:'両方の関係',grouping:'三合・方合のみ',tension:'三刑のみ'},same:'共通して確認できた通根の位置',different:'確認できた通根の位置はそれぞれ異なります',
   basis:{'shared-source-in-every-route':'確認できたどの経路の組み合わせでも、同じ運の地支を使います。',
    'shared-source-in-some-routes':'同じ運の地支を使う組み合わせも、使わない組み合わせもあります。',
    'distinct-checked-sources':'確認できた経路では、二つの関係を成り立たせる運の地支が異なります。'}},
 };
 const t=(tag,fn)=>dateWindowText(tag,l=>fn(copy[l],l));
 const panel=node('div',null,'marker-lens');panel.dataset.pairedRecurringRootGroups='';
 panel.append(t('p',c=>c.title));
 const rows=node('ul');
 for(const pair of frame.pairings){
  const line=node('li');line.dataset.groupCoexistence=pair.grouping.id+'/'+pair.tension.id;
  line.dataset.groupCoexistenceBasis=pair.jointBasis;
  line.dataset.sharedGroupRoots=pair.sharedRoots.map(x=>x.position).join(' ');
  line.append(recurringRootGroupRule(pair.grouping),' · ',recurringRootGroupRule(pair.tension),
   t('p',(c,l)=>pair.sharedRoots.length?c.same+': '+pair.sharedRoots.map(x=>resultPosition(x.position,l)+' '+resultSign(x.branch,'branch',l)).join(' · '):c.different),
   t('p',c=>c.basis[pair.jointBasis]));
  if(pair.sharedSources.length){
   const sources=t('p',(_,l)=>pair.sharedSources.map(x=>nativeTimingLevel[l][x.level]+' '+resultSign(x.sign,'branch',l)).join(' · '));
   sources.dataset.sharedGroupSources=pair.sharedSources.map(x=>x.level+':'+x.sign).join(' ');
   line.append(sources);
  }
  const requirements=pair.periodRequirements;
  if(requirements?.needed.length){
   const necessary=t('p',(c,l)=>c.needed+(l==='ja'?'：':': ')+requirements.needed.map(({level,scope})=>
    nativeTimingLevel[l][level]+' ('+c.scope[scope]+')').join(l==='ja'?'、':', '));
   necessary.dataset.groupNecessaryPeriods=requirements.needed.map(x=>x.level+':'+x.scope).join(' ');
   necessary.dataset.checkedPeriodScope=requirements.checkedLevels.join(' ');line.append(necessary);
  }
  if(requirements?.minimal.length>1){
   const choices=t('p',(c,l)=>c.options+(l==='ja'?'：':': ')+requirements.minimal.map(set=>
    set.map(level=>nativeTimingLevel[l][level]).join(c.and)).join(c.or));
   choices.dataset.groupMinimumPeriodOptions=requirements.minimal.map(set=>set.join('+')).join(' ');
   line.append(choices);
  }
  rows.append(line);
 }
 panel.append(rows);return panel;
}

function renderRecurringRootGroupRoutes(frame){
 if(!frame?.groups.length)return null;
 const copy={
  en:{title:'How the three branches come together',natal:'Birth chart',root:'exact root',checked:'Among the periods checked',missing:'The day’s role in the pattern is not confirmed',
   required:'the daily branch is needed',alternative:'the daily branch and a longer period can supply the same sign',notSource:'the longer periods form the pattern without the daily branch'},
  ko:{title:'세 지지가 모이는 경로',natal:'원국',root:'통근',checked:'확인한 운에서는',missing:'일운이 어떤 역할을 하는지는 확정할 수 없습니다',
   required:'일운 지지가 있어야 성립합니다',alternative:'일운과 더 긴 운이 같은 지지를 채울 수 있습니다',notSource:'일운 지지 없이도 더 긴 운에서 성립합니다'},
  ja:{title:'三つの地支がそろう根拠',natal:'命式',root:'通根',checked:'確認できた運の範囲では',missing:'日運がどう関わるかは未確定です',
   required:'日運の地支が必要です',alternative:'日運と長い流れのどちらからでも同じ地支を補えます',notSource:'日運の地支を使わず、長い流れだけで成立します'},
 };
 const t=(tag,fn)=>dateWindowText(tag,l=>fn(copy[l],l));
 const section=node('div',null,'marker-lens');section.dataset.recurringRootGroupRoutes='';
 section.append(t('p',c=>c.title));
 const list=node('ul');
 for(const entry of frame.groups){
  const row=node('li');
  row.dataset.recurringRootGroup=entry.rule.id;
  row.dataset.dailySupply=entry.dailySupply;
  row.dataset.rootPositions=entry.anchors.map(a=>a.position).join(' ');
  row.append(recurringRootGroupRule(entry.rule),t('span',(_,l)=>' · '+entry.rule.signs.map(sign=>resultSign(sign,'branch',l)).join('·')));
  const members=t('p',(c,l)=>c.natal+(l==='ja'?'：':': ')+entry.natalMembers.map(x=>
   resultPosition(x.position,l)+' '+resultSign(x.branch,'branch',l)+(x.exactRoot?' ('+c.root+')':'')).join(l==='ja'?'、':', '));
  members.dataset.groupNatalMembers=entry.natalMembers.map(x=>x.position+':'+x.branch).join(' ');
  row.append(members);
  row.append(t('p',(c,l)=>{
   if(entry.dailySupply==='unconfirmed')return c.missing;
   const state=entry.dailySupply==='not-a-source'?'notSource':entry.dailySupply;
   return c.checked+({en:', ',ko:' ',ja:'、'}[l])+c[state]+(l==='en'?'.':l==='ja'?'。':'');
  }));
  const routes=node('ul');
  for(const route of entry.routes){
   const line=t('li',(_,l)=>route.map(x=>nativeTimingLevel[l][x.level]+' '+resultSign(x.sign,'branch',l)).join(' + '));
   line.dataset.groupRouteLevels=route.map(x=>x.level).join(' ');routes.append(line);
  }
  row.append(routes);list.append(row);
 }
 section.append(list);return section;
}

function renderReadingRoleRecurrence(value,zone){
 const rows=value?.factors.filter(r=>r.totals.exact||r.totals['different-roles']||r.totals['different-with-unchecked']);
 if(!rows?.length)return null;
 const copy={
  en:{title:'Does the same Ten God recur in the daily reading?',note:'A theme can recur without the Ten God being the same. The longer periods and daily period are checked separately.',
   labels:{exact:'Same Ten God in the longer period and the day','different-roles':'Same theme, different Ten Gods','different-with-unchecked':'Different Ten Gods are visible; some periods are unchecked'},
   to:' until ',end:' (end time excluded)',root:'Exact hidden-stem root in the birth chart',both:'Longer periods',day:'Daily period'},
  ko:{title:'긴 흐름과 일운에서 같은 십성이 나타나는 때',note:'같은 주제가 이어져도 근거가 되는 십성은 다를 수 있습니다. 긴 흐름과 일운의 근거를 따로 비교합니다.',
   labels:{exact:'긴 흐름과 일운에 같은 십성','different-roles':'같은 주제, 다른 십성','different-with-unchecked':'다른 십성이 보이지만 일부 운은 미확인'},
   to:'부터 ',end:' 직전까지',root:'원국 지장간에 같은 천간으로 통근',both:'긴 흐름',day:'일운'},
  ja:{title:'長い流れと日運に同じ通変星が現れるとき',note:'同じテーマが続いても、根拠となる通変星は異なることがあります。長い流れと日運を分けて比べます。',
   labels:{exact:'長い流れと日運に同じ通変星','different-roles':'テーマは同じでも通変星は異なる','different-with-unchecked':'異なる通変星が見えるものの、一部の運は未確認'},
   to:'から',end:'の直前まで',root:'命式の蔵干に同じ天干で通根',both:'長い流れ',day:'日運'},
 };
 const t=(tag,fn,cls)=>dateWindowText(tag,l=>fn(copy[l],l),cls);
 const details=node('details',null,'tg-trace');details.dataset.readingRoleRecurrence='';
 details.append(t('summary',c=>c.title),t('p',c=>c.note,'marker-lens'));
 for(const info of rows){
  const group=node('section');group.dataset.roleRecurrenceFactor=info.factor;
  group.append(t('h6',(_,l)=>longConditionalSolarCopy[l].names[info.factor]??lifeQuestionFactorNames[info.factor]??info.factor));
  const matches=node('ul');
  for(const {status,startUtc,endExclusiveUtc,elapsedMs,shared,alternate} of info.intervals){
   if(!(shared.length||alternate.length))continue;
   const row=node('li');row.dataset.roleRecurrenceInterval=status;row.dataset.elapsedMs=String(elapsedMs);
   const text=node('p');
   text.append(timingSolarBoundaryTime(startUtc,zone),t('span',c=>c.to),timingSolarBoundaryTime(endExclusiveUtc,zone),
    t('span',c=>c.end),t('span',c=>' · '+c.labels[status]));
   row.append(text);
   const traces=node('ul');
   const scales=(origins,l)=>[...new Set(origins.map(o=>nativeTimingLevel[l][o.level]))].join(l==='ja'?'、':', ');
   for(const item of shared){
    const line=node('li');line.dataset.roleRecurrenceExact=item.roleId;
    line.append(relationshipObservationRoleLink(item.roleId),t('span',(c,l)=>' · '+scales(item.background,l)+' / '+scales(item.daily,l)));
    if(item.roots.length)line.append(t('span',c=>' · '+c.root));
    const paired=renderPairedRootGroupEvidence(item.rootGroups);if(paired)line.append(paired);
    const contacts=renderRecurringRootContacts(item.rootContacts??[]);if(contacts)line.append(contacts);
    const routes=renderRecurringRootGroupRoutes(item.rootGroups);if(routes)line.append(routes);
    traces.append(line);
   }
   for(const item of alternate){
    const line=node('li');line.dataset.roleRecurrenceAlternate=item.background.roleId+'/'+item.daily.roleId;
    line.append(t('span',c=>c.both+': '),relationshipObservationRoleLink(item.background.roleId),
     t('span',(_,l)=>' ('+scales(item.background.origins,l)+') · '),t('span',c=>c.day+': '),
     relationshipObservationRoleLink(item.daily.roleId));
    traces.append(line);
   }
   row.append(traces);matches.append(row);
  }
  group.append(matches);details.append(group);
 }
 return details;
}

function renderCareerTimeline(timeline,zone){
 if(!timeline)return null;
 const block=node('section',null,'hidden-card');block.dataset.careerTimeline=timeline.status;block.dataset.questionTimeline=timeline.id;
 const text=(tag,fn,cls)=>dateWindowText(tag,l=>fn(careerTimelineCopy[l],l),cls);
 const duration=(ms,l)=>{
  const d=relationshipScaleDuration(ms,l);
  return l==='ja'?d.replace(/(\d)\s+(?=[日時間分秒])/gu,'$1'):d;
 };
 block.append(text('h6',c=>c.title));
 if(timeline.status!=='checked-evidence'){block.append(text('p',c=>c.missing,'marker-lens'));return block;}
 block.append(text('p',c=>c.note,'marker-lens'));
 const gaps=Object.entries(timeline.uncheckedDurationMs??{}).filter(([,ms])=>ms);
 if(gaps.length){
  const coverage=node('section');coverage.dataset.questionTimelineCoverage='';
  coverage.append(text('h6',(_,l)=>integratedTimelineCoverage[l].title),text('p',(_,l)=>integratedTimelineCoverage[l].note,'marker-lens'));
  const summary=node('ul');
  for(const [level,ms] of gaps){
   const row=text('li',(_,l)=>integratedTimelineCoverage[l].time(nativeTimingLevel[l][level],duration(ms,l)));
   row.dataset.questionTimelineUnchecked=level;row.dataset.elapsedMs=String(ms);summary.append(row);
  }
  coverage.append(summary);block.append(coverage);
 }
 const recurrence=renderReadingRoleRecurrence(timeline.roleRecurrence,zone);if(recurrence)block.append(recurrence);
 for(const [i,direction] of timeline.directions.entries()){
  const frame=node('section');frame.dataset.careerTimelineDirection=direction.id;
  frame.append(text('h6',c=>c.leads[i]));
  const totals=node('ul');
  for(const [state,ms] of Object.entries(direction.totals)){
   if(!ms)continue;
   const key=state.replace('Ms','');
   const line=text('li',(c,l)=>c.states[key]+(l==='ja'?'：':': ')+duration(ms,l));
   line.dataset.timelineDecision=key;line.dataset.elapsedMs=String(ms);totals.append(line);
  }
  frame.append(totals);
  const detail=node('details',null,'tg-trace');detail.append(text('summary',c=>c.reason));
  const runs=node('ul');
  for(const span of direction.intervals){
   const row=node('li');row.dataset.careerTimelineSpan=span.state;
   row.append(timingSolarBoundaryTime(span.startUtc,zone),text('span',c=>c.until),timingSolarBoundaryTime(span.endExclusiveUtc,zone),
    text('span',(c,l)=>' · '+c.states[span.state==='ruled-out'?'ruledOut':span.state]));
   for(const [side,part] of [span.support,span.caution].entries()){
    const sources=node('ul');
    const desc=text('p',c=>c.source[side]+(part.sources.length?'':': '+(part.state==='unresolved'?c.withheld:c.none)),'marker-lens');
    row.append(desc);
    for(const entry of part.sources){
     const line=text('li',(c,l)=>{
      const factor=longConditionalSolarCopy[l].names[entry.factor]??lifeQuestionFactorNames[entry.factor]??entry.factor;
      const name=longSolarRoleName(entry.roleId,l);
      const words=[...new Set(entry.origins.map(origin=>nativeTimingLevel[l][origin.level]))];
      return factor+' · '+name+' · '+words.join(l==='ja'?'、':', ')+(entry.natalMatches.length?' · '+c.natal:'');
     });sources.append(line);
    }
    if(sources.childElementCount)row.append(sources);
   }
   runs.append(row);
  }
  detail.append(runs);frame.append(detail);block.append(frame);
 }
 return block;
}

const careerRootCopy={
 en:{hidden:'same stem in the natal hidden roster',root:'Exact natal root',unchecked:'Other root positions are unconfirmed.',
  states:{'root-unconfirmed':'The natal root cannot be confirmed.', 'no-exact-root-in-checked-chart':'No exact natal root in the checked chart.'},
  slots:{principal:'main',intermediate:'middle',carryover:'carryover'},against:'with the period branch',unmatched:'no checked branch relation',
  delta:'The same timing role meets a different relationship at its natal root.'},
 ko:{hidden:'원국 지장간에 같은 천간이 있음',root:'원국에서 확인한 통근',unchecked:'다른 자리의 통근 여부는 확인하지 못했습니다.',
  states:{'root-unconfirmed':'원국에서 통근 여부를 확정할 수 없습니다.', 'no-exact-root-in-checked-chart':'확인한 원국에는 같은 천간으로 통근한 자리가 없습니다.'},
  slots:{principal:'본기',intermediate:'중기',carryover:'여기'},against:'운의 지지',unmatched:'확인한 지지 관계 없음',
  delta:'같은 십성이 이어져도 원국에서 통근한 자리와의 관계는 달라졌습니다.'},
 ja:{hidden:'命式の蔵干に同じ天干がある',root:'命式で確認した通根',unchecked:'ほかの位置で通根するかは未確認です。',
  states:{'root-unconfirmed':'命式で通根するかは未確認です。','no-exact-root-in-checked-chart':'確認した命式には、同じ天干による通根がありません。'},
  slots:{principal:'本気',intermediate:'中気',carryover:'余気'},against:'運の地支',unmatched:'該当する地支の関係なし',
  delta:'同じ通変星が続いていても、命式で通根する位置との関係は変わっています。'},
};

const careerCaseCopy={
 en:{title:'What holds without a known birth time?',
  intro:n=>n+' distinct possible birth charts were tested. Each used the same birth chart on both dates. These are cases, not probabilities.',
  scope:'This comparison checks annual, monthly and daily periods only. No Daeun is assumed.',
  corrected:'This comparison does not combine longitude-corrected birth-time possibilities with the uncorrected birth chart.',
  labels:['Annual and monthly background','Daily evidence'],all:'Every possible chart:',some:'Depends on the possible birth chart:',partial:'Some cases could not be checked:',unknown:'Not established:',
  moves:{continued:'continues',ended:'first observation only',appeared:'later observation only',neither:'neither observation',unconfirmed:'unconfirmed'},
  roots:'When the timing role had an exact natal root',rootStages:{both:'both observations',firstOnly:'first only',secondOnly:'later only',neither:'neither',unconfirmed:'not established'}},
 ko:{title:'출생 시각을 몰라도 공통으로 확인되는 것은?',
  intro:n=>'가능한 명식 '+n+'가지를 비교했습니다. 각 명식은 두 날짜에 똑같이 적용했습니다. 사례 수는 확률이 아닙니다.',
  scope:'세운·월운·일운만 비교합니다. 출생 시각을 가정해 대운을 넣지 않았습니다.',
  corrected:'경도 보정으로 달라질 수 있는 명식은 보정하지 않은 원국과 섞어 비교하지 않습니다.',
  labels:['세운·월운의 바탕','일운의 근거'],all:'모든 후보에서:',some:'명식 후보에 따라 다름:',partial:'일부 후보는 미확인:',unknown:'확인할 수 없음:',
  moves:{continued:'두 시점 모두 해당',ended:'첫 시점에만 해당',appeared:'둘째 시점에만 해당',neither:'두 시점 모두 해당 없음',unconfirmed:'미확인'},
  roots:'운의 십성이 원국에서 같은 천간으로 통근한 시점',rootStages:{both:'두 시점 모두',firstOnly:'첫 시점만',secondOnly:'둘째 시점만',neither:'두 시점 모두 해당 없음',unconfirmed:'미확인'}},
 ja:{title:'出生時刻が不明でも共通して確認できること',
  intro:n=>n+'通りの命式を比較し、各候補を二つの日付に同じように適用しました。候補の件数は確率ではありません。',
  scope:'年運・月運・日運を比較しました。出生時刻を仮定して大運を加えてはいません。',
  corrected:'経度補正で変わり得る命式の候補は、補正前の命式と混ぜて比較しません。',
  labels:['年運・月運の流れ','日運の根拠'],all:'全候補で：',some:'命式の候補により異なる：',partial:'一部の候補は未確認：',unknown:'未確認：',
  moves:{continued:'両時点で該当',ended:'最初の時点のみ該当',appeared:'後の時点のみ該当',neither:'どちらも該当なし',unconfirmed:'未確認'},
  roots:'運の通変星が命式の同じ天干に通根した時点',rootStages:{both:'両時点',firstOnly:'最初のみ',secondOnly:'後の時点のみ',neither:'どちらも該当なし',unconfirmed:'未確認'}},
};

const birthCaseSlotCopy={
 en:{title:'See what changes from one possible chart to another',labels:['Visible stem','Main hidden stem'],
  sides:['Earlier','Later'],states:{'not-seen':'this factor did not appear in the checked slot','unconfirmed':'this slot could not be checked'},
  count:n=>n+(n===1?' possible chart':' possible charts'),positions:{year:'Year branch',month:'Month branch',day:'Day branch',hour:'Hour branch'},
  noMatch:'no qualifying branch relation',unconfirmed:'natal branch relation unconfirmed'},
 ko:{title:'명식 후보에 따라 달라지는 근거 보기',labels:['천간','지장간 본기'],
  sides:['첫 시점','둘째 시점'],states:{'not-seen':'확인한 자리에서 이 근거가 보이지 않음','unconfirmed':'이 자리는 확인하지 못함'},
  count:n=>'명식 '+n+'가지',positions:{year:'연지',month:'월지',day:'일지',hour:'시지'},
  noMatch:'해당 지지 관계 없음',unconfirmed:'원국 지지와의 관계 미확인'},
 ja:{title:'命式の候補ごとに異なる根拠を見る',labels:['天干','蔵干の本気'],
  sides:['一つ目の時点','二つ目の時点'],states:{'not-seen':'確認した位置には該当する根拠なし','unconfirmed':'この位置は確認できていない'},
  count:n=>'命式'+n+'通り',positions:{year:'年支',month:'月支',day:'日支',hour:'時支'},
  noMatch:'該当する地支の関係なし',unconfirmed:'命式の地支との関係は未確認'},
};

function renderBirthCaseSlotAlternatives(cells){
 const varying=(cells??[]).filter(cell=>cell.variants.length>1);
 if(!varying.length)return null;
 const detail=node('details',null,'tg-trace');
 const text=(tag,fn,cls)=>dateWindowText(tag,l=>fn(birthCaseSlotCopy[l],l),cls);
 detail.append(text('summary',c=>c.title));
 for(const cell of varying){
  const panel=node('section');panel.dataset.birthCaseSlot=[cell.level,cell.slot].join(':');
  panel.append(text('h6',(c,l)=>nativeTimingLevel[l][cell.level]+' · '+c.labels[cell.slot==='visible'?0:1]));
  const variants=node('ul');
  for(const variant of cell.variants){
   const entry=node('li');entry.dataset.birthCaseVariantCount=String(variant.cases);
   entry.append(text('strong',c=>c.count(variant.cases)));
   for(const [i,part] of [variant.before,variant.after].entries()){
    const row=node('p',null,'marker-lens');
    row.append(text('span',(c,l)=>c.sides[i]+(l==='ja'?'：':': ')+(part.state==='seen'?'':c.states[part.state])));
    if(part.state==='seen'){
     const role=text('a',(_,l)=>longSolarRoleName(part.roleId,l),'theory-link');
     role.href='ten-gods.html#'+part.roleId;row.append(role);
     if(!part.branch){row.append(' · ',text('span',c=>c.unconfirmed));}
     else{
      const {position,natal,observed,rules}=part.branch;
      row.append(' · ',text('span',(c,l)=>c.positions[position]+' '+branchOverlapGlyph(natal,l,true)+' × '+branchOverlapGlyph(observed,l,true)));
      if(!rules.length)row.append(' · ',text('span',c=>c.noMatch));
      const available=natalInteractionRulesFor('branch',natal,observed);
      for(const id of rules){
       const rule=available.find(v=>v.id===id);
       if(!rule)continue;
       const link=text('a',(_,l)=>relationshipOverviewRule(rule,l),'theory-link');
       link.href='natal-interactions.html#'+id;row.append(' · ',link);
      }
     }
    }
    entry.append(row);
   }
   variants.append(entry);
  }
  panel.append(variants);detail.append(panel);
 }
 return detail;
}

function renderConditionalRootGroups(result,zone){
 if(!result?.patterns.length)return null;
 const copy={
  en:{title:'Which patterns depend on the birth time?',scope:'Each possible birth chart is held fixed through the whole comparison. Counts describe possible charts, not likelihoods. Daeun is not included.',
   count:(n,all)=>n+' of '+all+' possible charts',cases:n=>n+(n===1?' possible chart':' possible charts'),none:'Not established in the periods checked',
   to:' until ',end:' (end time excluded)',root:'Root in the birth chart',period:'Shared period source'},
  ko:{title:'출생 시각에 따라 달라지는 관계',scope:'가능한 명식 하나를 비교 구간 내내 그대로 두고 계산합니다. 아래 숫자는 명식의 수이며 확률이 아닙니다. 대운은 비교하지 않습니다.',
   count:(n,all)=>'가능한 명식 '+all+'가지 중 '+n+'가지',cases:n=>n+'가지 명식',none:'확인한 운에서는 성립하지 않음',
   to:'부터 ',end:' 직전까지',root:'원국 통근 자리',period:'두 관계에 공통인 운'},
  ja:{title:'出生時刻によって変わる関係',scope:'可能な命式を一つずつ、比較区間の最初から最後まで固定して調べます。数は命式の件数で、確率ではありません。大運は含めません。',
   count:(n,all)=>all+'通りの命式のうち'+n+'通り',cases:n=>n+'通りの命式',none:'確認した運の範囲では成立しない',
   to:'から',end:'の直前まで',root:'命式の通根の位置',period:'両方の関係に共通する運'},
 };
 const t=(tag,fn,cls)=>dateWindowText(tag,l=>fn(copy[l],l),cls);
 const detail=node('details',null,'tg-trace');detail.dataset.conditionalRootPatterns='';detail.dataset.caseCount=String(result.cases);
 detail.append(t('summary',c=>c.title),t('p',c=>c.scope,'marker-lens'));
 const name=(rule,l)=>rule.signs.map(sign=>resultSign(sign,'branch',l)).join('·');
 for(const pattern of result.patterns){
  const group=node('section');
  group.dataset.conditionalRootPattern=[pattern.factor,pattern.roleId,pattern.grouping.signs.join('-'),pattern.tension.signs.join('-')].join(':');
  group.dataset.matchedCases=String(pattern.matchedCases);
  const summary=node('p');
  summary.append(relationshipObservationRoleLink(pattern.roleId),' · ',recurringRootGroupRule(pattern.grouping),
   t('span',(_,l)=>' '+name(pattern.grouping,l)+' / '),recurringRootGroupRule(pattern.tension),
   t('span',(_,l)=>' '+name(pattern.tension,l)+' · '),t('strong',c=>c.count(pattern.matchedCases,result.cases)));
  group.append(summary);
  const list=node('ul');
  for(const cohort of pattern.cohorts){
   const row=node('li');row.dataset.conditionalRootCohort=String(cohort.cases);row.dataset.elapsedMs=String(cohort.elapsedMs);
   row.append(t('span',(c,l)=>c.cases(cohort.cases)+(l==='ja'?'：':': ')+(cohort.elapsedMs?relationshipScaleDuration(cohort.elapsedMs,l):c.none)));
   if(cohort.intervals.length){
    const intervals=node('ul');
    for(const interval of cohort.intervals){
     const li=node('li'),pair=interval.pair;
     li.append(timingSolarBoundaryTime(interval.startUtc,zone),t('span',c=>c.to),
      timingSolarBoundaryTime(interval.endExclusiveUtc,zone),t('span',c=>c.end));
     const roots=[...new Map([...pair.groupingRoots,...pair.tensionRoots].map(x=>[x.position+'/'+x.branch,x])).values()];
     li.dataset.intervalRoots=roots.map(x=>x.position+':'+x.branch).join(' ');
     li.append(t('p',(c,l)=>c.root+(l==='ja'?'：':': ')+roots.map(x=>resultPosition(x.position,l)+' '+resultSign(x.branch,'branch',l)).join(' · ')));
     if(pair.sharedSources.length)li.append(t('p',(c,l)=>c.period+(l==='ja'?'：':': ')+
      pair.sharedSources.map(x=>nativeTimingLevel[l][x.level]+' '+resultSign(x.sign,'branch',l)).join(' · ')));
     intervals.append(li);
    }
    row.append(intervals);
   }
   list.append(row);
  }
  group.append(list);detail.append(group);
 }
 return detail;
}

function renderCareerBirthCases(career){
 const view=career.conditional,reason=career.conditionalUnavailable;
 if(view?.status!=='conditional'&&reason!=='longitude-corrected-cases-not-checked')return null;
 const block=node('details',null,'tg-trace');
 block.dataset.careerBirthCases=view?.status??'corrected-withheld';
 const text=(tag,fn,cls)=>dateWindowText(tag,l=>fn(careerCaseCopy[l],l),cls);
 block.append(text('summary',c=>c.title));
 if(view?.status!=='conditional'){block.append(text('p',c=>c.corrected,'marker-lens'));return block;}
 block.dataset.birthCaseCount=String(view.cases);
 block.append(text('p',c=>c.intro(view.cases),'marker-lens'),text('p',c=>c.scope,'marker-lens'));
 const list=node('ul');
 for(const factor of view.factors)for(const [i,scope] of ['background','nearTerm'].entries()){
  const check=factor[scope];
  if(check.commonMovement==='neither')continue;
  const li=node('li');li.dataset.careerCaseFactor=factor.id;li.dataset.careerCaseScope=scope;li.dataset.careerCaseAgreement=check.status;
  const localizedName=l=>longConditionalSolarCopy[l].names[factor.id]??lifeQuestionFactorNames[factor.id];
  li.append(text('strong',(c,l)=>localizedName(l)+' · '+c.labels[i]));
  const summary=text('p',(c,l)=>{
   const prefix={'all-agree':c.all,'depends-on-birth-case':c.some,'partly-unconfirmed':c.partial,unconfirmed:c.unknown}[check.status];
   const counts=Object.entries(check.movements).filter(([,n])=>n).map(([key,n])=>c.moves[key]+(l==='ja'?'：':' ')+n+(l==='ko'?'건':l==='ja'?'件':''));
   return prefix+' '+counts.join(l==='ja'?'、':', ');
  },'marker-lens');li.append(summary);
  if(check.rootMovement.both||check.rootMovement.firstOnly||check.rootMovement.secondOnly){
   const roots=node('p',null,'marker-lens');
   roots.append(text('strong',(c,l)=>c.roots+(l==='ja'?'：':': ')));
   for(const [i,[id,count]] of Object.entries(check.rootMovement).filter(([,n])=>n).entries()){
    if(i)roots.append(' · ');
    const item=text('span',(c,l)=>c.rootStages[id]+(l==='ja'?'：':': ')+count+(l==='ko'?'건':l==='ja'?'件':''));
    item.dataset.careerCaseRootStage=id;item.dataset.caseCount=String(count);roots.append(item);
   }
   li.append(roots);
  }
  const alternatives=renderBirthCaseSlotAlternatives(check.slotAgreement);
  if(alternatives)li.append(alternatives);
  list.append(li);
 }
 if(list.childElementCount)block.append(list);
 return block;
}

const rootBranchGroupCopy={
 en:{title:'Branch groups involving this natal root',routes:'Checked ways to supply the missing branch signs',
  statuses:{'not-needed-natal':'All three signs already occur in the birth chart.',
   'natal-membership-unresolved':'The checked signs form this group; it may already be natal in an unchecked birth position.',
   'needed-in-checked-routes':'The period supplying this role is needed in every checked route.',
   'alternative-in-checked-routes':'The period supplying this role is one of several checked routes.',
   'via-other-checked-periods':'Other observed periods, not the period supplying this role, complete this group.'},
  checked:(scope)=>'Only these periods were checked: '+scope+'.',
  changes:{'scope-unconfirmed':'The checked groups could not be compared on the same scope.',
   'route-basis-changed':'The same role reaches this group through different evidence.',
   'ended-in-checked-scope':'The checked periods no longer complete this group at the later observation.',
   'appeared-in-checked-scope':'The checked periods complete this group at the later observation, not the earlier one.'}},
 ko:{title:'통근한 자리가 포함된 지지의 결합',routes:'원국에 없는 지지를 채우는 운',
  statuses:{'not-needed-natal':'세 지지가 모두 원국에 있습니다.',
   'natal-membership-unresolved':'확인한 지지로는 이 구성이 보이지만, 원국에 이미 있었는지는 알 수 없습니다.',
   'needed-in-checked-routes':'확인한 경우에는 모두 이 십성이 나온 운이 있어야 성립합니다.',
   'alternative-in-checked-routes':'이 십성이 나온 운도 부족한 지지를 채우지만, 다른 운으로도 성립합니다.',
   'via-other-checked-periods':'이 십성이 나온 운이 아니라, 다른 운이 부족한 지지를 채웁니다.'},
  checked:(scope)=>'확인한 운: '+scope+'.',
  changes:{'scope-unconfirmed':'두 시점에 확인한 범위가 달라 구성이 달라졌는지 판단하기 어렵습니다.',
   'route-basis-changed':'십성은 그대로지만, 이 결합에 필요한 지지를 채우는 근거가 달라졌습니다.',
   'ended-in-checked-scope':'둘째 시점에는 확인한 운으로 이 결합이 성립하지 않습니다.',
   'appeared-in-checked-scope':'확인한 운에서 이 결합은 둘째 시점에만 성립합니다.'}},
 ja:{title:'通根した位置を含む地支の組み合わせ',routes:'不足する地支を補う運',
  statuses:{'not-needed-natal':'三つの地支はすべて命式にあります。',
   'natal-membership-unresolved':'確認した地支ではこの組み合わせが成り立ちます。未確認の位置を含む命式にもあるかは分かりません。',
   'needed-in-checked-routes':'確認した範囲では、どの組み合わせにも、この通変星が出た運が必要です。',
   'alternative-in-checked-routes':'この通変星が出た運でも、別の運でも、不足する地支を補えます。',
   'via-other-checked-periods':'この通変星が出た運ではなく、別の運が不足する地支を補います。'},
  checked:(scope)=>'確認した運：'+scope+'。',
  changes:{'scope-unconfirmed':'二つの時点で確認した範囲が異なり、組み合わせの変化は判断できません。',
   'route-basis-changed':'通変星は同じですが、不足する地支を補う根拠が変わりました。',
   'ended-in-checked-scope':'二つ目の時点では、確認した運でこの組み合わせは成り立ちません。',
   'appeared-in-checked-scope':'確認した運では、この組み合わせは二つ目の時点にのみ成り立ちます。'}},
};

function renderReadingRootGroups(context){
 if(!context?.groups.length)return null;
 const detail=node('details',null,'tg-trace');
 const text=(tag,fn)=>dateWindowText(tag,l=>fn(rootBranchGroupCopy[l],l));
 detail.append(text('summary',c=>c.title));
 if(context.uncheckedLevels.length)detail.append(text('p',(c,l)=>c.checked(context.checkedLevels.map(level=>nativeTimingLevel[l][level]).join(l==='ja'?'、':', '))));
 const list=node('ul');
 for(const group of context.groups){
  const row=node('li');row.dataset.readingRootGroup=group.rule.id;row.dataset.rootGroupKey=group.rule.signs.join(' ');
  row.dataset.rootGroupParticipation=group.participation;
  const title=text('a',(_,l)=>relationshipOverviewRule(group.rule,l)+' · '+group.rule.signs.map(sign=>branchOverlapGlyph(sign,l,true)).join(' · '));
  title.href='natal-interactions.html#'+group.rule.id;row.append(title);
  row.append(text('p',c=>c.statuses[group.participation]));
  if(group.routes.some(route=>route.length)){
   const routes=node('ul');
   for(const route of group.routes){
    const path=text('li',(_,l)=>route.map(({level,sign})=>nativeTimingLevel[l][level]+' '+branchOverlapGlyph(sign,l,true)).join(' + '));
    path.dataset.readingRootGroupRoute=route.map(({level})=>level).join(':');
    routes.append(path);
   }
   row.append(text('p',c=>c.routes),routes);
  }
  list.append(row);
 }
 detail.append(list);return detail;
}

const additionalIntegratedReadingCopy={
 'resource-commitment':{
  en:{heading:'Taking on a new commitment: capacity and existing obligations',anchor:'This question checks the natal Day Branch.',
   readings:['There is something to draw on, but it may already be spoken for. Read the available capacity alongside existing obligations.',
    'The checked roles show resources that could be put to use. They do not show whether those resources are free to commit.',
    'The checked roles highlight existing demands first. Separate obligations already in place from the new commitment.']},
  ko:{heading:'새로운 일을 맡을 때: 쓸 수 있는 여력과 이미 맡은 일',anchor:'이 질문에서는 원국의 일지를 살핍니다.',
   readings:['활용할 여력이 보이지만 이미 그 여력이 필요한 일도 있습니다. 두 가지를 함께 살펴보세요.',
    '활용할 수 있는 시간이나 자원이 보입니다. 다만 새 일에 쓸 여유까지 확인된 것은 아닙니다.',
    '이미 맡은 일이 먼저 눈에 들어옵니다. 지금 책임져야 할 일과 새로 맡으려는 일을 나눠 살펴보세요.']},
  ja:{heading:'新しいことを引き受けるとき：使える余力と今の負担',anchor:'この問いでは、命式の日支を見ます。',
   readings:['生かせる余力と、すでに抱えている用事の両方が見えます。新しいことに手を広げる前に、両方を見てみましょう。',
    '活用できそうな時間や手段があります。ただし、新しいことに回せる余裕まで確認できたわけではありません。',
    'まず、すでに引き受けていることが目に留まります。今の役割と、新たに引き受けたいことを分けて考えます。']},
 },
 'family-boundaries':{
  en:{heading:'Family responsibilities: available help and expectations',anchor:'This question checks the natal Year Branch.',
   readings:['Help is visible, and so is a possible overlap or expectation. Having help does not by itself settle who will do what.',
    'The checked roles point to ways of helping. Look separately at how each person understands their responsibility.',
    'The checked evidence raises expectations or overlapping responsibilities first. It does not make assumptions about anyone’s motives.']},
  ko:{heading:'가족의 역할을 나눌 때: 서로 도울 수 있는 일과 기대',anchor:'이 질문에서는 원국의 연지를 살핍니다.',
   readings:['도움을 주고받을 여지와 역할이 겹치거나 기대가 엇갈릴 여지가 함께 보입니다. 누가 무엇을 맡는지는 별개의 문제입니다.',
    '서로 도울 여지가 보입니다. 각자 어떤 역할을 맡고 있다고 생각하는지는 따로 살펴보세요.',
    '서로의 기대나 겹치는 역할을 먼저 살펴볼 만합니다. 그것만으로 누구의 속마음까지 판단할 수는 없습니다.']},
  ja:{heading:'家族で役割を分けるとき：助け合いと互いの期待',anchor:'この問いでは、命式の年支を見ます。',
   readings:['助け合える面と、役割が重なったり期待が食い違ったりする面があります。誰が何を引き受けるかは、別に確かめます。',
    '助け合える余地があります。自分がどこまで引き受けると考えているかは、一人ずつ確かめてみましょう。',
    'まず、互いの期待や重なっている役割に目を向けます。それだけで相手の気持ちを決めつけることはできません。']},
 },
};
const integratedReadingStates=['support-and-caution','support-only-seen','caution-only-seen'];
function renderIntegratedQuestionReading(reading,changes=null,timeline=null,zone='UTC',career=null){
 const section=node('section',null,'hidden-card');
 section.dataset.integratedQuestionReading=reading.id;
 if(reading.id==='career-transition')section.dataset.integratedCareerReading=reading.profile;
 const variant=additionalIntegratedReadingCopy[reading.id];
 const copy=l=>{
  const base=careerReadingCopy[l];
  if(!variant)return base;
  return {...base,...variant[l],prompt:{...base.prompt,...Object.fromEntries(integratedReadingStates.map((key,i)=>[key,variant[l].readings[i]]))},
   limit:{en:'Some evidence is not yet verified. A missing slot is not evidence against the reading.',
    ko:'아직 확인하지 못한 자리가 있습니다. 확인하지 못했다는 이유로 그 근거가 없다고 보지는 않습니다.',
    ja:'未確認の位置があります。確認できないことと、根拠がないことは同じではありません。'}[l]};
 };
 const text=(tag,fn,cls)=>dateWindowText(tag,l=>fn(copy(l),l),cls);
 const names=(id,l)=>longConditionalSolarCopy[l].names[id]??lifeQuestionFactorNames[id]??id;
 section.append(text('h5',c=>c.heading));
 if(variant){
  const line=text('p',c=>c.anchor,'marker-lens');line.dataset.readingQuestionAnchor=reading.natal.questionAnchor.position;section.append(line);
 }
 const grid=node('div',null,'hidden-pillars');
 for(const [i,key] of ['natal','background','nearTerm'].entries()){
  const frame=reading.interpretation[key],block=node('section',null,'hidden-card');
  block.dataset.integratedCareerBasis=key;block.dataset.readingShape=frame.state;
  block.append(text('h6',c=>c.focus[i]),text('p',c=>c.prompt[frame.state]));
  for(const [n,ids] of [frame.supporting,frame.cautions].entries())if(ids.length)
   block.append(text('p',(c,l)=>c.lanes[n]+(l==='ja'?'：':': ')+ids.map(id=>names(id,l)).join(l==='ja'?'、':', '),'marker-lens'));
  if(!frame.complete)block.append(text('p',c=>c.limit,'marker-lens'));
  grid.append(block);
 }
 section.append(grid);
 const synthesis=node('ul');
 for(const thread of reading.threads){
  const line=thread.natalBasis==='exact-role-echo'?
   text('li',(_,l)=>careerThreadCopy[l].echo(names(thread.id,l),thread.longerLevels.map(level=>nativeTimingLevel[l][level]).join(l==='ja'?'、':', '))):
   thread.reach==='observed-only-today'?text('li',(_,l)=>careerThreadCopy[l].daily(names(thread.id,l))):
   thread.reach==='day-with-background-unconfirmed'?text('li',(_,l)=>careerThreadCopy[l].uncertain(names(thread.id,l))):null;
  if(line){line.dataset.integratedCareerThread=thread.id;synthesis.append(line);}
 }
 for(const pair of reading.concurrentCautions){
  const note=text('li',(_,l)=>{
   const join=ids=>ids.map(id=>names(id,l)).join(l==='ja'?'、':', ');
   return careerThreadCopy[l].mixed(nativeTimingLevel[l][pair.level],join(pair.support),join(pair.caution));
  });
  note.dataset.integratedCareerCounterpoint=pair.level;synthesis.append(note);
 }
 if(synthesis.childElementCount)section.append(text('h6',(_,l)=>careerThreadCopy[l].title),synthesis);
 const source=node('details',null,'tg-trace');source.append(text('summary',c=>c.why));
 const list=node('ul');
 const kinds=['exact-role-in-natal','same-theme-other-role','not-in-checked-natal','unconfirmed-natal-precedent'];
 for(const factor of reading.factors){
  if(!factor.natal.length&&!factor.background.length&&!factor.nearTerm.length)continue;
  const item=node('li');item.dataset.integratedCareerFactor=factor.id;
  item.append(text('strong',(c,l)=>names(factor.id,l)));
  const lines=node('ul');
  for(const row of [...factor.natal,...factor.background,...factor.nearTerm]){
   const line=node('li');line.dataset.integratedCareerSource=row.level??row.position;line.dataset.readingEvidenceSlot=row.slot;
   const name=text('span',(c,l)=>row.level?nativeTimingLevel[l][row.level]+' '+dateResultPillar(row.pillar,l):chartPositionName(row.position,l));
   const role=text('a',(c,l)=>longSolarRoleName(row.roleId,l),'theory-link');role.href='ten-gods.html#'+row.roleId;
   line.append(name,' · ',role,' ',text('span',(c,l)=>{
    const slot=longConditionalSolarCopy[l][row.slot==='visible'?'visible':'principal'];
    return longSolarStemLabel(row.stem,l)+(l==='ja'?'（':' (')+slot+(l==='ja'?'）':')');
   }));
   if(row.level)line.append(' · ',text('span',(c,l)=>row.natalConnection==='hidden-natal-root'?careerRootCopy[l].hidden:c.connections[kinds.indexOf(row.natalConnection)]));
   if(row.rootContext){
    const root=row.rootContext,rootProof=node('ul');
    rootProof.dataset.integratedCareerRoots=root.status;rootProof.dataset.monthRoot=root.month;
    if(!root.sources.length)rootProof.append(text('li',(_,l)=>careerRootCopy[l].states[root.status]));
    for(const origin of root.sources){
     const proof=text('li',(_,l)=>{
      const c=careerRootCopy[l];
      const branchPosition={
       en:{year:'Year branch',month:'Month branch',day:'Day branch',hour:'Hour branch'},
       ko:{year:'년지',month:'월지',day:'일지',hour:'시지'},
       ja:{year:'年支',month:'月支',day:'日支',hour:'時支'},
      }[l][origin.position];
      const rootName=branchPosition+' '+branchOverlapGlyph(origin.branch,l,true)+' ('+origin.roles.map(x=>c.slots[x]).join(l==='ja'?'、':', ')+')';
      return c.root+': '+rootName+(origin.observed?' · '+c.against+' '+branchOverlapGlyph(origin.observed,l,true):'');
     });
     proof.dataset.careerRootPosition=origin.position;proof.dataset.hiddenRole=origin.roles.join(',');
     for(const rule of origin.rules??[]){
      const link=text('a',(c,l)=>relationshipOverviewRule(rule,l),'theory-link');link.href='natal-interactions.html#'+rule.id;
      proof.append(' · ',link);
     }
     if(origin.rules&&!origin.rules.length)proof.append(' · ',text('span',(_,l)=>careerRootCopy[l].unmatched));
     rootProof.append(proof);
    }
    if(root.sources.length&&root.unresolved.length)rootProof.append(text('li',(_,l)=>careerRootCopy[l].unchecked));
    line.append(rootProof);
    const rootsAndGroups=renderReadingRootGroups(root.branchGroups);
    if(rootsAndGroups)line.append(rootsAndGroups);
   }
   if(variant&&row.branchContext&&!row.branchContext.rules.length){
    const checked=text('span',(_,l)=>({en:'No qualifying relation to the checked natal branch.',
     ko:'살펴본 원국 지지에서는 해당 관계가 확인되지 않습니다.',
     ja:'確認した命式の地支との間に、該当する関係はありません。'})[l]);
    checked.dataset.readingBranchEvidence='checked-no-match';line.append(' · ',checked);
   }
   if(row.branchContext?.rules?.length){
    line.append(' · ',text('span',(c,l)=>({en:'Separate branch evidence: ',ko:'별도로 확인한 지지 관계: ',ja:'別に確認した地支の関係：'})[l]));
    for(const [i,rule] of row.branchContext.rules.entries()){
     const link=text('a',(c,l)=>relationshipOverviewRule(rule,l),'theory-link');link.href='natal-interactions.html#'+rule.id;
     if(i)line.append(', ');
     line.append(link);
    }
   }
   lines.append(line);
  }
  item.append(lines);list.append(item);
 }
 if(list.childElementCount){source.append(list);section.append(source);}
 if(changes){
  const comparison=node('details',null,'tg-trace');
  comparison.dataset.integratedCareerComparison='';
  comparison.append(text('summary',c=>c.when));
  if(changes.status!=='comparable')comparison.append(text('p',c=>c.comparisonLimit,'marker-lens'));
  else{
   const different=node('ul');
   for(const factor of changes.factors)for(const [i,scope] of ['background','nearTerm'].entries()){
    const state=factor[scope];
    if(['not-seen','unresolved'].includes(state.status)&&!(state.before.length||state.after.length))continue;
    const row=node('li');
    row.append(text('span',(c,l)=>names(factor.id,l)+' · '+c.focus[i+1]+(l==='ja'?'：':': ')+c.change[state.status]));
    row.dataset.integratedCareerChange=scope;row.dataset.factor=factor.id;row.dataset.change=state.status;
    if(state.rootChanges?.some(x=>x.state==='rules-changed'))row.append(' · ',text('span',(_,l)=>careerRootCopy[l].delta));
    if(state.rootGroupChanges?.length){
     const list=node('ul');
     for(const group of state.rootGroupChanges){
      const item=text('li',(_,l)=>nativeTimingLevel[l][group.level]+' · '+relationshipOverviewRule(group.rule,l)+
       (l==='ja'?'：':': ')+rootBranchGroupCopy[l].changes[group.status]);
      item.dataset.rootGroupObservationChange=group.status;list.append(item);
     }
     row.append(list);
    }
    if(state.slotChanges?.length){
     const slots=node('ul');
     for(const change of state.slotChanges){
      const line=text('li',(_,l)=>{
       const copy=careerSlotChangeCopy[l];
       return copy.label(nativeTimingLevel[l][change.level],copy[change.slot])+(l==='ja'?'：':': ')+copy[change.status];
      });
      line.dataset.careerSlotChange=[change.level,change.slot,change.status].join(':');slots.append(line);
     }
     row.append(slots);
    }
    different.append(row);
   }
   if(different.childElementCount)comparison.append(different);else comparison.append(text('p',c=>c.prompt['not-established']));
  }
  section.append(comparison);
 }
 const trajectory=renderCareerTimeline(timeline,zone);
 if(trajectory)section.append(trajectory);
 const structuralCases=renderConditionalRootGroups(career?.conditionalRootGroups,zone);
 if(structuralCases)section.append(structuralCases);
 const alternatives=career?renderCareerBirthCases(career):null;
 if(alternatives)section.append(alternatives);
 return section;
}

function renderLifeQuestionProgression(views,occupied=[],conditionalTiming=null,zone='UTC',career=null,questionReadings={}){
 const section=node('section',null,'hidden-card');section.dataset.lifeQuestionProgression='';
 section.append(node('h4','What changed for your question?'),
  node('p','Compare the Ten Gods behind each reading on the two dates. A cycle that was skipped or couldn’t be checked does not count as a lost match.','marker-lens'));
 const select=node('select');select.setAttribute('aria-label','Question to compare across dates');
 const empty=node('option','Choose a question to compare');empty.value='';select.append(empty);
 for(const view of views){const option=node('option',view.label);option.value=view.id;select.append(option);}
 const output=node('div');output.setAttribute('aria-live','polite');section.append(select,output);
 const copy={
  en:{periodMissing:'not verified',none:'no focused role',levels:['Daeun','Seun','Wolun','Ilun'],slot:['Visible stem','Principal hidden stem'],
   status:{appeared:'Evidence appears',ended:'Evidence no longer matches',unresolved:'Not verified at both observations','changed-factor':'Relevant factor changes','changed-role-basis':'Same factor, different role or stem','retained-exact':'Same checked evidence'},
   sides:['First','Later'],lane:['check','support'],noRoles:'No matching role at either observation in the checked slots.',
   missing:anchor=>'The selected birth branch cannot be compared at both observations.'+(anchor?' This question looks at the '+anchor.toLowerCase()+' branch.':''),
   branch:['Year','Month','Day','Hour'],noMatch:'no checked structural match at either observation.',matches:(before,after)=>'matched '+before+' first and '+after+' later.',noneRules:'none',other:'A shared rule uses a different observed sign.'},
  ko:{periodMissing:'미확정',none:'해당 십성 없음',levels:['대운','세운','월운','일운'],slot:['천간','지장간 본기'],
   status:{appeared:'해당 근거가 새로 확인됨',ended:'해당 근거가 더는 나타나지 않음',unresolved:'두 시점 모두에서 확인할 수 없음','changed-factor':'관련 근거가 달라짐','changed-role-basis':'같은 근거지만 십성이나 천간이 다름','retained-exact':'확인한 근거가 같음'},
   sides:['첫 시점','둘째 시점'],lane:['확인할 점','참고할 점'],noRoles:'확인한 자리에서는 두 시점 모두 해당 십성이 없습니다.',
   missing:anchor=>anchor?'이 질문은 '+anchor+'를 봅니다. 두 시점의 '+anchor+' 관계를 모두 확인할 수 없어 비교를 보류합니다.':'선택한 원국 지지의 관계를 두 시점에서 모두 확인할 수 없어 비교를 보류합니다.',
   branch:['연지','월지','일지','시지'],noMatch:'확인한 두 시점에서 해당 지지 관계가 없습니다.',matches:(before,after)=>'첫 시점 '+before+' / 둘째 시점 '+after+'.',noneRules:'없음',other:'같은 규칙이 두 시점에 성립해도 그에 해당하는 운의 글자가 다릅니다.'},
  ja:{periodMissing:'未確認',none:'該当する通変星なし',levels:['大運','年運','月運','日運'],slot:['天干','蔵干の本気'],
   status:{appeared:'該当する根拠が新たに確認できる',ended:'該当する根拠が見られなくなる',unresolved:'両時点で確認できない','changed-factor':'該当する要素が変わる','changed-role-basis':'同じ要素でも通変星や天干が異なる','retained-exact':'確認した根拠は同じ'},
   sides:['一つ目の時点','二つ目の時点'],lane:['確認点','参考点'],noRoles:'調べた位置では、どちらの時点にも該当する通変星がありません。',
   missing:anchor=>anchor?'この質問では'+anchor+'を見ます。両時点で'+anchor+'の関係を確認できないため、比較を保留します。':'指定した地支の関係を両時点で確認できないため、比較を保留します。',
   branch:['年支','月支','日支','時支'],noMatch:'確認した両時点では該当する地支の関係がありません。',matches:(before,after)=>'一つ目の時点：'+before+'／二つ目の時点：'+after+'。',noneRules:'なし',other:'同じ規則が成り立っていても、該当する運の地支が異なります。'},
 };
 const levels=['daeun','seun','wolun','ilun'],positions=['year','month','day','hour'];
 const roleText=(role,l)=>l==='en'?role:(branchOverlapRoles[role]?.[l==='ko'?0:1]??role);
 function describe(data,l){
  const c=copy[l];
  if(!data)return c.none;
  const factor=longConditionalSolarCopy[l].names[data.factor]??lifeQuestionFactorNames[data.factor];
  return factor+' ('+roleText(data.role,l)+' '+longSolarStemLabel(data.stem,l)+', '+c.lane[data.lane==='checks'?0:1]+')';
 }
 select.addEventListener('change',()=>{
  output.replaceChildren();
  const view=views.find(row=>row.id===select.value);
  if(!view)return;
  output.append(node('h5',view.label));
  const integrated=view.id==='career-transition'?career:questionReadings[view.id];
  if(integrated)output.append(renderIntegratedQuestionReading(integrated.after,integrated.changes,integrated.timeline??null,zone,
   integrated));
  const periodComparisons=[
   ...(view.endpointPeriodShifts??[]).map(row=>({...row,exact:true})),
   ...(view.endpointPeriodBasisChanges??[]).map(row=>({...row,exact:false})),
  ];
  for(const shift of periodComparisons){
   const note=dateWindowText('p',l=>{
    const c=copy[l],factor=longConditionalSolarCopy[l].names[shift.factor]??lifeQuestionFactorNames[shift.factor];
    const describePlace=x=>{
     const level=c.levels[levels.indexOf(x.level)],slot=c.slot[x.slot==='visible'?0:1];
     return l==='en'?'the '+slot.toLowerCase()+' of '+level:level+(l==='ja'?'の':' ')+slot;
    };
    const first=describePlace(shift.before),later=describePlace(shift.after);
    const role=x=>roleText(x.role,l)+' '+longSolarStemLabel(x.stem,l);
    const basis=role(shift.before),afterBasis=role(shift.after);
    if(!shift.exact){
     if(l==='ko')return '세운·월운·일운에서 ‘'+factor+'’은 두 시점 모두 확인되지만 근거가 다릅니다. 첫 시점에는 '+first+'의 '+basis+', 둘째 시점에는 '+later+'의 '+afterBasis+'입니다. 두 시점 사이에 계속 성립했다는 뜻은 아닙니다.';
     if(l==='ja')return '年運・月運・日運で「'+factor+'」は両時点に見られますが、根拠は異なります。一つ目は'+first+'の'+basis+'、二つ目は'+later+'の'+afterBasis+'です。途中も続いていたことを示すものではありません。';
     return 'Across Seun, Wolun, and Ilun, '+factor.toLowerCase()+' appears at both observations with different evidence: '+basis+' in '+first+' at the first observation, and '+afterBasis+' in '+later+' at the second. This does not establish what held between the two dates.';
    }
    if(l==='ko')return '세운·월운·일운에서 ‘'+factor+'’을 살펴봤습니다. 첫 시점에는 '+first+'에서, 둘째 시점에는 '+later+'에서만 '+basis+' 근거가 확인됐습니다. 두 시점 사이에도 계속 성립했다는 뜻은 아닙니다.';
    if(l==='ja')return '年運・月運・日運で「'+factor+'」の根拠を比べました。'+basis+'は一つ目の時点では'+first+'、二つ目の時点では'+later+'にだけ見られます。途中も続いていたことを示すものではありません。';
    return 'Across Seun, Wolun, and Ilun, the evidence for '+factor.toLowerCase()+' appears only in '+first+' at the first observation and only in '+later+' at the second. Both use '+basis+'. This does not establish what held between the two dates.';
   },'marker-lens');
   if(shift.exact)note.dataset.lifeQuestionEndpointPeriod=shift.factor;
   else note.dataset.lifeQuestionEndpointBasisChange=shift.factor;
   note.dataset.firstRole=shift.before.roleId;note.dataset.secondRole=shift.after.roleId;
   note.dataset.scope=shift.scope.join(',');note.dataset.firstLevel=shift.before.level;note.dataset.secondLevel=shift.after.level;
   output.append(note);
  }
  for(const row of view.byLevel){
   const block=node('section');block.dataset.lifeQuestionProgressionLevel=row.level;
   block.append(dateWindowText('h6',l=>{
    const c=copy[l],name=c.levels[levels.indexOf(row.level)];
    const pillar=x=>x?dateResultPillar(x,l):c.periodMissing;
    return name+': '+pillar(row.pillars.before)+' / '+pillar(row.pillars.after);
   }));
   const list=node('ul');
   for(const item of row.factors){
    if(item.status==='no-focused-role')continue;
    const line=dateWindowText('li',l=>{
     const c=copy[l],name=c.slot[item.slot==='visible'?0:1];
     const full=item.status==='unresolved'?'':'. '+c.sides[0]+': '+describe(item.before,l)+'; '+c.sides[1]+': '+describe(item.after,l);
     return name+': '+c.status[item.status]+full+(l==='ja'?'。':'.');
    });
    line.dataset.lifeQuestionProgressionSlot=item.slot;line.dataset.change=item.status;list.append(line);
   }
   if(list.childElementCount)block.append(list);
   else block.append(dateWindowText('p',l=>copy[l].noRoles,'marker-lens'));
   for(const shift of row.endpointPlacementShifts??[]){
    const note=dateWindowText('p',l=>{
     const c=copy[l];
     const factor=longConditionalSolarCopy[l].names[shift.factor]??lifeQuestionFactorNames[shift.factor];
     const sign=data=>roleText(data.role,l)+' '+longSolarStemLabel(data.stem,l);
     const first=c.slot[shift.before.slot==='visible'?0:1],later=c.slot[shift.after.slot==='visible'?0:1];
     const a=sign(shift.before),b=sign(shift.after),same=shift.status==='same-role-basis';
     if(l==='ko')return factor+' 항목은 두 시점 모두 확인됩니다. '+(same?
      '근거는 '+a+'로 같지만, 첫 시점은 '+first+', 둘째 시점은 '+later+'에서 확인됩니다.':
      '근거는 다릅니다. 첫 시점은 '+first+'의 '+a+', 둘째 시점은 '+later+'의 '+b+'입니다.')+' 두 시점 사이에 계속 성립했다는 뜻은 아닙니다.';
     if(l==='ja')return factor+'は両時点で確認できます。'+(same?
      '同じ'+a+'が一つ目は'+first+'、二つ目は'+later+'にあります。':
      '一つ目は'+first+'の'+a+'、二つ目は'+later+'の'+b+'で、根拠は異なります。')+'途中も続いていたことを示すものではありません。';
     return factor+' appears at both observations. '+(same?
      'The same '+a+' appears first in the '+first.toLowerCase()+' and later in the '+later.toLowerCase()+'.':
      'The first observation shows '+a+' in the '+first.toLowerCase()+'; the later one shows '+b+' in the '+later.toLowerCase()+'.')+
      ' This does not establish what held between the two dates.';
    },'marker-lens');
    note.dataset.lifeQuestionEndpointFactor=shift.factor;note.dataset.endpointBasis=shift.status;
    note.dataset.firstSlot=shift.before.slot;note.dataset.secondSlot=shift.after.slot;block.append(note);
   }
   if(row.branch.status==='unresolved'){
    const index=positions.indexOf(LIFE_QUESTIONS[view.id]?.anchor);
    const note=dateWindowText('p',l=>copy[l].missing(copy[l].branch[index]),'marker-lens');
    note.dataset.lifeQuestionProgressionBranch='unresolved';
    block.append(note);
   }else if(row.branch.status==='no-structural-match'){
    const note=dateWindowText('p',l=>{
     const c=copy[l],anchor=c.branch[positions.indexOf(row.branch.before.position)],stem=branchOverlapGlyph(row.branch.before.natal,l,true);
     return anchor+(l==='en'?' branch':'')+' '+stem+': '+c.noMatch;
    },'marker-lens');
    note.dataset.lifeQuestionProgressionBranch=row.branch.status;
    block.append(note);
   }else if(row.branch.onlyBefore.length||row.branch.onlyAfter.length||row.branch.continued.length){
    const line=dateWindowText('p',l=>{
     const c=copy[l],anchor=c.branch[positions.indexOf(row.branch.before.position)],stem=branchOverlapGlyph(row.branch.before.natal,l,true);
     const rules=list=>list.map(rule=>l==='en'?rule.label:(branchOverlapRules[rule.label]?.[l==='ko'?0:1]??rule.label)).join(', ')||c.noneRules;
     return anchor+(l==='en'?' branch':'')+' '+stem+': '+c.matches(rules(row.branch.before.rules),rules(row.branch.after.rules));
    },'marker-lens');
    line.dataset.lifeQuestionProgressionBranch=row.branch.status;block.append(line);
    if(row.branch.continued.some(rule=>rule.match==='same-rule-different-sign'))
     block.append(dateWindowText('p',l=>copy[l].other,'marker-lens'));
   }
   output.append(block);
  }
  const inBetween=renderOccupiedQuestionEvidence(occupied.find(question=>question.id===view.id),zone);
  if(inBetween)output.append(inBetween);
  const underEachStem=renderConditionalQuestionEvidence(conditionalTiming,view.id,zone);
  if(underEachStem)output.append(underEachStem);
 });
 return section;
}

function renderLifeQuestions(questions,questionReadings={}){
 const panel=node('section',null,'hidden-card');panel.dataset.lifeQuestions='';
 panel.append(node('h3','Read the timing for a specific question'),
  node('p','Choose the situation you want to examine. Each question selects different checked roles and birth positions; nothing here predicts an outcome.','marker-lens'));
 const example=node('a','See one chart read for different questions','theory-link');
 example.href='wolun.html#questions-and-evidence';panel.append(example);
 const select=node('select');select.setAttribute('aria-label','Life question');
 const blank=node('option','Choose a life question');blank.value='';select.append(blank);
 for(const row of questions){const option=node('option',row.label);option.value=row.id;select.append(option);}
 const label=node('label','Situation ');label.append(select);panel.append(label);
 const output=node('div');output.setAttribute('aria-live','polite');panel.append(output);

 const states={
  'period-unavailable':'Running period not verified.','birth-day-stem-unresolved':'The birth Day Stem is not confirmed; roles are not inferred.',
  partial:'Part of the selected evidence is missing.',mixed:'A relevant factor and a separate point to check are both present.',
  'focus-evidence':'Relevant evidence is present.','checks-only':'The checked evidence here points to a constraint or question to examine.',
  'no-focused-match':'No evidence for this question matched at this checked level.',
 };
 const link=(label,page,id)=>{const a=node('a',label,'theory-link');a.href=page+'#'+id;return a;};
 select.addEventListener('change',()=>{
  output.replaceChildren();
  const view=questions.find(question=>question.id===select.value);
  if(!view)return;
  output.dataset.lifeQuestion=view.id;
  output.append(node('h4',view.label));
  if(questionReadings[view.id])output.append(renderIntegratedQuestionReading(questionReadings[view.id]));
  for(const row of view.byLevel){
   const card=node('section');card.dataset.lifeQuestionPeriod=row.level;card.dataset.lifeQuestionStatus=row.status;
   card.append(node('h5',timingLabels[row.level]+(row.pillar?' '+row.pillar:'')),node('p',states[row.status],'marker-lens'));
   for(const [key,title] of [['leads','Relevant roles'],['checks','Things to check']]){
    if(!row[key].length)continue;
    const list=node('ul');
    for(const entry of row[key]){
     const item=node('li',lifeQuestionFactorNames[entry.factor]+': ');item.dataset.lifeQuestionFactor=entry.factor;
     item.append(link(entry.role,'ten-gods.html',entry.roleId),' ('+(entry.slot==='visible'?'visible stem':'principal hidden stem')+' '+entry.stem+').');
     list.append(item);
    }
    card.append(node('p',title+':'),list);
   }
   if(row.anchor){
    const anchor=node('p',positionName(row.anchor.position)+' branch '+row.anchor.natal+' with '+row.anchor.observed+': ','marker-lens');
    anchor.dataset.lifeQuestionAnchor=row.anchor.position;
    if(!row.anchor.rules.length)anchor.append('No structural match.');
    for(const [i,rule] of row.anchor.rules.entries()){
     if(i)anchor.append('; ');
     anchor.append(link(rule.label,'natal-interactions.html',rule.id));
    }
    card.append(anchor);
   }else if(row.pillar){
    const missing=node('p',positionName(row.anchorPosition)+' birth branch not confirmed; this branch check is not counted.','marker-lens');
    missing.dataset.lifeQuestionUnconfirmedAnchor=row.anchorPosition;card.append(missing);
   }
   output.append(card);
  }
  if(view.sharedOrigins.length){
   const repeats=node('details',null,'tg-trace');repeats.dataset.lifeQuestionRepeated='';
   repeats.append(node('summary','Where does the same evidence repeat?'),
    node('p','The same role and stem can repeat across periods. A visible stem and a principal hidden stem remain different placements. This is repeated evidence, not independent events.','marker-lens'));
   const list=node('ul');
   for(const row of view.sharedOrigins){
    const item=node('li',lifeQuestionFactorNames[row.factor]+': ');item.dataset.lifeQuestionRepeatedFactor=row.factor;
    item.dataset.lifeQuestionRepeatedLane=row.lane;
    item.append(link(row.role,'ten-gods.html',row.roleId),' '+row.stem+'.');
    const sources=node('ul');
    for(const origin of row.origins){
     const placement=node('li',timingLabels[origin.level]+' '+origin.pillar+': '+(origin.slot==='visible'?'visible stem.':'principal hidden stem.'));
     placement.dataset.lifeQuestionRepeatedLayer=origin.level;placement.dataset.lifeQuestionRepeatedSlot=origin.slot;sources.append(placement);
    }
    item.append(sources);list.append(item);
   }
   repeats.append(list,link('Follow the repeated-role example','wolun.html','repeated-roles-across-periods'));output.append(repeats);
  }
 });
 return panel;
}

function renderClassicalNatalPlacement(example){
 if(example.status==='positions-observed-example-not-established')return null;
 const detail=node('details',null,'tg-trace');detail.dataset.classicalNatalPlacement=example.status;
 detail.append(node('summary','Classical example: why stem placement matters'),
  node('p','This example concerns positions in the birth chart, not the order of upcoming events. It does not decide whether a chart is favorable.','marker-lens'));
 const headings={
  'source-example-wealth-route':'The text describes Jeong acting before Mu, with Mu providing a route toward the Officer.',
  'source-example-later-pressure':'The text describes earlier Mu support and hour Jeong pressure as separate parts of this reading.',
  'commentary-counterexample-adjacent-pressure':'The commentary says the later Mu does not resolve pressure on nearby exposed Sin in this example.',
  'commentary-counterexample-other-stems':'The commentary gives Im and Gi a separate role despite Jeong appearing in the hour.',
  'position-unconfirmed':'A position needed for this example is not confirmed. No route is assigned.',
 };
 detail.append(node('p',headings[example.status],'marker-lens'));
 const list=node('ul');
 for(const {position,stem,role} of example.exposures){
  const named=node('li',positionName(position)+' stem '+stem+'; ');
  named.dataset.classicalNatalPosition=position;
  const link=node('a',role.split('-').map(word=>word[0].toUpperCase()+word.slice(1)).join(' '),'theory-link');
  link.href='ten-gods.html#'+role;named.append(link);list.append(named);
 }
 for(const position of example.unconfirmed)
  list.append(node('li',positionName(position)+' stem unconfirmed.'));
 detail.append(list);
 const reference=node('a','See the source example and its counterexamples','theory-link');
 reference.href='gap.html#stem-placement-in-ziping';detail.append(reference);
 return detail;
}

function renderObservedOfficerCase(example){
 const {anchor,arriving,officer,counterweight,source}=example;
 const card=node('article',null,'hidden-card');
 card.dataset.timingClassicalCase=counterweight.state;
 card.append(node('h3','A classical reading of this decade'));
 const detail=node('details',null,'tg-trace');
 detail.append(node('summary','Why the same roles can be read differently'),
  node('p','This example starts with '+anchor.dayStem+' as the Day Stem and '+anchor.monthBranch+' as the birth Month Branch. '+anchor.rootStem+' is one of the hidden stems in '+anchor.monthBranch+'.','marker-lens'));
 const list=node('ul');
 const terms=places=>places.map(position=>positionName(position)).join(', ');
 list.append(node('li','The decade at this observation is '+arriving.pillar+'. Its visible '+arriving.stem+' is Hurting Officer (Sanggwan).'),
  node('li','The birth chart has visible '+officer.stem+', Direct Officer (Jeonggwan), in: '+terms(officer.positions)+'.'));
 if(counterweight.positions.length)list.append(node('li','This reading follows Xu Lewu’s later commentary: visible '+counterweight.stem+' (Direct Resource) is the counterweight. It appears in: '+terms(counterweight.positions)+'. The two original roles still appear in the reading.'));
 else if(counterweight.uncheckedPositions.length)list.append(node('li','No visible '+counterweight.stem+' is established in the checked stems. Not resolved: '+terms(counterweight.uncheckedPositions)+'.'));
 else list.append(node('li','No visible '+counterweight.stem+' is present in these four birth stems. This does not rule out other kinds of support.'));
 const citation=node('p','Source: ','marker-lens');
 const link=node('a','Classical text: On cycles completing or changing a pattern (page '+source.printedPage+')','theory-link');
 link.href='https://upload.wikimedia.org/wikipedia/commons/f/fe/NLC416-11jh010455-35296_%E5%AD%90%E5%B9%B3%E7%9C%9F%E8%A9%AE.pdf#page='+source.pdfPage;
 link.target='_blank';link.rel='noopener';
 citation.append(link,'. This is one reading of an original example, not a forecast or a universal rule.');
 const explanation=node('a','Read the worked example and why Gap matters','theory-link');
 explanation.href='library.html#library-decade-and-natal-support';
 detail.append(list,node('p','In this reading, Mu Earth restrains natal Im Water. Visible Gap Wood can restrain Mu without erasing the original contact.','marker-lens'),citation,explanation);card.append(detail);
 return card;
}

function renderTimingOutlook(view,zone,daeunTransitions,ilunTransitions,boundaryTimeline,daeunCoverageEdge,ilunWindow,dailyActivation,dailyActivationPossibilities,dailyActivationExamples,contextualRolePairs,ilunCivilObservation){
 const box=node('section',null,'hidden-card');box.id='timing-outlook';
 box.append(node('h3','Timing outlook at the observation'),
  node('p','Read the longer background, then the nearer emphasis. These are conditional readings of Saju rules, not forecasts of specific events.','marker-lens'));
 const names={
  en:{daeun:'Daeun · Decade',seun:'Seun · Year',wolun:'Wolun · Month',ilun:'Ilun · Day'},
  ko:{daeun:'대운 · 10년',seun:'세운 · 1년',wolun:'월운 · 한 달',ilun:'일운 · 하루'},
  ja:{daeun:'大運・10年',seun:'年運・1年',wolun:'月運・1か月',ilun:'日運・1日'},
 };
 const withheld={'not-selected':'No Daeun direction selected.','birth-time-required':'An active decade cannot be assigned without a resolved birth time.',
  'before-birth':'Before the recorded birth.','before-first':'Before the modeled first decade.','after-coverage':'Beyond the modeled decade range.','not-started':'Before the modeled first decade.','after-modeled-range':'Beyond the modeled decade range.',
  'ambiguous-day-stem':'Birth Day Stem differs across possible clocks.','unknown-day-stem':'Birth Day Stem unavailable.',
  'birth-rule-unresolved':'The possible birth charts do not establish one active decade.',
  'outside-supported-range':'This period is outside the supported solar-cycle range.'};
 const structural={mixed:'Coordination and adjustment cues both appear; one does not cancel the other.',
  'coordination-only':'Some pairings suggest looking for coordination. This does not promise an easier period.',
  'adjustment-only':'Some pairings suggest reviewing how to respond to change. This does not predict a setback.',
  'neither-in-checked-signs':'No coordination or adjustment cues among the checked signs. That is not evidence of a clear or safe period.',
  withheld:'No confirmed birth signs are available for these structural checks.'};
 const fmt=new Intl.DateTimeFormat('en-GB',{dateStyle:'medium',timeStyle:'short',timeZone:zone});
 for(const [level,row] of Object.entries(view.at)){
  const details=node('details',null,'tg-trace');details.dataset.outlookLevel=level;
  const summary=node('summary');
  summary.append(dateWindowText('span',l=>names[l][level]+(row.pillar?' · '+untimedPillarText(row.pillar.pillar,l):''),'timing-outlook-pillar'));
  if(row.emphases.length){
   summary.append(': ');
   row.emphases.forEach((role,i)=>{if(i)summary.append(' / ');summary.append(node('span',role.label));});
  }
  details.append(summary,node('p',row.horizon,'marker-lens'));
  if(row.bounds?.startUtc&&(level==='seun'||level==='wolun')){
   details.append(timingSolarOutlookInterval(row.bounds,zone));
  }else if(row.bounds?.startUtc){
   const show=value=>fmt.format(new Date(value));
   details.append(node('p',(level==='daeun'?'Modeled active decade: ':'Solar interval: ')+show(row.bounds.startUtc)+' to '+show(row.bounds.endExclusiveUtc)+' (end excluded).','marker-lens'));
  }
  if(level==='daeun'&&daeunCoverageEdge){
   const {kind,utc}=daeunCoverageEdge;
   const stamp=timingSolarBoundaryTime(utc,zone),start=kind==='first-start';
   const note=node('p',null,'marker-lens');
   note.dataset.daeunCoverageEdge=kind;
   note.append(resultNative('span',{en:start?'The first modeled decade starts at ':'The modeled sequence stops at ',ko:start?'첫 대운 시작: ':'계산한 대운 범위 종료: ',ja:start?'最初の大運の開始：':'算出した大運の範囲の終了：'}),
    stamp,resultNative('span',{en:start?'. No decade is assigned before that instant.':'. No later decade is calculated here.',ko:start?'. 이 시각 전에는 대운을 표시하지 않습니다.':'. 이 시각 이후의 대운은 계산하지 않습니다.',ja:start?'。この時刻より前は大運を表示しません。':'。この時刻以降の大運は算出しません。'}));
   details.append(note);
  }
  if(level==='daeun'&&daeunTransitions.status==='compared')details.append(renderDaeunOutlookTransitions(daeunTransitions,zone));
  if(level==='ilun')details.append(renderObservedIlunActivation(dailyActivation,dailyActivationPossibilities,dailyActivationExamples),renderIlunOutlookTransitions(ilunTransitions,zone,ilunWindow,ilunCivilObservation));
  if(!row.emphases.length)details.append(node('p',withheld[row.status]??'No confirmed role interpretation at this observation.','marker-lens'));
  for(const item of row.emphases){
   const region=node('section');region.dataset.outlookEmphasis=item.id;
   const basis=node('p',null,'marker-lens');
   item.basis.forEach((role,i)=>{
    if(i)basis.append('; ');
    const link=node('a',role.role,'theory-link');link.href='ten-gods.html#'+role.roleId;
    basis.append((role.slot==='visible'?'Visible stem ':'Principal hidden stem ')+role.observedStem+' · ',link);
   });
   const question=timingReadingQuestion(level,item.id);
   const prompt=question?dateWindowText('p',l=>timingReadingQuestion(level,item.id,l)):node('p',item.opportunity);
   if(question)prompt.dataset.timingReadingQuestion=level;
   region.append(node('h4',item.label),prompt,node('p',item.caution),basis);
   details.append(region);
  }
  if(row.structure){
   const trace=node('details',null,'tg-trace');trace.dataset.outlookStructure=row.structure.pattern;
   trace.append(node('summary','Where the structural cues come from'),
    node('p',structural[row.structure.pattern]),node('p',row.structure.checked+' birth-sign checks resolved; '+row.structure.withheld+' withheld.','marker-lens'));
   const overlap=showTimingCueOverlap(row.structure.overlap);
   if(overlap)trace.append(overlap);
   for(const [group,label] of [['coordination','Coordination'],['adjustment','Adjustment'],['other','Other rule evidence']]){
    const list=node('ul');
    for(const match of row.structure[group]){
     const link=dateWindowText('a',l=>resultRule(match.label,l),'theory-link');link.href='natal-interactions.html#'+match.id;
     const li=node('li');li.append(dateWindowText('span',l=>resultPlace(match.position,match.axis,l)+' · '+resultSign(match.natal,match.axis,l)+' / '+resultSign(match.observed,match.axis,l)+': '),link);list.append(li);
    }
    if(list.children.length)trace.append(node('h4',label),list);
   }
   details.append(trace);
  }
  box.append(details);
 }
 const contrasts=node('details',null,'tg-trace');
 contrasts.append(node('summary','What carries into the shorter period?'));
 const labels={decadeToYear:'Decade to year',yearToMonth:'Year to month',monthToDay:'Month to day'};
 const language={'same-role':'same role carries through','same-direction-different-role':'same phase direction, different role','different-direction':'the shorter period brings a different emphasis'};
 for(const [key,rows] of Object.entries(view.comparisons)){
  contrasts.append(node('h4',labels[key]));
  if(!rows.length){contrasts.append(node('p','No comparable confirmed role slots.','marker-lens'));continue;}
  const list=node('ul');
  for(const row of rows)list.append(dateWindowText('li',l=>(l==='en'?(row.slot==='visible'?'Visible stem':'Principal hidden stem'):resultRoleSlot(row.slot,l))+': '+resultRole(row.first.role,l)+' → '+resultRole(row.second.role,l)+'; '+({en:language,ko:{'same-role':'같은 십성','same-direction-different-role':'오행 관계는 같고 십성은 다름','different-direction':'짧은 운에서 오행 관계가 달라짐'},ja:{'same-role':'同じ通変星','same-direction-different-role':'五行の関係は同じで通変星は別','different-direction':'短い運で五行の関係が変化'}})[l][row.pattern]+(l==='ja'?'。':'.')));
  contrasts.append(list);
  const shared=view.crossSlotThemes[key];
  if(shared.length){
   const themes=node('ul');themes.dataset.outlookCrossSlot=key;
   const trace=(roles,l)=>roles.map(role=>(l==='en'?(role.slot==='visible'?'visible':'principal hidden'):resultRoleSlot(role.slot,l))+' '+resultSign(role.observedStem,'stem',l)+' ('+resultRole(role.role,l)+')').join(', ');
   for(const theme of shared)themes.append(dateWindowText('li',l=>resultPhaseTheme(theme,l)+': '+trace(theme.first,l)+(l==='en'?' to ':' → ')+trace(theme.second,l)+(l==='ja'?'。':'.')));
   contrasts.append(node('p','A theme can carry through a different stem position. This does not count it twice.','marker-lens'),themes);
  }
  const partial=view.partialSlotThemes[key];
  if(partial.length){
   const [first,second]={decadeToYear:['daeun','seun'],yearToMonth:['seun','wolun'],monthToDay:['wolun','ilun']}[key];
   const list=node('ul');list.dataset.outlookPartialSlots=key;
   const sign=(row,l)=>resultSign(row.observedStem,'stem',l)+' ('+resultRole(row.role,l)+')';
   contrasts.append(node('h5','Same theme, some shared stem positions'),
    node('p','Both horizons describe this same observation. An extra position is separate evidence, not a stronger result.','marker-lens'));
   for(const theme of partial){
    const item=node('li');item.dataset.outlookPartialTheme=theme.id;
    item.append(node('strong',theme.label));const notes=node('ul');
    for(const {slot,first:a,second:b} of theme.shared){
     notes.append(dateWindowText('li',l=>{
      const prefix=l==='en'?(slot==='visible'?'Visible stem':'Principal hidden stem')+' in both: ':l==='ko'?'두 운의 '+resultRoleSlot(slot,l)+': ':'両方の運の'+resultRoleSlot(slot,l)+'：';
      return prefix+nativeTimingLevel[l][first]+' '+sign(a,l)+'; '+nativeTimingLevel[l][second]+' '+sign(b,l)+(l==='ja'?'。':'.');
     }));
    }
    for(const [label,rows] of [[first,theme.firstOnly],[second,theme.secondOnly]])for(const row of rows){
     notes.append(dateWindowText('li',l=>({en:(row.slot==='visible'?'Visible stem':'Principal hidden stem')+' contributes in '+nativeTimingLevel[l][label]+' only: ',ko:nativeTimingLevel[l][label]+'에만 나타나는 '+resultRoleSlot(row.slot,l)+': ',ja:nativeTimingLevel[l][label]+'だけで確認した'+resultRoleSlot(row.slot,l)+'：'})[l]+sign(row,l)+(l==='ja'?'。':'.')));
    }
    item.append(notes);list.append(item);
   }
   contrasts.append(list);
  }
 }
 if(view.returningThemes.length){
  const shortNames={daeun:'Decade',seun:'Year',wolun:'Month',ilun:'Day'},list=node('ul');
  contrasts.append(node('h4','Themes at separated horizons'),
   node('p','All four cycles are read at the same date and time. A theme can appear in the yearly and daily readings even if the monthly reading doesn’t show it.','marker-lens'));
  const roleText=(items,l)=>items.map(x=>resultSign(x.observedStem,'stem',l)+' ('+resultRole(x.role,l)+')').join(', ');
  for(const row of view.returningThemes){
   const item=node('li');item.dataset.outlookReturningTheme=row.id;
   item.append(dateWindowText('strong',l=>resultPhaseTheme(row,l)+': '),dateWindowText('span',l=>{
    const name=level=>l==='en'?shortNames[level]:nativeTimingLevel[l][level];
    const between=l==='en'?row.between.map(key=>shortNames[key].toLowerCase()).join(' and '):resultLevels(row.between,l);
    return name(row.firstLevel)+' '+roleText(row.first,l)+'; '+name(row.secondLevel)+' '+roleText(row.second,l)+
     ({en:'. Not found in the checked '+between+' roles.',ko:'. '+between+'의 십성에서는 확인되지 않습니다.',ja:'。'+between+'の通変星には該当しません。'})[l];
   }));
   list.append(item);
  }
  contrasts.append(list);
 }
 box.append(contrasts);
 const echoes=view.dailyStructuralEchoes;
 const everyday=node('details',null,'tg-trace');everyday.dataset.dailyStructuralEchoes='';
 everyday.append(node('summary','Which daily cues repeat in a longer period?'),
  node('p','A repeat uses the same rule, birth location and pair of signs at this observation. It does not add weight or measure how long the pattern lasts.','marker-lens'));
 if(echoes.matches.length){
  const list=node('ul');
  for(const row of echoes.matches){
   const item=node('li');item.dataset.dailyStructuralEcho=row.id;
   const link=node('a',row.label,'theory-link');link.href='natal-interactions.html#'+row.id;
   item.append(dateWindowText('span',l=>resultPair(row,l,l==='en'?' with ':' / ')+'; '),link,dateWindowText('span',l=>({en:'. Also checked in '+resultLevels(row.levels,l)+'.',ko:' · '+resultLevels(row.levels,l)+'에서도 확인',ja:'・'+resultLevels(row.levels,l)+'でも確認'})[l]));
   list.append(item);
  }
  everyday.append(list);
 }else everyday.append(node('p','No exact repeat in the checked signs.'));
 if(echoes.differentPairs.length){
  const list=node('ul');
  everyday.append(node('h5','Same rule at the same birth position, different sign'),
   node('p','These pairs are checked separately. They do not repeat the exact daily pairing.','marker-lens'));
  for(const row of echoes.differentPairs){
   const item=node('li');item.dataset.dailyStructuralDifferent=row.id;
   const link=node('a',row.label,'theory-link');link.href='natal-interactions.html#'+row.id;
   item.append(dateWindowText('span',l=>resultPlace(row.position,row.axis,l)+': '),link,dateWindowText('span',l=>(l==='en'?'; ':' · ')+[{levels:['ilun'],observed:row.observed},...row.alternatives].map(alt=>({en:resultLevels(alt.levels,l)+' pairs '+row.natal+' with '+alt.observed+'.',ko:resultLevels(alt.levels,l)+': '+resultSign(row.natal,row.axis,l)+' / '+resultSign(alt.observed,row.axis,l),ja:resultLevels(alt.levels,l)+'：'+resultSign(row.natal,row.axis,l)+' / '+resultSign(alt.observed,row.axis,l)})[l]).join(l==='en'?' ':' · ')));
   list.append(item);
  }
  everyday.append(list);
 }
 if(view.structuralContextContrasts.length){
  const context=node('details',null,'tg-trace');
  context.dataset.structuralContextContrasts='';
  context.append(node('summary','Where the day and a longer period differ'),
   node('p','At the same birth sign and location, one period shows a coordination cue while the other shows an adjustment cue with a different sign. Keep both in view. Neither cancels the other, and no score or event is inferred.','marker-lens'));
  const list=node('ul');
  for(const place of view.structuralContextContrasts){
   const entry=node('li');
   entry.append(dateWindowText('strong',l=>resultPlace(place.position,place.axis,l)+' '+resultSign(place.natal,place.axis,l)));
   const checks=node('ul');
   for(const {daily,longer} of place.contrasts){
    const item=node('li');
    const ruleLink=rule=>{
     const link=node('a',rule.label,'theory-link');link.href='natal-interactions.html#'+rule.id;return link;
    };
    item.append(dateWindowText('span',l=>nativeTimingLevel[l].ilun+' '+resultSign(daily.observed,place.axis,l)+' ('+toolResultCopy[l].lanes[daily.lane]+'): '),ruleLink(daily),'.');
    const otherChecks=node('ul');
    for(const row of longer){
     const other=node('li');
     other.append(dateWindowText('span',l=>resultLevels(row.levels,l)+' '+resultSign(row.observed,place.axis,l)+' ('+toolResultCopy[l].lanes[row.lane]+'): '),ruleLink(row),'.');
     if(row.levels.length>1)other.append(resultNative('span',{en:' Same checked pair, shown across these layers once.',ko:' 같은 조합이 여러 운에서 확인되어 한 번만 표시합니다.',ja:' 複数の運で確認した同じ組み合わせを一度だけ表示しています。'}));
     otherChecks.append(other);
    }
    item.append(otherChecks);checks.append(item);
   }
   const reading={
    'mixed-day':'Read the daily cues separately. They point in both directions relative to the longer periods.',
    'daily-friction-longer-coordination':'Consider addressing the immediate friction without discarding the longer arrangement.',
    'daily-coordination-longer-friction':'Use the immediate opening without assuming the longer constraint has lifted.',
   };
   entry.append(checks,node('p',reading[place.reading],'marker-lens'));
   const {precedent,uncheckedPositions}=place.natalContext;
   if(precedent.length){
    const natal=node('details',null,'tg-trace');natal.dataset.structuralContextNatal='';
    natal.append(node('summary','What is already present at birth?'),
     node('p','These are checked natal relationships involving this sign. They were present before either timing layer and do not count as new period evidence.','marker-lens'));
    const natalList=node('ul');
    for(const row of precedent){
     const li=node('li');li.append(dateWindowText('span',l=>row.participants.map(p=>resultPosition(p.position,l)+' '+resultSign(p.sign,place.axis,l)).join(' / ')+': '));
     const link=dateWindowText('a',l=>resultRule(row.label,l),'theory-link');link.href='natal-interactions.html#'+row.id;li.append(link);natalList.append(li);
    }
    natal.append(natalList);
    if(uncheckedPositions.length)natal.append(node('p','Not all natal positions were confirmed: '+uncheckedPositions.map(positionName).join(', ')+'.','marker-lens'));
    entry.append(natal);
   }else if(uncheckedPositions.length)entry.append(node('p','Natal context is incomplete. Unconfirmed positions were not treated as no match.','marker-lens'));
   else entry.append(node('p','No checked structural pair or group involves this birth sign in the natal chart.','marker-lens'));
   list.append(entry);
  }
  const study=node('a','Work through a timing contrast','theory-link');study.href='ilun.html#structural-context-contrast';
  const lesson=node('p');lesson.append(study);context.append(list,lesson);everyday.append(context);
 }
 if(echoes.dailyWithheld)everyday.append(node('p','Some daily positions were not checked.','marker-lens'));
 if(echoes.withheldLevels.length)everyday.append(node('p','Some evidence is unavailable in: '+
  echoes.withheldLevels.map(level=>timingLabels[level]).join(', ')+'.','marker-lens'));
 const longer=renderLongerStructuralContrasts(view.longerStructuralContrasts);
 if(longer)box.append(longer);
 const linkedRoles=renderContextualRolePairs(contextualRolePairs);
 if(linkedRoles)box.append(linkedRoles);
 box.append(everyday,renderTimingBoundaryTimeline(boundaryTimeline,zone));return box;
}

function renderObservedDecadeRoleContrast(view){
 if(!view.decade)return null;
 const details=node('details',null,'tg-trace');details.dataset.observedDecadeRoleContrast='';
 details.append(node('summary','How the active decade compares with the year and month'),
  node('p','Compare the same position against the birth Day Stem. A matching role in one position does not make the whole period match. A chosen reference decade does not affect this check.','marker-lens'));
 const state={
  'same-ten-god':'Same Ten God',
  'same-phase-relation':'Same Five-Phase relation, different Ten Gods',
  'different-phase-relation':'Different Five-Phase relations',
  withheld:'Not enough confirmed evidence to compare',
 };
 const label={visible:'Visible stem',principal:'Principal hidden stem'};
 const attachRole=(item,level,role)=>{
  item.append(dateWindowText('span',l=>(level==='daeun'?({en:'Active Daeun',ko:'현재 대운',ja:'現在の大運'})[l]:nativeTimingLevel[l][level])+': '));
  if(!role){item.append(resultNative('span',{en:'not available',ko:'미확인',ja:'未確認'}));return;}
  const link=dateWindowText('a',l=>resultRole(role.label,l),'theory-link');link.href='ten-gods.html#'+role.id;
  item.append(dateWindowText('span',l=>{
   const phases={ko:{wood:'목',fire:'화',earth:'토',metal:'금',water:'수'},ja:{wood:'木',fire:'火',earth:'土',metal:'金',water:'水'}};
   const polarities={ko:{yang:'양',yin:'음'},ja:{yang:'陽',yin:'陰'}};
   if(l==='en')return role.stem+' ('+role.phase+', '+role.polarity+'), ';
   const phase=phases[l][role.phase?.toLowerCase()]??role.phase,polarity=polarities[l][role.polarity?.toLowerCase()]??role.polarity;
   return resultSign(role.stem,'stem',l)+' ('+polarity+phase+'), ';
  }),link);
 };
 for(const [level,entry] of Object.entries(view.periods)){
  const group=node('div');group.dataset.observedDecadeRoleHorizon=level;
  group.append(dateWindowText('h4',l=>nativeTimingLevel[l][level]+(entry.pillar?' '+untimedPillarText(entry.pillar,l):'')));
  const list=node('ul');
  for(const [slot,row] of Object.entries(entry.slots)){
   const states={en:state,ko:{'same-ten-god':'같은 십성','same-phase-relation':'오행 관계는 같고 십성은 다름','different-phase-relation':'오행 관계가 다름',withheld:'확인할 근거 부족'},ja:{'same-ten-god':'同じ通変星','same-phase-relation':'五行の関係は同じで通変星は別','different-phase-relation':'五行の関係が異なる',withheld:'確認できた根拠が不足'}};
   const item=node('li');item.append(dateWindowText('span',l=>(l==='en'?label[slot]:resultRoleSlot(slot,l))+': '+states[l][row.status]+(l==='ja'?'。 ':'. ')));item.dataset.decadeRoleSlot=slot;
   item.dataset.decadeRoleStatus=row.status;
   if(row.decade||row.observed){
    attachRole(item,'daeun',row.decade);item.append('; ');attachRole(item,level,row.observed);
   }
   list.append(item);
  }
  group.append(list);details.append(group);
 }
 const guide=node('a','Compare two years against one active decade','theory-link');
 guide.href='seun.html#observed-decade-role-trace';const line=node('p');line.append(guide);details.append(line);
 return details;
}

function renderObservedBranchRoutes(view){
 if(view?.status!=='checked'||!view.groups.length)return null;
 const details=node('details',null,'tg-trace');details.dataset.observedBranchRoutes='';
 details.append(node('summary','Which periods supply a missing branch?'),
  node('p','For each branch group, a route uses one available period for each branch not already in that birth chart. When two periods supply the same branch, they are alternatives, not two contributions. These are rule checks, not a score or a predicted event.','marker-lens'));
 if(view.missingLevels.length)details.append(node('p','Not checked here: '+view.missingLevels.map(level=>timingLabels[level]).join(', ')+'.','marker-lens'));
 for(const group of view.groups){
  const section=node('section');section.dataset.observedBranchGroup=group.id;
  const heading=node('h5');
  const theory=dateWindowText('a',l=>resultRule(group.label,l),'theory-link');theory.href='natal-interactions.html#'+group.id;
  heading.append(theory,dateWindowText('span',l=>' ('+group.signs.map(sign=>resultSign(sign,'branch',l)).join(' / ')+')'));
  section.append(heading,node('p','Confirmed birth anchor: '+group.anchors.map(row=>positionName(row.position)+' '+row.sign).join('; ')+'.','marker-lens'));
  const list=node('ul');
  for(const pattern of group.patterns){
   if(pattern.status==='already-natal'){
    list.append(node('li','In a checked birth chart, this group is already present without a period.'));
    continue;
   }
   if(pattern.status==='not-established'){
    list.append(node('li','A checked birth chart cannot establish this group with the available periods.'));
    continue;
   }
   const row=node('li','Available routes for one birth-chart condition:');
   const choices=node('ul');
   for(const route of pattern.routes){
    const choice=dateWindowText('li',l=>route.map(step=>nativeTimingLevel[l][step.level]+' '+resultSign(step.sign,'branch',l)).join(' + '));
    choice.dataset.observedBranchRoute=route.map(step=>step.level).join(',');
    choices.append(choice);
   }
   row.append(choices);list.append(row);
  }
  section.append(list);details.append(section);
 }
 const link=node('a','Try the year or day branch example','theory-link');
 link.href='wolun.html#alternative-period-branch-routes';details.append(link);
 return details;
}

function renderLongFlow(view){
 const block=node('section',null,'hidden-card');block.id='timing-long-flow';
 const title=node('h3','Longer flow: decade, year and month');title.id='timing-long-flow-title';
 block.setAttribute('aria-labelledby',title.id);
 block.append(title);
 const at=view.atObservation;
 const observed=at.decade;
 const observedName=observed.pillar?'Active Daeun '+observed.order+' ('+observed.pillar+')':
  ({'before-first':'Before the first modeled decade','before-birth':'Observation is before birth',
    'after-coverage':'After the modeled decades','birth-time-required':'No active decade without a birth clock',
    'birth-rule-unresolved':'The traditional Daeun direction is unresolved',
    'not-selected':'No Daeun direction selected'})[observed.status]??'Active Daeun not available';
 const observedLine=dateWindowText('p',l=>(l==='en'?observedName:observed.pillar?(l==='ko'?'현재 ':'現在の')+resultDecadeCandidate({...observed,status:'active'},l):resultDecadeFallback[l][observed.status]??resultDecadeFallback[l].unknown)+(l==='ja'?'。':'.'),'marker-lens');
 observedLine.dataset.observedLongFlowDecade=observed.status;
 block.append(observedLine);
 block.append(node('p',at.recurring.length?'Some of the same birth-sign patterns repeat across the observed longer periods.':'No exact repeating structural pair among the available observed longer periods.'));
 function patternDetails(flow,label,mode){
  const details=node('details',null,'tg-trace');details.dataset.longFlowBasis=mode;
  details.append(dateWindowText('summary',l=>l==='en'?label:mode==='reference'?({ko:'선택한 대운을 기준으로 흐름 비교',ja:'選んだ大運を基準に流れを比較'})[l]:({ko:'장기 흐름 보기',ja:'長期の流れを見る'})[l]));
  for(const [key,heading] of [['recurring','Same pair, more than one horizon'],['differentPairs','Same rule, different signs'],['singleHorizon','One horizon only']]){
   details.append(node('h4',heading));
   if(!flow[key].length){details.append(node('p','None among the confirmed checks.'));continue;}
   const list=node('ul');
   for(const item of flow[key]){
    const link=node('a',item.label,'theory-link');link.href='natal-interactions.html#'+item.id;
    const row=node('li');row.append(dateWindowText('span',l=>resultPlace(item.position,item.axis,l)+': '),link,dateWindowText('span',l=>'; '+item.evidence.map(x=>resultSign(item.natal,item.axis,l)+(l==='en'?' with ':' / ')+resultSign(x.observed,item.axis,l)+' ('+resultLevels(x.levels,l)+')').join('; ')));list.append(row);
   }
   details.append(list);
  }
  details.append(node('p','Repeating a pairing does not make it stronger or more certain. Daily checks and symbolic markers are shown separately.','marker-lens'));
  return details;
 }
 block.append(patternDetails(at,'See the longer-flow patterns','observation'));
 if(view.available.includes('daeun')&&view.referenceOrder!==observed.order){
  block.append(patternDetails(view,'See patterns with the selected reference decade','reference'));
 }
 block.append(renderLongBranchGroups(view.branchGroups));
 if(view.concurrentSolarGroups)block.append(renderConcurrentSolarGroups(view.concurrentSolarGroups));
 if(view.observedDaeunGroups&&view.observedDaeunGroups.status!=='not-selected')block.append(renderObservedDaeunGroups(view.observedDaeunGroups));
 const roleContrast=renderObservedDecadeRoleContrast(at.decadeRoles);
 if(roleContrast)block.append(roleContrast);
 const branchRoutes=renderObservedBranchRoutes(view.observedBranchRoutes);
 if(branchRoutes)block.append(branchRoutes);
 block.append(renderLongRolePatterns(view.rolePatterns),renderLongerQuestions(view.questions));return block;
}

const toolResultCopy={
 en:{positions:{year:'Year',month:'Month',day:'Day',hour:'Hour'},axes:{stem:'stem',branch:'branch'},levelJoin:' and ',first:'First date',later:'Later date',
  visible:'visible stem',principal:'principal hidden stem',lanes:{coordination:'coordination',adjustment:'adjustment'},
  roleKinds:{exact:'Exact Ten God',sameDirection:'Same Five-Phase direction, different Ten God','no-match':'No matching Ten God'},
  checks:{matched:'Rule evidence shown',unknown:'Birth sign unknown',ambiguous:'Birth sign ambiguous','no-supported-match':'No supported match','outside-supported-range':'Period outside the supported solar-cycle range'}},
 ko:{positions:{year:'연주',month:'월주',day:'일주',hour:'시주'},axes:{stem:'천간',branch:'지지'},levelJoin:'·',first:'첫 번째 날짜',later:'두 번째 날짜',
  visible:'천간',principal:'지장간 본기',lanes:{coordination:'조화',adjustment:'조정'},
  roleKinds:{exact:'같은 십성',sameDirection:'오행 관계는 같고 십성은 다름','no-match':'같은 십성 없음'},
  checks:{matched:'해당 규칙 확인',unknown:'출생 간지 미확인',ambiguous:'출생 간지 후보가 여럿','no-supported-match':'해당 규칙 없음','outside-supported-range':'지원하는 절기 범위 밖'}},
 ja:{positions:{year:'年柱',month:'月柱',day:'日柱',hour:'時柱'},axes:{stem:'天干',branch:'地支'},levelJoin:'・',first:'最初の日付',later:'後の日付',
  visible:'天干',principal:'蔵干の本気',lanes:{coordination:'調和',adjustment:'調整'},
  roleKinds:{exact:'同じ通変星',sameDirection:'五行の関係は同じで通変星は別','no-match':'同じ通変星なし'},
  checks:{matched:'該当規則を確認',unknown:'出生の干支は未確認',ambiguous:'出生の干支に複数の候補','no-supported-match':'該当する規則なし','outside-supported-range':'対応する節気の範囲外'}},
};
const resultPosition=(position,l)=>toolResultCopy[l].positions[position]??position;
const resultSign=(sign,axis,l)=>branchOverlapGlyph(sign,l,axis==='branch');
const resultPlace=(position,axis,l)=>resultPosition(position,l)+(l==='ja'?'の':' ')+toolResultCopy[l].axes[axis];
const resultLevels=(levels,l)=>levels.map(level=>nativeTimingLevel[l][level]).join(toolResultCopy[l].levelJoin);
const resultPair=(row,l,separator=' / ')=>
 resultPlace(row.position,row.axis,l)+': '+resultSign(row.natal,row.axis,l)+separator+resultSign(row.observed,row.axis,l);
const resultRole=(role,l)=>l==='en'?role:(branchOverlapRoles[role]?.[l==='ko'?0:1]??role);
const resultRuleAliases={'Stem combination':['천간합','天干合'],'Stem clash':['천간충','天干冲'],'Punishment trio':['삼형','三刑'],'Complete punishment trio':['삼형 완성','三刑成立']};
const resultRule=(label,l)=>l==='en'?label:((branchOverlapRules[label]??resultRuleAliases[label])?.[l==='ko'?0:1]??label);
const resultRoleSlot=(slot,l)=>toolResultCopy[l][slot==='visible'?'visible':'principal'];
const resultNative=(tag,values,cls)=>dateWindowText(tag,l=>values[l],cls);
const resultDecadeFallback={
 en:{'before-first':'Before the first modeled decade','before-birth':'Observation is before birth','after-coverage':'After the modeled decades','birth-time-required':'No active decade without a birth clock','birth-rule-unresolved':'The traditional Daeun direction is unresolved','not-selected':'No Daeun direction selected',unknown:'Active Daeun not available'},
 ko:{'before-first':'첫 대운이 시작되기 전입니다','before-birth':'출생 이전입니다','after-coverage':'계산한 대운 범위를 지났습니다','birth-time-required':'출생 시각이 없어 해당 대운을 확정할 수 없습니다','birth-rule-unresolved':'대운 방향을 확정할 수 없습니다','not-selected':'대운 방향을 선택하지 않았습니다',unknown:'해당 대운을 확인할 수 없습니다'},
 ja:{'before-first':'最初の大運が始まる前です','before-birth':'出生より前です','after-coverage':'計算した大運の範囲を過ぎています','birth-time-required':'出生時刻が不明のため該当する大運を特定できません','birth-rule-unresolved':'大運の方向を特定できません','not-selected':'大運の方向が未選択です',unknown:'該当する大運を確認できません'},
};
const resultTimingDirection=(direction,l)=>({en:direction==='forward'?'Forward':'Reverse',ko:direction==='forward'?'순행':'역행',ja:direction==='forward'?'順行':'逆行'})[l];
const resultDecadeCandidate=(row,l)=>row.status==='active'?
 ({en:'Period '+row.order+' ('+row.pillar+')',ko:row.order+'번째 대운 ('+untimedPillarText(row.pillar,l)+')',ja:row.order+'番目の大運（'+untimedPillarText(row.pillar,l)+'）'})[l]:
 (resultDecadeFallback[l][row.status]??resultDecadeFallback[l].unknown);
const observationPeriodCopy=(period,l)=>{
 if(period?.status==='active')return (l==='ko'?'조회 시각에 해당하는 대운: ':'観測時点に該当する大運：')+resultDecadeCandidate({...period,pillar:period.pillar.pillar},l)+(l==='ja'?'。':'.');
 return (resultDecadeFallback[l][period?.status]??resultDecadeFallback[l]['birth-time-required'])+(l==='ja'?'。':'.');
};
const resultPositionSign=(row,l,axis='branch')=>resultPosition(row.position,l)+' '+resultSign(row.sign,axis,l);
const resultSolarBranch=(view,level,l)=>nativeTimingLevel[l][level]+' '+resultSign(view.observed[level],'branch',l);
const resultPhaseTheme=(item,l)=>({
 ko:{'shared-capacity':'역할 분담과 경계',output:'만들고 표현하기',allocation:'시간과 자원의 배분',constraints:'기대와 제약',support:'준비와 지원'},
 ja:{'shared-capacity':'役割分担と境界',output:'創作と表現',allocation:'時間と資源の配分',constraints:'期待と制約',support:'準備と支援'},
})[l]?.[item.id]??item.label;
const resultPerson=(person,l)=>({en:'Chart ',ko:'명식 ',ja:'命式 '})[l]+person.toUpperCase();
const resultElapsed=(ms,l)=>relationshipScaleDuration(ms,l)||(l==='ko'?'0초':l==='ja'?'0秒':'0 s');
const resultTimingArrow=(before,after,l)=>untimedPillarText(before,l)+(l==='en'?' to ':' → ')+untimedPillarText(after,l);
const resultGroupSigns=(signs,l)=>signs.map(sign=>resultSign(sign,'branch',l)).join(' / ');
const resultGroupState=(english,state,l)=>{
 if(l==='en')return english[state];
 const key=state==='already-natal'?'already':state==='natal-completeness-unknown'?'unknown':state.startsWith('both-')?'both':'one';
 return ({
  ko:{already:'세 지지가 이미 원국에 있습니다.',unknown:'아직 확인하지 못한 원국 자리에 따라 해석이 달라질 수 있습니다.',both:'두 운에서 서로 다른 지지가 보태집니다.',one:'한 운에서 지지가 보태집니다.'},
  ja:{already:'三つの地支はすでに命式にあります。',unknown:'命式の未確認の位置により読み方が変わる場合があります。',both:'二つの運が異なる地支を補います。',one:'一つの運から地支が加わります。'},
 })[l][key];
};


function renderChangedRulePairs(groups){
 if(!groups.length)return null;
 const changed=node('section');changed.dataset.structuralRuleChanged='';
 changed.append(node('h5','Same rule, different pairing'));
 const list=node('ul');
 for(const group of groups){
  const item=node('li');
  const link=node('a',group.label,'theory-link');link.href='natal-interactions.html#'+group.id;
  const grid=node('div',null,'date-field-grid');
  grid.dataset.structuralRuleSides='';
  for(const [side,label] of [['before','Before cutoff'],['after','After cutoff']]){
   const summary=node('dl',null,'period-evidence-side');
   summary.dataset.structuralRuleSide=side;
   summary.append(node('dt',label),dateWindowText('dd',l=>group[side].map(row=>resultPair(row,l,l==='en'?' with ':' / ')).join('; ')));
   grid.append(summary);
  }
  item.append(link,grid);
  item.dataset.structuralChangedRule=group.id;
  list.append(item);
 }
 changed.append(list);return changed;
}

function renderStructuralPeriodChanges(positions,level){
 const details=node('details',null,'tg-trace');details.dataset.structuralPeriodChanges=level;
 details.append(node('summary','Which birth-sign pairings change?'),
  node('p','Compare the exact rule and pair of signs. A rule with a different observed sign is a new pairing, not retained evidence.','marker-lens'));
 const lanes=summarizeStructuralCutover(positions);
 const regrouped=renderChangedRulePairs(lanes.sameRuleDifferentPair);
 if(regrouped)details.append(regrouped);
 for(const [key,label] of [['retained','Same pairing on both sides'],['onlyBefore','Only before the cutoff'],['onlyAfter','Only after the cutoff']]){
  const section=node('section');section.dataset.periodPairLane=key;section.append(node('h5',label));
  if(!lanes[key].length)section.append(node('p','No supported match among the checked signs.','marker-lens'));
  else{
   const list=node('ul');
   for(const row of lanes[key]){
    const link=node('a',row.label,'theory-link');link.href='natal-interactions.html#'+row.id;
    const li=node('li');li.dataset.periodStructuralRule=row.id;
    li.append(dateWindowText('span',l=>resultPair(row,l,l==='en'?' with ':' / ')+'; '),link);
    list.append(li);
   }
   section.append(list);
  }
  details.append(section);
 }
 if(lanes.withheld.length)details.append(dateWindowText('p',l=>({en:'Not checked: ',ko:'확인하지 못한 원국 자리: ',ja:'確認できなかった命式の位置：'})[l]+lanes.withheld.map(row=>resultPlace(row.position,row.axis,l)).join(', ')+(l==='ja'?'。':'.'),'marker-lens'));
 return details;
}

function renderDaeunOutlookTransitions(view,zone){
 const box=node('details',null,'tg-trace');box.dataset.daeunOutlook='compared';
 box.append(node('summary','How this decade changes'),
  resultNative('p',{en:'Based on the decade containing the observation, not the selected reference. Dates are shown in '+zone+' on the elapsed-time model.',ko:'비교용으로 선택한 대운이 아니라 조회 시각에 해당하는 대운을 살펴봅니다. 경과 시간을 기준으로 환산해 '+zone+' 현지 시각으로 표시합니다.',ja:'比較用に選んだ大運ではなく、観測時点に該当する大運を見ます。経過時間を換算し、'+zone+' の現地時刻で示します。'},'marker-lens'));
 const lesson=node('a','Work through a modeled decade change','theory-link');
 lesson.href='daeun.html#modeled-outlook-transition';
 box.append(lesson);
 for(const [key,title] of [['next','Next modeled transition'],['entered','How this decade began']]){
  const boundary=view[key],panel=node('section');panel.dataset.daeunTransition=key;
  panel.append(node('h4',title));
  if(!boundary){
   panel.append(resultNative('p',{
    en:key==='next'?'No later decade in this modeled sequence.':'No earlier decade in this modeled sequence.',
    ko:key==='next'?'계산한 범위에 다음 대운이 없습니다.':'계산한 범위에 이전 대운이 없습니다.',
    ja:key==='next'?'算出した範囲に次の大運はありません。':'算出した範囲に前の大運はありません。',
   },'marker-lens'));
  }else{
   const stamp=timingSolarBoundaryTime(boundary.atUtc,zone);
   const b=boundary.before,c=boundary.after;
   const details=node('details',null,'tg-trace'),summary=node('summary');
   summary.append(dateWindowText('span',l=>({en:'Period '+b.order+' ('+b.pillar.pillar+') to '+c.order+' ('+c.pillar.pillar+') on ',ko:'대운 '+b.order+' ('+untimedPillarText(b.pillar.pillar,l)+') → '+c.order+' ('+untimedPillarText(c.pillar.pillar,l)+') · ',ja:'大運 '+b.order+'（'+untimedPillarText(b.pillar.pillar,l)+'）→ '+c.order+'（'+untimedPillarText(c.pillar.pillar,l)+'）・'})[l]),stamp);
   details.append(summary,renderOutlookTransition(boundary.outlookTransition,'daeun'),renderStructuralPeriodChanges(boundary.positions,'daeun'));
   panel.append(details);
  }
  box.append(panel);
 }
 return box;
}

function renderIlunContextAtCutoff(view){
 if(!view||!(view.before.contrasts.length||view.after.contrasts.length||view.coverage.changed.length))return null;
 const block=node('details',null,'tg-trace');block.dataset.ilunStructuralContext=view.coverage.status;
 block.append(node('summary','Do the longer periods change at this cutoff?'));
 const names=rows=>rows.map(level=>timingLabels[level]).join(', ');
 const {changed,unchanged,withheld}=view.coverage;
 if(changed.length)block.append(node('p','Also changes here: '+names(changed)+'. Do not attribute the whole change to Ilun alone.'));
 if(unchanged.length)block.append(node('p','Same on both sides: '+names(unchanged)+'.'));
 if(withheld.length)block.append(node('p','Not confirmed on both sides: '+names(withheld)+'. A missing layer is not assumed stable.','marker-lens'));
 const changedReads=view.changes.filter(row=>row.status!=='unchanged');
 if(changedReads.length){
  const changes=node('ul');changes.dataset.ilunContextChanges='';
  const patterns={
   en:{'mixed-day':'mixed daily cues','daily-friction-longer-coordination':'daily friction with longer coordination','daily-coordination-longer-friction':'daily coordination with longer friction'},
   ko:{'mixed-day':'일운에서 맞물리는 단서와 조정할 단서가 함께 나타남','daily-friction-longer-coordination':'일운에서는 조정이 필요하지만 장기 흐름에서는 맞물림','daily-coordination-longer-friction':'일운에서는 맞물리지만 장기 흐름에서는 조정이 필요함'},
   ja:{'mixed-day':'日運にかみ合う手がかりと調整を要する手がかりが併存','daily-friction-longer-coordination':'日運は調整を要するが、長期の流れはかみ合う','daily-coordination-longer-friction':'日運はかみ合うが、長期の流れは調整を要する'},
  };
  const descriptions={
   en:{added:(a,b)=>'A contrast appears: '+b+'.',removed:()=> 'The contrast no longer appears among the checked layers.','changes-reading':(a,b)=>'Changes from '+a+' to '+b+'.','same-reading-new-evidence':()=> 'The broad reading stays the same, but the matching signs, rules or periods change.'},
   ko:{added:(a,b)=>'단기와 장기 흐름에 차이가 생깁니다: '+b+'.',removed:()=> '확인한 운에서 단기와 장기 흐름의 차이가 더는 나타나지 않습니다.','changes-reading':(a,b)=>'전환 전: '+a+' · 전환 후: '+b+'.','same-reading-new-evidence':()=> '큰 흐름은 같지만 근거가 되는 글자, 규칙 또는 운이 달라집니다.'},
   ja:{added:(a,b)=>'短期と長期の流れに違いが現れます：'+b+'。',removed:()=> '確認した運に短期と長期の違いは見られなくなります。','changes-reading':(a,b)=>'切り替え前：'+a+'・切り替え後：'+b+'。','same-reading-new-evidence':()=> '大筋は同じですが、根拠となる干支・規則・運が変わります。'},
  };
  for(const row of changedReads){
   const item=dateWindowText('li',l=>resultPlace(row.position,row.axis,l)+' '+resultSign(row.natal,row.axis,l)+': '+descriptions[l][row.status](patterns[l][row.before],patterns[l][row.after]));
   item.dataset.ilunContextChange=row.status;changes.append(item);
  }
  block.append(changes);
 }
 const sides=node('div',null,'hidden-pillars');
 for(const [key,title] of [['before','Just before'],['after','At the cutoff']]){
  const state=view[key],part=node('section',null,'hidden-card');
  part.dataset.ilunContextSide=key;
  part.append(node('h5',title+' · '+state.pillars.ilun.pillar));
  if(!state.contrasts.length)part.append(node('p','No contrasting pair at the same natal sign among the checked layers.','marker-lens'));
  else{
   const list=node('ul');
   for(const place of state.contrasts)for(const {daily,longer} of place.contrasts){
    const item=node('li');item.append(dateWindowText('span',l=>resultPlace(place.position,place.axis,l)+' '+resultSign(place.natal,place.axis,l)+': '+nativeTimingLevel[l].ilun+' '+resultSign(daily.observed,place.axis,l)+' ('));
    const link=dateWindowText('a',l=>resultRule(daily.label,l),'theory-link');link.href='natal-interactions.html#'+daily.id;
    item.append(link,dateWindowText('span',l=>({en:') compared with ',ko:') · 장기 흐름: ',ja:'）・長期の流れ：'})[l]+longer.map(row=>resultLevels(row.levels,l)+' '+resultSign(row.observed,place.axis,l)+' ('+resultRule(row.label,l)+')').join('; ')+(l==='ja'?'。':'.')));
    list.append(item);
   }
   part.append(list);
  }
  sides.append(part);
 }
 const foot=node('p',null,'marker-lens');
 const guide=node('a','See how the two instants are compared','theory-link');guide.href='ilun.html#structural-context-contrast';foot.append(guide);
 block.append(sides,foot);return block;
}

const observedIlunCopy={
 en:{title:'What the local clock actually did',basis:p=>'Day pillar at the observation: '+p+'. These verified changes are separate from the local cutoff rule below.',
  entered:'Checked entry',next:'Checked departure',missing:'No change verified in the nearby window.',
  civil:'Local day cutoff',back:'Clock moved back',ahead:'Clock moved forward',change:(c,a,b)=>c+': '+a+' → '+b,
  duration:d=>'The day pillar held for '+d+'.',roles:'Ten Gods at this change',visible:'Visible stem',principal:'Principal hidden stem',
  unknown:'No Ten God comparison without a confirmed birth Day Stem.',guide:'Compare the two midnights in St. John’s'},
 ko:{title:'시계가 바뀐 날의 일운',basis:p=>'조회 시각의 일진은 '+p+'입니다. 규칙상 교체 시각과 실제로 일진이 바뀐 시각을 따로 표시합니다.',
  entered:'이 일진이 시작된 시각',next:'다음 일진으로 바뀐 시각',missing:'이 시간대에는 일진이 바뀐 시각을 확인하지 못했습니다.',
  civil:'일진 교체 시각',back:'시계를 뒤로 돌림',ahead:'시계를 앞으로 돌림',change:(c,a,b)=>c+' · '+a+' → '+b,
  duration:d=>'이 일진이 이어진 시간은 '+d+'입니다.',roles:'교체 전후 십성',visible:'일진의 천간',principal:'지장간 본기',
  unknown:'출생 일간이 확정되지 않아 십성을 비교하지 않습니다.',guide:'세인트존스에서 자정이 두 번 온 사례'},
 ja:{title:'時計が変わった日の日運',basis:p=>'観測時点の日柱は'+p+'です。日替わりの規則と、実際に日柱が変わった時刻を分けて示します。',
  entered:'この日柱に切り替わった時刻',next:'次の日柱に切り替わった時刻',missing:'前後の時間帯では切り替わりを確認できませんでした。',
  civil:'日替わり',back:'時計を戻した',ahead:'時計を進めた',change:(c,a,b)=>c+'：'+a+' → '+b,
  duration:d=>'この日柱が続いた時間：'+d,roles:'切り替わり前後の通変星',visible:'日運の天干',principal:'蔵干の本気',
  unknown:'出生の日干が確定していないため、通変星は比較しません。',guide:'セントジョンズで午前0時が二度あった事例'},
};
function renderObservedIlunClockChange(view,zone){
 if(!view)return null;
 const section=node('section',null,'hidden-card');section.dataset.ilunCivilObservation=view.status;
 const word=(tag,fn,klass)=>dateWindowText(tag,l=>fn(observedIlunCopy[l],l),klass);
 section.append(word('h4',t=>t.title),word('p',(t,l)=>t.basis(untimedPillarText(view.current,l)),'marker-lens'));
 const list=node('ul');
 for(const key of ['entered','next']){
  const actual=view[key],item=node('li');item.dataset.actualIlunEndpoint=key;
  item.append(word('b',t=>t[key]),' ');
  if(actual){
   const stamp=word('time',(_,l)=>new Intl.DateTimeFormat({en:'en-GB',ko:'ko-KR',ja:'ja-JP'}[l],{
    timeZone:zone,day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit',second:'2-digit',
    hourCycle:'h23',timeZoneName:'shortOffset',
   }).format(new Date(actual.utc)));
   stamp.dateTime=actual.utc;
   const clock=actual.kind==='civil'?'civil':actual.name==='Local clock rolls back'?'back':'ahead';
   item.append(stamp,word('p',(t,l)=>t.change(t[clock],untimedPillarText(actual.before.pillar,l),untimedPillarText(actual.after.pillar,l)),'marker-lens'));
   const trace=actual.roleTransition;
   if(trace.status==='compared'){
    const roles=node('details',null,'tg-trace');
    roles.append(word('summary',t=>t.roles));
    const rows=node('ul');
    for(const [slot,part] of Object.entries(trace.slots)){
     if(!part.before||!part.after)continue;
     const row=node('li');row.dataset.actualIlunRole=slot;row.dataset.roleBefore=part.before.id;row.dataset.roleAfter=part.after.id;
     const role=data=>{
      const link=word('a',(_,l)=>(l==='en'?data.label:branchOverlapRoles[data.label]?.[l==='ko'?0:1]??data.label)
       +' ('+branchOverlapGlyph(data.stem,l,false)+')','theory-link');
      link.href='ten-gods.html#'+data.id;return link;
     };
     row.append(word('span',t=>t[slot]+': '),role(part.before),' → ',role(part.after));rows.append(row);
    }
    roles.append(rows);item.append(roles);
   }else item.append(word('p',t=>t.unknown,'marker-lens'));
  }else item.append(word('span',t=>t.missing));
  list.append(item);
 }
 section.append(list);
 if(view.elapsedMs!==null){
  const line=word('p',(t,l)=>t.duration(relationshipScaleDuration(view.elapsedMs,l)),'marker-lens');
  line.dataset.actualIlunElapsedMs=view.elapsedMs;section.append(line);
 }
 const guide=word('a',t=>t.guide,'theory-link');guide.href='ilun.html#repeated-clock-day-pillar';
 const line=node('p');line.append(guide);section.append(line);return section;
}

const ilunBoundaryCopy={
 en:{title:'When the day pillar changes',rule:(time,zone)=>'The day pillar normally changes at '+time+' local time ('+zone+'). The longitude correction for the birth chart does not change this cutoff.',
  duration:n=>'Time between the two verified cutoffs: '+n+'.',why:' A clock adjustment made this day longer or shorter than 24 hours. ',
  lesson:'Compare shorter and longer calendar days',next:'Next cutoff under the day rule',entered:'Cutoff that starts the current day pillar',
  gap:'The local clock skipped this time. There is no exact cutoff at that label.',
  repeated:'This local time occurred twice. The rule alone does not pick one occurrence.',
  range:'The adjacent date is outside the supported calendar.',other:'A unique adjacent day-pillar change could not be verified.',
  local:(date,time,why)=>date+' at '+time+': '+why,transition:(a,b)=>a+' → '+b+' · '},
 ko:{title:'일진이 바뀌는 시각',rule:(time,zone)=>'조회 지역('+zone+')의 현지 시각 '+time+'에 일진이 바뀌는 기준입니다. 출생지 경도 보정은 이 시각에 영향을 주지 않습니다.',
  duration:n=>'확인된 두 교체 시각 사이의 간격은 '+n+'입니다.',why:' 시계 조정으로 이날의 길이가 24시간과 달랐습니다. ',
  lesson:'24시간보다 짧거나 긴 날 비교',next:'규칙상 다음 일진이 시작되는 시각',entered:'규칙상 현재 일진이 시작된 시각',
  gap:'시계를 앞으로 조정하면서 이 시각을 건너뛰었습니다. 이 시각 자체를 교체 시점으로 볼 수 없습니다.',
  repeated:'이 현지 시각은 두 번 있었습니다. 규칙만으로 어느 쪽인지 정할 수 없습니다.',
  range:'앞뒤 날짜 중 하나가 계산 범위를 벗어났습니다.',other:'일진이 바뀐 시점을 하나로 확인할 수 없습니다.',
  local:(date,time,why)=>date+' '+time+' · '+why,transition:(a,b)=>a+' → '+b+' · '},
 ja:{title:'日柱が切り替わる時刻',rule:(time,zone)=>'日柱は観測地（'+zone+'）の現地時刻'+time+'を境に切り替わります。出生地の経度補正はこの時刻に影響しません。',
  duration:n=>'確認できた二つの日替わり時刻の間隔：'+n,why:' 時計の調整により、この日は24時間とは異なります。 ',
  lesson:'24時間より短い日と長い日を比べる',next:'規則上、次の日柱が始まる時刻',entered:'規則上、現在の日柱が始まった時刻',
  gap:'時計を進めたため、この時刻は存在しません。この時刻を切り替わりの基準にはできません。',
  repeated:'この現地時刻は二度ありました。規則だけではどちらか一方に決められません。',
  range:'前後いずれかの日付が計算範囲外です。',other:'日柱が切り替わった時刻を一つに特定できません。',
  local:(date,time,why)=>date+' '+time+'：'+why,transition:(a,b)=>a+' → '+b+' · '},
};
function renderIlunOutlookTransitions(view,zone,window,ilunCivilObservation){
 const box=node('details',null,'tg-trace');box.dataset.ilunOutlook='true';
 const word=(tag,fn,klass)=>dateWindowText(tag,l=>fn(ilunBoundaryCopy[l],l),klass);
 const rule=view.next.dayRule==='late-rat'?'23:00':'00:00';
 const basis=word('p',t=>t.rule(rule,zone),'marker-lens');basis.dataset.ilunNominalRule=rule;
 box.append(word('summary',t=>t.title),basis);
 const witnessed=renderObservedIlunClockChange(ilunCivilObservation,zone);if(witnessed)box.append(witnessed);
 if(window){
  const note=node('p',null,'marker-lens');
  note.dataset.ilunElapsedMs=window.elapsedMs;
  note.append(word('span',(t,l)=>t.duration(relationshipScaleDuration(window.elapsedMs,l))));
  if(window.elapsedMs!==86400000){
   const lesson=word('a',t=>t.lesson,'theory-link');lesson.href='ilun.html#civil-clock-duration';
   note.append(word('span',t=>t.why),lesson);
  }
  box.append(note);
 }
 const reasons={'clock-gap':'gap','clock-repeated':'repeated','outside-supported-range':'range','non-adjacent':'other'};
 for(const key of ['next','entered']){
  const boundary=view[key],panel=node('section');panel.dataset.ilunTransition=key;
  panel.append(word('h4',t=>t[key]));
  if(!boundary.atUtc){
   const note=word('p',(t,l)=>{
    const date=new Intl.DateTimeFormat({en:'en-GB',ko:'ko-KR',ja:'ja-JP'}[l],{dateStyle:'medium',timeZone:'UTC'})
     .format(new Date(boundary.date+'T00:00:00Z'));
    return t.local(date,boundary.time,t[reasons[boundary.status]??'other']);
   },'marker-lens');
   note.dataset.ilunNominalStatus=boundary.status;panel.append(note);
  }else{
   const stamp=word('time',(_,l)=>calendarNoonClock(boundary.atUtc,zone,l));stamp.dateTime=boundary.atUtc;
   const trace=node('details',null,'tg-trace'),summary=node('summary');
   summary.append(word('span',(t,l)=>t.transition(untimedPillarText(boundary.before.pillar,l),untimedPillarText(boundary.after.pillar,l))),stamp);
   trace.append(summary,renderOutlookTransition(boundary.outlookTransition,'ilun'),renderStructuralPeriodChanges(boundary.positions,'ilun'));
   const context=renderIlunContextAtCutoff(boundary.structuralContextTransition);
   if(context)trace.append(context);
   panel.append(trace);
  }
  box.append(panel);
 }
 return box;
}

function renderOutlookTransition(view,kind='solar'){
 const block=node('section');if(kind==='solar')block.dataset.solarOutlook=view.status;
 else if(kind==='ilun')block.dataset.ilunOutlookTransition=view.status;
 else block.dataset.daeunOutlookTransition=view.status;
 block.append(node('h4','What comes into focus?'));
 if(view.status!=='compared'){
  block.append(node('p','No outlook comparison without a confirmed birth Day Stem. The calendar boundary is still shown.','marker-lens'));
  return block;
 }
 const humanSlot=slot=>slot==='visible'?'visible stem':'principal hidden stem';
 const rows=[['retained','Stays in focus'],['onlyAfter','Appears after the boundary'],['onlyBefore','Present before the boundary']];
 for(const [key,label] of rows){
  if(!view[key].length)continue;
  const list=node('ul');if(kind==='solar')list.dataset.solarOutlookLane=key;
  else if(kind==='ilun')list.dataset.ilunOutlookLane=key;
  else list.dataset.daeunOutlookLane=key;
  for(const r of view[key]){
   const li=node('li');li.append(node('b',r.label),': ');
   if(key==='retained'){
    const names=trace=>trace.map(x=>humanSlot(x.slot)+' ('+x.role+')').join(' and ');
    li.append(names(r.before)+' → '+names(r.after)+'.');
    const {kept,changed,removed,added}=r.basisChange;
    const describe=x=>humanSlot(x.slot)+' '+x.stem+' ('+x.role+')';
    const evidence=[
     ...kept.map(x=>['kept','Same evidence: '+describe(x)+'.']),
     ...changed.map(x=>['changed','Same place, different evidence: '+describe(x.before)+' → '+describe(x.after)+'.']),
     ...removed.map(x=>['removed','No longer supports this theme: '+describe(x)+'.']),
     ...added.map(x=>['added','New support for this theme: '+describe(x)+'.']),
    ];
    const trace=node('ul');
    for(const [kind,text] of evidence){
     const row=node('li',text,'marker-lens');row.dataset.outlookBasisChange=kind;trace.append(row);
    }
    li.append(trace);
   }else{
    li.append(r.basis.map(x=>humanSlot(x.slot)+' ('+x.role+')').join(' and ')+'.');
    if(key==='onlyAfter')li.append(node('p',r.opportunity+' '+r.caution,'marker-lens'));
   }
   list.append(li);
  }
  block.append(node('h5',label),list);
 }
 if(view.withheldSlots.length)block.append(node('p','Not compared: '+view.withheldSlots.map(humanSlot).join(' and ')+'. Changes refer only to the slots verified on both sides.','marker-lens'));
 block.append(node('p','An emphasis is a traditional reading of the checked roles, not an event predicted for the minute of the boundary.','marker-lens'));
 return block;
}

function renderSolarRoleTransition(view){
 const section=node('div');section.dataset.solarRoleTransition=view.status;
 section.append(node('h4','Ten Gods: what changes?'));
 if(view.status!=='compared'){
  section.append(node('p','Ten Gods were not compared because the birth Day Stem is not confirmed.','marker-lens'));
  return section;
 }
 section.append(node('p','Both sides are read from the same birth Day Stem: '+view.dayStem+'. The visible stem and principal hidden stem are checked separately.','marker-lens'));
 const list=node('ul');
 const labels={visible:'Visible stem',principal:'Principal hidden stem'};
 const statuses={'same-role':'Same role','same-relation-new-role':'Same Five-Phase relation, different role','new-relation':'Different Five-Phase relation'};
 for(const [slot,entry] of Object.entries(view.slots)){
  const row=node('li');row.dataset.solarRoleSlot=slot;row.dataset.change=entry.status;
  row.append(labels[slot]+': ');
  if(entry.status==='unavailable'){row.append('Not available.');list.append(row);continue;}
  for(const [edge,role] of [['before',entry.before],['after',entry.after]]){
   const link=node('a',role.label,'theory-link');link.href='ten-gods.html#'+role.id;
   row.append(edge==='before'?'before '+role.stem+' (':'; after '+role.stem+' (',link,')');
  }
  row.append('. '+statuses[entry.status]+'.');list.append(row);
 }
 section.append(list);
 return section;
}
function renderAnnualMonthlyRoleContext(view){
 const details=node('details',null,'tg-trace');details.dataset.annualMonthlyRoles=view.status;
 details.append(node('summary','How do the year and month roles fit together?'));
 const guide=node('a','Work through two birth charts at this boundary','theory-link');
 guide.href='wolun.html#annual-monthly-roles';
 if(view.status!=='compared'){
  details.append(node('p','This comparison needs a confirmed birth Day Stem. No roles were inferred.','marker-lens'));
 }else{
  details.append(node('p','Both periods are read from birth Day Stem '+view.dayStem+'. Compare the same position in both periods; a general relation can stay the same even when a specific role changes.','marker-lens'));
  const align={'same-role':'Same Ten God','same-relation':'Same Five-Phase relation, different Ten Gods','different-relations':'Different Five-Phase relations'};
  const changes={'alignment-changed':'The agreement between the periods changes.',
   'relation-basis-changed':'The agreement label stays the same, but at least one Five-Phase relation changes.',
   'exact-role-basis-changed':'The broader relations stay the same, but at least one Ten God changes.',
   retained:'The compared roles stay the same.',unavailable:'Not enough role evidence to compare both sides.'};
  for(const [slot,entry] of Object.entries(view.slots)){
   const group=node('div');group.dataset.solarContextSlot=slot;group.dataset.change=entry.change;
   group.append(node('h4',slot==='visible'?'Visible stem':'Principal hidden stem'));
   const rows=node('ul');
   for(const [key,label] of [['before','Before'],['after','At the boundary']]){
    const item=entry[key],row=node('li',label+': ');row.dataset.solarContextSide=key;
    if(!align[item.status])row.append('One or both roles are unavailable.');
    else{
     for(const [i,level] of ['seun','wolun'].entries()){
      const role=item.roles[level],link=node('a',role.label,'theory-link');link.href='ten-gods.html#'+role.id;
      row.append((i?'; ':'')+timingLabels[level]+' '+role.stem+' (',link,')');
     }
     row.append(dateWindowText('span',l=>'. '+({en:align,ko:{'same-role':'같은 십성','same-relation':'오행 관계는 같고 십성은 다름','different-relations':'오행 관계가 다름'},ja:{'same-role':'同じ通変星','same-relation':'五行の関係は同じで通変星は別','different-relations':'五行の関係が異なる'}})[l][item.status]+(l==='ja'?'。':'.')));
    }
    rows.append(row);
   }
   group.append(rows,node('p',changes[entry.change],'marker-lens'));details.append(group);
  }
 }
 const line=node('p');line.append(guide);details.append(line);
 return details;
}
function renderSolarTrioChanges(view){
 const section=node('details',null,'tg-trace');section.dataset.solarTrioChanges='true';
 const lesson=node('a','See a worked three-branch transition','theory-link');lesson.href='wolun.html#trio-at-boundary';
 const lessonLine=node('p');lessonLine.append(lesson);
 section.append(node('summary','Three-branch groups at this boundary'),
  node('p','Compare the contribution of this one period before and after the term. A group already present at birth is not created or removed by this change.','marker-lens'));
 section.append(lessonLine);
 for(const [lane,label] of [['onlyBefore','Period contribution only before'],['onlyAfter','Period contribution only after'],['alreadyNatal','Already present at birth']]){
  const group=node('div');group.dataset.solarTrioLane=lane;group.append(node('h4',label));
  if(!view[lane].length){group.append(node('p','None in the confirmed evidence.','marker-lens'));section.append(group);continue;}
  const list=node('ul');
  for(const item of view[lane]){
   const row=node('li');row.dataset.solarTrioRule=item.id;
   const link=dateWindowText('a',l=>resultRule(item.label,l),'theory-link');link.href='natal-interactions.html#'+item.id;
   row.append(link,dateWindowText('span',l=>': '+item.signs.map(sign=>resultSign(sign,'branch',l)).join(' / ')+(l==='ja'?'。':'.')));
   if(item.observed){
    const note=item.status==='natal-completeness-unknown'?' An unsettled birth branch could already complete it.':'';
    row.append(dateWindowText('span',l=>l==='en'?' The period supplies '+item.observed+'.'+note:l==='ko'?' 운에서 '+resultSign(item.observed,'branch',l)+'이 보태집니다.'+(note?' 미확인 원국 지지가 이미 이 짜임을 완성할 수도 있습니다.':''):' 運から'+resultSign(item.observed,'branch',l)+'が加わります。'+(note?' 命式の未確認の地支ですでに成立する場合もあります。':'')));
    for(const pair of item.natalPairs)row.append(dateWindowText('p',l=>({en:'Birth: ',ko:'원국: ',ja:'命式：'})[l]+pair.map(x=>resultPositionSign(x,l)).join(' + ')+(l==='ja'?'。':'.'),'marker-lens'));
   }
   list.append(row);
  }
  group.append(list);section.append(group);
 }
 if(view.unsettled.length)section.append(node('p','Unsettled birth branches not used: '+view.unsettled.map(x=>positionName(x.position)).join(', ')+'.','marker-lens'));
 return section;
}

function renderConcurrentSolarTransition(view){
 const details=node('details',null,'tg-trace');details.dataset.concurrentSolarTransition='true';
 details.append(node('summary','Year and month contributions at this boundary'));
 if(view.retained.some(({evidenceChanged})=>evidenceChanged.natalAnchors||evidenceChanged.periodSigns)){
  const example=node('a','Work through a group that stays while its evidence changes','theory-link');
  example.href='wolun.html#retained-solar-trio';
  const note=node('p');note.append(example);details.append(note);
 }
 const line=node('p','Immediately before: Seun '+view.before.seun+', Wolun '+view.before.wolun+
  '. At the cutover: Seun '+view.after.seun+', Wolun '+view.after.wolun+'.','marker-lens');
 line.dataset.concurrentSolarClocks='true';details.append(line);
 const coverage=node('p','Checked '+view.coverage.checked+' of '+view.coverage.total+' birth positions. This compares rule evidence, not a change in the birth chart.','marker-lens');
 details.append(coverage);
 const statusNote={'already-natal':'Already present at birth.',
  'one-solar-layer-suffices':'One of the two solar periods supplies an additional sign.',
  'both-solar-layers-needed':'Both solar periods supply an additional sign.',
  'natal-completeness-unknown':'Unsettled birth positions can change the exact contribution.'};
 for(const [lane,label] of [['onlyBefore','Joint match only before'],['onlyAfter','Joint match only after'],['retained','Joint match on both sides']]){
  const segment=node('section');segment.dataset.concurrentSolarLane=lane;segment.append(node('h4',label));
  if(!view[lane].length){segment.append(node('p','None among the confirmed positions.','marker-lens'));details.append(segment);continue;}
  const list=node('ul');
  for(const row of view[lane]){
   const item=lane==='retained'?row.after:row;
   const line=node('li');
   const link=dateWindowText('a',l=>resultRule(item.label,l),'theory-link');link.href='natal-interactions.html#'+item.id;
   line.append(link,dateWindowText('span',l=>': '+resultGroupSigns(item.signs,l)+'. '));
   if(lane==='retained'){
    const {natalAnchors,periodSigns}=row.evidenceChanged;
    if(natalAnchors||periodSigns){
     const changed=resultNative('p',{
      en:natalAnchors&&periodSigns?'The match stays, but both the birth anchor and period evidence change.':natalAnchors?'The match stays, but its birth anchor changes.':'The match stays, but the period evidence changes.',
      ko:'조합은 유지되지만 '+(natalAnchors&&periodSigns?'원국 자리와 운에서 보태진 글자가 모두':natalAnchors?'근거가 되는 원국 자리가':'운에서 보태진 글자가')+' 달라집니다.',
      ja:'組み合わせは維持されますが、'+(natalAnchors&&periodSigns?'根拠の命式の位置と運が補う文字の両方が':natalAnchors?'根拠の命式の位置が':'運が補う文字が')+'変わります。'
     },'marker-lens');
     changed.dataset.solarTrioEvidenceChanged='true';line.append(changed);
    }
   }
   const sides=lane==='retained'?[['before',row.before],['after',row.after]]:
    [[lane==='onlyBefore'?'before':'after',item]];
   for(const [side,evidence] of sides){
    const basis=dateWindowText('p',l=>{
     const date=side==='before'?{en:'Before: ',ko:'전환 전: ',ja:'切り替え前：'}[l]:{en:'At the boundary: ',ko:'전환 시점: ',ja:'切り替え時点：'}[l];
     const anchors=evidence.anchors.map(x=>resultPositionSign(x,l)).join(' / ');
     const from=evidence.addedBy.map(level=>nativeTimingLevel[l][level]+' '+resultSign(view[side][level],'branch',l)).join(toolResultCopy[l].levelJoin);
     const origin={en:' Confirmed birth anchor'+(evidence.anchors.length===1?'':'s')+': ',ko:' 확인한 원국: ',ja:' 確認した命式：'}[l];
     const contribution={en:' Period signs not confirmed at birth: ',ko:' 운에서 보태진 지지: ',ja:' 運から補われる地支：'}[l];
     const end=l==='ja'?'。':'.';
     const count=evidence.status==='natal-completeness-unknown'?evidence.neededPeriodSigns.minimum:0;
     const remainder=count>0?({en:' At least '+count+' solar '+(count===1?'sign is':'signs are')+' still needed.',ko:' 세운·월운에서 지지가 최소 '+count+'개 더 필요합니다.',ja:' 年運・月運からさらに最低'+count+'個の地支が必要です。'})[l]:'';
     return date+resultGroupState(statusNote,evidence.status,l)+origin+anchors+end+(from?contribution+from+end:'')+remainder;
    },'marker-lens');
    basis.dataset.solarTrioBasis=side;
    line.append(basis);
   }
   list.append(line);
  }
  segment.append(list);details.append(segment);
 }
 return details;
}

function renderSolarTransitions(transitions,zone,{entered=false}={}){
 const group=node('section',null,'hidden-card'); group.id=entered?'entered-solar-transitions':'next-solar-transitions';
 const title=node('h3',entered?'What changed when this period started?':'What changes at the next solar term?');title.id=group.id+'-title';
 group.setAttribute('aria-labelledby',title.id);
 group.append(title,node('p','Compare structural matches on either side of the defined calendar boundary. The birth chart and daily score stay separate.','marker-lens'));
 const sharedBoundary=transitions.seun.status==='compared'&&transitions.wolun.status==='compared'&&transitions.seun.atUtc===transitions.wolun.atUtc;
 if(sharedBoundary){
  group.append(node('p','Seun and Wolun share this boundary. Their rule traces are still separate.','marker-lens'));
 }
 const example=node('a',entered?'Compare the same boundary before and after':'See a month that changes without a new year','theory-link');
 example.href=entered?'wolun.html#entered-boundary':'wolun.html#next-boundary';
 const exampleLine=node('p');exampleLine.append(example);group.append(exampleLine);
 for(const [level,result] of Object.entries(transitions)){
  const details=node('details',null,'tg-trace');details.dataset[entered?'enteredSolarTransition':'solarTransition']=level;
  details.append(node('summary',timingLabels[level]+(entered?' at its start':' at its next boundary')));
  const stamp=timingSolarBoundaryTime(result.atUtc,zone);
  const time=node('p');time.append('Boundary in '+zone+': ',stamp);details.append(time);
  if(result.status!=='compared'){
   details.append(node('p',entered?'The preceding period lies outside the supported solar-calendar range.':'The following period lies outside the supported solar-calendar range.'));group.append(details);continue;
  }
  details.append(node('p',result.before.pillar+' before; '+result.after.pillar+' at the boundary.'));
  if(result.annualContext){
   const a=result.annualContext;
   const text=a.status==='unchanged'?'At this monthly boundary, Seun stays '+a.before.pillar+'.':
    a.status==='changes-together'?'At this same boundary, Seun also changes from '+a.before.pillar+' to '+a.after.pillar+'.':
     'The next annual pillar is outside the supported range.';
   details.append(node('p',text,'marker-lens'),renderAnnualMonthlyRoleContext(result.annualMonthlyRoleContext));
  }
  details.append(renderOutlookTransition(result.outlookTransition),renderSolarRoleTransition(result.roleTransition),renderSolarTrioChanges(result.branchGroupTransition));
  if(!sharedBoundary||level==='wolun')details.append(renderConcurrentSolarTransition(result.concurrentSolarTransition));
  else details.append(node('p','The joint year and month comparison is shown once under the Wolun boundary.','marker-lens'));
  const lanes=summarizeStructuralCutover(result.positions);
  const regrouped=renderChangedRulePairs(lanes.sameRuleDifferentPair);
  if(regrouped)details.append(regrouped);
  for(const [key,heading] of [['retained','Retained'],['onlyBefore','Only before'],['onlyAfter','Only after']]){
   details.append(node('h4',heading));
   if(!lanes[key].length){details.append(node('p','No supported match in this group.','marker-lens'));continue;}
   const list=node('ul');
   for(const item of lanes[key]){
    const row=node('li');row.append(dateWindowText('span',l=>resultPair(item,l)+'; '));
    const link=node('a',item.label,'theory-link');link.href='natal-interactions.html#'+item.id;row.append(link);list.append(row);
   }
   details.append(list);
  }
  if(lanes.withheld.length)details.append(node('p','Unsettled birth signs, not checked: '+lanes.withheld.map(row=>positionName(row.position)+' '+row.axis).join(', ')+'.','marker-lens'));
  group.append(details);
 }
 return group;
}
function renderEnteredSolarTransitions(transitions,zone){
 const panel=node('details',null,'tg-trace');panel.id='entered-solar-panel';
 panel.append(node('summary','Review the starts of the current Seun and Wolun'));
 panel.addEventListener('toggle',()=>{
  if(panel.open&&!panel.querySelector('section'))panel.append(renderSolarTransitions(transitions,zone,{entered:true}));
 });
 return panel;
}
function renderDaeunWindowLimits({earliest,latest},zone){
 const details=node('details',null,'tg-trace');details.dataset.daeunWindowLimits='';
 details.append(node('summary','See paired start and end dates'));
 const fmt=new Intl.DateTimeFormat('en-GB',{timeZone:zone,day:'numeric',month:'short',year:'numeric',
  hour:'2-digit',minute:'2-digit',hourCycle:'h23',timeZoneName:'shortOffset'});
 const stamp=(iso,label)=>{
  const time=node('time',fmt.format(new Date(iso)));
  time.dateTime=iso; time.dataset.daeunBoundary=label;
  return time;
 };
 const spans=earliest.startUtc===latest.startUtc&&earliest.endExclusiveUtc===latest.endExclusiveUtc?
  [['only','One modeled span',earliest]]:
  [['earliest','Earliest modeled start',earliest],['latest','Latest modeled start',latest]];
 for(const [key,label,window] of spans){
  const block=node('p');block.dataset.daeunWindowPair=key;
  const ko={only:'계산한 구간',earliest:'가장 이른 시작',latest:'가장 늦은 시작'};
  const ja={only:'算出した区間',earliest:'最も早い開始',latest:'最も遅い開始'};
  block.append(resultNative('strong',{en:label+': ',ko:ko[key]+': ',ja:ja[key]+'：'}),stamp(window.startUtc,'start'),
   resultNative('span',{en:'; stops at ',ko:' ~ 종료 ',ja:' ～ 終了 '}),stamp(window.endExclusiveUtc,'end'));
  details.append(block);
 }
 details.append(resultNative('p',{en:'Each start and end comes from the same compatible birth time. Dates are shown to the minute in '+zone+'. The end is the instant the modeled period stops applying.',ko:'각 시작과 끝은 같은 출생 시각 후보에서 계산합니다. '+zone+'의 현지 시각으로 분까지 표시하며, 끝 시각부터 다음 운으로 넘어갑니다.',ja:'各開始・終了は同じ出生時刻の候補から算出します。'+zone+'の現地時刻で分まで示し、終了時刻から次の運に切り替わります。'},'marker-lens'));
 const example=node('a','See why the start and end must stay together','theory-link');example.href='daeun.html#paired-clock-windows';
 const note=node('p');note.append(example);details.append(note);
 return details;
}
function renderDaeunClockOptions(birth,observationUtc,direction){
 const panel=node('details',null,'tg-trace');panel.id='daeun-observation-clock-options';
 panel.append(node('summary','Check which Daeun could apply without a birth time'));
 const content=node('div');panel.append(content);
 const labels={'before-birth':'Observation before birth','before-first':'Before the first modeled decade','after-coverage':'Beyond the ten modeled decades'};
 panel.addEventListener('toggle',()=>{
  if(!panel.open||content.childElementCount)return;
  try{
   const result=daeunObservationPossibilities(birth,observationUtc,direction);
   content.append(dateWindowText('p',l=>({en:'Direction checked: ',ko:'확인한 대운 방향: ',ja:'確認した大運の方向：'})[l]+resultTimingDirection(direction,l)+(l==='ja'?'。':'.'),'marker-lens'));
   if(!result?.options.length){
    content.append(node('p','No supported birth clock is available to check for this date.','marker-lens'));
    return;
   }
   const same=result.status==='same-modeled-outcome';
   content.append(resultNative('p',{
    en:same?'All supported birth times give the same modeled result at this observation. The birth time and exact decade dates are still unknown.':'The modeled result can differ with the birth time. These results are possibilities, not probabilities.',
    ko:same?'확인한 출생 시각 후보에서 모두 같은 대운이 나옵니다. 출생 시각과 정확한 시작 날짜는 확정되지 않습니다.':'출생 시각에 따라 계산 결과가 달라질 수 있습니다. 아래는 가능한 결과이며 확률을 뜻하지 않습니다.',
    ja:same?'確認した出生時刻の候補では、すべて同じ大運です。出生時刻や正確な開始日は未確定です。':'出生時刻により算出結果が異なる場合があります。可能な結果を示しており、確率ではありません。'},'marker-lens'));
   const list=node('ul');
   for(const row of result.options){
    const label=row.status==='active'?'Period '+row.order+' ('+row.pillar+')':labels[row.status];
    const item=node('li');
    item.append(dateWindowText('span',l=>l==='en'?'Natal month '+row.month+': '+label+'.':(l==='ko'?'원국 월주 ':'命式の月柱 ')+untimedPillarText(row.month,l)+': '+resultDecadeCandidate(row,l)+(l==='ja'?'。':'.')));
    if(row.windowLimits)item.append(renderDaeunWindowLimits(row.windowLimits,birth.zone??'Asia/Seoul'));
    item.dataset.daeunPossibleState=row.status;
    list.append(item);
   }
   const example=node('a','See a worked comparison with an unknown birth time','theory-link');
   example.href='daeun.html#unknown-clock-observation';
   const guide=node('p');guide.append(example);
   content.append(list,node('p','The selected Daeun reference remains separate. This check does not choose a birth time or change the other timing layers.','marker-lens'),guide);
   const compare=node('details',null,'tg-trace');compare.dataset.daeunJointDirections='';
   compare.append(node('summary','Compare both directions for the same possible clock'));
   compare.addEventListener('toggle',()=>{
    if(!compare.open||compare.childElementCount>1)return;
    const results=compareDaeunDirectionsAtObservation(birth,observationUtc);
    compare.append(node('p','Each row keeps forward and reverse together from one compatible birth instant. It does not choose a direction, birth time, or weight.','marker-lens'));
    const choices=node('ul');
    const describe=side=>side.status==='active'?'Period '+side.order+' ('+side.pillar+')':labels[side.status];
    for(const row of results.options){
     const item=dateWindowText('li',l=>l==='en'?'Natal month '+row.month+': Forward '+describe(row.forward)+'; Reverse '+describe(row.reverse)+'.':(l==='ko'?'원국 월주 ':'命式の月柱 ')+untimedPillarText(row.month,l)+': '+resultTimingDirection('forward',l)+' '+resultDecadeCandidate(row.forward,l)+' · '+resultTimingDirection('reverse',l)+' '+resultDecadeCandidate(row.reverse,l)+(l==='ja'?'。':'.'));
     item.dataset.daeunJointDirectionPair='';choices.append(item);
    }
    compare.append(choices);
   });
   content.append(compare);

  }catch{
   content.append(node('p','The possible Daeun periods could not be checked for this observation.','marker-lens'));
  }
 });
 return panel;
}
const analysisLabels={matched:'Rule evidence shown',unknown:'Birth sign unknown',ambiguous:'Birth sign ambiguous','no-supported-match':'No supported match','outside-supported-range':'Period outside the supported solar-cycle range'};
const positionName=s=>s.charAt(0).toUpperCase()+s.slice(1);
function repeatOffsetNote(field,options,zone){
 const host=field.closest('label'),noteId=(field.closest('dialog')?.id??'clock')+'-'+field.name+'-offsets';
 host.querySelector('.repeated-clock-offsets')?.remove();
 const ids=(field.getAttribute('aria-describedby')??'').split(/\s+/u).filter(x=>x&&x!==noteId);
 if(ids.length)field.setAttribute('aria-describedby',ids.join(' '));else field.removeAttribute('aria-describedby');
 if(!options||options.length<2)return;
 const labels={en:['Earlier','Later'],ko:['앞선 시각','나중 시각'],ja:['早い方','遅い方']};
 const offset=instant=>{
  const signed=civilClockAt(instant,zone).offsetSeconds,a=Math.abs(signed);
  const hhmm=[Math.floor(a/3600),Math.floor(a%3600/60)];
  if(a%60)hhmm.push(a%60);
  return 'UTC'+(signed<0?'−':'+')+hhmm.map(v=>String(v).padStart(2,'0')).join(':');
 };
 const a=offset(options[0]),b=offset(options.at(-1));
 const line=dateWindowText('small',l=>labels[l][0]+': '+a+' · '+labels[l][1]+': '+b,'repeated-clock-offsets');line.id=noteId;
 host.append(line);field.setAttribute('aria-describedby',[...ids,noteId].join(' '));
}
const timingSettingsCopy={
 en:{open:'Timing settings',title:'Observation settings',cancel:'Cancel',apply:'Apply',repeat:'This observation time occurred twice. Choose the earlier or later occurrence.',gap:'This observation time did not occur in the selected time zone.',date:'Check the observation date and time.',stale:'Inputs changed. The result below is from the previous comparison.'},
 ko:{open:'운세 설정',title:'운세 비교 설정',cancel:'취소',apply:'적용',repeat:'같은 시각이 두 번 있었습니다. 앞선 시각과 나중 시각 중 하나를 선택하세요.',gap:'선택한 시간대에 이 시각은 없었습니다.',date:'비교할 날짜와 시각을 확인하세요.',stale:'입력값이 바뀌었습니다. 아래에는 이전에 비교한 결과가 보입니다.'},
 ja:{open:'運勢の設定',title:'運勢の比較設定',cancel:'キャンセル',apply:'適用',repeat:'同じ時刻が二度ありました。早い方か遅い方を選んでください。',gap:'選択した時間帯にこの時刻はありません。',date:'比較する日付と時刻を確認してください。',stale:'入力が変わりました。下には前回の比較結果を表示しています。'},
};
function timingSettingsText(tag,key,cls){return dateWindowText(tag,l=>timingSettingsCopy[l][key],cls);}
function timingObservationZone(){return analysisForm.elements.observationZone.value||dailyCalendarContext?.zone||form.elements.zone.value;}
function timingClockOptions(){
 const f=analysisForm.elements;
 return utcOptions(f.date.value,f.time.value||'12:00',timingObservationZone());
}
function mountTimingObservationSettings(){
 const dialog=node('dialog',null,'chart-settings timing-settings');
 if(toolView!=='timing'||typeof dialog.showModal!=='function')return null;
 dialog.id='timing-observation-settings';dialog.setAttribute('aria-labelledby',dialog.id+'-title');
 const f=analysisForm.elements,fields=[f.fold,f.direction,f.order],actions=analysisForm.querySelector('.timing-form-actions');
 const trigger=timingSettingsText('button','open','timing-settings-open');
 const cancel=timingSettingsText('button','cancel','chart-settings-cancel'),apply=timingSettingsText('button','apply','chart-settings-apply');
 for(const button of [trigger,cancel,apply])button.type='button';
 trigger.setAttribute('aria-haspopup','dialog');trigger.setAttribute('aria-controls',dialog.id);
 const header=node('header',null,'chart-settings-header'),title=timingSettingsText('h2','title');
 title.id=dialog.id+'-title';header.append(title);
 const body=node('div',null,'chart-settings-body'),footer=node('div',null,'chart-settings-actions');
 for(const field of fields)body.append(field.closest('label'));
 actions.prepend(trigger);footer.append(cancel,apply);dialog.append(header,body,footer);analysisForm.append(dialog);
 bindSettingsSubmit(dialog,analysisForm,apply);
 let draft=null,alert=null,active=null,forced=false,description=null;
 function clear(){
  alert?.remove();alert=null;
  if(active){
   active.removeAttribute('aria-invalid');
   if(description===null)active.removeAttribute('aria-describedby');else active.setAttribute('aria-describedby',description);
   description=null;active=null;
  }
 }
 function error(key,field=null){
  clear();alert=timingSettingsText('p',key,'chart-settings-error');
  alert.id=dialog.id+'-error';alert.setAttribute('role','alert');
  if(field){
   active=field;description=field.getAttribute('aria-describedby');field.setAttribute('aria-invalid','true');field.setAttribute('aria-describedby',[description,alert.id].filter(Boolean).join(' '));
   field.closest('label').after(alert);field.focus();
  }else{body.prepend(alert);cancel.focus();}
 }
 function show(repeated=false){
  if(!dialog.open){
   draft=fields.map(field=>field.value);forced=repeated;
   let times=null;try{times=timingClockOptions();}catch{}
   repeatOffsetNote(f.fold,times,timingObservationZone());
   dialog.showModal();
  }
  if(repeated)error('repeat',f.fold);
 }
 function close(accept){
  if(!draft)return;
  if(!accept){fields.forEach((field,i)=>{field.value=draft[i];});f.order.disabled=!['forward','reverse'].includes(f.direction.value);}
  draft=null;clear();if(dialog.open)dialog.close();
  trigger.focus({preventScroll:true});
 }
 trigger.addEventListener('click',()=>show());
 cancel.addEventListener('click',()=>close(false));
 dialog.addEventListener('cancel',e=>{e.preventDefault();close(false);});
 dialog.addEventListener('close',()=>{if(!dialog.open)close(false);});
 for(const type of ['input','change'])dialog.addEventListener(type,e=>{
  clear();e.stopPropagation();
  if(e.target===f.direction){
   f.order.disabled=!['forward','reverse'].includes(f.direction.value);
   if(f.order.disabled)f.order.value='';
  }
 });
 apply.addEventListener('click',()=>{
  const changed=draft&&fields.some((field,i)=>field.value!==draft[i]);
  const refresh=forced||changed&&analysisResults.childElementCount;
  if(refresh&&f.date.value){
   try{
    const options=timingClockOptions();
    if(!options.length){error('gap');return;}
    if(options.length>1&&!f.fold.value){error('repeat',f.fold);return;}
   }catch{error('date');return;}
  }
  close(true);if(refresh&&analysisForm.reportValidity())analysisForm.requestSubmit();
 });
 return {show};
}
function resetTimingAnalysis(){
 analysisStatus.textContent='';
 analysisResults.replaceChildren();
}
analysisForm.addEventListener('input',event=>{
 const references=analysisForm.elements;
 references.order.disabled=!['forward','reverse'].includes(references.direction.value);
 if(references.order.disabled)references.order.value='';
 if(['date','time','observationZone'].includes(event.target.name))references.fold.value='';
 if(analysisResults.childElementCount)analysisStatus.replaceChildren(timingSettingsText('span','stale'));
});
get('timing-use-today')?.addEventListener('click',()=>{
 const fields=analysisForm.elements;
 const zone=fields.observationZone.value||dailyCalendarContext?.zone||form.elements.zone.value;
 const localDate=civilDateAt(Date.now(),zone);
 if(fields.date.value===localDate&&analysisResults.childElementCount)return;
 fields.date.value=localDate;fields.fold.value='';
 analysisForm.dispatchEvent(new Event('input',{bubbles:true}));
 const dateCopy={
  en:'Observation date: '+localDate+' in '+zone+'. '+(fields.time.value?'The entered time was kept.':'The comparison will use local noon.'),
  ko:'비교 날짜: '+localDate+' ('+zone+'). '+(fields.time.value?'입력한 시각은 그대로 두었습니다.':'시각을 입력하지 않으면 현지 정오로 비교합니다.'),
  ja:'比較日：'+localDate+'（'+zone+'）。'+(fields.time.value?'入力した時刻はそのままです。':'時刻が空欄の場合は現地の正午で比較します。'),
 };
 analysisStatus.replaceChildren(dateWindowText('span',l=>dateCopy[l]));
 if(analysisResults.childElementCount)analysisStatus.append(' ',timingSettingsText('span','stale'));
});
const personalStructuralCopy={
 en:{title:n=>'What changed against the birth chart? ('+n+')',intro:'Compare the same birth position and sign at both times. A match in a different period does not replace missing evidence.',omitted:'Not included',withheld:'Periods not checked',unresolved:'Unresolved birth signs',before:'First',after:'Later',empty:'No checked rule changed. Missing evidence is not a no-match result.',rule:'Read the rule',
  states:['Same checked sign pair','Same rule, new observed sign','Match only at the first observation','Match only at the later observation','No match at either observation','Not checked on both dates'],
  lost:x=>'no longer in '+x,gained:x=>'now also in '+x,retained:(sign,x)=>'The pairing with '+sign+' still appears: '+x+'.'},
 ko:{title:n=>'원국과의 관계가 달라진 자리 ('+n+')',intro:'두 시각에서 원국의 같은 자리와 글자를 기준으로 비교합니다. 다른 운에서 같은 관계가 보여도 확인하지 못한 근거를 대신하지는 않습니다.',omitted:'비교에서 제외한 운',withheld:'확인하지 못한 운',unresolved:'확정되지 않은 원국의 글자',before:'첫 시각',after:'둘째 시각',empty:'확인한 규칙에는 변화가 없습니다. 정보가 없어 확인하지 못한 경우는 해당 없음과 다릅니다.',rule:'규칙 읽기',
  states:['같은 글자 쌍','같은 규칙, 다른 운의 글자','첫 시각에만 해당','둘째 시각에만 해당','두 시각 모두 해당 없음','두 시각을 모두 확인하지 못함'],
  lost:x=>x+'에서 더 이상 해당하지 않음',gained:x=>x+'에서도 새로 해당',retained:(sign,x)=>'‘'+sign+'’이 포함된 관계는 아직 다른 운에서 확인됩니다. '+x+'.'},
 ja:{title:n=>'出生命式との関係が変わった位置（'+n+'）',intro:'命式の同じ位置と字を基準に、二つの時刻を比較します。別の運で同じ関係が見えても、確認できない根拠の代わりにはしません。',omitted:'比較に含めなかった運',withheld:'確認できなかった運',unresolved:'確定していない命式の字',before:'最初',after:'二度目',empty:'確認した規則に変化はありません。未確認は該当なしとは異なります。',rule:'規則を読む',
  states:['同じ字の組','同じ規則・運の字が異なる','最初の時刻のみ該当','二度目の時刻のみ該当','両方の時刻で該当なし','両方の時刻を確認できない'],
  lost:x=>x+'では該当しなくなりました',gained:x=>x+'にも新たに該当します',retained:(sign,x)=>sign+'との関係は別の運で続きます。'+x+'。'},
};
function personalTimingStructuralPanel(view){
 const panel=node('details',null,'tg-trace');panel.dataset.personalStructuralDelta='';
 const changed=new Set(['only-before','only-after','same-rule-different-sign']);
 const changes=view.groups.filter(group=>Object.values(group.byLevel).some(row=>changed.has(row.status)));
 const text=(tag,fn,cls)=>dateWindowText(tag,l=>fn(personalStructuralCopy[l],l),cls);
 const periods=(l,list)=>list.map(level=>nativeTimingLevel[l][level]).join(l==='ja'?'、':', ');
 const position=(item,l)=>{
  if(l==='en')return positionName(item.position)+' '+item.axis;
  const prefix=({ko:{year:'연',month:'월',day:'일',hour:'시'},ja:{year:'年',month:'月',day:'日',hour:'時'}})[l][item.position];
  return prefix+(l==='ko'?(item.axis==='branch'?'지':'간'):(item.axis==='branch'?'支':'干'));
 };
 panel.append(text('summary',c=>c.title(changes.length)),text('p',c=>c.intro,'marker-lens'));
 if(view.omitted.length){
  const line=text('p',(c,l)=>c.omitted+': '+periods(l,view.omitted),'marker-lens');
  line.dataset.structuralCoverage='omitted';panel.append(line);
 }
 const withheld=Object.entries(view.coverage).filter(([,value])=>value.withheld.length);
 if(withheld.length){
  const line=text('p',(c,l)=>c.withheld+': '+withheld.map(([side,value])=>c[side]+': '+periods(l,value.withheld)).join(' · '),'marker-lens');
  line.dataset.structuralCoverage='withheld';panel.append(line);
 }
 if(view.uncheckedBirth.length)panel.append(text('p',(c,l)=>c.unresolved+': '+view.uncheckedBirth.map(row=>position(row,l)).join(l==='ja'?'、':', '),'marker-lens'));
 if(!changes.length){panel.append(text('p',c=>c.empty,'marker-lens'));return panel;}
 const codes=['same-sign-pair','same-rule-different-sign','only-before','only-after','no-match-in-checked-periods','unchecked'];
 for(const group of changes){
  const detail=node('details',null,'tg-trace');detail.dataset.personalStructuralRule=group.id;detail.dataset.natalPosition=group.position;detail.dataset.natalAxis=group.axis;
  const sign=(s,l)=>branchOverlapGlyph(s,l,group.axis==='branch');
  detail.append(text('summary',(_c,l)=>position(group,l)+' '+sign(group.natal,l)+': '+relationshipOverviewRule(group,l)));
  const link=text('a',c=>c.rule,'theory-link');link.href='natal-interactions.html#'+group.id;
  const guide=node('p');guide.append(link);detail.append(guide);
  const rows=node('ul');
  for(const [level,source] of Object.entries(group.byLevel)){
   if(source.status==='not-selected')continue;
   const line=text('li',(c,l)=>{
    const prefix=nativeTimingLevel[l][level]+': '+c.states[codes.indexOf(source.status)];
    const pair=(side)=>c[side]+': '+sign(group.natal,l)+'–'+sign(source[side],l);
    const evidence=['before','after'].filter(side=>source[side]).map(pair);
    return evidence.length?prefix+' · '+evidence.join(' → '):prefix;
   });line.dataset.structuralTimingLevel=level;line.dataset.change=source.status;rows.append(line);
  }
  for(const row of group.sameSignsDifferentLevels)if(row.lost.length||row.gained.length){
   detail.append(text('p',(c,l)=>c.retained(sign(row.observed,l),[
    row.lost.length?c.lost(periods(l,row.lost)):'',row.gained.length?c.gained(periods(l,row.gained)):'',
   ].filter(Boolean).join(l==='en'?'; ':' · ')),'marker-lens'));
  }
  detail.append(rows);panel.append(detail);
 }
 return panel;
}

function renderFeasibleTimingRoles(reading){
 if(reading.status!=='conditional')return null;
 const root=node('details',null,'tg-trace');root.dataset.feasibleTimingRoles='';
 root.append(node('summary','What could change if the birth time is unknown?'),
  node('p','These are Day Stems found in '+reading.charts+' feasible birth charts. The two dates are compared separately for each possible Day Stem, without choosing a birth time or an active Daeun.','marker-lens'));
 const lesson=node('a','Read the unknown-clock example','theory-link');lesson.href='wolun.html#timing-observations-unknown-clock';
 const guide=node('p');guide.append(lesson);root.append(guide);
 for(const option of reading.options){
  const assumption=node('details',null,'tg-trace');assumption.dataset.feasibleTimingDayStem=option.dayStem;
  assumption.append(dateWindowText('summary',l=>({en:'If the birth Day Stem is '+option.dayStem,ko:'원국 일간이 '+resultSign(option.dayStem,'stem',l)+'인 경우',ja:'命式の日干が'+resultSign(option.dayStem,'stem',l)+'の場合'})[l]));
  for(const level of ['seun','wolun','ilun']){
   const block=node('section');block.dataset.feasibleTimingLevel=level;
   block.append(dateWindowText('h4',l=>nativeTimingLevel[l][level]));
   for(const [key,label] of [['before','First observation'],['after','Later observation']]){
    const row=node('p',null,'marker-lens');row.dataset.feasibleTimingSide=key;row.append(dateWindowText('span',l=>(l==='en'?label:l==='ko'?(key==='before'?'첫 관측':'두 번째 관측'):(key==='before'?'最初の観測':'後の観測'))+': '));
    const emphasis=option[key][level];
    if(!emphasis)row.append('Period unavailable.');
    else for(const [i,theme] of emphasis.entries()){
     if(i)row.append('; ');
     row.append(dateWindowText('span',l=>resultPhaseTheme(theme,l)+' ('));
     for(const [j,source] of theme.basis.entries()){
      if(j)row.append(', ');
      const link=dateWindowText('a',l=>resultRole(source.role,l),'theory-link');link.href='ten-gods.html#'+source.roleId;
      row.append(link);
     }
     row.append(')');
    }
    block.append(row);
   }
   assumption.append(block);
  }
  root.append(assumption);
 }
 return root;
}

function renderIlunInsideObservations(view,zone){
 const panel=node('details',null,'tg-trace');panel.dataset.ilunBetweenStatus=view.status;
 panel.append(node('summary','Day-pillar changes inside the comparison'));
 if(view.status!=='checked'){
  const explanation={
   'span-too-long':'This check is available for intervals of up to '+view.maxHours+' elapsed hours.',
   'observation-time-not-entered':'Enter a time for both observations to check what happens between them.',
  }[view.reason]??'The two observations did not establish a consistent checkable interval.';
  panel.append(resultNative('p',{en:explanation,ko:view.reason==='observation-time-not-entered'?'두 관측 시각을 모두 입력해야 그 사이의 변화를 확인할 수 있습니다.':view.reason==='span-too-long'?'실제로 흐른 시간이 '+view.maxHours+'시간 이내일 때 확인할 수 있습니다.':'두 관측 사이에 확인할 수 있는 구간이 없습니다.',ja:view.reason==='observation-time-not-entered'?'観測間の変化を確認するには、両方の観測時刻を入力してください。':view.reason==='span-too-long'?'実際の経過時間が'+view.maxHours+'時間以内の場合に確認できます。':'二つの観測の間に確認できる区間がありません。'},'marker-lens'));
  return panel;
 }
 const baseClock={timeZone:zone,day:'numeric',month:'short',year:'numeric',
  hour:'2-digit',minute:'2-digit',hourCycle:'h23',timeZoneName:'shortOffset'};
 const exactClock=new Intl.DateTimeFormat('en-GB',{...baseClock,second:'2-digit'});
 const instants=[...view.events.map(event=>event.utc),...(view.occupied?.segments??[]).flatMap(row=>[row.startUtc,row.endExclusiveUtc])];
 const showSeconds=instants.some(utc=>exactClock.formatToParts(new Date(utc)).some(part=>part.type==='second'&&part.value!=='00'));
 const format=showSeconds?exactClock:new Intl.DateTimeFormat('en-GB',baseClock);
 const number=new Intl.NumberFormat('en',{maximumFractionDigits:3});
 const duration=ms=>{
  const minutes=Math.floor(ms/60000),seconds=(ms%60000)/1000;
  if(!seconds)return number.format(minutes)+' elapsed '+(minutes===1?'minute':'minutes');
  const remainder=number.format(seconds)+(seconds===1?' second':' seconds');
  return minutes?number.format(minutes)+(minutes===1?' minute ':' minutes ')+remainder+' elapsed':remainder+' elapsed';
 };
 panel.append(node('p','Checks the entered interval under the chosen day rule. A change at the first instant is already reflected in the first chart; a change at the later instant is included.','marker-lens'));
 if(!view.events.length){
  const message=view.startUtc===view.endUtc?'The observations are at the same instant. There is no elapsed time to assign to a day pillar.':
   'The same day pillar remained active for the entire entered interval.';
  panel.append(node('p',message,'marker-lens'));
 }
 else{
  if(view.startPillar===view.endPillar)panel.append(dateWindowText('p',l=>({en:'Both observations have '+view.startPillar+', but the day pillar changes in between.',ko:'두 관측의 일주는 모두 '+untimedPillarText(view.startPillar,l)+'입니다. 그 사이에는 일주가 바뀝니다.',ja:'両方の観測の日柱は'+untimedPillarText(view.startPillar,l)+'ですが、その間に日柱が切り替わります。'})[l]));
  const list=node('ol');
  for(const event of view.events){
   const row=node('li');row.dataset.ilunBetweenCutover=event.kind;
   const stamp=dateWindowText('time',l=>l==='en'?format.format(new Date(event.utc)):calendarNoonClock(event.utc,zone,l));stamp.dateTime=event.utc;
   const name=l=>{
    if(l==='en')return event.name;
    if(event.kind==='clock-change')return observedIlunCopy[l][event.name==='Local clock rolls back'?'back':'ahead'];
    return l==='ko'?(event.name==='Local midnight'?'현지 자정':'야자시'):(event.name==='Local midnight'?'現地の午前0時':'夜子時');
   };
   row.append(stamp,dateWindowText('span',l=>': '+resultTimingArrow(event.before,event.after,l)+' ('+name(l)+')'+(l==='ja'?'。':'.')));list.append(row);
  }
  panel.append(list);
 }
 if(view.occupied?.segments.length){
  const {dayStem,segments,conditionalRoles=[]}=view.occupied;
  const spans=node('section');spans.dataset.ilunOccupiedSpans='';
  spans.append(node('h5','Which day pillar was active, and for how long?'),
   node('p',dayStem?'Ten Gods below use the confirmed natal Day Stem '+dayStem+'.':
    conditionalRoles.length?'The birth Day Stem is not confirmed. Each possible stem has a separate reading of the same elapsed periods below.':
     'The natal Day Stem is not confirmed, so only the day pillars and elapsed times are shown.','marker-lens'));
  const list=node('ol');
  for(const period of segments){
   const row=node('li');row.dataset.ilunOccupiedPillar=period.pillar;row.dataset.elapsedMs=String(period.elapsedMs);
   const time=(utc)=>{const item=dateWindowText('span',l=>l==='en'?format.format(new Date(utc)):calendarNoonClock(utc,zone,l));item.dataset.utc=utc;return item;};
   row.append(dateWindowText('strong',l=>untimedPillarText(period.pillar,l)+': '),time(period.startUtc),resultNative('span',{en:' to ',ko:' ~ ',ja:' ～ '}),time(period.endExclusiveUtc),
    dateWindowText('span',l=>' ('+(l==='en'?duration(period.elapsedMs):resultElapsed(period.elapsedMs,l))+')'+(l==='ja'?'。':'.')));
   if(period.visible&&period.principal){
    const link=role=>{const a=dateWindowText('a',l=>resultRole(role.label,l),'theory-link');a.href='ten-gods.html#'+role.id;return a;};
    row.append(resultNative('span',{en:' Visible stem: ',ko:' 천간: ',ja:' 天干：'}),link(period.visible),dateWindowText('span',l=>'; '+resultRoleSlot('principal',l)+': '),link(period.principal),'.');
   }
   list.append(row);
  }
  spans.append(list);panel.append(spans);
  if(conditionalRoles.length){
   const options=node('section');options.dataset.ilunConditionalRoles='';
   options.append(node('h5','Ten Gods under each possible birth Day Stem'),
    node('p','Each option keeps one natal stem across all the intervals. Neither option selects a birth time.','marker-lens'));
   for(const path of conditionalRoles){
    const section=node('section');section.dataset.ilunConditionalStem=path.dayStem;
    section.append(dateWindowText('h6',l=>({en:'If the Day Stem is '+path.dayStem,ko:'일간이 '+resultSign(path.dayStem,'stem',l)+'인 경우',ja:'日干が'+resultSign(path.dayStem,'stem',l)+'の場合'})[l]));
    const list=node('ol');
    for(const [i,period] of path.periods.entries()){
     const row=node('li');row.append(dateWindowText('span',l=>untimedPillarText(segments[i].pillar,l)+': '+resultRoleSlot('visible',l)+' '));
     row.dataset.ilunConditionalStart=period.startUtc;
     const link=role=>{
      if(!role)return resultNative('span',{en:'not checked',ko:'미확인',ja:'未確認'});
      const a=dateWindowText('a',l=>resultRole(role.label,l),'theory-link');a.href='ten-gods.html#'+role.id;return a;
     };
     row.append(link(period.visible),dateWindowText('span',l=>'; '+resultRoleSlot('principal',l)+' '),link(period.principal),'.');list.append(row);
    }
    section.append(list);options.append(section);
   }
   panel.append(options);
  }
 }
 const lesson=node('a','Read the repeated-midnight example','theory-link');
 lesson.href='ilun.html#two-clock-ilun-interval';panel.append(lesson);
 return panel;
}

function renderPersonalTimingCutovers(view,zone){
 const details=node('details',null,'tg-trace');details.dataset.personalTimingCutovers='';
 details.append(node('summary','Verified boundaries near the two observations'),
  node('p','This checks the next boundary from the first observation and the last entered boundary at the later observation. It does not list every boundary between the dates.','marker-lens'));
 const label={firstNext:'next from the first observation',secondEntered:'last entered by the later observation'};
 for(const event of view.groups){
  const section=node('div');section.dataset.personalTimingCutover=event.utc;
  const date=timingSolarBoundaryTime(event.utc,zone);const title=node('h5');title.append(date);section.append(title);
  const changes=node('ul');
  for(const source of event.events){
   const row=node('li');row.dataset.personalCutoverLevel=source.level;
   row.append(dateWindowText('span',l=>nativeTimingLevel[l][source.level]+': '+timingBoundaryPillars(source.before.pillar,source.after.pillar,l)),
    dateWindowText('small',l=>{
     const witnesses={
      en:{firstNext:'First change after the first observation',secondEntered:'Last change by the second observation',both:'Same change verified from both observations'},
      ko:{firstNext:'첫 시각 이후 첫 전환',secondEntered:'둘째 시각까지 마지막 전환',both:'두 시각을 기준으로 확인한 같은 전환'},
      ja:{firstNext:'最初の観測後、最初の切り替え',secondEntered:'二度目の観測までで最後の切り替え',both:'両方の観測時刻から同じ切り替えを確認'},
     };
     return witnesses[l][source.witnessedBy.length>1?'both':source.witnessedBy[0]];
    },'timing-cutover-witness'));changes.append(row);
  }
  section.append(changes);details.append(section);
 }
 for(const edge of view.daeunCoverageEdges){
  const row=node('p',null,'marker-lens');
  row.append(resultNative('span',{en:'Daeun: '+(edge.kind==='first-start'?'first modeled decade begins':'modeled decade coverage ends')+' at ',ko:edge.kind==='first-start'?'첫 대운 시작: ':'계산한 대운 범위 종료: ',ja:edge.kind==='first-start'?'最初の大運の開始：':'算出した大運の範囲の終了：'}));
  row.dataset.personalDecadeCoverageEdge=edge.kind;
  const date=timingSolarBoundaryTime(edge.utc,zone);
  row.append(date,resultNative('span',{en:'. This is a limit of the model, not a comparison with an adjacent decade.',ko:'. 계산 범위의 경계이며, 앞뒤 대운을 비교한 결과가 아닙니다.',ja:'。算出範囲の境界であり、前後の大運を比較した結果ではありません。'}));details.append(row);
 }
 if(!view.groups.length&&!view.daeunCoverageEdges.length)details.append(node('p','No endpoint-adjacent boundary was verified inside this interval.','marker-lens'));
 const descriptions={'clock-gap':'recorded local boundary time was skipped','clock-repeated':'recorded local boundary time was repeated',
  'not-selected':'direction not selected','no-adjacent-decade':'no adjacent modeled decade',unavailable:'not available'};
 for(const [level,sides] of Object.entries(view.status))for(const [side,entry] of Object.entries(sides)){
  if(entry?.status!=='withheld')continue;
  details.append(node('p',timingLabels[level]+' ('+label[side]+'): '+(descriptions[entry.reason]??'could not be verified')+'.','marker-lens'));
 }
 const lesson=node('a','See how one instant can change two periods','theory-link');lesson.href='wolun.html#two-observation-cutovers';
 const line=node('p');line.append(lesson);details.append(line);
 return details;
}

function renderJointLongTimingPath(view,zone,{includeDay=false}={}){
 if(!view)return null;
 const kind=includeDay?'jointPersonalTiming':'jointLongTiming';
 const box=node('details',null,'tg-trace');box.dataset[kind+'Path']='';
 box.append(node('summary',includeDay?'How do the four periods fit together?':'Which longer periods were active at the same time?'),
  node('p',includeDay?'These rows align the actual decade, solar year, solar month and civil day. A cutover changes only the levels marked at that time.':
   'These rows align three independently checked calendars. A changed month does not mean the decade or year changed.','marker-lens'));
 const stamp=v=>timingSolarBoundaryTime(v,zone);
 const names={daeun:'Daeun',seun:'Seun',wolun:'Wolun',ilun:'Ilun'};
 const byInstant=new Map(view.events.map(e=>[e.utc,e]));
 const label=e=>e.levels.map(level=>names[level]).join(' and ');
 const list=node('ol');
 for(const span of view.spans){
  const row=node('li');row.dataset[kind+'Span']='';row.dataset.elapsedMs=String(span.elapsedMs);
  const time=node('p');time.append(stamp(span.startUtc),' to ',stamp(span.endExclusiveUtc));row.append(time);
  const event=byInstant.get(span.startUtc);
  if(event){const note=dateWindowText('p',l=>({en:'Changed here: '+label(event)+'.',ko:'이때 바뀐 운: '+resultLevels(event.levels,l)+'.',ja:'この時点で変わった運：'+resultLevels(event.levels,l)+'。'})[l],'marker-lens');
   note.dataset[kind+'Change']=event.levels.join(',');row.append(note);}
  const state=node('p','Daeun '+span.daeun.order+' '+span.daeun.pillar+'; Seun '+span.seun+'; Wolun '+span.wolun+
   (includeDay?'; Ilun '+span.ilun:'')+'.','marker-lens');
  state.dataset[kind+'Pillars']='';row.append(state);
  const basis=node('details');basis.append(node('summary',includeDay?'Check the roles for these four periods':'Check the roles for these three periods'));
  for(const [key,roles] of Object.entries(span.roles)){
   const proof=node('p',null,'marker-lens');proof.dataset[kind+'Basis']=key;
   proof.append(dateWindowText('span',l=>nativeTimingLevel[l][key]+': '));
   if(roles.visible&&roles.principal){
    const role=r=>{const a=dateWindowText('a',l=>resultRole(r.label,l),'theory-link');a.href='ten-gods.html#'+r.id;return a;};
    proof.append(dateWindowText('span',l=>(l==='en'?'visible':resultRoleSlot('visible',l))+' '),role(roles.visible),dateWindowText('span',l=>'; '+(l==='en'?'principal hidden':resultRoleSlot('principal',l))+' '),role(roles.principal),'.');
   }else proof.append(resultNative('span',{en:'Ten God roles are not confirmed.',ko:'십성을 확인할 수 없습니다.',ja:'通変星を確認できません。'}));
   basis.append(proof);
  }
  row.append(basis);list.append(row);
 }
 box.append(list);
 const terminal=view.events.find(e=>e.terminal);
 if(terminal){
  const note=node('p',label(terminal)+(terminal.levels.length===1?' changes':' change')+
   ' at the later observation. No elapsed time is assigned to the incoming period there.','marker-lens');
  note.dataset[kind+'Terminal']='';box.append(note);
 }
 const guide=node('a',includeDay?'See a worked comparison across four periods':'See the month and decade change on different dates','theory-link');
 guide.href=includeDay?'ilun.html#four-periods-together':'wolun.html#joint-longer-periods';box.append(guide);return box;
}

function renderPersonalSolarPath(view,zone){
 if(!view)return null;
 if(view.status==='withheld'){
  const explanations={
   'observation-time-not-entered':'A blank time uses local noon for that endpoint. Enter both times to follow the solar year and month between them.',
   'no-elapsed-time':'Both observations are at the same instant. There is no elapsed solar interval to show.',
   'span-too-long':'The solar timeline checks up to '+view.maxDays+' elapsed days. Shorten the interval to see its year and month changes.',
   'solar-period-out-of-range':'The intervening solar timeline is outside the supported year or month range.',
   'observation-evidence-disagrees':'The solar calendar and the endpoint evidence did not agree. No intervening timeline is shown.',
   'interval-evidence-disagrees':'Not all intervening solar periods could be verified. No timeline is shown.',
  };
  const text=explanations[view.reason];
  if(!text)return null;
  const notice=node('p',null,'marker-lens');notice.dataset.solarPathWithheld=view.reason;
  if(view.reason==='observation-time-not-entered'){
   notice.append(dateWindowText('span',l=>({
    en:explanations[view.reason],
    ko:'시각을 비워 두면 해당 날짜의 정오를 기준으로 봅니다. 두 날짜 사이에 세운이나 월운이 언제 바뀌었는지 보려면 두 시각을 모두 입력하세요.',
    ja:'時刻が未入力の日は現地の正午を基準にします。二つの日付の間で年運と月運がいつ変わったかを確認するには、両方の時刻を入力してください。',
   })[l]+' '));
  }else notice.append(resultNative('span',{en:text+' ',ko:view.reason==='span-too-long'?'세운과 월운은 실제 경과 시간 '+view.maxDays+'일 이내의 구간을 확인할 수 있습니다. 범위를 줄여 다시 비교하세요. ':'중간 절기 구간을 모두 확인할 수 없어 시간표를 표시하지 않습니다. ',ja:view.reason==='span-too-long'?'年運と月運は実際の経過時間で'+view.maxDays+'日以内の区間を確認できます。範囲を短くして比較してください。 ':'途中の節気区間をすべて確認できなかったため、時間表は表示しません。 '}));
  const help=node('a','Solar timeline limits and example','theory-link');
  help.href='wolun.html#occupied-solar-months';notice.append(help);
  return notice;
 }
 if(view.status!=='checked')return null;
 const details=node('details',null,'tg-trace');details.dataset.personalSolarPath='';
 details.append(node('summary','Which solar months were active between these dates?'),
  node('p','These are the occupied intervals between the two entered clocks in '+zone+'. At Ipchun the solar year and month can change together. This is not a forecast.','marker-lens'));
 const stamp=utc=>timingSolarBoundaryTime(utc,zone);
 const list=node('ol');
 for(const span of view.spans){
  const row=node('li');row.dataset.personalSolarPathSpan='';row.dataset.elapsedMs=String(span.elapsedMs);
  row.append(stamp(span.startUtc),' to ',stamp(span.endExclusiveUtc));
  for(const level of ['seun','wolun']){
   const label=node('p',null,'marker-lens');
   label.append(dateWindowText('strong',l=>nativeTimingLevel[l][level]+': '+untimedPillarText(span.pillars[level],l)));
   label.dataset.solarPathLevel=level;
   const {visible,principal}=span.roles[level];
   if(visible&&principal){
    const role=r=>{const a=dateWindowText('a',l=>longSolarRoleLabel(r,l),'theory-link');a.href='ten-gods.html#'+r.id;return a;};
    label.append(dateWindowText('span',l=>({en:' · Visible stem: ',ko:' · 천간 ',ja:' · 天干 '})[l]),role(visible),
     dateWindowText('span',l=>({en:' · Principal hidden stem: ',ko:' · 지장간 본기 ',ja:' · 蔵干の本気 '})[l]),role(principal));
   }else label.append(dateWindowText('span',l=>({en:' · Ten God roles are not confirmed.',ko:' · 십성 미확정',ja:' · 通変星は未確定'})[l]));
   row.append(label);
  }
  list.append(row);
 }
 details.append(list);
 for(const event of view.events){
  const edge=node('details',null,'tg-trace');edge.dataset.personalSolarPathEvent=event.changed.join(',');
  const both=event.changed.includes('seun'),heading=node('summary');
  heading.append(resultNative('span',{en:both?'Both solar periods change: ':'Only the solar month changes: ',ko:both?'세운과 월운이 함께 바뀜: ':'월운만 바뀜: ',ja:both?'年運と月運が同時に切り替わる：':'月運のみ切り替わる：'}));
  heading.append(stamp(event.utc));edge.append(heading);
  if(event.utc===view.endUtc)edge.append(node('p','The incoming period starts at the later clock and does not occupy any time in this comparison.','marker-lens'));
  for(const level of event.changed){
   const caption=dateWindowText('p',l=>nativeTimingLevel[l][level]+': '+timingBoundaryPillars(event.before[level],event.after[level],l),'marker-lens');
   caption.dataset.solarPathTransition=level;
   edge.append(caption,
    renderOutlookTransition(event.transitions[level].outlook));
  }
  details.append(edge);
 }
 if(!view.events.length)details.append(node('p','The solar year and month both stay active for the whole interval.','marker-lens'));
 const lesson=node('a','Work through several solar-month boundaries','theory-link');
 lesson.href='wolun.html#occupied-solar-months';details.append(lesson);
 return details;
}

function renderPersonalDaeunPath(view,zone){
 const details=node('details',null,'tg-trace');details.dataset.personalDaeunPath='';
 details.append(node('summary','Which modeled decades were active between these dates?'),
  node('p','This follows the active decades in one checked sequence. A study reference can change without changing these periods. The dates are model boundaries, not times when life events are expected.','marker-lens'));
 const stamp=value=>timingSolarBoundaryTime(value,zone);
 const list=node('ol');
 for(const span of view.spans){
  const row=node('li');row.dataset.personalDaeunPathOrder=String(span.order);row.dataset.elapsedMs=String(span.elapsedMs);
  const title=node('strong');
  const reference=dateWindowText('a',l=>({en:'Decade '+span.order,ko:span.order+'번째 대운',ja:span.order+'番目の大運'})[l],'theory-link');
  reference.href='daeun.html#observation-reference';reference.dataset.personalDaeunPathTheory='';
  title.append(reference,dateWindowText('span',l=>' / '+untimedPillarText(span.pillar,l)+': '));
  row.append(title,stamp(span.startUtc),' to ',stamp(span.endExclusiveUtc));
  const roles=span.roles;
  if(roles.visible&&roles.principal){
   const link=role=>{const a=dateWindowText('a',l=>resultRole(role.label,l),'theory-link');a.href='ten-gods.html#'+role.id;return a;};
   const basis=node('p','Visible stem: ','marker-lens');
   basis.append(link(roles.visible),dateWindowText('span',l=>'; '+resultRoleSlot('principal',l)+': '),link(roles.principal),'.');
   row.append(basis);
  }
  list.append(row);
 }
 details.append(list);
 if(!view.boundaries.length)details.append(node('p','One modeled decade stays active throughout. No decade boundary falls between these two clocks.','marker-lens'));
 if(view.boundaries.at(-1)?.utc===view.endUtc){
  const incoming=view.boundaries.at(-1).after;
  details.append(dateWindowText('p',l=>({
   en:'Decade '+incoming.order+' ('+incoming.pillar+') begins at the later observation and has no elapsed time inside this window.',
   ko:'둘째 조회 시각에 '+incoming.order+'번째 대운 ('+untimedPillarText(incoming.pillar,l)+')이 시작되므로 비교 구간에는 포함하지 않습니다.',
   ja:'二度目の観測時刻に'+incoming.order+'番目の大運（'+untimedPillarText(incoming.pillar,l)+'）が始まるため、比較区間には含みません。',
  })[l],'marker-lens'));
 }
 for(const boundary of view.boundaries){
  const change=node('details',null,'tg-trace');change.dataset.personalDaeunPathThemeBoundary=boundary.utc;
  change.append(node('summary','What changes from decade '+boundary.before.order+' to decade '+boundary.after.order+'?'));
  const date=node('p','Modeled boundary: ','marker-lens');date.append(stamp(boundary.utc));change.append(date);
  change.append(renderOutlookTransition(boundary.outlookTransition,'daeun'));
  details.append(change);
 }
 const short=view.boundaries.length<2;
 const link=resultNative('a',{en:short?'Work through a shorter Daeun comparison':'Try the longer Daeun example',ko:short?'짧은 대운 비교 예시':'여러 대운에 걸친 예시',ja:short?'短い区間での大運比較の例':'複数の大運にまたがる例'},'theory-link');
 link.href='daeun.html#'+(short?'short-observed-decades':'between-observed-decades');details.append(link);
 return details;
}

function renderNatalRoleChanges(view){
 const items=[];
 const hiddenPositions=new Set(),unavailable=new Set();
 for(const [level,layer] of Object.entries(view?.at??{}))for(const [slot,row] of Object.entries(layer.slots)){
  if(row.status==='withheld'){unavailable.add(level);continue;}
  const changed=row.locations.filter(location=>{
   if(location.status==='withheld')hiddenPositions.add(location.position);
   return ['added','removed','changed-kind'].includes(location.status);
  });
  if(changed.length)items.push({level,slot,row,changed});
 }
 if(!items.length)return null;
 const panel=node('details',null,'tg-trace');panel.dataset.natalRoleChanges='';
 panel.append(node('summary','Which birth-chart roles explain the changes?'),
  node('p','A broader theme can stay the same even when its basis in the birth chart changes. Compare the exact Ten God with a different Ten God in the same Five-Phase direction.','marker-lens'));
 for(const {level,slot,row,changed} of items){
  const card=node('div');card.dataset.natalRolePeriod=level;card.dataset.natalRoleSlot=slot;
  const title=node('p',null,'marker-lens');title.append(dateWindowText('span',l=>nativeTimingLevel[l][level]+' '+resultRoleSlot(slot,l)+': '));
  for(const [index,id] of [row.beforeRole,row.afterRole].entries()){
   const label=id.split('-').map(word=>word[0].toUpperCase()+word.slice(1)).join(' ');
   const role=dateWindowText('a',l=>resultRole(label,l),'theory-link');role.href='ten-gods.html#'+id;
   if(index)title.append(' → ');
   title.append(role);
  }
  const list=node('ul');
  for(const {position,slot:natalSlot,before,after,status} of changed){
   const line=dateWindowText('li',l=>resultPosition(position,l)+' '+resultRoleSlot(natalSlot,l)+': '+toolResultCopy[l].roleKinds[before]+' → '+toolResultCopy[l].roleKinds[after]);
   line.dataset.natalRolePosition=position;line.dataset.change=status;list.append(line);
  }
  card.append(title,list);panel.append(card);
 }
 if(hiddenPositions.size)panel.append(dateWindowText('p',l=>({en:'Unconfirmed birth positions not included: ',ko:'이 비교에서 제외한 미확인 원국 자리: ',ja:'この比較に含めていない未確認の命式の位置：'})[l]+[...hiddenPositions].map(p=>resultPosition(p,l)).join(', ')+(l==='ja'?'。':'.'),'marker-lens'));
 if(unavailable.size)panel.append(dateWindowText('p',l=>({en:'Timing roles not checked on both dates: ',ko:'두 시점 모두 확인하지 못한 운의 십성: ',ja:'両時点で確認できなかった運の通変星：'})[l]+[...unavailable].map(level=>nativeTimingLevel[l][level]).join(', ')+(l==='ja'?'。':'.'),'marker-lens'));
 return panel;
}

function renderContextualRoleChanges(view){
 const groups=Object.entries(view??{}).flatMap(([level,result])=>{
  const items=(result.delta??[]).filter(row=>row.status!=='same-paired-evidence');
  return items.length?[[level,items]]:[];
 });
 if(!groups.length)return null;
 const panel=node('details',null,'tg-trace');panel.dataset.contextualRoleChanges='';
 panel.append(node('summary','How Ten God and sign-rule evidence changes'),
  node('p','Both observations refer to the same position in the birth chart. Losing this pairing does not mean that either the Ten God or the sign rule disappears everywhere.','marker-lens'));
 for(const [level,items] of groups){
  const block=node('div');block.dataset.contextualRoleChangePeriod=level;block.append(node('h5',timingLabels[level]));
  const list=node('ul');
  for(const item of items){
   const axis=item.slot==='principal'?'branch':'stem';
   const row=node('li');row.append(dateWindowText('span',l=>l==='en'?positionName(item.position)+' birth '+axis+'.':({ko:'원국 ',ja:'命式の'})[l]+resultPlace(item.position,axis,l)+(l==='ja'?'。':'.')));
   row.dataset.contextualRoleChangePosition=item.position;row.dataset.change=item.status;
   const dates=node('ul');
   for(const key of ['before','after']){
    const occurrence=item[key];
    const line=node('li');line.append(dateWindowText('span',l=>toolResultCopy[l][key==='before'?'first':'later']+': '));line.dataset.contextualRoleChangeSide=key;
    if(!occurrence)line.append(resultNative('span',{en:'No paired evidence at this position in the checked period.',ko:'확인한 운에서 이 자리에 해당하는 조합이 없습니다.',ja:'確認した運のこの位置に、該当する組み合わせはありません。'}));
    else{
     const id=occurrence.role.observed,name=id.split('-').map(w=>w[0].toUpperCase()+w.slice(1)).join(' ');
     const role=dateWindowText('a',l=>resultRole(name,l),'theory-link');role.href='ten-gods.html#'+id;
     line.append(role,dateWindowText('span',l=>' / '+resultSign(occurrence.signs.natal,axis,l)+(l==='en'?' and ':' / ')+resultSign(occurrence.signs.observed,axis,l)+': '));
     for(const [i,rule] of occurrence.structural.entries()){
      if(i)line.append(', ');
      const link=dateWindowText('a',l=>resultRule(rule.label,l),'theory-link');link.href='natal-interactions.html#'+rule.id;line.append(link);
     }
     line.append('.');
    }
    dates.append(line);
   }
   row.append(dates);list.append(row);
  }
  block.append(list);panel.append(block);
 }
 return panel;
}

function renderRetainedTimingRoutes(view,{mixedOnly=false}={}){
 if(view?.status!=='checked')return null;
 const groups=view.groups.filter(group=>group.mixedRouteCoverage||group.allChangedRouteCoverage||group.individuallyRetainedRouteCoverage||!mixedOnly&&group.routesInSameCandidate?.length===1&&
  group.routesInSameCandidate[0].status!=='same-checked-assignments');
 if(!groups.length)return null;
 const copy={
  en:{title:'How the same branch group is supported on both dates',
   intro:'The branch group can appear at both observations without relying on the same periods. An unchecked period does not rule out a route.',
   changed:'Both dates support this group, but none of the checked period assignments is the same.',
   uncertain:'Both dates support this group. No matching route was confirmed, but some routes could not be checked on both dates.',
   labels:{retained:'Checked at both observations',beforeOnly:'Checked only at the first observation',afterOnly:'Checked only at the later observation',
    beforeUnresolved:'Checked first; later comparison incomplete',afterUnresolved:'Checked later; first comparison incomplete'},
   guide:'Read an example with a shared route'},
  ko:{title:'같은 지지 조합이 두 시점에서 성립하는 근거',
   intro:'지지 조합이 두 시점에 모두 나타나도, 그 조합을 이루는 운은 달라질 수 있습니다. 확인하지 못한 운은 미성립으로 보지 않습니다.',
   changed:'두 시점에 모두 성립하지만, 확인된 운과 지지의 짝은 서로 다릅니다.',
   uncertain:'두 시점에 모두 성립합니다. 같은 근거는 확인되지 않았으며, 일부 운은 두 시점에서 모두 확인하지 못했습니다.',
   labels:{retained:'두 시점에서 확인',beforeOnly:'첫 시점에서만 확인',afterOnly:'둘째 시점에서만 확인',
    beforeUnresolved:'첫 시점에서 확인, 둘째 시점은 미확인',afterUnresolved:'둘째 시점에서 확인, 첫 시점은 미확인'},
   guide:'두 시점에 같은 근거가 있는 예제 읽기'},
  ja:{title:'同じ地支の組み合わせが二つの時点で成立する根拠',
   intro:'二つの時点で同じ地支の組み合わせが成立しても、それを支える運は異なることがあります。未確認の運は不成立とは見なしません。',
   changed:'両方の時点で成立しますが、確認できた運と地支の対応は異なります。',
   uncertain:'両方の時点で成立します。同じ根拠は確認できず、一部の運は両方の時点で確認できていません。',
   labels:{retained:'両方の時点で確認',beforeOnly:'最初の時点だけで確認',afterOnly:'二度目の時点だけで確認',
    beforeUnresolved:'最初は確認、二度目は未確認',afterUnresolved:'二度目は確認、最初は未確認'},
   guide:'同じ根拠が二つの時点にある例を読む'},
 };
 const details=node('details',null,'tg-trace');details.dataset.retainedTimingRoutes='';
 details.append(dateWindowText('summary',l=>copy[l].title),dateWindowText('p',l=>copy[l].intro,'marker-lens'));
 for(const group of groups){
  const row=group.routesInSameCandidate[0],section=node('section');
  section.dataset.retainedTimingGroup=group.signs.join('/');section.dataset.timingRouteComparison=group.mixedRouteCoverage?'mixed-candidate-assignments':group.allChangedRouteCoverage?'all-candidates-changed':group.individuallyRetainedRouteCoverage?'each-candidate-retained':row.status;
  const heading=node('h5'),link=dateWindowText('a',l=>resultRule(group.label,l),'theory-link');
  link.href='natal-interactions.html#'+group.id;
  heading.append(link,dateWindowText('span',l=>' ('+resultGroupSigns(group.signs,l)+')'));section.append(heading);
  if(group.individuallyRetainedRouteCoverage){
   const {total,examples}=group.individuallyRetainedRouteCoverage;
   const labels={
    en:{intro:n=>`Each of ${n} possible charts retains a checked route across both dates, but no single checked route is shared by all of them.`,summary:'See what stays the same in each chart group',count:n=>n===1?'1 possible chart':n+' possible charts',example:'Example chart'},
    ko:{intro:n=>`명식 후보 ${n}개 모두에서 두 시점에 걸쳐 유지되는 근거가 있었습니다. 다만 모든 후보에 공통으로 확인된 운의 조합은 없었습니다.`,summary:'명식 후보별로 유지된 근거 보기',count:n=>'명식 후보 '+n+'개',example:'명식 예시'},
    ja:{intro:n=>`命式候補${n}件のすべてに、二つの時点で変わらない根拠があります。ただし、すべての候補に共通する根拠は確認できませんでした。`,summary:'命式の候補ごとに変わらない根拠を見る',count:n=>'命式候補'+n+'件',example:'命式の例'},
   };
   const note=dateWindowText('p',l=>labels[l].intro(total),'marker-lens');
   note.dataset.individuallyRetainedTotal=String(total);section.append(note);
   const samples=node('details',null,'tg-trace');samples.dataset.individuallyRetainedExamples='';
   samples.append(dateWindowText('summary',l=>labels[l].summary));
   for(const {total:count,chart,routes} of examples){
    const sample=node('section');sample.dataset.individuallyRetainedCohort=String(count);
    sample.append(dateWindowText('h6',l=>labels[l].count(count)));
    const chartLine=dateWindowText('p',l=>labels[l].example+(l==='ja'?'：':': ')+['year','month','day','hour'].map(p=>resultPosition(p,l)+' '+untimedPillarText(chart[p],l)).join(' · '));
    chartLine.dataset.exampleHourPillar=chart.hour;sample.append(chartLine);
    const paths=node('ul');
    for(const route of routes){
     const line=dateWindowText('li',l=>route.map(({level,sign})=>nativeTimingLevel[l][level]+' '+resultSign(sign,'branch',l)).join(' + '));
     line.dataset.individuallyRetainedRoute=route.map(({level,sign})=>level+':'+sign).join('/');
     paths.append(line);
    }
    sample.append(paths);samples.append(sample);
   }
   const guide=resultNative('a',{en:'Try a worked example with an unknown birth time',ko:'출생 시각을 모르는 비교 예시 보기',ja:'出生時刻が不明な比較例を見る'},'theory-link');
   guide.href='wolun.html#retained-by-chart';
   section.append(samples,guide);details.append(section);continue;
  }
  if(group.allChangedRouteCoverage){
   const {total,examples}=group.allChangedRouteCoverage;
   const labels={
    en:{intro:n=>`The checked periods changed in all ${n} possible birth charts. Which periods changed depends on the chart.`,summary:'See how the periods changed',count:n=>n===1?'1 possible chart':n+' possible charts',before:'First observation',after:'Second observation',example:'Example chart'},
    ko:{intro:n=>`가능한 명식 ${n}개 모두 두 시점에 근거가 달랐습니다. 어떤 운이 달라졌는지는 명식마다 다릅니다.`,summary:'어떤 운이 달라졌는지 보기',count:n=>'명식 후보 '+n+'개',before:'첫 시점',after:'둘째 시점',example:'명식 예시'},
    ja:{intro:n=>`${n}件の命式候補すべてで、二つの時点を支える運が変わりました。どの運が変わったかは命式によって異なります。`,summary:'どの運が変わったかを見る',count:n=>'命式候補'+n+'件',before:'最初の時点',after:'二度目の時点',example:'命式の例'},
   };
   const intro=dateWindowText('p',l=>labels[l].intro(total),'marker-lens');
   intro.dataset.allChangedTimingTotal=String(total);section.append(intro);
   const samples=node('details',null,'tg-trace');samples.dataset.allChangedTimingExamples='';
   samples.append(dateWindowText('summary',l=>labels[l].summary));
   for(const {total:count,chart,before,after} of examples){
    const sample=node('section');sample.dataset.allChangedTimingCohort=String(count);
    sample.append(dateWindowText('h6',l=>labels[l].count(count)));
    const chartLine=dateWindowText('p',l=>labels[l].example+(l==='ja'?'：':': ')+['year','month','day','hour'].map(p=>resultPosition(p,l)+' '+untimedPillarText(chart[p],l)).join(' · '));
    chartLine.dataset.exampleHourPillar=chart.hour;
    sample.append(chartLine);
    const routes=node('ul');
    for(const [when,route] of [['before',before],['after',after]]){
     const line=dateWindowText('li',l=>labels[l][when]+(l==='ja'?'：':': ')+route.map(({level,sign})=>nativeTimingLevel[l][level]+' '+resultSign(sign,'branch',l)).join(' + '));
     line.dataset.allChangedTimingObservation=when;
     line.dataset.route=route.map(({level,sign})=>level+':'+sign).join('/');
     routes.append(line);
    }
    sample.append(routes);samples.append(sample);
   }
   section.append(samples);details.append(section);continue;
  }
  if(group.mixedRouteCoverage){
   const mixed=group.mixedRouteCoverage;
   const text={
    en:{intro:'Keep each possible birth chart fixed across the two dates. The checked periods do not show the same pattern in every chart.',
     retained:'At least one checked route stays the same',different:'The group is supported at both times, but the checked routes differ',
     incomplete:'Both times support the group; some route comparisons are incomplete',
     outsideComparison:'Not counted as supported by timing at both times',
     count:(n,total)=>n+' of '+total+' possible charts'},
    ko:{intro:'같은 명식 후보를 두 시점에 대입했습니다. 확인한 운의 근거가 모든 후보에서 똑같이 이어지지는 않습니다.',
     retained:'두 시점에 같은 운과 지지의 짝이 확인됨',different:'두 시점에 성립하지만 확인한 운과 지지의 짝이 달라짐',
     incomplete:'두 시점에 성립하지만 일부 근거는 비교하지 못함',
     outsideComparison:'두 시점 모두 운으로 성립한 것으로 집계하지 않음',
     count:(n,total)=>'명식 후보 '+total+'개 중 '+n+'개'},
    ja:{intro:'同じ命式候補を二つの時点に当てはめました。確認できた運の根拠は、すべての候補で同じようには続きません。',
     retained:'両時点で同じ運と地支の対応を確認',different:'両時点で成立するが、確認できた運と地支の対応は異なる',
     incomplete:'両時点で成立するが、一部の根拠は比較できていない',
     outsideComparison:'両時点で運によって成立した件数には含めない',
     count:(n,total)=>'命式候補'+total+'件中'+n+'件'},
   };
   const list=node('ul');list.dataset.mixedTimingRouteCases='';
   for(const kind of ['retained','different','incomplete','outsideComparison']){
    if(!mixed[kind])continue;
    const item=dateWindowText('li',l=>text[l][kind]+(l==='ja'?'：':': ')+text[l].count(mixed[kind],mixed.total));
    item.dataset.mixedTimingRouteCase=kind;item.dataset.caseCount=String(mixed[kind]);list.append(item);
   }
   section.append(dateWindowText('p',l=>text[l].intro,'marker-lens'),list);
   const witness=group.routesInSameCandidate.find(piece=>piece.retained.length)?.retained[0];
   if(witness){
    const example=dateWindowText('p',l=>({en:'One route that stays the same: ',ko:'유지된 근거의 예: ',ja:'共通して確認できた根拠の例：'})[l]+
      witness.map(({level,sign})=>nativeTimingLevel[l][level]+' '+resultSign(sign,'branch',l)).join(' + '),'marker-lens');
    example.dataset.mixedTimingRouteWitness='';section.append(example);
   }
   if(group.mixedRouteWitnesses?.length){
    const samples=node('details',null,'tg-trace');samples.dataset.mixedTimingRouteWitnessCharts='';
    const captions={
     en:{title:'See example charts for the two outcomes',retained:'Same checked route on both dates',different:'Different checked routes on the two dates',before:'First observation',after:'Second observation'},
     ko:{title:'두 경우의 명식 후보 예시 보기',retained:'두 시점에 같은 운과 지지가 근거인 경우',different:'두 시점에 근거가 되는 운이 달라진 경우',before:'첫 시점',after:'둘째 시점'},
     ja:{title:'二つの結果を命式候補の例で見る',retained:'両時点で同じ運と地支が根拠になる例',different:'二つの時点で根拠となる運が異なる例',before:'最初の時点',after:'二度目の時点'},
    };
    const routeLabel=(route,l)=>route.map(({level,sign})=>nativeTimingLevel[l][level]+' '+resultSign(sign,'branch',l)).join(' + ');
    samples.append(dateWindowText('summary',l=>captions[l].title),dateWindowText('p',l=>({
     en:'These are examples from the possible birth charts, not a determination of the birth time.',
     ko:'가능한 명식 중에서 고른 예시이며, 출생 시각을 확정하는 결과는 아닙니다.',
     ja:'可能な命式から選んだ例で、出生時刻を特定するものではありません。',
    })[l],'marker-lens'));
    for(const {status,chart,before,after} of group.mixedRouteWitnesses){
     const sample=node('section');sample.dataset.mixedTimingRouteWitnessChart=status;
     sample.append(dateWindowText('h6',l=>captions[l][status]));
     const pillars=node('ul');
     for(const p of ['year','month','day','hour']){
      const label=dateWindowText('li',l=>resultPosition(p,l)+' '+untimedPillarText(chart[p],l));
      label.dataset.mixedTimingRouteWitnessPillar=p;label.dataset.pillar=chart[p];pillars.append(label);
     }
     const routes=node('ul');
     for(const [when,route] of [['before',before],['after',after]]){
      const label=dateWindowText('li',l=>captions[l][when]+(l==='ja'?'：':': ')+routeLabel(route,l));
      label.dataset.mixedTimingRouteWitnessTime=when;
      label.dataset.route=route.map(({level,sign})=>level+':'+sign).join('/');
      routes.append(label);
     }
     sample.append(pillars,routes);samples.append(sample);
    }
    section.append(samples);
   }
   details.append(section);continue;
  }
  if(!row.retained.length){
   const status=dateWindowText('p',l=>copy[l][row.status==='different-checked-assignments'?'changed':'uncertain'],'marker-lens');
   status.dataset.timingRouteNoShared='';section.append(status);
  }
  const list=node('ul');
  for(const kind of ['retained','beforeOnly','afterOnly','beforeUnresolved','afterUnresolved'])for(const route of row[kind]){
   const item=dateWindowText('li',l=>copy[l].labels[kind]+(l==='ja'?'：':': ')+
    route.map(({level,sign})=>nativeTimingLevel[l][level]+' '+resultSign(sign,'branch',l)).join(' + '));
   item.dataset.retainedTimingRoute=kind;list.append(item);
  }
  section.append(list);details.append(section);
 }
 const guide=dateWindowText('a',l=>copy[l].guide,'theory-link');
 const changed=groups.some(group=>!group.mixedRouteCoverage&&!group.routesInSameCandidate[0].retained.length);
 if(changed){
  const sample=resultNative('a',{en:'Try the example with different period assignments',ko:'세운과 월운의 근거가 바뀌는 예제 보기',ja:'年運と月運の根拠が入れ替わる例を見る'},'theory-link');
  sample.href='wolun.html#swapped-branch-route';
  const line=node('p');line.append(sample);details.append(line);
 }
 if(groups.some(group=>group.routesInSameCandidate.some(row=>row.retained.length))){
  guide.href='wolun.html#retained-branch-route';details.append(guide);
 }
 return details;
}

function renderSharedBirthRouteChecks(view){
 if(view?.status!=='checked')return null;
 const groups=view.groups.filter(group=>group.jointCoverage.eachButSeparate);
 if(!groups.length)return null;
 const details=node('details',null,'tg-trace');
 details.dataset.sharedBirthRouteChecks='';
 details.append(node('summary','Possible on both dates, but not in one birth chart'),
  node('p','Each date can complete one of these groups under a different possible birth time. No single checked birth chart supports both. This comparison does not choose a birth time.','marker-lens'));
 const list=node('ul');
 for(const group of groups){
  const item=node('li');item.dataset.separateChartRoute=group.signs.join('/');
  const link=dateWindowText('a',l=>resultRule(group.label,l),'theory-link');
  link.href='natal-interactions.html#'+group.id;
  item.append(link,dateWindowText('span',l=>' ('+resultGroupSigns(group.signs,l)+')'));
  const labels=node('ul');
  for(const side of ['before','after']){
   const routes=(group[side]??[]).flatMap(pattern=>pattern.routes.filter(route=>route.length));
   if(routes.length)labels.append(dateWindowText('li',l=>{
    const label={en:{before:'First observation',after:'Later observation'},ko:{before:'첫 조회 시각',after:'둘째 조회 시각'},ja:{before:'最初の観測時刻',after:'二度目の観測時刻'}}[l][side];
    return label+': '+[...new Set(routes.map(route=>route.map(({level,sign})=>nativeTimingLevel[l][level]+' '+resultSign(sign,'branch',l)).join(' + ')))].join({en:' or ',ko:' 또는 ',ja:' または '}[l]);
   }));
  }
  item.append(labels);list.append(item);
 }
 const guide=node('a','See the two-date example','theory-link');
 guide.href='wolun.html#two-date-branch-route-coverage';
 details.append(list,guide);
 return details;
}

function renderObservedBranchGroupChanges(view){
 const changes=Object.entries(view?.comparisons??{}).flatMap(([scope,result])=>
  result.groups.filter(group=>group.status!=='retained').map(group=>({scope,result,group})));
 if(!changes.length)return null;
 const panel=node('details',null,'tg-trace');panel.dataset.observedBranchGroupChanges='';
 panel.append(node('summary','When two timing periods meet one birth branch'),
  node('p','A group can use signs from two active periods as well as a birth sign. This comparison does not change the original birth chart or establish a transformation.','marker-lens'));
 for(const {scope,result,group} of changes){
  const block=node('div');block.dataset.branchGroupChangeScope=scope;block.dataset.change=group.status;
  const scopeLevels={yearAndMonth:['seun','wolun'],decadeAndYear:['daeun','seun'],decadeAndMonth:['daeun','wolun'],
   yearAndDay:['seun','ilun'],monthAndDay:['wolun','ilun']};
  const heading=node('h5');heading.append(dateWindowText('span',l=>resultLevels(scopeLevels[scope],l)+': '));
  block.append(heading);
  const link=dateWindowText('a',l=>resultRule(group.label,l),'theory-link');link.href='natal-interactions.html#'+group.id;
  heading.append(link,dateWindowText('span',l=>' ('+group.signs.map(sign=>resultSign(sign,'branch',l)).join(' / ')+')'));
  if(group.status==='existing-natal-group-different-observed-pair')block.append(
   node('p','All three signs are already present in the birth chart. Only the observed pair of periods changes here.','marker-lens'));
  const list=node('ul');
  for(const key of ['earlier','later']){
   const match=group[key],coverage=result.coverage[key];
   const row=dateWindowText('li',l=>{
    const first=key==='earlier',label=first?toolResultCopy[l].first:toolResultCopy[l].later;
    if(!match)return label+': '+(coverage==='unavailable'?
     {en:'These timing periods were not available.',ko:'이 운은 확인할 수 없습니다.',ja:'この運は確認できません。'}[l]:
     coverage==='partial'?{en:'Not found at a confirmed birth position; other birth positions were not verified.',ko:'확인된 원국 자리에서는 찾지 못했습니다. 나머지 자리는 미확인입니다.',ja:'確認できた命式の位置には見つかりません。他の位置は未確認です。'}[l]:
     {en:'No such group with the checked period signs.',ko:'확인한 운의 지지에서는 이 짜임이 없습니다.',ja:'確認した運の地支にはこの組み合わせがありません。'}[l]);
    const input=Object.entries(result.signs[key]).map(([level,sign])=>nativeTimingLevel[l][level]+' '+resultSign(sign,'branch',l)).join(toolResultCopy[l].levelJoin);
    const born=match.anchors.map(anchor=>resultPosition(anchor.position,l)+' '+resultSign(anchor.sign,'branch',l)).join(', ');
    let text=label+': '+({en:input+' with birth '+born+'. ',ko:input+'와 원국 '+born+'의 조합입니다. ',ja:input+'と、命式の'+born+'の組み合わせです。'})[l];
    if(match.status==='already-natal')text+=({en:'The whole group already exists in the birth chart.',ko:'이 짜임은 이미 원국에 있습니다.',ja:'この組み合わせは命式にすでにあります。'})[l];
    else if(coverage==='partial')text+=({en:'The complete birth roster is unresolved.',ko:'원국의 모든 지지가 확정되지는 않았습니다.',ja:'命式の地支がすべて確定しているわけではありません。'})[l];
    else if(match.addedBy.length){const names=resultLevels(match.addedBy,l);text+=({en:'New signs in '+names+'.',ko:names+'에서 새 지지가 들어옵니다.',ja:names+'で新たな地支が入ります。'})[l];}
    return text;
   });row.dataset.branchGroupChangeSide=key;
   list.append(row);
  }
  block.append(list);panel.append(block);
 }
 return panel;
}

const missingComparisonPeriod={
 'before-birth':'before the recorded birth',
 'before-first':'before the first modeled decade',
 'after-coverage':'beyond the last modeled decade',
 'not-selected':'not included in this comparison',
 'birth-time-required':'birth time needed to locate the active decade',
 'birth-rule-unresolved':'birth-year direction unresolved',
 'outside-supported-range':'outside the supported solar-term range',
};
function describeComparisonPeriod(record,pillar){
 return pillar??missingComparisonPeriod[record.reason]??'active period unavailable';
}

function renderPairedConditionalDecades(birth,view,direction){
 if(birth.birthTime||!['forward','reverse','birth-rule'].includes(direction))return null;
 const joint=compareDaeunObservationPossibilities(birth,view.before.utc,view.after.utc,direction);
 if(!joint?.options.length)return null;
 const panel=node('details',null,'tg-trace');panel.dataset.pairedConditionalDecades='';
 panel.append(node('summary','Possible decades across both dates without a birth time'),
  node('p','Each row comes from the same possible birth clock on both dates. It is not a selected clock, a confirmed decade or a probability.','marker-lens'));
 const label=outcome=>outcome.status==='active'?'decade '+outcome.order+', '+outcome.pillar:
  describeComparisonPeriod({reason:outcome.status},null);
 const entries=node('ul');
 for(const row of joint.options){
  const item=node('li');
  item.append(dateWindowText('span',l=>{
   if(l==='en')return (row.yearStem?'Birth-year stem '+row.yearStem+' uses '+row.direction+'; ':'')+row.month+' birth month: first '+label(row.first)+'; later '+label(row.later)+'.';
   const direction=row.yearStem?({ko:'년간 ',ja:'年干 '})[l]+resultSign(row.yearStem,'stem',l)+' · '+resultTimingDirection(row.direction,l)+'; ':'';
   const month=untimedPillarText(row.month,l),first=resultDecadeCandidate(row.first,l),later=resultDecadeCandidate(row.later,l);
   return direction+({ko:'월주 '+month+' · 첫 시각: '+first+' · 둘째 시각: '+later+'.',ja:'月柱 '+month+'・最初の観測：'+first+'・二度目の観測：'+later+'。'})[l];
  }));
  if(row.yearStem){
   item.dataset.pairedDecadeYearStem=row.yearStem;
   item.dataset.pairedDecadeDirection=row.direction;
   item.append(' ');
   const explain=node('a','Birth-year rule','theory-link');explain.href='daeun.html#direction';item.append(explain);
  }
  item.dataset.pairedDecadeFirst=row.first.order??row.first.status;
  item.dataset.pairedDecadeLater=row.later.order??row.later.status;
  entries.append(item);
 }
 panel.append(entries);return panel;
}

function renderConditionalSolarDailyRoles(view,zone){
 if(!view?.alternatives?.length)return null;
 const box=node('details',null,'tg-trace');
 box.dataset.personalConditionalElapsedRoles='';
 if(view.held)box.dataset.conditionalTimelineHeld='';
 box.append(node('summary',view.held?'Which roles stay in view under each possible Day Stem?':'How do the roles change under each possible Day Stem?'),
  node('p','Both readings use the same checked annual, monthly and daily clocks. Each keeps one possible birth Day Stem fixed. No birth time is chosen and the decade is not included.','marker-lens'));
 if(view.held)box.append(node('p','The annual, monthly and daily pillars did not change during this checked interval. The two birth cases can still have different roles.','marker-lens'));
 const stamp=utc=>timingSolarBoundaryTime(utc,zone);
 for(const choice of view.alternatives){
  const details=node('details',null,'tg-trace');details.dataset.conditionalElapsedStem=choice.dayStem;
  details.append(dateWindowText('summary',l=>({en:'If the birth Day Stem is '+choice.dayStem,ko:'원국 일간이 '+resultSign(choice.dayStem,'stem',l)+'인 경우',ja:'命式の日干が'+resultSign(choice.dayStem,'stem',l)+'の場合'})[l]));
  const spans=node('ol');
  for(const span of choice.spans){
   const row=node('li');row.dataset.conditionalElapsedSpan=String(span.elapsedMs);
   row.append(stamp(span.startUtc),resultNative('span',{en:' to ',ko:' ~ ',ja:' ～ '}),stamp(span.endExclusiveUtc));
   const list=node('ul');
   for(const level of ['seun','wolun','ilun']){
    const line=node('li');line.append(dateWindowText('span',l=>nativeTimingLevel[l][level]+' ('+untimedPillarText(span[level],l)+'): '));
    line.dataset.conditionalElapsedLevel=level;
    const slots=span.roles[level];
    for(const [slot,label] of [['visible','visible'],['principal','principal hidden']]){
     const role=slots[slot];
     const link=dateWindowText('a',l=>resultRole(role.label,l),'theory-link');link.href='ten-gods.html#'+role.id;link.dataset.conditionalRole=slot;
     line.append(dateWindowText('span',l=>(l==='en'?label:resultRoleSlot(slot,l))+' '+resultSign(role.stem,'stem',l)+' '),link,slot==='visible'?'; ':'.');
    }
    list.append(line);
   }
   row.append(list);spans.append(row);
  }
  details.append(spans);box.append(details);
 }
 return box;
}

function personalTimingDailySummary(change){
 const box=node('section',null,'hidden-card');
 box.dataset.personalTimingDaily='';
 const text=(tag,copy)=>dateWindowText(tag,l=>typeof copy[l]==='function'?copy[l]():copy[l]);
 box.append(text('h4',{en:'Daily matches at the two observations',ko:'두 시점의 일운 비교',ja:'二つの時点の日運を比較'}));
 const {a,b,delta,shared,changedAtBoth}=change;
 if(delta===null){
  box.dataset.dailyComparison='partial';
  box.append(text('p',shared?{
   en:'Of the same '+shared.checked+' confirmed checks: first observation '+shared.matchedA+', second observation '+shared.matchedB+'. The total number of matches is unknown without a birth time.',
   ko:'두 시점에서 공통으로 확인한 '+shared.checked+'곳 중 첫 번째는 '+shared.matchedA+'곳, 두 번째는 '+shared.matchedB+'곳이 일치합니다. 출생 시각을 몰라 전체 일치 개수는 확정할 수 없습니다.',
   ja:'二つの時点で確認できた'+shared.checked+'か所のうち、最初は'+shared.matchedA+'か所、二番目は'+shared.matchedB+'か所が該当します。出生時刻が不明なため、全体の該当数は確定できません。',
  }:{
   en:'There are no confirmed birth positions in common to compare.',
   ko:'두 시점에서 공통으로 확인할 수 있는 원국 자리가 없습니다.',
   ja:'両日で共通に確認できる命式の箇所がありません。',
  }));
 }else{
  const left=a.score+'/'+a.possible,right=b.score+'/'+b.possible;
  const differentPositions=shared.onlyA>0||shared.onlyB>0;
  const state=delta!==0?'different-counts':a.score===0?'no-checked-matches':differentPositions?'same-count-different-positions':changedAtBoth.length?'same-positions-different-evidence':'same-checked-evidence';
  box.dataset.dailyComparison=state;
  box.append(text('p',{
   en:'First observation: '+left+'. Second observation: '+right+'. '+({
    'different-counts':'The number of matches changed, not a rating of either day.',
    'no-checked-matches':'No checked positions matched on either observation.',
    'same-count-different-positions':'The total stayed the same, but different positions matched.',
    'same-positions-different-evidence':'The same positions matched, but their signs or rules changed.',
    'same-checked-evidence':'The same positions matched under the same rules and signs.',
   })[state],
   ko:'첫날 '+left+' · 나중 날짜 '+right+'. '+({
    'different-counts':'일치한 자리 수가 달라졌습니다. 어느 날이 더 좋은지는 뜻하지 않습니다.',
    'no-checked-matches':'어느 날에도 확인한 자리에서 일치하는 규칙이 없었습니다.',
    'same-count-different-positions':'개수는 같지만 일치한 자리가 다릅니다.',
    'same-positions-different-evidence':'일치한 자리는 같지만 적용된 규칙이나 간지가 달라졌습니다.',
    'same-checked-evidence':'같은 자리에서 같은 간지와 규칙이 확인됐습니다.',
   })[state],
   ja:'最初の日 '+left+'・後の日 '+right+'。'+({
    'different-counts':'該当箇所の数が変わりました。どちらの日が良いかを示すものではありません。',
    'no-checked-matches':'確認した箇所では、どちらの日も該当する規則がありませんでした。',
    'same-count-different-positions':'数は同じですが、該当する箇所が異なります。',
    'same-positions-different-evidence':'該当箇所は同じですが、干支や適用される規則が変わりました。',
    'same-checked-evidence':'該当箇所と、その根拠の干支と規則が同じでした。',
   })[state],
  }));
 }
 const sensitivity=change.clockSensitivity;
 if(sensitivity){
  const note=node('div',null,'marker-lens');
  const values=sensitivity.possibleDifferences.map(n=>n>0?'+'+n:n<0?'−'+(-n):'0').join(', ');
  note.dataset.personalTimingClockDifferences=sensitivity.possibleDifferences.join(',');
  note.dataset.personalTimingClockBasis=sensitivity.clockBasis;
  if(sensitivity.clockBasis==='mean-solar')note.append(text('p',{
   en:'The possibilities below use the birth longitude to correct each candidate time. They are calculated separately from the uncorrected checks above.',
   ko:'아래 값은 출생지 경도를 반영해 출생 시각 후보를 하나씩 보정한 결과입니다. 위의 보정 전 확인 결과와는 따로 계산합니다.',
   ja:'以下の値は、出生地の経度で時刻の候補を一つずつ補正して求めたものです。上の補正前の結果とは別に計算しています。',
  }));
  note.append(text('p',{
   en:'Possible changes in matched positions (second minus first): '+values+'.',
   ko:'일치 개수의 가능한 변화(두 번째 시점 − 첫 시점): '+values+'개.',
   ja:'一致数の変化としてあり得る値（後の観測 − 最初の観測）：'+values+'件。',
  }),text('p',{
   en:'Each calculation uses the same possible birth time for both observations. No birth time was chosen, and these values are not probabilities or ratings.',
   ko:'가능한 출생 시각 하나를 두 시점에 똑같이 적용해 비교했습니다. 출생 시각을 추정한 것이 아니며, 이 값은 확률이나 좋고 나쁨을 뜻하지 않습니다.',
   ja:'出生時刻の候補ごとに、両日を同じ出生時刻で比べています。出生時刻を推定した結果ではなく、値は確率や良し悪しを表しません。',
  }));
  const guide=text('a',{en:'See a worked example',ko:'계산 예시 보기',ja:'計算例を見る'});
  guide.className='theory-link';guide.href='ilun.html#paired-clock-sensitivity';note.append(guide);box.append(note);
 }
 const conditional=change.withheldLocationOutcomes;
 if(conditional?.length){
  const detail=node('details',null,'tg-trace');
  detail.dataset.personalTimingConditionalPositions='';
  detail.append(text('summary',{
   en:'Which birth-chart positions could change?',
   ko:'출생 시각에 따라 어느 자리가 달라지나요?',
   ja:'出生時刻によって、どの位置が変わる？',
  }),text('p',{
   en:'These positions depend on the birth time. Each line shows all the results that can occur at that position, not results that must occur together.',
   ko:'출생 시각에 따라 달라질 수 있는 자리입니다. 각 줄은 그 자리에서 가능한 결과를 보여 줍니다. 서로 다른 줄의 결과가 동시에 성립한다는 뜻은 아닙니다.',
   ja:'出生時刻によって結果が変わり得る位置です。各行はその位置であり得る結果を示し、別の行の結果が同時に成り立つとは限りません。',
  }));
  const axis={stem:{en:' stem',ko:' 천간',ja:'の天干'},branch:{en:' branch',ko:' 지지',ja:'の地支'}};
  const outcomes={
   neither:{en:'neither observation',ko:'두 시점 모두 해당 없음',ja:'どちらも該当なし'},
   'only-a':{en:'first observation only',ko:'첫 시점만 해당',ja:'最初の時点だけ該当'},
   'only-b':{en:'second observation only',ko:'두 번째 시점만 해당',ja:'二番目の時点だけ該当'},
   'at-both':{en:'both observations',ko:'두 시점 모두 해당',ja:'両時点で該当'},
  };
  const list=node('ul');
  for(const {position,axis:key,possible} of conditional){
   const line=node('li');
   line.append(dateWindowText('span',l=>chartPositionName(position,l)+axis[key][l]+(l==='ja'?'：':': ')+possible.map(state=>outcomes[state][l]).join(l==='ja'?'、':' / ')));
   line.dataset.conditionalDailyPosition=position+'-'+key;
   line.dataset.conditionalDailyOutcomes=possible.join(',');
   const example=conditionalIlunWitness(change.withheldLocationWitnesses,position,key);if(example)line.append(example);
   list.append(line);
  }
  const guide=text('a',{en:'See why a possible match is not a confirmed one',ko:'가능한 결과와 확정된 결과의 차이',ja:'あり得る結果と確定した結果の違い'});
  guide.className='theory-link';guide.href='ilun.html#withheld-location-outcomes';
  detail.append(list,guide);box.append(detail);
 }
 const sample=changedAtBoth.find(row=>row.cueGroupChange)??changedAtBoth[0];
 if(sample){
  const detail=node('details',null,'tg-trace');
  detail.dataset.dailyChangedExample=sample.position+'-'+sample.axis;
  detail.append(text('summary',{
   en:'See one change at the same position',
   ko:'같은 자리에서 달라진 예',
   ja:'同じ箇所で変わった例',
  }));
  for(const [side,ruleSet] of [['first',sample.a],['later',sample.b]]){
   const line=node('p',null,'marker-lens');
   const axis={stem:{en:' stem',ko:' 천간',ja:'の天干'},branch:{en:' branch',ko:' 지지',ja:'の地支'}}[sample.axis];
   line.append(dateWindowText('span',l=>({
    en:side==='first'?'First observation: ':'Second observation: ',
    ko:side==='first'?'첫날: ':'두 번째: ',
    ja:side==='first'?'最初の日：':'後の日：',
   })[l]+chartPositionName(sample.position,l)+axis[l]+' · '+contextDecadeSign(ruleSet.natal,sample.axis,l)+' / '+contextDecadeSign(ruleSet.observed,sample.axis,l)+' · '));
   ruleSet.rules.forEach((rule,i)=>{
    if(i)line.append(' · ');
    const link=dateWindowText('a',l=>l==='en'?rule.label:contextualPairNames[rule.id]?.[l==='ko'?0:1]??rule.label,'theory-link');
    link.href='natal-interactions.html#'+rule.id;
    line.append(link);
   });
   detail.append(line);
  }
  box.append(detail);
 }
 return box;
}

const personalPeriodCopy={
 en:{heading:'Periods at a glance',order:'First observation → second observation',same:'Same period',sameSigns:'Same signs, different periods',
  missing:{'before-birth':'Before birth','before-first':'Before the first modeled decade','after-coverage':'Beyond the modeled decades','not-selected':'Not included','birth-time-required':'Birth time needed','birth-rule-unresolved':'Daeun direction unresolved','outside-supported-range':'Outside the supported calendar range',fallback:'Active period not confirmed'}},
 ko:{heading:'기간별 변화',order:'첫 시각 → 둘째 시각',same:'같은 기간',sameSigns:'간지는 같고 기간은 다름',
  missing:{'before-birth':'출생 전','before-first':'첫 대운 시작 전','after-coverage':'계산 범위 이후','not-selected':'비교에서 제외','birth-time-required':'출생 시각 필요','birth-rule-unresolved':'대운 방향 미확정','outside-supported-range':'달력 계산 범위 밖',fallback:'해당 기간 미확정'}},
 ja:{heading:'運の変化を一覧で',order:'最初の観測 → 二度目の観測',same:'同じ期間',sameSigns:'干支は同じ・期間は別',
  missing:{'before-birth':'出生前','before-first':'最初の大運が始まる前','after-coverage':'大運の計算範囲外','not-selected':'比較対象外','birth-time-required':'出生時刻が必要','birth-rule-unresolved':'大運の方向が未確定','outside-supported-range':'暦の計算範囲外',fallback:'該当する期間は未確定'}},
};
function renderPersonalTimingPeriodSummary(layers){
 const section=node('section',null,'hidden-card timing-period-summary');section.dataset.personalTimingPeriods='';
 const heading=dateWindowText('h4',l=>personalPeriodCopy[l].heading);
 const order=dateWindowText('p',l=>personalPeriodCopy[l].order,'marker-lens');
 const list=node('dl');
 for(const [level,row] of Object.entries(layers)){
  const entry=node('div');entry.dataset.personalTimingHorizon=level;entry.dataset.change=row.periodStatus;
  const label=dateWindowText('dt',l=>nativeTimingLevel[l][level]);
  const value=dateWindowText('dd',l=>{
   const copy=personalPeriodCopy[l];
   const period=(pillar,coverage)=>pillar?untimedPillarText(pillar,l):(copy.missing[coverage.reason]??copy.missing.fallback);
   const first=period(row.beforePillar,row.periodCoverage.before),later=period(row.afterPillar,row.periodCoverage.after);
   if(row.periodStatus==='same-signs'&&row.intervalStatus==='same-window')return first+' · '+copy.same;
   if(row.periodStatus==='same-signs'&&row.intervalStatus==='different-windows')return first+' · '+copy.sameSigns;
   if(row.periodStatus==='withheld'&&!row.beforePillar&&!row.afterPillar&&row.periodCoverage.before.reason===row.periodCoverage.after.reason)return first;
   return first+' → '+later;
  });entry.append(label,value);list.append(entry);
 }
 section.append(heading,order,list);return section;
}

function renderPersonalTimingComparison(birth,baseline,direction){
 const box=node('details',null,'calendar-trace');box.id='personal-timing-comparison';
 const labels={
  en:{title:'Compare with a later date',intro:'Both readings use the birth chart and time zone from the first reading.',first:'First reading',applied:'Compared with',noon:'local noon',lesson:'See a worked example',preset:'Example dates are ready. Choose Compare dates to see how the periods change.',date:'Later date',time:'Later time',hint:'Leave the time blank to use local noon.',run:'Compare dates',stale:'Showing the previous comparison. Select Compare dates to apply your changes.'},
  ko:{title:'다른 날짜의 운세와 비교',intro:'같은 명식과 시간대를 기준으로 두 날짜의 운세를 비교합니다.',first:'첫 조회',applied:'비교한 시각',noon:'현지 정오',lesson:'비교 사례 보기',preset:'예시 날짜를 불러왔습니다. 비교하기를 누르면 달라진 운의 흐름을 볼 수 있습니다.',date:'비교 날짜',time:'비교 시각',hint:'시각을 비워 두면 현지 정오로 계산합니다.',run:'비교하기',stale:'이전 비교 결과입니다. 바꾼 날짜나 시각으로 보려면 비교하기를 누르세요.'},
  ja:{title:'別の日の運勢と比較',intro:'最初の結果と同じ命式・タイムゾーンで、二つの日付の運勢を比較します。',first:'最初の結果',applied:'比較した日時',noon:'現地の正午',lesson:'比較の例を見る',preset:'例の日付が入力されています。「比較する」を押すと、運の変化を確認できます。',date:'比較する日',time:'比較する時刻',hint:'時刻を入力しない場合は、現地の正午で計算します。',run:'比較する',stale:'前回の比較結果を表示しています。変更を反映するには「比較する」を押してください。'},
 };
 const interfaceText=(tag,key,cls)=>dateWindowText(tag,l=>labels[l][key],cls);
 box.append(interfaceText('summary','title'),interfaceText('p','intro','marker-lens'));
 function observationReadout(key,instant,defaultNoon=false){
  const clock=dateClockLabel(civilClockAt(Date.parse(instant),baseline.zone));
  const line=dateWindowText('p',l=>labels[l][key]+': '+clock+(key==='first'?' · '+baseline.zone:'')+
   (defaultNoon?' · '+labels[l].noon:''),'marker-lens');
  line.dataset.timingComparisonClock=key;
  return line;
 }
 box.append(observationReadout('first',baseline.utc,!baseline.time));
 const lesson=interfaceText('a','lesson','theory-link');
 lesson.href='wolun.html#compare-two-observations';
 const controls=node('form',null,'endpoint-controls analysis-controls timing-comparison-controls');
 // A rollback can put a later UTC instant on an earlier local date.
 // Leave the order check to the resolved instants in the submit handler.
 const date=node('input');date.type='date';date.required=true;date.name='comparisonDate';date.min='1901-01-01';date.max='2099-12-31';
 const time=node('input');time.type='time';time.name='comparisonTime';
 const practice=workedTimingExample(location.search);
 const samePracticeDirection=direction===practice?.direction||
  (practice?.direction==='skip'&&direction===''&&get('layered-timing-form')?.elements.direction.value==='skip');
 if(practice?.comparisonDate&&practice.birthDate===birth.birthDate&&(birth.birthTime??'')===practice.birthTime&&
  birth.zone===practice.zone&&birth.dayRule===practice.dayRule&&!birth.birthLongitude&&!birth.fold&&
  baseline.date===practice.observationDate&&baseline.time===practice.observationTime&&
  baseline.zone===practice.observationZone&&!baseline.fold&&samePracticeDirection){
  date.value=practice.comparisonDate;time.value=practice.comparisonTime;
  box.append(interfaceText('p','preset','marker-lens'));
 }
 const fold=node('select');fold.name='comparisonFold';
 const copy={
  en:{fold:'Repeated later time',ask:'Choose an occurrence',earlier:'Earlier occurrence',later:'Later occurrence',before:'The second observation must not precede the first.'},
  ko:{fold:'나중 날짜의 중복 시각',ask:'순서 선택',earlier:'앞선 시각',later:'뒤의 시각',before:'나중 시각이 처음 시각보다 앞설 수 없습니다.'},
  ja:{fold:'後の日に二度あった時刻',ask:'どちらかを選ぶ',earlier:'早い方',later:'遅い方',before:'後の観測時刻は最初の観測時刻より前にできません。'},
 };
 const local=(tag,key)=>dateWindowText(tag,l=>copy[l][key]);
 for(const [value,key] of [['','ask'],['earlier','earlier'],['later','later']]){
  const option=local('option',key);option.value=value;fold.append(option);
 }
 for(const [key,input] of [['date',date],['time',time]]){
  const label=node('label');label.dataset.comparisonField=key;
  label.append(interfaceText('span',key),input);controls.append(label);
 }
 const hint=interfaceText('p','hint','timing-comparison-hint');
 hint.id='timing-comparison-clock-hint';time.setAttribute('aria-describedby',hint.id);
 const foldLabel=node('label');foldLabel.dataset.comparisonField='fold';foldLabel.append(local('span','fold'),fold);controls.append(foldLabel);
 function laterOptions(){
  let options=null;
  if(date.value)try{options=utcOptions(date.value,time.value||'12:00',baseline.zone);}catch{}
  const show=!!options&&options.length>1;
  foldLabel.hidden=!show;fold.disabled=!show;
  repeatOffsetNote(fold,options,baseline.zone);
  return options;
 }
 laterOptions();
 const button=interfaceText('button','run');button.type='submit';controls.append(button,hint);
 const status=node('p',null,'marker-lens');status.setAttribute('role','status');
 const results=node('div',null,'hidden-pillars');
 const guide=node('p',null,'timing-comparison-guide');guide.append(lesson);
 box.append(controls,status,results,guide);
 function statusWith(message){
  status.replaceChildren(message);
  if(results.childElementCount)status.append(' ',interfaceText('span','stale'));
 }
 controls.addEventListener('input',event=>{
  if(event.target===date||event.target===time){fold.value='';laterOptions();}
  status.replaceChildren(...(results.childElementCount?[interfaceText('span','stale')]:[]));
 });
 controls.addEventListener('submit',event=>{
  event.preventDefault();
  if(timingBirthDraft){
   const warning=dateWindowText('span',l=>timingBirthDraftCopy[l].edit);
   warning.dataset.timingBirthDraftWarning='';status.replaceChildren(warning);
   return;
  }
  const options=laterOptions();
  if(!options){statusWith(timingSettingsText('span','date'));date.focus();return;}
  if(!options.length){statusWith(timingSettingsText('span','gap'));time.focus();return;}
  if(options.length>1&&!fold.value){statusWith(timingSettingsText('span','repeat'));fold.focus();return;}
  const chosen=fold.value==='later'?options.at(-1):options[0];
  if(chosen<Date.parse(baseline.utc)){
   statusWith(local('span','before'));
   (options.length>1&&options.at(-1)>=Date.parse(baseline.utc)?fold:time).focus();
   return;
  }
  try{
   const view=comparePersonalTimingObservations(birth,baseline,{date:date.value,time:time.value,fold:fold.value,zone:baseline.zone},{direction});
   const pending=document.createDocumentFragment();
   const periods=renderPersonalTimingPeriodSummary(view.layers);
   const backdrop=node('section',null,'hidden-card');backdrop.append(renderPersonalTimingCutovers(view.cutovers,baseline.zone));
   if(view.daeunPathBetween)backdrop.append(renderPersonalDaeunPath(view.daeunPathBetween,baseline.zone));
   const solarPath=renderPersonalSolarPath(view.solarPathBetween,baseline.zone);
   if(solarPath)backdrop.append(solarPath);
   const jointPath=view.jointPersonalPath?
    renderJointLongTimingPath(view.jointPersonalPath,baseline.zone,{includeDay:true}):
    renderJointLongTimingPath(view.jointLongPath,baseline.zone);
   if(jointPath)backdrop.append(jointPath);
   backdrop.append(renderIlunInsideObservations(view.ilunBetween,baseline.zone));
   const conditional=renderPairedConditionalDecades(birth,view,direction);
   if(conditional)backdrop.append(conditional);
   const possibleRoles=renderConditionalSolarDailyRoles(view.conditionalShortTiming,baseline.zone);
   if(possibleRoles)backdrop.append(possibleRoles);
   const occupiedQuestions=view.occupiedLongLifeQuestions.length?view.occupiedLongLifeQuestions:view.occupiedLifeQuestions;
   pending.append(periods,personalTimingDailySummary(view.dailyActivationChange),
    renderLifeQuestionProgression(view.lifeQuestionChanges,occupiedQuestions,view.conditionalShortTiming??view.conditionalLongSolarTiming,baseline.zone,view.careerReading,view.questionReadings),backdrop);
   const descriptions={'retained':'Present with the same checked evidence.',
    'retained-basis-changed':'Present on both dates, but the supporting roles changed.',
    'retained-partial':'Present on both dates; some roles could not be compared.',
    'only-before':'Present only at the first observation.','only-after':'Present only at the later observation.',
    'seen-before-other-side-partial':'Seen at the first observation; the later evidence is incomplete.',
    'seen-after-other-side-partial':'Seen at the later observation; the first evidence is incomplete.'};
   const themes=node('section',null,'hidden-card');themes.append(node('h4','What changed in the interpretation?'));
   const scopedCopy={
    en:{scope:'Daeun is not included. This comparison covers the annual, monthly, and daily periods.',before:'In the periods compared, this theme appears only at the first observation.',after:'In the periods compared, this theme appears only at the second observation.'},
    ko:{scope:'대운은 빼고 세운·월운·일운을 비교했습니다.',before:'비교한 세 운에서는 이 주제가 첫 시각에만 나타납니다.',after:'비교한 세 운에서는 이 주제가 둘째 시각에만 나타납니다.'},
    ja:{scope:'大運を除き、年運・月運・日運を比較しました。',before:'比較した三つの運では、このテーマは最初の観測時刻にだけ現れます。',after:'比較した三つの運では、このテーマは二度目の観測時刻にだけ現れます。'},
   };
   const themeLabels={
    'shared-capacity':['역할 분담과 경계','役割分担と境界線'],output:['만들고 표현하기','制作と表現'],
    allocation:['시간과 자원의 배분','時間と資源の配分'],constraints:['기대와 제약','期待と制約'],support:['준비와 지원','準備と支援'],
   };
   if(view.themeCoverage.omitted.includes('daeun')){
    const scope=dateWindowText('p',l=>scopedCopy[l].scope,'marker-lens');
    scope.dataset.timingThemeScope=view.themeCoverage.scope.join(',');themes.append(scope);
   }
   if(!view.themes.length){
    themes.append(node('p','There is not enough confirmed Day Stem evidence to compare themes.','marker-lens'));
    if(!birth.birthTime){
     const choices=renderFeasibleTimingRoles(compareFeasibleTimingRoleObservations(birth,baseline,
      {date:date.value,time:time.value,fold:fold.value,zone:baseline.zone}));
     if(choices)themes.append(choices);
    }
   }
   for(const theme of view.themes){
    const detail=node('details',null,'tg-trace');detail.dataset.personalTimingTheme=theme.id;detail.dataset.change=theme.status;
    const summaryCopy={en:descriptions,ko:{retained:'확인한 근거가 두 시점에서 같습니다.','retained-basis-changed':'두 시점 모두 나타나지만 근거가 되는 십성이 달라졌습니다.','retained-partial':'두 시점 모두 나타나지만 일부 십성은 비교하지 못했습니다.','only-before':'첫 조회 시각에만 나타납니다.','only-after':'둘째 조회 시각에만 나타납니다.','seen-before-other-side-partial':'첫 시각에서 확인했으나 둘째 시각의 근거는 아직 불완전합니다.','seen-after-other-side-partial':'둘째 시각에서 확인했으나 첫 시각의 근거는 아직 불완전합니다.'},ja:{retained:'確認した根拠は両時点で同じです。','retained-basis-changed':'両時点に現れますが、根拠となる通変星が変わりました。','retained-partial':'両時点に現れますが、一部の通変星は比較できませんでした。','only-before':'最初の観測時刻にだけ現れます。','only-after':'二度目の観測時刻にだけ現れます。','seen-before-other-side-partial':'最初の時点で確認しましたが、二度目の根拠は不完全です。','seen-after-other-side-partial':'二度目の時点で確認しましたが、最初の根拠は不完全です。'}};
    const scopedSide=theme.status==='only-before-in-scope'?'before':theme.status==='only-after-in-scope'?'after':null;
    detail.append(dateWindowText('summary',l=>l==='en'?theme.label:themeLabels[theme.id]?.[l==='ko'?0:1]??theme.label),
     dateWindowText('p',l=>scopedSide?scopedCopy[l][scopedSide]:summaryCopy[l][theme.status],'marker-lens'));
    for(const [side,label] of [['before','First observation'],['after','Later observation']]){
     if(!theme[side].length)continue;
     const line=dateWindowText('p',l=>({en:label,ko:side==='before'?'첫 시각':'둘째 시각',ja:side==='before'?'最初の観測':'二度目の観測'})[l]+':','marker-lens');
     const evidence=node('ul');
     for(const item of theme[side]){
      const slots={en:['visible stem','principal hidden stem'],ko:['천간','지장간 본기'],ja:['天干','蔵干の本気']};
      const row=node('li');row.append(dateWindowText('span',l=>nativeTimingLevel[l][item.level]+' · '+slots[l][item.slot==='visible'?0:1]+' '));
      const role={id:item.roleId,label:item.role,stem:item.observedStem};
      const link=dateWindowText('a',l=>longSolarRoleLabel(role,l),'theory-link');link.href='ten-gods.html#'+item.roleId;row.append(link);evidence.append(row);
     }
     detail.append(line,evidence);
    }
    themes.append(detail);
   }
   const roleChanges=renderNatalRoleChanges(view.natalRoleChanges);
   if(roleChanges)themes.append(roleChanges);
   const structural=node('section',null,'hidden-card');
   structural.classList.add('timing-structural-card');
   structural.append(personalTimingStructuralPanel(view.structural));
   const paired=renderContextualRoleChanges(view.contextualRoleChanges);
   if(paired)structural.append(paired);
   const branchGroups=renderObservedBranchGroupChanges(view.branchGroupChanges);
   if(branchGroups)structural.append(branchGroups);
   const sharedBirthRoutes=renderSharedBirthRouteChecks(view.branchRoutesAcrossObservations);
   if(sharedBirthRoutes)structural.append(sharedBirthRoutes);
   const retainedRoutes=renderRetainedTimingRoutes(view.branchRoutesAcrossObservations,{mixedOnly:!birth.birthTime});
   if(retainedRoutes)structural.append(retainedRoutes);
   const receipt=observationReadout('applied',view.after.utc,!time.value);
   pending.prepend(receipt);
   if(view.after.date<view.before.date){
    const rollback=dateWindowText('p',l=>({
     en:'The local clock moved back across midnight. The second reading has an earlier local date, but it is later in elapsed time.',
     ko:'현지 시계가 자정을 넘어 뒤로 돌아갔습니다. 둘째 조회는 날짜 표기가 앞서지만 실제로는 더 나중 시각입니다.',
     ja:'現地の時計が午前0時をまたいで戻りました。二つ目の日付は前日ですが、実際の時刻は後です。',
    })[l],'marker-lens');
    rollback.dataset.timingRollbackOrder='';receipt.after(rollback);
   }
   pending.append(themes,structural);
   results.replaceChildren(pending);
   results.dataset.laterObservationUtc=view.after.utc;
   status.replaceChildren(dateWindowText('span',l=>({en:'Comparison updated.',ko:'비교 결과를 갱신했습니다.',ja:'比較結果を更新しました。'})[l],'timing-comparison-announcement'));
  }catch(error){
   statusWith(error.message.includes('cannot precede')?local('span','before'):timingSettingsText('span','date'));
  }
 });
 return box;
}

analysisForm.addEventListener('submit',event=>{
 event.preventDefault();
 if(timingBirthDraft){paintTimingBirthDraft();return;}
 if(!dailyCalendarContext?.chartInput){analysisStatus.textContent='Calculate a birth chart before interpreting timing.';get('birth-date').focus();return;}
 try{
  const {date,time,fold,direction:directionChoice,order,observationZone}=Object.fromEntries(new FormData(analysisForm));
  const {chartInput:birth,daeun:birthDaeun}=dailyCalendarContext;
  const birthRuleSelected=!directionChoice&&birth.daeunSex&&!birth.daeunDirection;
  const requestedDirection=directionChoice==='skip'?'':directionChoice||(birthRuleSelected?'birth-rule':birthDaeun?.direction??'');
  const options=timingClockOptions();
  if(!options.length){analysisStatus.replaceChildren(timingSettingsText('span','gap'));analysisForm.elements.time.focus();return;}
  if(options.length>1&&!fold&&timingObservationSettings){timingObservationSettings.show(true);return;}
  const reading=analyzeTimingLayers(birth,{date,time,fold,zone:observationZone},
   requestedDirection?{direction:requestedDirection,order:order?Number(order):null}:{});
  resetTimingAnalysis();
  const direction=reading.layers.daeun.direction??'';
  const {utc,zone,timeMode}=reading.observation;
  const offset=new Intl.DateTimeFormat('en-GB',{hour:'2-digit',timeZone:zone,timeZoneName:'shortOffset'})
   .formatToParts(new Date(utc)).find(part=>part.type==='timeZoneName')?.value;
  analysisStatus.textContent='Observation: '+date+' '+(timeMode==='local-noon'?'12:00 (local noon)':time)+
   ' in '+zone+(offset?' ('+offset+')':'')+' ('+utc.replace('T',' ').replace('.000Z',' UTC')+'). The daily count describes rule evidence, not a forecast.';
  const pillars=node('dl',null,'birth-date-pair');
  for(const [level,layer] of Object.entries(reading.layers)){
   const title=timingLabels[level];
   const name=layer.pillar?.pillar??(layer.status==='not-selected'?'Not selected':layer.status==='observation-only'?'No reference decade chosen':
    layer.status==='outside-supported-range'?'Outside the supported solar-cycle range':'Withheld: birth month unsettled');
   const reference=level==='daeun'&&layer.status==='selected-reference'?
    ' (reference '+layer.order+', '+layer.direction+')':'';
   const timeUnknownBirthRule=level==='daeun'&&birthRuleSelected&&!birth.birthTime&&layer.status==='birth-rule-unresolved';
   const value=node('dd');
   if(layer.pillar&&!timeUnknownBirthRule)value.append(dateWindowText('span',l=>{
    if(l==='en')return name+reference;
    const pillar=untimedPillarText(name,l);
    return !reference?pillar:pillar+({ko:' (비교 기준 '+layer.order+'번째 대운 · '+resultTimingDirection(layer.direction,l)+')',ja:'（比較基準 '+layer.order+'番目の大運・'+resultTimingDirection(layer.direction,l)+'）'})[l];
   }));
   if(!timeUnknownBirthRule&&!layer.pillar)value.append(resultNative('span',{en:name+reference,ko:layer.status==='not-selected'?'선택하지 않음':layer.status==='observation-only'?'기준 대운 미선택':layer.status==='outside-supported-range'?'지원하는 절기 범위 밖':'월주 미확정으로 보류',ja:layer.status==='not-selected'?'未選択':layer.status==='observation-only'?'基準の大運が未選択':layer.status==='outside-supported-range'?'対応する節気の範囲外':'月柱が未確定のため保留'}));
   if(timeUnknownBirthRule)value.append(dateWindowText('span',l=>currentDaeunOptionsCopy[l].directionWithheld));
   if(level==='daeun'&&!directionChoice){
    if(direction){
     const note=node('p','Using the birth-chart direction: ','marker-lens');
     note.append(daeunTheoryValue(direction==='forward'?'Forward':'Reverse','direction'),'.');
     value.append(note);
     const basis=layer.directionBasis;
     if(basis?.yearStem&&basis.yearStemPolarity)value.append(node('p',
      'Confirmed birth-year stem: '+basis.yearStem+' ('+basis.yearStemPolarity+').','marker-lens'));
     if(birthDaeun?.status==='chart-unresolved'){
      const conditional=node('p','Direction is known, but the birth-month pillar is not. See ','marker-lens');
      const link=node('a','the conditional decade sequences','theory-link');link.href='#daeun-layer';
      conditional.append(link,'.');value.append(conditional);
     }
    }
    else if(!timeUnknownBirthRule&&birthDaeun?.conditionalSequences?.length){
     const note=node('p','No single birth-chart direction was selected. See the birth conditions in ','marker-lens');
     const link=node('a','the Daeun decade sequence');link.href='#daeun-layer';note.append(link,'.');value.append(note);
    }
   }
   if(level==='daeun'&&['forward','reverse'].includes(directionChoice)){
    const note=node('p','Manual timing direction: ','marker-lens');
    note.append(daeunTheoryValue(direction==='forward'?'Forward':'Reverse','direction'),'.');value.append(note);
   }
   appendTimingRoles(value,layer);
   appendTimingBounds(value,layer.bounds,zone,layer.observationFit,layer.observationPeriod,layer.observationWindow);
   if(layer.status==='observation-only'){
    const active=layer.observationPeriod;
    const inactive={'before-birth':'The observation predates the recorded birth.',
     'before-first':'The observation is before the first modeled decade.',
     'after-coverage':'The observation is beyond the ten decades shown.'};
    const text=active?.status==='active'?'Modeled decade at the observation: '+active.order+' ('+active.pillar.pillar+').':
     inactive[active?.status]??'The active decade is withheld without a resolved birth clock and sequence.';
    const note=dateWindowText('p',l=>l==='en'?text:observationPeriodCopy(active,l),'marker-lens');note.dataset.daeunObservationPeriod=active?.status??'withheld';value.append(note);
    if(layer.observationWindow)value.append(modeledDecadeCalendar(layer.observationWindow,zone));
   }
   if(level==='daeun'&&direction&&!birth.birthTime)value.append(renderDaeunClockOptions(birth,utc,direction));
   if(timeUnknownBirthRule)value.append(daeunOptionsDisclosure({
    forObservation:true,zone,load:()=>daeunObservationPossibilities(birth,utc,'birth-rule'),
   }));
   pillars.append(node('dt',timingFrames[level]+' ('+title+')'),value);
  }
  if(reading.solarCoverage!=='available'){
   const note=node('p','Daily timing is available. The year and solar month are outside the supported range, so comparisons that need them are withheld.','marker-lens');
   note.id='timing-solar-coverage';analysisResults.append(note);
  }
  analysisResults.append(renderLifeQuestions(reading.lifeQuestions,reading.questionReadings),renderTimingOutlook(reading.outlook,zone,reading.daeunTransitions,reading.ilunTransitions,reading.boundaryTimeline,reading.layers.daeun.coverageEdge,reading.ilunWindow,reading.dailyActivation,reading.dailyActivationPossibilities,reading.dailyActivationExamples,reading.natalRoleContext.contextualRolePairs,reading.ilunCivilObservation),renderPersonalTimingComparison(birth,{date,time,fold,zone,utc:reading.observation.utc},requestedDirection),pillars,renderLongFlow(reading.longFlow));
  if(reading.classicalOfficerCase)analysisResults.append(renderObservedOfficerCase(reading.classicalOfficerCase));
  const placement=reading.classicalNatalPlacement?renderClassicalNatalPlacement(reading.classicalNatalPlacement):null;
  if(placement)analysisResults.append(placement);
  if(reading.dailySolarGroups)analysisResults.append(renderDailySolarGroups(reading.dailySolarGroups),
   renderSolarTransitions(reading.nextSolarTransitions,zone),renderEnteredSolarTransitions(reading.enteredSolarTransitions,zone));
  for(const [position,axes] of Object.entries(reading.byPosition)){
   const card=node('article',null,'hidden-card');
   card.append(node('h3',positionName(position)+' pillar'));
   for(const [kind,part] of Object.entries(axes)){
    const checks=dateWindowText('p',l=>Object.entries(part.checks).map(([level,state])=>nativeTimingLevel[l][level]+': '+toolResultCopy[l].checks[state]).join(' · '),'marker-lens');
    const group=node('details',null,'tg-trace');
    group.append(node('summary',positionName(kind)+' evidence'+' ('+part.rules.length+(part.rules.length===1?' rule type)':' rule types)')),checks);
    for(const category of ['structural-relation','symbolic-marker']){
     const rules=part.rules.filter(r=>r.category===category);
     if(!rules.length)continue;
     group.append(node('h4',category==='symbolic-marker'?'Korean symbolic pairs':'Structural relations'));
     const list=node('ul');
     const natal=Object.values(reading.layers).find(l=>l.positions)?.positions[position][kind].natal;
     for(const {id,label,evidence} of rules){
      const li=node('li');
      const link=node('a',label,'theory-link');link.href='natal-interactions.html#'+id;
      li.append(link,dateWindowText('span',l=>': '+evidence.map(e=>resultSign(natal,kind,l)+(l==='en'?' with ':' / ')+resultSign(e.observed,kind,l)+' ('+resultLevels(e.levels,l)+')').join('; ')));
      list.append(li);
     }
     group.append(list);
    }
    card.append(group);
   }
   analysisResults.append(card);
  }
 }catch(error){analysisStatus.textContent=error.message;}
});

const toolView=document.body.dataset.toolView??'calendar';
let birthClockLocale='en';
try{birthClockLocale=relationshipScaleLocale(localStorage.getItem(RELATIONSHIP_SCALE_LOCALE_KEY));}catch{}
const primaryBirthClock=mountRegionalBirthClock(form,{id:'recorded-birth-clock',advanced:get('birth-longitude-options'),locale:birthClockLocale,hintHost:get('birth-setting-notes')});
const birthClockSelector=get('timing-locale');
birthClockSelector?.addEventListener('change',()=>{
 primaryBirthClock.localize(birthClockSelector.value);
 for(const panel of document.querySelectorAll('[data-conditional-long-solar-evidence]'))localizedLongSolarPanels.get(panel)?.();
});
const relationshipPanel=get('relationship-panel');
const relationshipForm=get('relationship-form');
const relationshipStatus=get('relationship-status');
const relationshipResults=get('relationship-results');
const relationFields=relationshipForm.elements;
let compareAfterPrimaryFold=false;
relationFields.zone.replaceChildren(...[...form.elements.zone.children].map(o=>o.cloneNode(true)));
relationFields.zone.value=form.elements.zone.value;
const relationshipClockHint=toolView==='relationship'?node('div',null,'birth-setting-notes'):null;
 const secondaryBirthClock=toolView==='relationship'?mountRegionalBirthClock(relationshipForm,{id:'relationship-recorded-birth-clock',advanced:get('relationship-birth-longitude-options'),locale:birthClockLocale,hintHost:relationshipClockHint}):null;
document.addEventListener('jeong:site-language',event=>{
 birthClockLocale=relationshipScaleLocale(event.detail?.language);
 primaryBirthClock.localize(birthClockLocale);
 secondaryBirthClock?.localize(birthClockLocale);
});

let comparedRelationshipFields=null,comparedPrimaryRelationshipFields=null,relationshipDraft=null;
const relationshipPrimaryControls=()=>{
 const f=form.elements;
 return {date:get('birth-date'),time:get('birth-time'),unknown:get('birth-time-unknown'),
  calendar:get('birth-calendar'),leap:get('birth-lunar-leap'),zone:f.zone,
  dayRule:f.dayRule,fold:f.fold,longitude:f.birthLongitude,recorded:primaryBirthClock.pick};
};
const relationshipPrimaryState=()=>Object.fromEntries(Object.entries(relationshipPrimaryControls())
 .map(([key,input])=>[key,input.type==='checkbox'?input.checked:input.value]));
let showComparisonCalendar=()=>{};
const relationshipInputState=()=>Object.fromEntries(new FormData(relationshipForm));
function relationshipEditPending(){
 if(!comparedRelationshipFields)return false;
 const current=relationshipInputState();
 const firstChanged=comparedPrimaryRelationshipFields&&Object.entries(relationshipPrimaryState()).some(([k,v])=>comparedPrimaryRelationshipFields[k]!==v);
 return firstChanged||[...new Set([...Object.keys(current),...Object.keys(comparedRelationshipFields)])].some(key=>current[key]!==comparedRelationshipFields[key]);
}
function paintRelationshipDraft(){
 if(toolView!=='relationship')return;
 if(!relationshipDraft&&relationshipEditPending()){
  relationshipDraft=node('div',null,'comparison-edit-notice');
  relationshipDraft.dataset.relationshipDraft='';
  const notice=dateWindowText('p',l=>({
   en:'Changes not applied. The previous comparison is still shown.',
   ko:'아직 적용하지 않은 변경 사항이 있습니다. 아래는 이전 궁합 결과입니다.',
   ja:'変更はまだ反映されていません。下には前回の相性比較を表示しています。'
  })[l]);
  notice.setAttribute('role','status');
  const discard=dateWindowText('button',l=>({en:'Discard edits',ko:'수정 취소',ja:'編集を取り消す'})[l]);
  discard.type='button';
  discard.addEventListener('click',()=>{
   if(!comparedRelationshipFields)return;
   const applied=comparedRelationshipFields;
   if(comparedPrimaryRelationshipFields){
    for(const [name,input] of Object.entries(relationshipPrimaryControls())){
     input[input.type==='checkbox'?'checked':'value']=comparedPrimaryRelationshipFields[name];
    }
    syncBirthTimeUnknown();syncCalendarInput();
    form.elements.zone.dispatchEvent(new Event('change'));
    // Refresh the zone controls first, then restore the chosen occurrence for this applied clock.
    form.elements.fold.value=comparedPrimaryRelationshipFields.fold;
    get('calc-status').textContent='';clearRecordedClockAlert();
   }
   for(const name of ['calendar','zone','date','time','dayRule','birthLongitude','lens']){
    relationFields[name].value=applied[name]??'';
   }
   syncRelationshipLunar();
   relationFields.zone.dispatchEvent(new Event('change'));
   for(const name of ['leap','recordedBirthClock']){
    if(relationFields[name])relationFields[name].checked=applied[name]==='on';
   }
   relationFields.fold.value=applied.fold??'';showComparisonCalendar();
   relationshipStatus.textContent='';
   paintRelationshipDraft();relationshipForm.querySelector('button[type=submit]').focus();
  });
  relationshipDraft.append(notice,discard);relationshipForm.append(relationshipDraft);
 }
 const pending=relationshipEditPending();
 if(relationshipDraft)relationshipDraft.hidden=!pending;
 const swap=get('relationship-swap');
 if(swap)swap.disabled=pending||!(get('birth-date').value.trim()&&relationFields.date.value.trim());
}
function resetRelationship(){
 clearRelationshipMainBirthError();relationshipStatus.textContent='';
 relationshipResults.replaceChildren();
 comparedRelationshipFields=null;comparedPrimaryRelationshipFields=null;
 if(relationshipDraft)relationshipDraft.hidden=true;
}
function syncRelationshipLunar(){
 const lunar=relationFields.calendar.value==='korean-lunar';
 get('relationship-lunar-options').hidden=!lunar;
 relationFields.leap.disabled=!lunar;
 if(!lunar)relationFields.leap.checked=false;
}
relationshipForm.addEventListener('input',()=>{
 clearRelationshipMainBirthError();syncRelationshipLunar();showComparisonCalendar();
 if(toolView==='relationship'&&comparedRelationshipFields){
  relationshipStatus.textContent='';
  paintRelationshipDraft();return;
 }
 if(relationshipResults.childElementCount||relationshipStatus.textContent){
  resetRelationship();
  relationshipStatus.textContent='Inputs changed. Compare again to see the new result.';
 }
});

function displayRelationshipPhaseBridge(roles){
 const bridge=visibleDayPhaseBridge(roles);
 if(!bridge)return null;
 const line=node('p',null,'marker-lens');
 line.id='relationship-phase-direction';
 const term=x=>x.phase+' ('+x.stem+', Chart '+x.chart+')';
 const phrase=bridge.kind==='same-phase'?'Both visible Day Stems are '+bridge.a.phase+'.':
  term(bridge.from)+(bridge.kind==='generation'?' generates ':' restrains ')+term(bridge.to)+'.';
 line.append(phrase,' The labels below use opposite reference stems, not separate compatibility judgments.');
 return line;
}

function displayRelationshipRoles(roles){
 const block=node('div',null,'hidden-pillars');
 for(const [key,title] of [['aFromB','B viewed from A'],['bFromA','A viewed from B']]){
  const row=roles[key];
  const card=node('article',null,'hidden-card');
  card.dataset.direction=key;
  card.append(node('h3',title));
  if(row.role){
   const link=node('a',row.role.label,'theory-link');link.href='ten-gods.html#'+row.role.id;
   const visible=node('p','Visible Day Stem: ','marker-lens');visible.dataset.relationshipRoleSlot='visible';visible.append(link);
   card.append(visible,node('p',row.role.day.polarity+' '+row.role.day.element+' '+row.anchor+
    ' is the reference for '+row.role.target.polarity+' '+row.role.target.element+' '+row.target+'.','marker-lens'));
  }else{
   card.append(dateWindowText('p',l=>{
    const reason=(sign,state)=>sign?resultSign(sign,'stem',l):state==='ambiguous'?{en:'ambiguous',ko:'확정할 수 없음',ja:'確定できない'}[l]:{en:'unknown',ko:'미상',ja:'不明'}[l];
    const anchor=reason(row.anchor,row.anchorStatus),target=reason(row.target,row.targetStatus);
    return {en:'Withheld: reference '+anchor+'; target '+target+'.',ko:'판단 보류: 기준 일간 '+anchor+' · 상대 일간 '+target+'.',ja:'判定保留：基準の日干 '+anchor+'・相手の日干 '+target+'。'}[l];
   },'marker-lens'));
  }
  const principal=row.principal;
  const line=node('p','Principal hidden stem: ','marker-lens');line.dataset.relationshipRoleSlot='principal';line.dataset.roleState=principal.status;
  if(principal.role){
   const link=node('a',principal.role.label,'theory-link');link.href='ten-gods.html#'+principal.role.id;
   line.append(principal.stem+' in Day branch '+principal.branch+' / ',link);
  }else{
   line.append(!row.anchor?'reference Day Stem is not confirmed.':!principal.branch?
    'the other Day branch is not confirmed.':'No principal stem is available for this branch.');
  }
  card.append(line);
  block.append(card);
 }
 return block;
}

function showRelationshipBirthClocks(clocks){
 const details=node('details',null,'tg-trace');details.id='relationship-clock-traces';
 details.append(node('summary','Check the birth clock for each chart'),
  node('p','Each chart uses its own zone and clock convention. The recorded civil instant and its Day or Hour reference can differ after an optional longitude correction. These fields explain the calculation, not the relationship.','marker-lens'));
 const cards=node('div',null,'hidden-pillars');
 for(const key of ['a','b']){
  const card=node('section',null,'hidden-card');card.dataset.relationshipClock=key;
  const rows=node('dl',null,'hidden-roles');
  renderBirthClockFields(clocks[key],rows,'Gregorian date used');
  card.append(node('h4','Chart '+key.toUpperCase()),rows);cards.append(card);
 }
 const example=node('a','See two worked birth clock comparisons','theory-link');example.href='relationship-temperature.html#chart-clock-sources';
 const note=node('p');note.append(example);details.append(note,cards);return details;
}
function showConditionalRoleOptions(positions,birthA,birthB){
 const open=[];
 for(const [direction,source,target] of [['aFromB','A','B'],['bFromA','B','A']]){
  for(const [position,row] of Object.entries(positions[direction])){
   if(row.status!=='derived'||row.principal.status!=='derived')open.push({direction,position,source,target});
  }
 }
 if(!open.length)return null;
 const detail=node('details',null,'tg-trace');detail.id='relationship-conditional-roles';
 detail.append(node('summary','Compare possible Ten Gods when a birth sign is missing'),
  node('p','Keep each possible target pillar together. The reference Day Stem comes from the other chart. These are supported possibilities, not an assumed birth time.','marker-lens'));
 const label=node('label','Direction and target position ');
 const select=node('select');select.setAttribute('aria-label','Direction and target position');
 const initial=node('option','Choose a comparison');initial.value='';select.append(initial);
 open.forEach(({source,target,position},i)=>{
  const option=node('option','Chart '+target+' '+positionName(position)+' viewed from Chart '+source);option.value=String(i);select.append(option);
 });
 label.append(select);detail.append(label);
 const status=node('p',null,'marker-lens');status.setAttribute('role','status');
 const results=node('div');detail.append(status,results);
 select.addEventListener('change',()=>{
  status.textContent='';results.replaceChildren();
  if(!select.value)return;
  const {direction,position}=open[Number(select.value)];
  try{
   const view=relationshipConditionalRoles(birthA,birthB,{direction,position});
   if(!view.examples.length){status.replaceChildren(relationshipClockBlocker('span',view.blockers,'roles'));return;}
   status.textContent=view.status==='same-roles-across-supported-signs'?'The supported signs give the same two role labels. No birth sign is confirmed by this check.':
    'Supported signs give different role labels. The confirmed reading remains unchanged.';
   const list=node('ul');
   const filterbar=node('div',null,'date-field-grid');
   const filters={};
   for(const [key,title] of [['visible','Visible stem role'],['hidden','Principal hidden stem role']]){
    const options=new Map(view.examples.flatMap(row=>row[key]?[[row[key].id,row[key].label]]:[]));
    if(options.size<2)continue;
    const label=node('label',title+' '),control=node('select');control.setAttribute('aria-label',title);
    const any=node('option','Any');any.value='';control.append(any);
    for(const [id,text] of [...options].sort((a,b)=>a[1].localeCompare(b[1]))){
     const option=node('option',text);option.value=id;control.append(option);
    }
    label.append(control);filterbar.append(label);filters[key]=control;
   }
   const fit=node('p',null,'marker-lens');fit.setAttribute('role','status');fit.dataset.relationshipConditionalRoleFit='';
   if(filterbar.childElementCount)results.append(filterbar,fit);
   for(const row of view.examples){
    const item=node('li');item.dataset.relationshipConditionalRole='';
    item.append(node('strong','Reference Day Stem '+row.anchor+' / target '+row.stem+' '+row.branch));
    for(const [slot,stem,role] of [['Visible stem',row.stem,row.visible],['Principal hidden stem',row.principal,row.hidden]]){
     const line=node('p',slot+': '+(stem??'unavailable'),'marker-lens');
     if(role){const link=node('a',role.label,'theory-link');link.href='ten-gods.html#'+role.id;line.append(' / ',link);}
     item.append(line);
    }
    list.append(item);
   }
   results.append(list);
   if(filterbar.childElementCount){
    const update=()=>{
     let visible=0;
     for(const [i,row] of view.examples.entries()){
      const show=Object.entries(filters).every(([key,control])=>!control.value||row[key]?.id===control.value);
      list.children[i].hidden=!show;if(show)visible++;
     }
     list.hidden=!visible;
     fit.textContent=visible?'Showing '+visible+' of '+view.examples.length+' supported sign rows.':
      'No supported reference and target pillar give both selected roles together.';
    };
    for(const control of Object.values(filters))control.addEventListener('change',update);
    update();
   }
  }catch{status.textContent='The missing signs cannot be compared with these settings.';}
 });
 return detail;
}
function showRelationshipPositionRoles(positions,birthA,birthB){
 const box=node('details',null,'tg-trace');box.id='relationship-position-roles';
 box.append(node('summary','Trace Ten Gods across all four positions'),
  node('p','Hold one chart’s Day Stem fixed. Compare it with the other chart’s visible stem and principal hidden stem at each position. Switching direction changes the reference, not the relationship temperature.','marker-lens'));
 const lessonLine=node('p');
 const lesson=node('a','Work through the four target positions','theory-link');
 lesson.href='relationship-temperature.html#position-role-sources';lessonLine.append(lesson);box.append(lessonLine);
 const columns=node('div',null,'hidden-pillars');
 for(const [direction,source,target] of [['aFromB','A','B'],['bFromA','B','A']]){
  const byPosition=positions[direction],card=node('section',null,'hidden-card');
  card.dataset.rolePositionDirection=direction;
  const anchor=byPosition.day.anchor;
  card.append(node('h4','Chart '+target+' viewed from Chart '+source));
  if(!anchor){
   card.append(node('p','Withheld: Chart '+source+'’s Day Stem is '+(byPosition.day.anchorStatus==='ambiguous'?'ambiguous':'unknown')+'.','marker-lens'));
   columns.append(card);continue;
  }
  card.append(node('p','Reference: Chart '+source+' Day Stem '+anchor+'.','marker-lens'));
  const list=node('ol');
  for(const [position,row] of Object.entries(byPosition)){
   const li=node('li');li.dataset.roleTargetPosition=position;
   li.append(node('strong',positionName(position)));
   const appendSlot=(key,title,stem,role,missing)=>{
    const p=node('p',title+': ','marker-lens');p.dataset.positionRoleSlot=key;
    if(role){
     const link=node('a',role.label,'theory-link');link.href='ten-gods.html#'+role.id;
     p.append(stem+' / ',link);
    }else p.append(missing);
    li.append(p);
   };
   const missing=status=>status==='ambiguous'?'ambiguous':'unknown';
   appendSlot('visible','Visible stem',row.target,row.role,'Withheld: target stem is '+missing(row.targetStatus)+'.');
   const principal=row.principal;
   appendSlot('principal','Principal hidden stem',principal.stem+' in '+principal.branch,principal.role,
    principal.branch?'Withheld: no principal stem is listed.':'Withheld: target branch is '+missing(principal.branchStatus)+'.');
   list.append(li);
  }
  card.append(list);columns.append(card);
 }
 box.append(columns);
 const possible=showConditionalRoleOptions(positions,birthA,birthB);
 if(possible)box.append(possible);
 return box;
}
function displayRelationshipPair(pair){
 const box=node('details',null,'tg-trace');
 const sameDay=pair.aPosition==='day'&&pair.bPosition==='day';
 box.dataset.pair=pair.aPosition+'-'+pair.bPosition;
 box.id='relationship-pair-'+box.dataset.pair;
 box.open=sameDay;
 box.append(node('summary','A '+positionName(pair.aPosition)+' with B '+positionName(pair.bPosition)));
 for(const kind of ['stem','branch']){
  const row=pair[kind];
  box.append(dateWindowText('h4',l=>{
   const sign=(v,status)=>v?resultSign(v,kind,l):
    status==='ambiguous'?({en:'ambiguous',ko:'미확정',ja:'未確定'})[l]:({en:'unknown',ko:'미상',ja:'不明'})[l];
   return (l==='en'?positionName(kind):toolResultCopy[l].axes[kind])+': A '+sign(row.left,row.leftStatus)+' · B '+sign(row.right,row.rightStatus);
  }));
  if(row.status!=='matched'){
   box.append(node('p',row.status==='withheld'?'Withheld: at least one birth sign is unsettled.':'No supported match for these signs.','marker-lens'));
   continue;
  }
  for(const [key,label] of [['structural','Structural relations'],['symbolic','Korean symbolic pairs']]){
   if(!row[key].length)continue;
   const line=node('p',label+': ','marker-lens');
   for(const [i,match] of row[key].entries()){
    if(i)line.append(' · ');
    const link=node('a',match.label,'theory-link');link.href='natal-interactions.html#'+match.id;
    line.append(link);
   }
   box.append(line);
  }
 }
 return box;
}

function relationshipPairLink(a,b){
 const target='relationship-pair-'+a+'-'+b;
 const location=dateWindowText('a',l=>{
  const names=relationshipOverviewPosition[l];
  return l==='en'?'A '+positionName(a)+' with B '+positionName(b):
   l==='ko'?'A의 '+names[a]+' · B의 '+names[b]:'Aの'+names[a]+'・Bの'+names[b];
 },'theory-link');
 location.href='#'+target;
 location.addEventListener('click',event=>{
  if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||event.button!==0)return;
  const box=document.getElementById(target);
  if(!box)return;
  event.preventDefault();
  for(let ancestor=box.parentElement.closest('details');ancestor;ancestor=ancestor.parentElement?.closest('details')){
   ancestor.open=true;
  }
  box.open=true;
  box.querySelector('summary').focus({preventScroll:true});
  box.scrollIntoView({block:'center'});
 });
 return location;
}

function showRelationshipPairCoverage(coverage){
 const detail=node('details',null,'tg-trace');detail.id='relationship-pair-coverage';
 detail.append(node('summary','Which position pairs could be checked?'),
  node('p','Each of the '+coverage.total+' pairs is listed once. A checked pair can have a structural or symbolic match; neither kind is a vote for the temperature.','marker-lens'));
 const example=node('a','See an example of a checked pair and an unknown pair','theory-link');
 example.href='relationship-temperature.html#checked-pairs';
 const line=node('p');line.append(example);detail.append(line);
 const labels={'checked-match':'Both checks made; at least one match',
  'checked-no-match':'Both checks made; no supported match',
  partial:'Only one check could be made',unchecked:'Neither check could be made'};
 const axisLabels={'matched':'match','no-supported-match':'no supported match',withheld:'withheld'};
 for(const [key,rows] of Object.entries(coverage.categories)){
  const section=node('section');section.dataset.pairCoverage=key;
  section.append(node('h4',labels[key]+' ('+rows.length+')'));
  if(rows.length){
   const list=node('ul');
   for(const {a,b,axes} of rows){
    const line=node('li');line.append(relationshipPairLink(a,b),
     node('p','Stem: '+axisLabels[axes.stem]+'; branch: '+axisLabels[axes.branch]+'.','marker-lens'));
    list.append(line);
   }
   section.append(list);
  }
  detail.append(section);
 }
 return detail;
}
function showMixedRelationshipLocations(mixed,crossPairAnchors){
 if(mixed.status==='no-confirmed-mix')return null;
 const detail=node('details',null,'tg-trace');detail.id='relationship-mixed-locations';
 detail.append(node('summary','Where the two kinds of cues meet'));
 const lesson=node('a','Compare three examples of mixed cues','theory-link');lesson.href='relationship-temperature.html#mixed-locations';
 const lessonLine=node('p');lessonLine.append(lesson);detail.append(lessonLine);
 detail.append(node('p','Where both appear matters: a single comparison can contain both, or each can come from a different position pair. Neither kind of evidence cancels the other.','marker-lens'));
 if(mixed.status==='different-position-pairs'){
  detail.append(node('p','In the confirmed comparisons, the two kinds of cues come from different position pairs.'));
  const evidence=node('div');
  evidence.dataset.relationshipSharedPositions='true';
  if(!crossPairAnchors?.length){
   evidence.append(node('p','No shared pillar was found among the checked pairs.','marker-lens'));
  }else{
   evidence.append(node('h4','Different pairs with a shared pillar'));
   const list=node('ul');
   for(const {chart,position,warmth,adjustment} of crossPairAnchors){
    const row=node('li');
    row.dataset.sharedChartPosition=chart+'-'+position;
    row.append(node('p','Chart '+chart.toUpperCase()+' '+positionName(position)+' appears in both kinds of cue.'));
    for(const [label,partners] of [['Warmth:',warmth],['Adjustment:',adjustment]]){
     const line=node('p',label+' ','marker-lens');
     for(const [i,partner] of partners.entries()){
      if(i)line.append(', ');
      line.append(chart==='a'?relationshipPairLink(position,partner):relationshipPairLink(partner,position));
     }
     row.append(line);
    }
    list.append(row);
   }
   evidence.append(list);
  }
  const sharedExample=node('a','Compare shared and separate positions','theory-link');
  sharedExample.href='relationship-temperature.html#shared-pillar-across-pairs';
  const exampleLine=node('p');exampleLine.append(sharedExample);evidence.append(exampleLine);
  detail.append(evidence);
  return detail;
 }
 const labels={stem:'Stems',branch:'Branches'};
 const addGroups=(heading,mode,items)=>{
  if(!items.length)return;
  const group=node('div');group.dataset.mixedLocation=mode;
  group.append(dateWindowText('h4',l=>l==='en'?heading:mode==='same-axis'?({ko:'같은 천간 또는 지지 비교에서 함께 나타남',ja:'同じ天干または地支の比較で両方に該当'})[l]:({ko:'같은 자리의 천간과 지지에서 각각 나타남',ja:'同じ位置の天干と地支で別々に該当'})[l]));
  const list=node('ul');
  for(const item of items){
   const row=node('li');row.append(relationshipPairLink(item.aPosition,item.bPosition));
   for(const line of mode==='same-axis'?[item]:[item.stem,item.branch]){
    row.append(dateWindowText('p',l=>(l==='en'?labels[line.axis]:toolResultCopy[l].axes[line.axis])+' '+resultSign(line.signA,line.axis,l)+' / '+resultSign(line.signB,line.axis,l)+': '+[...line.warmth,...line.adjustment].map(rule=>resultRule(rule.label,l)).join('; ')+(l==='ja'?'。':'.'),'marker-lens'));
   }
   list.append(row);
  }
  group.append(list);detail.append(group);
 };
 addGroups('Together in one stem or branch comparison','same-axis',mixed.atSameAxis);
 addGroups('Same positions, different stem and branch comparisons','across-axes',mixed.acrossAxes);
 return detail;
}

function showRelationshipCueCoverage(value){
 const card=node('section');card.id='relationship-cue-coverage';
 card.append(node('h4','How widely each cue appears'));
 const rows=node('dl',null,'birth-date-pair');
 for(const [key,label] of [['warmth','Warmth'],['adjustment','Adjustment']]){
  const dimension=value[key];
  const row=dateWindowText('dd',l=>{
   const split=value.withheld,range=dimension.min+'–'+dimension.max;
   return {en:dimension.confirmed+(split?' confirmed; '+range+' possible':' of '+value.total+' checks'),ko:split?'확인 '+dimension.confirmed+'건 · 가능한 범위 '+range+'건':'전체 '+value.total+'건 중 '+dimension.confirmed+'건',ja:split?'確認済み '+dimension.confirmed+'件・可能な範囲 '+range+'件':'全'+value.total+'件中'+dimension.confirmed+'件'}[l];
  });
  row.dataset.cueCoverage=key;
  rows.append(node('dt',label),row);
 }
 const both=dateWindowText('p',l=>({en:value.bothConfirmed+(value.bothConfirmed===1?' check contributes':' checks contribute')+' to both tracks. No single compatibility grade is calculated.',ko:'한 비교에서 두 가지 단서를 모두 확인한 경우는 '+value.bothConfirmed+'건입니다. 두 결과를 하나의 궁합 등급으로 합치지 않습니다.',ja:'一つの比較で両方の手がかりが見られたのは'+value.bothConfirmed+'件です。二つの結果を一つの相性評価にはまとめません。'})[l],'marker-lens');
 both.dataset.cueCoverageBoth='true';
 card.append(rows,both);
 if(value.withheld)card.append(node('p',value.known+' of '+value.total+' checks resolved. Each range treats unknown checks separately; the two upper bounds need not occur together.','marker-lens'));
 const explain=node('a','How the counts are checked','theory-link');explain.href='relationship-temperature.html#cue-coverage';
 card.append(explain);return card;
}

function relationshipClockBlockerText(blockers,locale){
 const axis={stem:{en:' stem',ko:' 천간',ja:'の天干'},branch:{en:' branch',ko:' 지지',ja:'の地支'}};
 return blockers.map(({chart,reason,clockBasis,changed})=>{
  if(reason==='no-supported-clock')return {
   en:'Chart '+chart+': no usable birth-clock candidates.',
   ko:'사주 '+chart+': 비교할 수 있는 출생 시각 후보가 없습니다.',
   ja:'命式'+chart+'：比較できる出生時刻の候補がありません。',
  }[locale];
  const signs=changed.map(({position,axis:key})=>chartPositionName(position,locale)+axis[key][locale]).join(locale==='ja'?'、':', ');
  const corrected=clockBasis==='mean-solar';
  return {
   en:'Chart '+chart+': '+(corrected?'with longitude correction,':'using local clock time,')+' some birth-time candidates change confirmed signs ('+signs+').',
   ko:'사주 '+chart+': '+(corrected?'출생지 경도를 반영하면':'출생지 시각을 그대로 쓰면')+' 일부 출생 시각 후보에서 이미 확인한 간지('+signs+')가 달라집니다.',
   ja:'命式'+chart+'：'+(corrected?'出生地の経度を反映すると、':'出生地の時計時刻を使うと、')+'一部の出生時刻の候補で確認済みの干支（'+signs+'）が変わります。',
  }[locale];
 }).join(locale==='ja'?'':' ');
}

function relationshipClockBlocker(tag,blockers,context,className){
 const fallback={
  roles:{en:'No supported role alternatives for these birth clocks.',ko:'이 출생 시각 조건에서는 십성 후보를 비교할 수 없습니다.',ja:'この出生時刻の条件では十神の候補を比較できません。'},
  counts:{en:'No usable chart candidates for these birth inputs.',ko:'이 출생 정보로는 비교에 쓸 명식 후보를 확인할 수 없습니다.',ja:'この出生情報では比較に使える命式の候補を確認できません。'},
  pair:{en:'The birth-time candidates could not reproduce the confirmed signs.',ko:'출생 시각 후보가 이미 확인한 간지와 맞지 않습니다.',ja:'出生時刻の候補が確認済みの干支と一致しません。'},
 };
 const stays=context==='pair'?
  {en:'This pair stays unchecked.',ko:'이 두 자리는 비교하지 않습니다.',ja:'この組み合わせは比較しません。'}:
  {en:'The confirmed reading stays unchanged.',ko:'이미 확인한 결과는 그대로 유지됩니다.',ja:'確認済みの結果は変わりません。'};
 const row=dateWindowText(tag,l=>(relationshipClockBlockerText(blockers,l)||fallback[context][l])+(l==='ja'?'':' ')+stays[l],className);
 row.dataset.relationshipClockBlocker=context;
 return row;
}

const jointCueTraceCopy={
 en:{counts:({warmth:w,adjustment:a,both:b})=>w+' warmth / '+a+' adjustment ('+b+' counted in both)',
  summary:'See one possible pair of charts',a:'Chart A',b:'Chart B',warmth:'Warmth',adjustment:'Adjustment',
  trace:'See where these counts come from',source:(k,u)=>k+' already confirmed; '+u+' depend on the example’s unconfirmed signs.',
  confirmed:'Already confirmed in both birth charts.',depends:values=>'Depends on '+values.join(' and ')+'.'},
 ko:{counts:({warmth:w,adjustment:a,both:b})=>'협력 '+w+'건 · 조율 '+a+'건'+(b?' (두 항목에 공통 '+b+'건)':''),
  summary:'가능한 명식 한 쌍 보기',a:'사주 A',b:'사주 B',warmth:'협력',adjustment:'조율',
  trace:'각 단서의 근거 보기',source:(k,u)=>'이미 확인된 근거 '+k+'건, 생시가 달라지면 달라질 수 있는 근거 '+u+'건',
  confirmed:'두 명식에서 이미 확인된 관계입니다.',depends:values=>values.join(' · ')+'에 어떤 글자가 오느냐에 따라 달라집니다.'},
 ja:{counts:({warmth:w,adjustment:a,both:b})=>'協力'+w+'件・調整'+a+'件'+(b?'（両方に該当：'+b+'件）':''),
  summary:'成立しうる命式の組み合わせを見る',a:'命式 A',b:'命式 B',warmth:'協力',adjustment:'調整',
  trace:'それぞれの手がかりの根拠を見る',source:(k,u)=>'確認済み：'+k+'件。出生時刻によって変わりうる根拠：'+u+'件。',
  confirmed:'二つの命式ですでに確認できた関係です。',depends:values=>values.join('・')+'に入る字によって変わります。'},
};
const jointCueAxis=(axis,l)=>({en:{stem:'stem',branch:'branch'},ko:{stem:'천간',branch:'지지'},ja:{stem:'天干',branch:'地支'}})[l][axis];

function showJointRelationshipCues(a,b,confirmedPairs){
 const confirmedByPosition=new Map(confirmedPairs.map(pair=>[pair.aPosition+'/'+pair.bPosition,pair]));
 const traceCopy=(tag,key,cls)=>dateWindowText(tag,l=>jointCueTraceCopy[l][key],cls);
 const detail=node('details',null,'tg-trace');detail.id='relationship-joint-cues';
 const trigger=node('button','Compare counts together');trigger.type='button';
 const result=node('div');result.setAttribute('aria-live','polite');
 detail.append(node('summary','Which cue counts can occur together?'),
  node('p','If a birth time is missing, each row below keeps one possible whole chart per person. It does not select a birth time, grade the relationship, or tell you how likely a row is.','marker-lens'),
  trigger,result);
 trigger.addEventListener('click',()=>{
  try{
   const view=relationshipCuePossibilities(a,b,{includeExamples:true,includeAlternateLocations:true,includeAlternateRules:true,includeOtherRulePairs:true,includeSameRuleSignPairs:true});
   if(!view.outcomes.length){
    result.append(relationshipClockBlocker('p',view.blockers,'counts','marker-lens'));
   }else{
    result.append(node('p',view.status==='same-counts-for-all'?'Every checked clock combination gives these same counts.':'Each row is possible on its own. Do not combine the highest values from different rows.','marker-lens'));
    const list=node('ul');
    const examples=new Map(view.outcomes.map((row,i)=>[row,{first:view.examples?.[i],alternate:view.alternateLocations?.[i],otherRules:view.alternateRules?.[i],otherRulePair:view.otherRulePairs?.[i],sameRuleSignPair:view.sameRuleSignPairs?.[i]}]));
    const render=rows=>{
     list.replaceChildren(...rows.map(row=>{
      const li=node('li');
      li.append(dateWindowText('span',l=>jointCueTraceCopy[l].counts(row),'joint-cue-totals'));
      li.dataset.jointCueCounts=[row.warmth,row.adjustment,row.both].join('/');
      const {first:pair,alternate,otherRules,otherRulePair,sameRuleSignPair}=examples.get(row);
      if(pair){
       const details=node('details',null,'tg-trace');details.dataset.jointCueSigns='';
       details.append(traceCopy('summary','summary'));
       details.addEventListener('toggle',()=>{
        if(!details.open||details.childElementCount>1)return;
        details.append(node('p','These signs are one way the checks can occur together. They do not identify either birth time or change the confirmed comparison.','marker-lens'));
        for(const [heading,signs] of [['a',pair.a],['b',pair.b]]){
         details.append(traceCopy('h5',heading));
         const values=node('dl',null,'birth-date-pair');
         for(const sign of signs)values.append(dateWindowText('dt',l=>resultPosition(sign.position,l)),
          dateWindowText('dd',l=>untimedPillarText(sign.stem+' '+sign.branch,l)));
         details.append(values);
        }
        const checks=node('details',null,'tg-trace');checks.dataset.jointCueTrace='';
        checks.append(traceCopy('summary','trace'));
        checks.addEventListener('toggle',()=>{
         if(!checks.open||checks.childElementCount>1)return;
         const trace=relationshipCueExampleLocations(pair);
         if(!trace.length){
          checks.append(node('p','No sign location in this example contributes either kind of cue.','marker-lens'));
          return;
         }
         checks.append(node('p','Count each position and axis once in each applicable track, even if several rules match. A location can contribute to both tracks.','marker-lens'));
         const sources=trace.map(check=>{
          const original=confirmedByPosition.get(check.aPosition+'/'+check.bPosition)?.[check.axis];
          return [check,[
           ...(original?.left===check.leftSign?[]:[['a',check.aPosition]]),
           ...(original?.right===check.rightSign?[]:[['b',check.bPosition]]),
          ]];
         });
         const known=sources.filter(([,dependent])=>!dependent.length).length;
         const split=dateWindowText('p',l=>jointCueTraceCopy[l].source(known,sources.length-known),'marker-lens');
         split.dataset.jointCueSourceSplit='';
         checks.append(split);
         const list=node('ul');
         for(const [check,dependent] of sources){
          const item=node('li');item.dataset.jointCueLocation=check.track;
          item.dataset.jointCueSource=dependent.length?'example-only':'confirmed';
          item.append(dateWindowText('strong',l=>'A '+relationshipNatalSign(check.aPosition,check.leftSign,check.axis,l)+
           ' / B '+relationshipNatalSign(check.bPosition,check.rightSign,check.axis,l)));
          if(dependent.length)item.append(dateWindowText('p',l=>{
           const names=dependent.map(([side,position])=>
            [jointCueTraceCopy[l][side],resultPosition(position,l),jointCueAxis(check.axis,l)].join(' '));
           return jointCueTraceCopy[l].depends(names);
          },'marker-lens'));
          else item.append(traceCopy('p','confirmed','marker-lens'));
          for(const kind of ['warmth','adjustment'])if(check[kind].length)item.append(dateWindowText('p',l=>{
           const rules=check[kind].map(rule=>l==='en'?rule.label:(contextualPairNames[rule.id]?.[l==='ko'?0:1]??rule.label));
           return jointCueTraceCopy[l][kind]+(l==='ja'?'：':': ')+rules.join(l==='ja'?'、':', ')+(l==='ja'?'。':'.');
          },'marker-lens'));
          list.append(item);
         }
         checks.append(list);
        });
        details.append(checks);
       });
       li.append(details);
       for(const [contrast,alternativePair,firstPair=pair] of [['positions',alternate],['rules',otherRules??otherRulePair?.[1],otherRulePair?.[0]],
        ['signs',sameRuleSignPair?.second,sameRuleSignPair?.first]]){
        if(!alternativePair)continue;
        const compareRules=contrast==='rules',compareSigns=contrast==='signs';
        const alternative=node('details',null,'tg-trace');
        if(compareRules)alternative.dataset.jointCueAlternateRules='';
        else if(compareSigns)alternative.dataset.jointCueSameRuleSigns='';
        else alternative.dataset.jointCueAlternate='';
        const separate=compareRules&&!!otherRulePair||compareSigns&&!sameRuleSignPair.usesPrimary;
        if(separate&&compareRules)alternative.dataset.jointCueOtherRulePair='';
        if(separate&&compareSigns)alternative.dataset.jointCueOtherSignPair='';
        const compareCopy={
         en:{rules:'See different rules at the same positions',positions:'See the same counts at different positions',
          signs:'Same rules, different contributing signs',otherSigns:'Compare two other examples with the same rules',
          signsNote:'The counts, positions and matching rules stay the same. Some of the signs that make the rules match are different. Neither pair identifies a birth time.',
          otherSignsNote:'Neither pair below is the first example above. These two pairs share counts, positions and rules, but the signs behind some matches differ. Neither establishes a birth time.',
          other:'Compare two other examples at matching positions',
          otherNote:'Neither pair below is the first example above. These two pairs have the same totals and matching positions, but some rules differ. Neither determines a birth time.',
          rulesNote:'The same positions contribute to the same totals, but different rules account for some matches. Neither example establishes a birth time.',
          positionsNote:'This other pair gives the same totals, but some birth-sign locations contribute differently. Both pairs are examples, not guesses for either birth time.',
          first:'First pair',second:'Other pair',a:'Chart A',b:'Chart B',warmth:'warmth',adjustment:'adjustment',both:'both tracks',none:'No cue counted.'},
         ko:{rules:'같은 자리에서 성립한 규칙 비교',positions:'같은 수가 다른 자리에서 나온 경우',
          signs:'같은 규칙을 성립시키는 글자가 다른 경우',otherSigns:'같은 규칙이 성립하는 두 가지 다른 예',
          signsNote:'단서의 개수와 자리, 성립한 규칙은 같지만 근거 글자가 일부 다릅니다. 어느 쪽도 실제 출생 시각을 뜻하지 않습니다.',
          otherSignsNote:'아래 두 예는 위의 첫 번째 예와 다릅니다. 두 예의 개수와 자리, 성립한 규칙은 같지만 근거 글자가 일부 다릅니다. 실제 출생 시각을 추정한 결과는 아닙니다.',
          other:'두 가지 다른 예에서 규칙 비교',
          otherNote:'아래 두 예는 위의 첫 번째 예와 다릅니다. 단서가 나온 자리와 전체 개수는 서로 같지만, 성립한 규칙은 일부 다릅니다. 어느 쪽도 실제 출생 시각을 뜻하지 않습니다.',
          rulesNote:'같은 자리에서 같은 수만큼 성립하더라도 적용된 규칙은 다를 수 있습니다. 어느 쪽도 실제 출생 시각을 뜻하지 않습니다.',
          positionsNote:'전체 개수는 같지만, 명식에서 단서가 나타난 자리는 다릅니다. 두 경우 모두 실제 출생 시각을 뜻하지 않습니다.',
          first:'첫 번째 예',second:'다른 예',a:'사주 A',b:'사주 B',warmth:'협력',adjustment:'조율',both:'협력·조율',none:'해당 단서 없음'},
         ja:{rules:'同じ位置で成立した規則を比較',positions:'件数は同じで位置が異なる例',
          signs:'同じ規則が異なる干支で成立する例',otherSigns:'同じ規則が成立する別の二つの例',
          signsNote:'手がかりの件数と位置、成立する規則は同じですが、一部で根拠となる干支が異なります。出生時刻を推定するものではありません。',
          otherSignsNote:'以下の二つは、上の最初の例とは別の組み合わせです。件数、位置、規則は同じですが、根拠となる干支が一部異なります。出生時刻を示すものではありません。',
          other:'別の二つの例で規則を比較',
          otherNote:'以下の二つは、上の最初の例とは別の組み合わせです。手がかりの位置と件数は同じですが、一部で異なる規則が成立します。出生時刻を推定するものではありません。',
          rulesNote:'同じ位置で同じ件数になっても、成立した規則は一部異なります。どちらの例も実際の出生時刻を示すものではありません。',
          positionsNote:'合計は同じでも、手がかりが現れた位置は異なります。どちらも出生時刻を推定するものではありません。',
          first:'最初の例',second:'別の例',a:'命式 A',b:'命式 B',warmth:'協力',adjustment:'調整',both:'協力・調整',none:'該当する手がかりなし'},
        };
        const localized=(tag,key,cls)=>dateWindowText(tag,l=>compareCopy[l][key],cls);
        const heading=separate?(compareSigns?'otherSigns':'other'):contrast;
        alternative.append(localized('summary',heading));
        alternative.addEventListener('toggle',()=>{
         if(!alternative.open||alternative.childElementCount>1)return;
         alternative.append(localized('p',heading+'Note','marker-lens'));
         const use=rows=>new Map(rows.map(row=>[[row.aPosition,row.bPosition,row.axis].join('/'),row]));
         const before=use(relationshipCueExampleLocations(firstPair)),after=use(relationshipCueExampleLocations(alternativePair));
         const list=node('ul');
         const ruleKey=row=>[...(row?.warmth??[]),...(row?.adjustment??[])].map(rule=>rule.id).sort().join(',');
         for(const key of new Set([...before.keys(),...after.keys()])){
          const first=before.get(key),second=after.get(key);
          const left=first?.track??'none',right=second?.track??'none';
          if(compareRules?ruleKey(first)===ruleKey(second):compareSigns?
           first?.leftSign===second?.leftSign&&first?.rightSign===second?.rightSign:left===right)continue;
          const [aPosition,bPosition,axis]=key.split('/');
          const item=node('li');
          item.dataset.jointCueAlternateLocation=key;
          item.append(dateWindowText('strong',l=>{
           if(l==='en')return 'A '+positionName(aPosition)+' / B '+positionName(bPosition)+' ('+axis+')';
           const ans=axis==='stem'?(l==='ko'?'천간':'天干'):(l==='ko'?'지지':'地支');
           return 'A '+resultPosition(aPosition,l)+' / B '+resultPosition(bPosition,l)+' ('+ans+')';
          }));
          const grid=node('div',null,'date-field-grid');
          for(const [side,row,track] of [['first',first,left],['second',second,right]]){
           const evidence=node('dl',null,'period-evidence-side');evidence.dataset.jointCueAlternateSide=side;
           const summary=dateWindowText('dd',l=>{
            const copy=compareCopy[l];
            if(!row)return copy.none;
            const sign=x=>contextDecadeSign(x,axis,l);
            const list=[...row.warmth,...row.adjustment].map(rule=>l==='en'?rule.label:
             (contextualPairNames[rule.id]?.[l==='ko'?0:1]??rule.label));
            return sign(row.leftSign)+' / '+sign(row.rightSign)+' ('+copy[track]+')'+
             (l==='ja'?'：':': ')+list.join(l==='ja'?'、':', ')+(l==='ja'?'。':'.');
           });
           evidence.append(localized('dt',side),summary);grid.append(evidence);
          }
          item.append(grid);list.append(item);
         }
         const chartsFor=(example,side)=>{
          const charts=node('div',null,'date-field-grid');
          charts.dataset.jointCueAlternateSigns=side??'';
          for(const [heading,signs] of [['a',example.a],['b',example.b]]){
           const chart=node('div');
           const values=node('dl',null,'birth-date-pair');
           for(const sign of signs)values.append(dateWindowText('dt',l=>resultPosition(sign.position,l)),
            dateWindowText('dd',l=>untimedPillarText(sign.stem+' '+sign.branch,l)));
           chart.append(localized('h5',heading),values);charts.append(chart);
          }
          return charts;
         };
         alternative.append(list);
         if(separate)alternative.append(localized('h5','first'),chartsFor(firstPair,'first'),localized('h5','second'));
         alternative.append(chartsFor(alternativePair,separate?'second':null));
        });
        li.append(alternative);
       }
      }
      return li;
     }));
     list.hidden=!rows.length;
    };
    if(view.outcomes.length>1){
     result.removeAttribute('aria-live');
     const filters=node('div',null,'date-field-grid');
     const status=node('p',null,'marker-lens');status.setAttribute('role','status');
     const selects={};
     for(const [key,title] of [['warmth','Warmth checks'],['adjustment','Adjustment checks']]){
      const label=node('label',title+' '),select=node('select');
      const all=node('option','Any count');all.value='';select.append(all);
      for(const number of [...new Set(view.outcomes.map(row=>row[key]))].sort((a,b)=>a-b)){
       const option=node('option',String(number));option.value=String(number);select.append(option);
      }
      select.dataset.jointCueFilter=key;label.append(select);filters.append(label);selects[key]=select;
     }
     const apply=()=>{
      const rows=view.outcomes.filter(row=>Object.entries(selects).every(([key,select])=>select.value===''||row[key]===Number(select.value)));
      render(rows);
      status.textContent=rows.length?'Showing '+rows.length+' of '+view.outcomes.length+' supported count combinations.':
       'No checked chart pair gives both selected counts together. Each count may still occur on its own.';
     };
     for(const select of Object.values(selects))select.addEventListener('change',apply);
     result.append(filters,status,list);apply();
    }else{
     render(view.outcomes);result.append(list);
    }
   }
  }catch{
   result.append(node('p','These counts could not be checked. The confirmed comparison above is unchanged.','marker-lens'));
  }
  trigger.disabled=true;
 },{once:true});
 return detail;
}

function showRelationshipTemperature(value,a,b,confirmedPairs){
 const card=node('section',null,'hidden-card');card.id='relationship-temperature-result';
 const title=node('h3','Relationship temperature');title.id='relationship-temperature-title';
 card.setAttribute('aria-labelledby',title.id);
 const text={
  mixed:'Mixed: warmth and adjustment cues appear together.',
  'warm-cues':'Warmth cues are present.',
  'adjustment-cues':'Adjustment cues are present.',
  quiet:'Quiet: no supported warmth or adjustment cues.',
  unresolved:'The overall pattern remains open.',
 };
 card.append(title,node('p',text[value.tone]),node('p','A shorthand for the chart comparison, not a measure of affection or a compatibility rating.','marker-lens'));
 if(!value.complete)card.append(node('p',value.known+' of '+value.total+' checks could be made. Unchecked comparisons are not negative evidence.','marker-lens'));
 const lesson=node('a','Read a worked relationship example','theory-link');
 lesson.href='relationship-temperature.html#worked';
 card.append(lesson);
 const details=node('details',null,'tg-trace');
 details.append(node('summary','See what shapes the temperature'));
 for(const [lane,label] of [['warmth','Warmth cues'],['adjustment','Adjustment cues']]){
  details.append(node('h4',label));
  if(!value.cues[lane].length){details.append(node('p','None among the confirmed comparisons.'));continue;}
  const list=node('ul');
  for(const {id,label:rule,signs,positions,axis} of value.cues[lane]){
   const link=dateWindowText('a',l=>resultRule(rule,l),'theory-link');link.href='natal-interactions.html#'+id;
   const row=node('li'); row.append(link,dateWindowText('span',l=>': '+signs.map(sign=>resultSign(sign,axis,l)).join(' / ')+' ('));
   for(const [i,{a,b}] of positions.entries()){
    if(i)row.append('; ');
    row.append(relationshipPairLink(a,b));
   }
   row.append(')');
   list.append(row);
  }
  details.append(list);
 }
 details.append(node('p','A repeated pair is listed once with all its positions. Cues do not cancel one another.','marker-lens'));
 const mixed=showMixedRelationshipLocations(value.mixedLocations,value.crossPairAnchors);
 if(mixed)card.append(mixed);
 card.append(showRelationshipCueCoverage(value.cueCoverage));
 if(!value.complete)card.append(showJointRelationshipCues(a,b,confirmedPairs));
 card.append(details);return card;
}

function renderBranchGroupOrigins(origins){
 if(!origins.length)return null;
 const section=node('section');
 section.id='cross-chart-group-origins';
 section.append(node('h4','Where each group already appears'));
 const lesson=node('a','Work through the two natal charts','theory-link');
 lesson.href='relationship-temperature.html#natal-presence';
 const lessonLine=node('p');lessonLine.append(lesson);section.append(lessonLine);
 section.append(node('p','Each group appears once here. The two directions below show which positions provided the evidence.','marker-lens'));
 const phrase=(entry,l)=>{
  if(l!=='en'){
   const signs=resultGroupSigns(entry.missingSigns,l),positions=entry.unsettledPositions.map(p=>resultPosition(p,l)).join(' / '),count=entry.unsettledPositions.length;
   if(entry.status==='already-present')return l==='ko'?'세 지지가 모두 이 원국에 있습니다.':'三つの地支がすべてこの命式にあります。';
   if(entry.status==='not-in-chart')return l==='ko'?'확정된 이 원국에는 '+signs+' 지지가 없습니다.':'確定したこの命式には '+signs+' の地支がありません。';
   if(entry.status==='too-few-open-positions')return l==='ko'?'필요한 지지는 '+signs+'이지만 미확인 자리는 '+count+'개뿐입니다.':'必要な地支は '+signs+' ですが、未確認の位置は'+count+'か所のみです。';
   return l==='ko'?'필요한 지지: '+signs+' · 미확인 자리: '+positions:'必要な地支：'+signs+'・未確認の位置：'+positions;
  }
  if(entry.status==='already-present')return 'All three branches are already in this chart.';
  if(entry.status==='not-in-chart')return 'This complete chart is missing '+entry.missingSigns.join(' / ')+'.';
  if(entry.status==='too-few-open-positions')return 'Needs '+entry.missingSigns.join(' / ')+', but has only '+
   entry.unsettledPositions.length+' open branch '+(entry.unsettledPositions.length===1?'position.':'positions.');
  return 'Still needs '+entry.missingSigns.join(' / ')+'. Unchecked: '+entry.unsettledPositions.map(positionName).join(' / ')+'.';
 };
 for(const group of origins){
  const piece=node('div');
  piece.dataset.groupOrigin=group.id;
  const title=node('p');
  const rule=dateWindowText('a',l=>resultRule(group.label,l),'theory-link');rule.href='natal-interactions.html#'+group.id;
  title.append(rule,dateWindowText('span',l=>': '+resultGroupSigns(group.signs,l)));
  const rows=node('dl',null,'birth-date-pair');
  for(const [chartName,key] of [['A','a'],['B','b']]){
   const entry=group[key],desc=dateWindowText('dd',l=>phrase(entry,l));
   desc.dataset.originChart=key;desc.dataset.natalOrigin=entry.status;
   rows.append(node('dt','Chart '+chartName),desc);
  }
  const {aWithB,bWithA}=group.directions;
  const display=state=>({'found':'match found','not-found':'checked, no match','unresolved':'not fully checked'})[state];
  piece.append(title,rows,dateWindowText('p',l=>{
   if(l==='en')return 'A as base: '+display(aWithB)+'. B as base: '+display(bWithA)+'.';
   const status={ko:{found:'성립','not-found':'확인 결과 성립하지 않음',unresolved:'일부 확인하지 못함'},ja:{found:'成立','not-found':'確認の結果、該当なし',unresolved:'一部未確認'}}[l];
   return (l==='ko'?'A를 기준으로: ':'Aを基準に：')+status[aWithB]+(l==='ko'?' · B를 기준으로: ':'・Bを基準に：')+status[bWithA];
  },'marker-lens'));
  section.append(piece);
 }
 return section;
}

function showCrossChartBranchGroups(groups){
 const details=node('details',null,'tg-trace');details.id='cross-chart-branch-groups';
 details.append(node('summary','How three-branch groups appear across the two charts'));
 const lesson=node('a','Read a worked cross-chart group example','theory-link');lesson.href='relationship-temperature.html#cross-chart-groups';
 const lessonLine=node('p');lessonLine.append(lesson);details.append(lessonLine);
 details.append(node('p','Check two birth branches in one chart and a third branch in the other. The two directions are separate views of the inputs; they are not added to the temperature or treated as evidence of an outcome.','marker-lens'));
 const lead=renderBranchGroupOrigins(groups.origins);if(lead)details.append(lead);
 const state={
  'already-in-base':'All three branches are already present in the base chart.',
  'base-completeness-unknown':'An unsettled branch could already complete this group in the base chart.',
  'other-chart-provides-branch':'The other chart supplies a branch not present in the base chart.',
 };
 for(const [key,base,other] of [['aWithB','A','B'],['bWithA','B','A']]){
  const source=groups[key],block=node('div');block.dataset.crossChartBranchGroup=key;
  block.append(node('h4','Chart '+base+' as the base; Chart '+other+' as the other chart'));
  const {status,total,checked,unchecked}=source.coverage;
  const line=node('p','Checked '+checked+' of '+total+' possible position triples'+(unchecked?'; '+unchecked+' could not be checked.':'.'),'marker-lens');
  line.dataset.crossChartCoverage=status;block.append(line);
  if(!source.groups.length){
   const empty=status==='fully-checked'?'All possible position triples were checked; none matches a supported group.':
    status==='unchecked'?'Not enough confirmed branches to check a group.':
     'No supported group among the confirmed branches. The unchecked positions remain open.';
   block.append(node('p',empty,'marker-lens'));
  }
  if(source.groups.length){
   const list=node('ul');
   for(const group of source.groups){
    const item=node('li');item.dataset.crossChartGroupStatus=group.status;
    const link=dateWindowText('a',l=>resultRule(group.label,l),'theory-link');link.href='natal-interactions.html#'+group.id;
    item.append(link,dateWindowText('span',l=>{
     const states={en:state,ko:{'already-in-base':'세 지지가 모두 기준 명식에 있습니다.','base-completeness-unknown':'미확인 지지에 따라 기준 명식에서 이미 성립했을 수 있습니다.','other-chart-provides-branch':'기준 명식에 없는 지지가 상대 명식에 있습니다.'},ja:{'already-in-base':'三つの地支がすべて基準の命式にあります。','base-completeness-unknown':'未確認の地支によっては基準の命式ですでに成立している可能性があります。','other-chart-provides-branch':'基準の命式にない地支が相手の命式にあります。'}};
     return ': '+resultGroupSigns(group.signs,l)+(l==='ja'?'。':'. ')+states[l][group.status];
    }));
    for(const {base:pair,other:one} of group.evidence){
     item.append(dateWindowText('p',l=>resultPerson(base,l)+' '+pair.map(x=>resultPositionSign(x,l)).join(' + ')+'; '+resultPerson(other,l)+' '+resultPositionSign(one,l)+(l==='ja'?'。':'.'),'marker-lens'));
    }
    list.append(item);
   }
   block.append(list);
  }
  const pending=[...source.unsettled.base.map(x=>base+' '+positionName(x.position)),...source.unsettled.other.map(x=>other+' '+positionName(x.position))];
  if(pending.length)block.append(node('p','Unsettled branches not used: '+pending.join(', ')+'.','marker-lens'));
  details.append(block);
 }
 return details;
}

function showRelationshipHiddenSlots(result){
 const details=node('details',null,'tg-trace');details.id='relationship-hidden-slots';
 details.append(node('summary','Hidden stem matches across the two charts'));
 const help=node('p','A named hidden branch pattern is a different check from a stem combination inside two branches. Neither is added to relationship temperature. ','marker-lens');
 const rule=node('a','Hidden combination rule','theory-link');rule.href='natal-interactions.html#hidden-combination';
 help.append(rule);details.append(help);
 const example=node('a','Try a worked hidden stem comparison','theory-link');example.href='relationship-temperature.html#cross-chart-hidden-slots';
 const exampleLine=node('p');exampleLine.append(example);details.append(exampleLine);
 const {checked,total,unchecked}=result.coverage;
 const coverage=node('p','Checked '+checked+' of '+total+' branch position pairs'+(unchecked?'; '+unchecked+' could not be checked.':'.'),'marker-lens');
 coverage.dataset.hiddenSlotsCoverage=checked+'/'+total;details.append(coverage);
 if(!result.findings.length){
  details.append(node('p',checked?'No supported hidden matches in the confirmed branch pairs.':'No branch pairs could be checked.','marker-lens'));
 }
 for(const [status,heading] of [
  ['catalog-and-slots','Named pattern with matching hidden stems'],
  ['slots-only','Matching hidden stems without a named branch pattern'],
  ['catalog-only','Named pattern without matching slots in this roster'],
 ]){
  const findings=result.findings.filter(row=>row.status===status);
  if(!findings.length)continue;
  const section=node('section');section.dataset.relationshipHiddenKind=status;
  section.append(node('h4',heading));
  const list=node('ul');
  for(const row of findings){
   const item=node('li');item.dataset.hiddenPair=row.aPosition+'-'+row.bPosition;
   item.append(relationshipPairLink(row.aPosition,row.bPosition),': '+row.branches.join(' / '));
   if(row.evidence.length){
    const slots=node('ul');
    for(const {participants,associatedPhase} of row.evidence){
     const [a,b]=participants;
     slots.append(node('li','A '+a.sign+' ('+a.slot+') with B '+b.sign+' ('+b.slot+')'+
      (associatedPhase?'; associated phase '+associatedPhase+'.':'.')));
    }
    item.append(slots);
   }
   list.append(item);
  }
  section.append(list);details.append(section);
 }
 return details;
}

function showConditionalRelationshipPair(birthA,birthB,pairs){
 const candidates=pairs.filter(pair=>pair.stem.status==='withheld'||pair.branch.status==='withheld');
 if(!candidates.length)return null;
 const details=node('details',null,'tg-trace');details.id='relationship-conditional-pair';
 details.append(node('summary','Check what could match in one unsettled pair'),
  node('p','Choose one pair. Each pattern keeps both signs from the same possible chart on each side. A possibility does not identify a birth time or change the relationship temperature.','marker-lens'));
 const controls=node('div',null,'marker-select'),label=node('label','Unsettled pair ');
 const select=node('select'),initial=node('option','Choose one pair');initial.value='';select.append(initial);
 candidates.forEach(({aPosition,bPosition},index)=>{
  const option=node('option','A '+positionName(aPosition)+' with B '+positionName(bPosition));option.value=String(index);option.dataset.conditionalPair=aPosition+'-'+bPosition;
  select.append(option);
 });
 label.append(select);controls.append(label);
 const body=node('div'),status=node('p',null,'marker-lens');status.setAttribute('role','status');
 const example=node('a','See why two possible rules might not occur together','theory-link');
 example.href='relationship-temperature.html#conditional-pairs';
 const note=node('p');note.append(example);
 details.append(controls,status,body,note);
 select.addEventListener('change',()=>{
  body.replaceChildren();status.textContent='';
  if(select.value==='')return;
  const {aPosition,bPosition}=candidates[Number(select.value)];
  try{
   const result=relationshipPairPossibilities(birthA,birthB,{aPosition,bPosition});
   if(!result.outcomes.length){
    status.replaceChildren(relationshipClockBlocker('span',result.blockers,'pair'));
    return;
   }
   status.textContent=result.status==='same-pattern-for-all'?
    'One visible structural pattern is consistent across the supported clocks. The pair still contains an unsettled sign.':
    'Possible visible structural patterns for this pair: '+result.outcomes.length+'. These are not probabilities.';
   const coverage=node('div',null,'date-field-grid');
   for(const axis of ['stem','branch']){
    const summary=node('section');summary.dataset.conditionalPairCoverage=axis;
    summary.append(node('h5',positionName(axis)+' rules across patterns'));
    const {every,some}=result.ruleCoverage[axis];
    if(!every.length&&!some.length)summary.append(node('p','No supported match in any candidate pattern.','marker-lens'));
    for(const [key,label,rules] of [['every','In every candidate pattern',every],['some','In some candidate patterns',some]]){
     if(!rules.length)continue;
     const line=node('p',label+': '+rules.map(rule=>rule.label).join(', ')+'.','marker-lens');
     line.dataset.conditionalCoverageScope=key;summary.append(line);
    }
    coverage.append(summary);
   }
   body.append(coverage);
   const filterGrid=node('div',null,'date-field-grid'),filters={};
   const tally=node('p',null,'marker-lens');tally.setAttribute('role','status');tally.dataset.conditionalPairTally='';
   for(const axis of ['stem','branch']){
    const {every,some}=result.ruleCoverage[axis];
    const rules=[...every,...some].sort((a,b)=>a.label.localeCompare(b.label));
    if(!rules.length)continue;
    const label=node('label',positionName(axis)+' rule ');
    const filter=node('select');filter.setAttribute('aria-label',positionName(axis)+' rule');const any=node('option','Any checked pattern');any.value='';filter.append(any);
    for(const {id,label:title} of rules){
     const option=node('option',title);option.value=id;filter.append(option);
    }
    label.append(filter);filterGrid.append(label);filters[axis]=filter;
   }
   if(Object.keys(filters).length===2)body.append(filterGrid,tally);
   const list=node('ul');
   for(const [index,row] of result.outcomes.entries()){
    const item=node('li');item.dataset.conditionalPairPattern=String(index+1);
    const example=result.examples[index];
    const signs=node('p','Example signs: A '+example.a.stem+' '+example.a.branch+' / B '+example.b.stem+' '+example.b.branch+
     '. These are possible inputs, not confirmed pillars.','marker-lens');
    signs.dataset.conditionalPairExample='';item.append(signs);
    const another=result.otherExamples[index];
    if(another){
     const detail=node('details',null,'tg-trace');detail.dataset.conditionalPairOtherExample='';
     detail.append(node('summary','Another pair of signs with this same pattern'),
      node('p','A '+another.a.stem+' '+another.a.branch+' / B '+another.b.stem+' '+another.b.branch+
       '. Both examples give the same checked rules. Neither identifies a birth time.','marker-lens'));
     item.append(detail);
    }
    for(const axis of ['stem','branch']){
     const track=node('p',positionName(axis)+': ');track.dataset.conditionalPairAxis=axis;
     if(!row[axis].length)track.append('No supported structural match.');
     for(const [i,{id,label}] of row[axis].entries()){
      if(i)track.append('; ');
      const link=node('a',label,'theory-link');link.href='natal-interactions.html#'+id;track.append(link);
     }
     item.append(track);
    }
    list.append(item);
   }
   body.append(list);
   if(Object.keys(filters).length===2){
    const apply=()=>{
     let visible=0;
     for(const [i,pattern] of result.outcomes.entries()){
      const show=Object.entries(filters).every(([axis,filter])=>!filter.value||pattern[axis].some(rule=>rule.id===filter.value));
      list.children[i].hidden=!show;if(show)visible++;
     }
     list.hidden=!visible;
     tally.textContent=visible?'Showing '+visible+' of '+result.outcomes.length+' supported rule patterns.':
      'No supported clock pattern contains both selected rules together.';
    };
    for(const filter of Object.values(filters))filter.addEventListener('change',apply);
    apply();
   }
  }catch{
   status.textContent='This pair could not be checked without a birth time. Its confirmed comparison has not changed.';
  }
 });
 const inspect=(a,b)=>{
  const index=candidates.findIndex(pair=>pair.aPosition===a&&pair.bPosition===b);
  if(index<0)return false;
  for(let ancestor=details.parentElement?.closest('details');ancestor;ancestor=ancestor.parentElement?.closest('details'))ancestor.open=true;
  details.open=true;
  const value=String(index);
  if(select.value!==value){
   select.value=value;
   select.dispatchEvent(new Event('change',{bubbles:true}));
  }
  select.focus({preventScroll:true});
  select.scrollIntoView({block:'center'});
  return true;
 };
 return {details,inspect};
}

function showPossibleNatalLocations(input,spec){
 const details=node('details',null,'tg-trace');
 details.dataset.relationshipPossibleNatal='';
 details.append(node('summary','Check possible extra natal locations'));
 const result=node('div');details.append(result);
 let done=false;
 details.addEventListener('toggle',()=>{
  if(!details.open||done)return;
  done=true;
  let view;
  try{view=relationshipNatalCuePossibilities(input,spec);}catch{
   result.append(node('p','The selected natal rule could not be checked. The confirmed reading is unchanged.','marker-lens'));return;
  }
  result.dataset.relationshipPossibleNatalStatus=view.status;
  if(view.status!=='conditional'){
   result.append(node('p',view.status==='withheld'?'A feasible birth clock could not preserve all confirmed signs. No extra location is shown.':
    'There is no unconfirmed position to compare for this exact pair.','marker-lens'));return;
  }
  const list=node('ul');
  result.append(dateWindowText('p',l=>view.verified.length?({en:'Already checked: ',ko:'이미 확인한 자리: ',ja:'確認済みの位置：'})[l]+view.verified.map(pos=>resultPosition(pos,l)).join(', ')+(l==='ja'?'。':'.'):
   ({en:'No exact counterpart was found at a confirmed natal position.',ko:'원국에서 확인한 자리에는 같은 조합이 없습니다.',ja:'確認した命式の位置には同じ組み合わせがありません。'})[l],'marker-lens'));
  for(const positions of view.additional){
   const row=dateWindowText('li',l=>positions.length?({en:'Additional in this possibility: ',ko:'이 후보에서 더 확인되는 자리: ',ja:'この候補で追加される位置：'})[l]+positions.map(pos=>resultPosition(pos,l)).join(', ')+(l==='ja'?'。':'.'):
    ({en:'No extra location in this possibility.',ko:'이 후보에서 더 확인되는 자리 없음.',ja:'この候補で追加される位置はありません。'})[l]);
   row.dataset.relationshipPossibleNatalPositions=positions.join(' ');list.append(row);
  }
  result.append(list,node('p','These are whole-chart possibilities for the same sign pair, not a probability or an inferred hour.','marker-lens'));
 });
 return details;
}

const relationshipNatalCopy={
 en:{title:'What is already present in either birth chart?',reading:'These checks show how each highlighted sign relates to the rest of its own birth chart. They don’t add matches between the two charts or change the relationship summary.',both:'both cues',warmth:'the cooperation cue',adjustment:'the adjustment cue',
  same:'Same checked rule and signs.',different:'Same rule, different sign pair.',partial:'No matching natal relation in the confirmed positions.',none:'No matching natal relation at this sign on the same axis.',unconfirmed:'Unconfirmed natal positions: ',lesson:'Try this distinction in a worked example'},
 ko:{title:'각자의 원국에는 어떤 관계가 있을까요?',reading:'비교에서 눈에 띈 글자가 각자의 원국에서 다른 글자와 어떻게 연결되는지 살펴봅니다. 아래에서 확인한 관계를 두 사람 사이의 궁합에 다시 더하지는 않습니다.',both:'두 단서에 공통으로 쓰인',warmth:'협력의 단서가 된',adjustment:'조율의 단서가 된',
  same:'비교에 쓰인 규칙과 글자가 같습니다.',different:'규칙은 같지만 대상 글자가 다릅니다.',partial:'확인된 자리에서는 해당하는 원국 관계가 없습니다.',none:'원국에서 이 글자에 해당하는 관계는 없었습니다.',unconfirmed:'확인하지 못한 자리: ',lesson:'예제로 이 차이 확인하기'},
 ja:{title:'それぞれの命式にはどんな関係がある？',reading:'比較で取り上げた字が、本人の命式のほかの字とどう関わるかを見ます。ここで見つけた関係を二人の相性に重ねて数えることはありません。',both:'二つの手がかりに共通する',warmth:'協力の手がかりとなる',adjustment:'調整の手がかりとなる',
  same:'比較に使った規則と字が同じです。',different:'規則は同じですが、対象の字が異なります。',partial:'確認できた位置では該当する関係はありません。',none:'本人の命式内で、この字に該当する関係はありません。',unconfirmed:'確認できなかった柱：',lesson:'具体例でこの違いを確認する'},
};
function relationshipNatalSign(position,sign,axis,locale){
 if(locale==='en')return positionName(position)+' '+sign;
 const prefix=({ko:{year:'연',month:'월',day:'일',hour:'시'},ja:{year:'年',month:'月',day:'日',hour:'時'}})[locale][position];
 const branch=axis==='branch';
 return prefix+(locale==='ko'?(branch?'지':'간'):(branch?'支':'干'))+' '+branchOverlapGlyph(sign,locale,branch);
}
function showNatalRelationshipPrecedent(view,births){
 const byPair=new Map();
 for(const [lane,source] of Object.entries(view.natalPrecedent)){
  const example=view.examples[lane];
  if(!source||!example||![source.a,source.b].some(row=>row.rules.length||row.withheld.length))continue;
  const key=JSON.stringify([example.axis,example.aPosition,example.bPosition,...example.signs]);
  if(!byPair.has(key))byPair.set(key,{axis:example.axis,source,example,lanes:[]});
  byPair.get(key).lanes.push(lane);
 }
 if(!byPair.size)return null;
 const block=node('details',null,'tg-trace');block.dataset.relationshipNatalPrecedent='';
 const copy=(tag,key,cls)=>dateWindowText(tag,l=>relationshipNatalCopy[l][key],cls);
 block.append(copy('summary','title'),copy('p','reading','marker-lens'));
 for(const {axis,source,example,lanes} of byPair.values()){
  const group=node('section',null,'hidden-card');group.dataset.relationshipNatalLanes=lanes.join(' ');
  const laneName=lanes.length===2?'both':lanes[0];
  group.append(dateWindowText('h4',l=>{
   const phrase=relationshipNatalCopy[l][laneName];
   return l==='en'?positionName(axis)+' context for '+phrase:l==='ko'?
    phrase+' '+(axis==='branch'?'지지':'천간')+'의 원국 관계':
    phrase+(axis==='branch'?'地支':'天干')+'と本人の命式との関係';
  }));
  for(const [chart,row] of Object.entries(source)){
   const label=chart.toUpperCase(),part=node('section');part.dataset.relationshipNatalChart=chart;
   part.append(dateWindowText('h5',l=>({en:'Chart '+label,ko:label+' 명식',ja:'命式'+label})[l]+' · '+relationshipNatalSign(row.position,row.sign,axis,l)));
   if(row.rules.length){
    const list=node('ul');
    for(const rule of row.rules){
     const li=node('li');
     li.append(dateWindowText('span',l=>rule.participants.map(x=>relationshipNatalSign(x.position,x.sign,axis,l)).join(' / ')+(l==='ja'?'：':': ')));
     const link=dateWindowText('a',l=>relationshipOverviewRule(rule,l),'theory-link');link.href='natal-interactions.html#'+rule.id;li.append(link);
     const sameLocation=(a,b)=>a.id===b.id&&a.participants.length===b.participants.length&&
      a.participants.every((p,i)=>p.position===b.participants[i].position&&p.sign===b.participants[i].sign);
     const relations=lanes.flatMap(lane=>view.natalPrecedent[lane][chart].rules.filter(other=>sameLocation(rule,other)).map(other=>other.relationToCue));
     if(relations.includes('same-rule-same-signs')){
      li.dataset.relationshipNatalRelation='same-signs';li.append(' · ',copy('span','same'));
     }else if(relations.includes('same-rule-different-signs')){
      li.dataset.relationshipNatalRelation='different-signs';li.append(' · ',copy('span','different'));
     }
     list.append(li);
    }
    part.append(list);
   }else part.append(copy('p',row.withheld.length?'partial':'none','marker-lens'));
   if(row.withheld.length){
    part.append(dateWindowText('p',l=>relationshipNatalCopy[l].unconfirmed+row.withheld.map(p=>l==='en'?positionName(p):relationshipOverviewPosition[l][p]).join(l==='ja'?'、':', ')+(l==='ja'?'。':'.'),'marker-lens'));
    if(births[chart]&&!births[chart].birthTime)part.append(showPossibleNatalLocations(births[chart],{
     axis,position:row.position,sign:row.sign,counterpart:source[chart==='a'?'b':'a'].sign,ruleId:example.id,
    }));
   }
   group.append(part);
  }
  block.append(group);
 }
 const note=node('p',null,'marker-lens');
 const lesson=copy('a','lesson','theory-link');lesson.href='relationship-temperature.html#natal-precedent';note.append(lesson);block.append(note);return block;
}

function showRelationshipPerspectiveSummary(roles){
 const panel=node('details',null,'tg-trace');
 panel.dataset.relationshipPerspectiveSummary='';
 const text=(tag,copy,cls)=>dateWindowText(tag,l=>copy[l],cls);
 panel.append(text('summary',{en:'Ten Gods in both directions',ko:'A와 B, 기준 일간을 바꿔 본 십성',ja:'AとB、日干の基準を変えた通変星'}),
  text('p',{en:'Take each Day Stem in turn as the reference. The other chart’s visible Day Stem and the main hidden stem in its Day Branch are separate sources.',
   ko:'각자의 일간을 기준으로 상대의 일주를 봅니다. 상대의 일간과 일지의 본기는 서로 다른 근거입니다.',
   ja:'それぞれの日干を基準に、相手の日柱を見ます。相手の日干と日支の本気は、別々の根拠です。'},'marker-lens'));
 for(const row of relationshipPerspectiveRoles(roles)){
  const {direction,reference,other,anchor,visible,hidden,comparison}=row;
  const line=node('p',null,'marker-lens');line.dataset.relationshipPerspective=direction;line.dataset.roleSourceComparison=comparison;
  line.append(dateWindowText('strong',l=>{
   const sign=anchor?contextDecadeSign(anchor,'stem',l):null;
   return {en:reference+(sign?' ('+sign+')':'')+' as the reference for '+other+': ',
    ko:reference+(sign?'('+sign+')':'')+'의 일간으로 '+other+' 보기: ',
    ja:reference+(sign?'（'+sign+'）':'')+'の日干から'+other+'を見る：'}[l];
  }));
  const add=(isVisible,role)=>{
   line.append(text('span',isVisible?{en:'Day Stem ',ko:'상대 일간 ',ja:'相手の日干 '}:{
    en:'Day Branch main hidden stem ',ko:'상대 일지 본기 ',ja:'相手の日支の本気 '}));
   const stem=isVisible?row.visibleStem:row.hiddenStem,branch=isVisible?null:row.hiddenBranch;
   if(stem||branch){
    const sign=dateWindowText('span',l=>{
     const target=contextDecadeSign(stem,'stem',l),source=contextDecadeSign(branch,'branch',l);
     if(target&&source)return {en:target+' in '+source,ko:source+'의 '+target,ja:source+'の'+target}[l];
     return target??source;
    });
    if(stem)sign.dataset.perspectiveStem=stem;
    if(branch)sign.dataset.perspectiveBranch=branch;
    line.append(sign,' → ');
   }
   if(!role){line.append(text('span',{en:'not confirmed',ko:'미확정',ja:'未確定'}));return;}
   const link=dateWindowText('a',l=>longSolarRoleName(role,l),'theory-link');
   link.dataset.relationshipPerspectiveRole=role.id;link.href='ten-gods.html#'+role.id;line.append(link);
  };
  add(true,visible);line.append(' · ');add(false,hidden);panel.append(line);
 }
 panel.append(text('p',{en:'Different labels reflect a different reference or source, not a change in compatibility.',
  ko:'기준이나 근거가 달라지면 십성도 달라질 수 있습니다. 궁합의 좋고 나쁨을 뜻하지는 않습니다.',
  ja:'基準や根拠が変われば、通変星も変わることがあります。相性の良し悪しを示すものではありません。'},'marker-lens'));
 return panel;
}

const relationshipOverviewPosition={
 ko:{year:'연주',month:'월주',day:'일주',hour:'시주'},ja:{year:'年柱',month:'月柱',day:'日柱',hour:'時柱'}
};
function relationshipOverviewRule(rule,lang){
 if(lang==='en')return rule.label;
 const table={'stem-combination':['천간합','天干の干合'],'stem-clash':['천간충','天干の冲'],
  'three-wonders-heaven':['천상삼기','天上三奇'],'three-wonders-human':['인중삼기','人中三奇'],
  'three-wonders-earth':['지하삼기','地下三奇'],'punishment-trio':['삼형','三刑']};
 return (table[rule.id]??branchOverlapRules[rule.label])?.[lang==='ko'?0:1]??rule.label;
}
const overviewConnectionCopy={
 en:['The two examples come from the same pair of branches or stems. One does not cancel the other.','The same two pillars suggest different questions in their stems and branches.','The two examples come from different chart positions. Keep those situations separate.','Use this as a way to think about the relationship, not as a description of either person.'],
 ko:['두 예시는 같은 천간 또는 지지의 조합에서 나왔습니다. 어느 한쪽이 다른 쪽을 없애지는 않습니다.','같은 두 기둥이라도 천간과 지지에서 살펴볼 질문이 다릅니다.','두 예시는 명식의 서로 다른 자리에서 나왔습니다. 각각의 상황을 나누어 보세요.','두 사람을 단정하는 설명이 아니라, 관계를 돌아볼 질문으로 읽어주세요.'],
 ja:['二つの例は、同じ天干または地支の組み合わせから出ています。片方がもう片方を打ち消すわけではありません。','同じ二つの柱でも、天干と地支では考える問いが異なります。','二つの例は命式の異なる位置から出ています。それぞれの場面を分けて考えましょう。','どちらかの人物像を決めつけず、関係を考えるための問いとしてお読みください。'],
};
function showRelationshipReading(view,temperature,births,roles){
 const block=node('section',null,'relationship-reading');block.id='relationship-reading';
 const {examples,scope,context,contextPrompt,connection}=view;
 const both=examples.warmth&&examples.adjustment;
 const firstLook=dateWindowText('h2',l=>({en:'Relationship at a glance',ko:'한눈에 보는 궁합',ja:'相性の概要'})[l]);
 firstLook.dataset.relationshipFirstLook='';
 block.append(firstLook);
 const why=dateWindowText('p',l=>overviewConnectionCopy[l][connection==='same-axis'?0:connection==='same-position-pair'?1:both?2:3]);
 why.dataset.relationshipOverviewCopy='reason';
 const labels={mixed:'Mixed cues', 'warm-cues':'Warmth cues', 'adjustment-cues':'Adjustment cues',
  quiet:'No supported cues',unresolved:'Still open'};
 const tone=node('p',null,'marker-lens');
 tone.dataset.relationshipOverviewTemperature=temperature.tone;
 tone.append(node('strong','Relationship temperature: '+labels[temperature.tone]+'.'),
  temperature.complete?' Based on the checked rules, not a compatibility grade.':
   ' '+temperature.known+' of '+temperature.total+' sign checks resolved. Unchecked is not a negative result.');
 block.append(tone,why);
 const cards=node('div',null,'relationship-reading-cards');
 for(const [lane,label,empty] of [['warmth','Where cooperation may come easier','No cooperation cue in the confirmed checks.'],
     ['adjustment','Where to leave room for adjustment','No adjustment cue in the confirmed checks.']]){
  const item=examples[lane],card=node('section');card.dataset.relationshipReadingLane=lane;
  const prompt=dateWindowText('p',l=>item?relationshipOverviewCue(l,item):({
   en:empty,ko:lane==='warmth'?'확인된 범위에서 협력의 단서는 찾지 못했습니다.':'확인된 범위에서 조율이 필요한 단서는 찾지 못했습니다.',
   ja:lane==='warmth'?'確認できた範囲では協力の手がかりは見つかりませんでした。':'確認できた範囲では調整の手がかりは見つかりませんでした。'
  })[l]);
  prompt.dataset.relationshipOverviewCopy=lane;
  card.append(dateWindowText('h3',l=>l==='en'?label:l==='ko'?
   (lane==='warmth'?'함께하기 수월한 지점':'서로 조율해 볼 지점'):
   (lane==='warmth'?'協力しやすいところ':'すり合わせたいところ')),prompt);
  if(item){
   const basis=node('p',null,'marker-lens');
   basis.append(dateWindowText('span',l=>relationshipOverviewRule(item,l)+' · '+item.signs.map(s=>branchOverlapGlyph(s,l,item.axis==='branch')).join(' / ')),
    ' · ',relationshipPairLink(item.aPosition,item.bPosition));card.append(basis);
   const companions=view.companionRules[lane];
   if(companions.length){
    const note=node('p',null,'marker-lens');note.append(dateWindowText('span',l=>({en:'Also at this same position: ',ko:'같은 위치에서 확인한 규칙: ',ja:'同じ位置で確認した規則：'})[l]));
    for(const [i,rule] of companions.entries()){
     if(i)note.append('; ');
     const link=dateWindowText('a',l=>relationshipOverviewRule(rule,l),'theory-link');link.href='natal-interactions.html#'+rule.id;note.append(link);
    }
    note.append('.');card.append(note);
   }
  }
  cards.append(card);
 }
 const count=dateWindowText('p',l=>({
  en:scope.withheld?scope.withheld+' of '+scope.total+' comparisons are withheld. Other cues may appear when birth-time information is available.':'All '+scope.total+' position checks were available. The examples are not rankings, probabilities or a compatibility grade.',
  ko:scope.withheld?'전체 '+scope.total+'건 중 '+scope.withheld+'건은 확인하지 못했습니다. 출생 시각을 알면 더 살펴볼 근거가 생길 수 있습니다.':'명식의 자리별 비교 '+scope.total+'건을 모두 확인했습니다. 위 예시는 순위나 확률, 궁합 등급이 아닙니다.',
  ja:scope.withheld?'全'+scope.total+'件のうち'+scope.withheld+'件は確認できませんでした。出生時刻が分かれば、別の手がかりを確かめられる場合があります。':'命式の位置ごとの比較'+scope.total+'件はすべて確認できました。上の例は順位や確率、相性の等級を示すものではありません。'
 })[l],'marker-lens');count.dataset.relationshipOverviewCopy='scope';
 block.append(cards,count);
 const prompt=node('aside',null,'relationship-reading-prompt');prompt.dataset.relationshipPromptBasis=contextPrompt.basis;
 const question=dateWindowText('p',l=>relationshipOverviewContext(l,context,contextPrompt).question);
 question.dataset.relationshipOverviewCopy='question';
 prompt.append(dateWindowText('h3',l=>{
  const name=relationshipOverviewContext(l,context,contextPrompt).label;
  return l==='en'?name+': one question to ask':l==='ko'?name+'에서 생각해 볼 질문':name+'で考えたい問い';
 }),question);
 const precedent=showNatalRelationshipPrecedent(view,births);if(precedent)block.append(precedent);
 block.append(prompt,showRelationshipPerspectiveSummary(roles));return block;
}

function showRelationshipDaeunBoundaries(view,zone,axis){
 if(!view||(!view.events.length&&!view.concurrent?.length&&!Object.values(view.sides).some(side=>side.status==='multiple-periods-between')))return null;
 const panel=node('details',null,'tg-trace');panel.dataset.relationshipDaeunBoundaries='';
 const held=!view.events.length&&view.concurrent?.length===1;
 panel.append(resultNative('summary',{
  en:held?'Which modeled decades stayed active?':'When did each modeled decade change?',
  ko:held?'두 명식에서 유지된 대운':'두 명식의 대운이 바뀐 시점',
  ja:held?'両命式で継続した大運':'両命式の大運が切り替わった時点',
 }),
  node('p','These are calendar boundaries for each birth chart. They are not dates of predicted relationship events.','marker-lens'));
 const formatter=new Intl.DateTimeFormat('en-GB',{timeZone:zone,day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit',hourCycle:'h23',timeZoneName:'shortOffset'});
 const who=person=>person==='a'?'Chart A':'Chart B';
 if(view.events.length){
  const list=node('ol');
  for(const event of view.events){
   const entry=node('li');entry.dataset.relationshipDaeunBoundary='';
   const time=dateWindowText('time',l=>l==='en'?formatter.format(new Date(event.utc)):calendarNoonClock(event.utc,zone,l));time.dateTime=event.utc;
   entry.append(time);
   for(const change of event.changes){
    const text=change.kind==='entered-coverage'?'first modeled decade begins: '+change.later:
     change.kind==='left-coverage'?'modeled sequence ends after '+change.earlier:
     change.earlier+' to '+change.later;
    const line=dateWindowText('p',l=>{
     if(l==='en')return who(change.person)+': '+text+'.';
     const message=change.kind==='entered-coverage'?(l==='ko'?'첫 대운 시작: ':'最初の大運が始まる：')+untimedPillarText(change.later,l):
      change.kind==='left-coverage'?(l==='ko'?'계산한 대운 범위 종료: ':'算出した大運の範囲が終了：')+untimedPillarText(change.earlier,l):
      resultTimingArrow(change.earlier,change.later,l);
     return resultPerson(change.person,l)+': '+message+(l==='ja'?'。':'.');
    },'marker-lens');
    line.dataset.relationshipDaeunBoundaryKind=change.kind;entry.append(line);
   }
   list.append(entry);
  }
  panel.append(list);
 }
 for(const [person,side] of Object.entries(view.sides)){
  const texts={
   'verified-sequence-between':{en:side.orderSpan+' transitions verified within the same modeled sequence.',ko:'같은 대운 순서 안에서 '+side.orderSpan+'번의 전환을 확인했습니다.',ja:'同じ大運の並びで'+side.orderSpan+'回の切り替えを確認しました。'},
   'multiple-periods-between':{en:side.orderSpan+' decade transitions separate these endpoints; the full sequence could not be verified.',ko:'두 시점 사이에 대운이 '+side.orderSpan+'번 바뀝니다. 중간의 모든 구간은 확인하지 못했습니다.',ja:'二つの時点の間に大運が'+side.orderSpan+'回変わります。途中のすべての区間は未確認です。'},
   withheld:{en:'a boundary cannot be confirmed from these two observations.',ko:'두 관측만으로는 전환 시점을 확정할 수 없습니다.',ja:'二つの観測だけでは切り替え時点を特定できません。'},
  };
  if(texts[side.status])panel.append(dateWindowText('p',l=>resultPerson(person,l)+': '+texts[side.status][l],'marker-lens'));
 }
 if(view.concurrent?.length){
  const overlap=node('details',null,'tg-trace');overlap.dataset.relationshipDaeunOverlap='';
  overlap.append(node('summary','Which two decades were active together?'),
   node('p','Each row starts at the first date or a verified boundary. It ends just before the next boundary or the later observation.','marker-lens'));
  if(view.concurrentCoverage?.status==='partial-modeled-coverage'){
   const notice=node('p','Only the time when both charts have an active modeled decade is shown. An observation can start before one chart’s first decade or finish after its last decade. The rest of the comparison is not given a pair.','marker-lens');
   notice.dataset.relationshipDaeunOverlapCoverage='partial';overlap.append(notice);
  }
  const list=node('ol');
  const cueStatus={'same-sign-and-rule':'The same signs and rule recur.',
   'same-rule-different-sign':'The selected rule recurs with a different sign.',
   'different-rule':'A different rule appears: ',
   'no-supported-match':'No checked structural rule matches.'};
  if(view.concurrent.every(span=>span.cueEvidence))overlap.append(node('p',
   'Each comparison uses one person’s own birth sign and active decade. These are observations about the selected rule, not a new reading of the relationship.','marker-lens'));
  if(view.exactCueElapsed){
   const trace=node('details',null,'tg-trace');trace.dataset.relationshipExactCueElapsed='';
   trace.append(node('summary','How long did the exact pairing recur?'),
    node('p','Only time when both modeled decades were active is counted. Returning with a different sign does not count as an exact repeat.','marker-lens'));
   const dur=ms=>{
    if(!ms)return '0 days';
    const parts=[];
    for(const [size,unit] of [[86400000,'day'],[3600000,'hour'],[60000,'minute']]){
     const n=Math.floor(ms/size);ms%=size;
     if(n)parts.push(n+' '+unit+(n===1?'':'s'));
    }
    if(ms)parts.push(new Intl.NumberFormat('en-GB',{maximumFractionDigits:3}).format(ms/1000)+' s');
    return parts.join(', ');
   };
   const times=node('dl');
   for(const [key,label] of [['both','Both charts'],['aOnly','Chart A only'],['bOnly','Chart B only'],['neither','No exact repeat on either chart']]){
    const ms=view.exactCueElapsed.buckets[key],value=dateWindowText('dd',l=>l==='en'?dur(ms):resultElapsed(ms,l));
    value.dataset.relationshipExactCueBucket=key;value.dataset.elapsedMs=String(ms);
    times.append(node('dt',label),value);
   }
   trace.append(times);overlap.append(trace);
  }
  const clock=(utc)=>{const label=dateWindowText('span',l=>l==='en'?formatter.format(new Date(utc)):calendarNoonClock(utc,zone,l));label.dataset.utc=utc;label.title=utc;return label;};
  for(const span of view.concurrent){
   const row=node('li');row.dataset.relationshipDaeunOverlapSpan='';row.dataset.elapsedMs=String(span.elapsedMs);
   row.append(clock(span.startUtc),resultNative('span',{en:' to ',ko:' ~ ',ja:' ～ '}),clock(span.endExclusiveUtc));
   const {a,b}=span.periods;
   row.append(dateWindowText('p',l=>l==='en'?'Chart A: decade '+a.order+' ('+a.pillar+'); Chart B: decade '+b.order+' ('+b.pillar+').':resultPerson('a',l)+': '+resultDecadeCandidate({...a,status:'active'},l)+' · '+resultPerson('b',l)+': '+resultDecadeCandidate({...b,status:'active'},l),'marker-lens'));
   if(span.cueEvidence)for(const [person,entry] of Object.entries(span.cueEvidence)){
    const phrase=cueStatus[entry.status];
    if(!phrase)continue;
    const states={en:cueStatus,ko:{'same-sign-and-rule':'같은 글자와 같은 규칙이 나타납니다.','same-rule-different-sign':'다른 글자에서 같은 규칙이 나타납니다.','different-rule':'다른 규칙: ','no-supported-match':'확인한 범위에 해당 규칙이 없습니다.'},ja:{'same-sign-and-rule':'同じ文字に同じ規則が現れます。','same-rule-different-sign':'異なる文字に同じ規則が現れます。','different-rule':'別の規則：','no-supported-match':'確認した範囲に該当する規則はありません。'}};
    const line=dateWindowText('p',l=>resultPerson(person,l)+' / '+resultSign(entry.natal,axis,l)+(l==='en'?' with ':' / ')+resultSign(entry.observed,axis,l)+': '+states[l][entry.status]+
     (entry.status==='different-rule'?entry.rules.map(rule=>resultRule(rule.label,l)).join(', ')+(l==='ja'?'。':'.'):''),'marker-lens');
    line.dataset.relationshipDaeunCueSide=person;line.dataset.relationshipDaeunCueStatus=entry.status;line.dataset.natalAxis=axis;
    row.append(line);
   }
   list.append(row);
  }
  overlap.append(list);panel.append(overlap);
 }
 const guide=resultNative('a',{en:held?'See how to read an unchanged interval':'See an example with two different decade dates',ko:held?'대운이 그대로인 구간의 예시':'대운 전환일이 다른 예시',ja:held?'大運が変わらない区間の例':'大運の切り替え日が異なる例'},'theory-link');
 guide.href='relationship-temperature.html#'+(held?'same-shared-decades':'separate-decade-boundaries');
 panel.append(guide);return panel;
}

function showExactRelationshipScaleAlignment(view){
 if(!view||![view.before,view.after].some(x=>x.checked==='same-period-level'||x.checked==='different-checked-levels'))return null;
 const details=node('details',null,'tg-trace');
 details.dataset.exactRelationshipScaleAlignment='';
 details.append(node('summary','Do the exact matches fall in the same period?'));
 const descriptions={
  'same-period-level':'Both charts have an exact match at the same level. Two Daeun matches can still come from different individual decades.',
  'different-checked-levels':'Both charts have an exact match, but in different checked periods.',
  'one-side-in-checked-periods':'An exact match appears for one chart in the checked periods.',
  'neither-side-in-checked-periods':'No exact match appears in the checked periods.',
 };
 for(const [side,label] of [['before','First observation'],['after','Later observation']]){
  const viewSide=view[side];
  const block=node('section');block.dataset.exactRelationshipScaleSide=side;block.dataset.exactRelationshipScaleStatus=viewSide.checked;
  const texts={en:descriptions,ko:{'same-period-level':'두 명식에서 같은 종류의 운에 일치가 있습니다. 두 사람의 대운 구간 자체는 다를 수 있습니다.','different-checked-levels':'두 명식 모두 일치하지만, 일치가 나타난 운은 서로 다릅니다.','one-side-in-checked-periods':'확인한 운에서는 한 명식에만 일치가 있습니다.','neither-side-in-checked-periods':'확인한 운에는 일치가 없습니다.'},ja:{'same-period-level':'両命式で同じ種類の運に一致があります。二人の大運の区間そのものは異なる場合があります。','different-checked-levels':'両命式に一致がありますが、一致した運は異なります。','one-side-in-checked-periods':'確認した運では一方の命式だけに一致があります。','neither-side-in-checked-periods':'確認した運に一致はありません。'}};
  block.append(resultNative('h5',{en:label,ko:side==='before'?'첫 관측':'두 번째 관측',ja:side==='before'?'最初の観測':'後の観測'}),
   dateWindowText('p',l=>texts[l][viewSide.checked],'marker-lens'));
  const list=node('ul');
  for(const [key,chartLabel] of [['a','Chart A'],['b','Chart B']]){
   const {levels,missing}=viewSide[key];
   const matched=levels.length?'exact match in '+levels.map(level=>timingLabels[level]).join(', '):'no exact match in checked periods';
   const tail=missing.length?'; not checked: '+missing.map(level=>timingLabels[level]).join(', '):'';
   list.append(dateWindowText('li',l=>{
    if(l==='en')return chartLabel+': '+matched+tail+'.';
    const checked=levels.length?({ko:'일치한 운: ',ja:'一致した運：'})[l]+resultLevels(levels,l):
     ({ko:'확인한 운에서 일치 없음',ja:'確認した運に一致なし'})[l];
    return resultPerson(key,l)+': '+checked+(missing.length?({ko:' · 미확인: ',ja:'・未確認：'})[l]+resultLevels(missing,l):'')+(l==='ja'?'。':'.');
   }));
  }
  block.append(list);details.append(block);
 }
 const guide=node('a','See why the period matters','theory-link');
 guide.href='relationship-temperature.html#paired-exact-period-levels';
 details.append(guide);
 return details;
}

function showRepeatedRelationshipTimingCues(view,axis){
 if(!view)return null;
 const scales=groups=>groups.some(group=>group.levels.length>1);
 const labels={a:'Chart A',b:'Chart B'};
 const people=Object.keys(labels).filter(person=>['before','after'].some(side=>{
  const entry=view[side][person];
  return scales(entry.exact)||scales(entry.alternateSign);
 }));
 if(!people.length)return null;
 const panel=node('details',null,'tg-trace');panel.dataset.repeatedRelationshipTimingCues='';
 panel.append(node('summary','Which signs repeat across timing periods?'),
  node('p','One sign can repeat at several scales for the same person. These are repeated appearances of the same sign, not separate votes about the relationship.','marker-lens'));
 for(const person of people){
  const block=node('div');block.dataset.repeatedRelationshipPerson=person;
  block.append(node('h5',labels[person]));
  for(const side of ['before','after']){
   const row=view[side][person];
   const list=node('ul');list.dataset.repeatedRelationshipSide=side;
   const groups=[...row.exact,...row.alternateSign];
   for(const item of groups){
list.append(dateWindowText('li',l=>{
     const exact=item.match==='same-sign-and-rule',levels=item.levels.map(level=>nativeTimingLevel[l][level]).join(', ');
     const sign=resultSign(item.observed,axis,l);
     const kind=exact?{en:'Exact sign and rule',ko:'같은 글자와 같은 규칙',ja:'同じ文字・同じ規則'}[l]:
      {en:'Same rule, different sign',ko:'규칙은 같고 글자는 다름',ja:'同じ規則・別の文字'}[l];
     return l==='en'?sign+': '+kind+' in '+levels+'.':sign+': '+levels+' — '+kind;
    }));
   }
   if(row.withheld.length||row.notRequested.length){
    list.append(dateWindowText('li',l=>({en:'Not checked: ',ko:'확인하지 않은 운: ',ja:'未確認の運：'})[l]+[...row.withheld,...row.notRequested].map(level=>nativeTimingLevel[l][level]).join(', ')+'.'));
   }
   if(!groups.length)list.append(resultNative('li',{en:'No instance of this rule in the checked periods.',ko:'확인한 운에서는 이 규칙이 성립하지 않았습니다.',ja:'確認した運には、この規則に該当するものがありません。'}));
   block.append(dateWindowText('p',l=>toolResultCopy[l][side==='before'?'first':'later'],'marker-lens'),list);
  }
  panel.append(block);
 }
 return panel;
}

function appendRelationshipRoleChange(row,change){
 if(!['same-ten-god','same-phase-direction','different-phase-direction'].includes(change.status))return;
 const roleLink=id=>{
  const name=id.split('-').map(word=>word[0].toUpperCase()+word.slice(1)).join(' ');
  const link=dateWindowText('a',l=>resultRole(name,l),'theory-link');link.href='ten-gods.html#'+id;
  return link;
 };
 const line=node('span');line.dataset.relationshipRoleChange=change.status;
 line.append(dateWindowText('span',l=>' '+(l==='en'?(change.before.slot==='visible'?'Visible stem':'Principal hidden stem'):resultRoleSlot(change.before.slot,l))+': '));
 if(change.status==='same-ten-god'){
  line.append(roleLink(change.before.observedRole),resultNative('span',{en:' on both dates.',ko:' · 두 날짜 모두 같음',ja:'・両日で同じ'}));
 }else{
  const same=change.status==='same-phase-direction';
  line.append(roleLink(change.before.observedRole),resultNative('span',{en:' to ',ko:' → ',ja:' → '}),roleLink(change.after.observedRole),
   resultNative('span',{en:same?' (same Five-Phase direction).':' (different Five-Phase direction).',ko:same?' (같은 오행 관계)':' (다른 오행 관계)',ja:same?'（同じ五行の関係）':'（異なる五行の関係）'}));
 }
 row.append(line);
}

function showJointRelationshipRoleChange(view){
 const pairLabels={
  'same-role-same-basis':'Same role and same stem basis',
  'same-role-different-basis':'Same role, different stem bases',
  'same-relation-different-role':'Same Five-Phase relation, different Ten Gods',
  'different-relation':'Different Five-Phase relations',
  withheld:'One or both roles are not available',
 };
 const changeLabels={
  'pair-relation-changed':'The relationship between the two roles changes.',
  'same-pair-relation-new-evidence':'The comparison keeps the same kind of match, but the stem or role evidence changes.',
  'same-pair-relation-and-evidence':'The two roles and their stem evidence stay the same.',
  withheld:'The pair comparison is incomplete. The available evidence stays visible.',
 };
 const panel=node('details',null,'tg-trace');panel.dataset.jointRelationshipRoleChange=view.status;
 const states={en:changeLabels,
  ko:{'pair-relation-changed':'두 십성의 관계가 달라집니다.','same-pair-relation-new-evidence':'관계의 종류는 같지만 십성이나 근거 글자가 달라집니다.','same-pair-relation-and-evidence':'두 십성과 근거 글자가 모두 같습니다.',withheld:'확인하지 못한 항목이 있어 확인한 근거만 표시합니다.'},
  ja:{'pair-relation-changed':'二つの通変星の関係が変わります。','same-pair-relation-new-evidence':'関係の種類は同じですが、通変星か根拠の文字が変わります。','same-pair-relation-and-evidence':'二つの通変星と根拠の文字は同じです。',withheld:'未確認の項目があるため、確認できた根拠を表示します。'}};
 panel.append(node('summary','Compare both roles across the dates'),dateWindowText('p',l=>states[l][view.status],'marker-lens'));
 const byChart=view.sideEvidence;
 if(byChart&&(byChart.a!==byChart.b||byChart.a==='changed')){
  const split=node('ul');split.dataset.relationshipRoleEvidenceByChart='';
  const copy={
   en:{changed:'the stem or Ten God differs between observations',unchanged:'the stem and Ten God are the same at both observations',unconfirmed:'the evidence could not be compared at both observations'},
   ko:{changed:'두 시점에서 근거 글자 또는 십성이 달라졌습니다.',unchanged:'두 시점에서 근거 글자와 십성이 같습니다.',unconfirmed:'두 시점의 근거를 모두 확인하지 못했습니다.'},
   ja:{changed:'二つの観測時点で根拠の文字または通変星が異なります。',unchanged:'二つの観測時点で根拠の文字と通変星が同じです。',unconfirmed:'両方の観測時点で根拠を確認できませんでした。'},
  };
  for(const person of ['a','b']){
   const state=byChart[person];
   const item=dateWindowText('li',l=>resultPerson(person,l)+(l==='ja'?'：':': ')+copy[l][state]+(l==='en'?'.':''));
   item.dataset.relationshipRoleEvidenceChart=person;item.dataset.evidenceState=state;
   split.append(item);
  }
  panel.append(split);
 }
 for(const [side,label] of [['before','First observation'],['after','Later observation']]){
  const comparison=view[side],group=node('section');group.dataset.jointRoleDate=side;
  group.append(dateWindowText('h5',l=>{
   const states={en:pairLabels,ko:{'same-role-same-basis':'십성과 근거 글자가 같음','same-role-different-basis':'십성은 같고 근거 글자는 다름','same-relation-different-role':'오행 관계는 같고 십성은 다름','different-relation':'오행 관계가 다름',withheld:'한쪽 또는 양쪽 십성 미확인'},
    ja:{'same-role-same-basis':'通変星と根拠の文字が同じ','same-role-different-basis':'通変星は同じで根拠の文字は別','same-relation-different-role':'五行の関係は同じで通変星は別','different-relation':'五行の関係が異なる',withheld:'一方または両方の通変星が未確認'}};
   const time=l==='en'?label:l==='ko'?(side==='before'?'첫 관측':'두 번째 관측'):(side==='before'?'最初の観測':'後の観測');
   return time+': '+states[l][comparison.status];
  }));
  const list=node('ul');
  for(const person of ['a','b']){
   const line=node('li');line.dataset.jointRolePerson=person;
   appendRelationshipObservationRole(line,person,comparison[person]);list.append(line);
  }
  group.append(list);panel.append(group);
 }
 const link=node('a','See a worked example across two dates','theory-link');
 link.href='relationship-temperature.html#two-date-pair-bases';panel.append(link);
 return panel;
}

function showRelationshipOneDecade(view,zone){
 if(!view?.spans?.length)return null;
 const panel=node('details',null,'tg-trace');panel.dataset.relationshipOneDecade='';
 panel.append(node('summary','What does one checked decade add?'),
  node('p','The year, month and day were checked for both charts. A decade is included only where that chart has a verified active period. An unchecked decade cannot rule out a match.','marker-lens'));
 const display=ms=>{
  const hours=Math.floor(ms/3600000),minutes=Math.floor((ms%3600000)/60000),seconds=(ms%60000)/1000;
  const items=[hours?hours+' h':'',minutes?minutes+' min':'',seconds?new Intl.NumberFormat('en-GB',{maximumFractionDigits:3}).format(seconds)+' s':''];
  return items.filter(Boolean).join(' ')||'0 s';
 };
 const labels={confirmed:'Exact repeat confirmed on both charts',ruledOut:'Exact repeat ruled out on at least one chart',unresolved:'Exact repeat remains unresolved'};
 const names={en:labels,ko:{confirmed:'두 명식 모두 같은 조합 확인',ruledOut:'적어도 한 명식에 같은 조합 없음',unresolved:'같은 조합이 있는지 미확정'},ja:{confirmed:'両命式で同じ組み合わせを確認',ruledOut:'少なくとも一方に同じ組み合わせなし',unresolved:'同じ組み合わせの有無は未確定'}};
 const totals=node('ul');
 for(const key of Object.keys(labels)){
  const item=dateWindowText('li',l=>names[l][key]+': '+(l==='en'?display(view.totals[key]):resultElapsed(view.totals[key],l)));item.dataset.oneDecadeBucket=key;
  item.dataset.elapsedMs=String(view.totals[key]);totals.append(item);
 }
 panel.append(totals);
 const fmt=new Intl.DateTimeFormat('en-GB',{timeZone:zone,day:'numeric',month:'short',year:'numeric',
  hour:'2-digit',minute:'2-digit',second:'2-digit',fractionalSecondDigits:3,hourCycle:'h23',timeZoneName:'shortOffset'});
 const stamp=utc=>{const value=dateWindowText('time',l=>l==='en'?fmt.format(new Date(utc)):calendarNoonClock(utc,zone,l));value.dateTime=utc;return value;};
 const spans=node('ol');
 for(const row of view.spans){
  const item=node('li');item.dataset.oneDecadeSpan=row.status;
  item.append(stamp(row.startUtc),resultNative('span',{en:' to before ',ko:' ~ 종료 미포함 ',ja:' ～ 終了を含まない '}),stamp(row.endExclusiveUtc),dateWindowText('p',l=>names[l][row.status]+(l==='ja'?'。':'.'),'marker-lens'));
  for(const [p,name] of [['a','Chart A'],['b','Chart B']]){
   const {decade,sources}=row.byPerson[p];
const line=dateWindowText('p',l=>{
    if(l==='en')return name+': '+(sources.length?sources.map(period=>timingLabels[period]).join(', ')+' matched. ':'No exact repeat in the checked periods. ')+(decade==='checked'?'Daeun checked.':'Daeun not verified.');
    const found=sources.length?(l==='ko'?'일치한 운: ':'一致した運：')+resultLevels(sources,l):(l==='ko'?'확인한 운에 같은 조합 없음':'確認した運に同じ組み合わせなし');
    const checked=(decade==='checked'?{ko:'대운 확인',ja:'大運は確認済み'}:{ko:'대운 미확인',ja:'大運は未確認'})[l];
    return resultPerson(p,l)+': '+found+' · '+checked;
   },'marker-lens');
   line.dataset.oneDecadePerson=p;line.dataset.decadeCoverage=decade;item.append(line);
  }
  spans.append(item);
 }
 const example=node('a','See a worked example with one checked decade','theory-link');
 example.href='relationship-temperature.html#one-verified-relationship-decade';
 panel.append(spans,example);return panel;
}

const nativePanelLanguage=new WeakMap();
document.addEventListener('jeong:site-language',event=>{
 const language=relationshipScaleLocale(event.detail?.language);
 for(const panel of document.querySelectorAll('[data-native-panel-language]'))nativePanelLanguage.get(panel)?.(language);
});
function bindNativePanelLanguage(panel,update){
 panel.dataset.nativePanelLanguage='';
 nativePanelLanguage.set(panel,update);
}
function showRelationshipOneDecadeSolar(view,zone){
 const daily=view?.scope==='staggered-decades-with-solar-and-daily-periods';
 const staggered=daily||view?.scope==='staggered-decades-with-solar-periods';
 if((!staggered&&view?.scope!=='one-decade-with-solar-periods')||!view.spans.length)return null;
 const panel=node('details',null,'tg-trace');
 if(daily)panel.dataset.relationshipStaggeredDecadeDaily='';
 else if(staggered)panel.dataset.relationshipStaggeredDecadeSolar='';else panel.dataset.relationshipOneDecadeSolar='';
 const practice=node('a',null,'theory-link');practice.href=daily?'relationship-temperature.html#different-decade-starts-short':staggered?'relationship-temperature.html#different-decade-starts':'relationship.html?example=relationship-one-decade-long#relationship-panel';
 practice.target='_blank';practice.rel='noopener';
 const title=node('summary'),scope=node('p',null,'marker-lens'),label=node('label'),caption=node('span'),select=node('select');
 const result=node('div');result.setAttribute('aria-live','polite');
 let locale='en';try{locale=relationshipScaleLocale(localStorage.getItem(RELATIONSHIP_SCALE_LOCALE_KEY));}catch{}
 for(const [i,id] of RELATIONSHIP_SCALE_LOCALES.entries()){
  const option=node('option',['English','한국어','日本語'][i]);option.value=id;option.lang=id;select.append(option);
 }
 const render=()=>{
  const base=relationshipOneDecadeSolarCopy[locale];
  const copy=daily?{...base,...relationshipStaggeredDecadeDailyCopy[locale]}:staggered?{...base,...relationshipStaggeredDecadeSolarCopy[locale]}:base;
  title.textContent=copy.title;scope.textContent=copy.scope;caption.textContent=copy.language;practice.textContent=staggered?copy.returnToLesson:copy.practice;select.value=locale;panel.lang=locale;
  result.replaceChildren();
  const totals=node('ul'),intervals=node('ol');
  for(const [id,ms] of Object.entries(view.totals)){
   const line=node('li',copy[id]+': '+(relationshipScaleDuration(ms,locale)||'0'));
   line.dataset.oneDecadeBucket=id;line.dataset.elapsedMs=String(ms);totals.append(line);
  }
  const fmt=new Intl.DateTimeFormat(locale,{timeZone:zone,year:'numeric',month:'short',day:'numeric',hour:'2-digit',minute:'2-digit',second:'2-digit',fractionalSecondDigits:3,hourCycle:'h23',timeZoneName:'shortOffset'});
  const stamp=utc=>{const x=node('time',fmt.format(new Date(utc)));x.dateTime=utc;return x;};
  for(const row of view.spans){
   const item=node('li');item.dataset.oneDecadeSpan=row.status;item.dataset.elapsedMs=String(row.elapsedMs);
   item.append(stamp(row.startUtc),copy.toBefore,stamp(row.endExclusiveUtc),node('p',copy[row.status],'marker-lens'));
   for(const p of ['a','b']){
    const {decade,sources}=row.byPerson[p];
    const what=sources.length?copy.matched.replace('{periods}',sources.map(level=>copy[level]).join(', ')):copy.none;
    const line=node('p',copy[p]+': '+what+' · '+copy[decade],'marker-lens');
    line.dataset.oneDecadePerson=p;line.dataset.decadeCoverage=decade;item.append(line);
   }
   intervals.append(item);
  }
  result.append(totals,intervals);
 };
 select.addEventListener('change',()=>{
  locale=relationshipScaleLocale(select.value);
  try{localStorage.setItem(RELATIONSHIP_SCALE_LOCALE_KEY,locale);}catch{}
  render();
 });
 label.append(caption,' ',select);
 panel.append(title,scope,label,result,practice);
 bindNativePanelLanguage(panel,next=>{locale=next;render();});render();return panel;
}

function showRelationshipJointPeriods(view,zone,includeDaily=false){
 if(view?.status!=='checked')return null;
 const panel=node('details',null,'tg-trace');panel.dataset.relationshipJointPeriods='';
 const withoutDaeun=view.scope==='without-daeun',dayOnly=view.scope==='ilun-only';
 panel.dataset.relationshipJointScale=dayOnly?'ilun-only':withoutDaeun?'solar-daily':includeDaily?'four-periods':'three-periods';
 const levels=dayOnly?['ilun']:withoutDaeun?['seun','wolun','ilun']:includeDaily?['daeun','seun','wolun','ilun']:['daeun','seun','wolun'];
 panel.append(dateWindowText('summary',l=>({en:dayOnly?'When did the exact pair recur in the daily period?':withoutDaeun?'When did the exact pair recur across year, month and day?':includeDaily?'When did the exact pair recur across decade, year, month and day?':'When did the exact pair recur across decade, year and month?',
  ko:resultLevels(levels,l)+'에서 같은 조합이 나타난 구간',ja:resultLevels(levels,l)+'で同じ組み合わせが現れた区間'})[l]),
  node('p','Only time checked on both charts is included. If two periods support the pair at the same time, that time counts once. A different sign with the same rule does not count.','marker-lens'));
 if(dayOnly)panel.append(dateWindowText('p',l=>({
  en:'Only the daily period could be verified here. The annual and monthly interval is outside the supported range. No decade evidence is counted in these totals.',
  ko:'이 구간은 일운만 확인할 수 있습니다. 세운·월운은 지원하는 범위를 벗어나며, 아래 시간에는 대운도 포함하지 않습니다.',
  ja:'この区間では日運だけを確認できました。年運・月運は対応範囲外で、以下の集計には大運も含めません。',
 })[l],'marker-lens'));
 if(withoutDaeun)panel.append(node('p','Daeun is not included for either chart in this comparison. A match not shown here could still occur in a decade.','marker-lens'));
 const duration=elapsed=>{
  const parts=[];
  for(const [size,unit] of [[86400000,'d'],[3600000,'h'],[60000,'min']]){
   const n=Math.floor(elapsed/size);elapsed%=size;if(n)parts.push(n+' '+unit);
  }
  if(elapsed)parts.push(new Intl.NumberFormat('en-GB',{maximumFractionDigits:3}).format(elapsed/1000)+' s');
  return parts.join(' ')||'0 s';
 };
 if(view.uncheckedMs){
  const note=dateWindowText('p',l=>({en:'Outside shared coverage: '+duration(view.uncheckedMs)+'. This time is not counted under either chart.',ko:'두 명식을 함께 확인하지 못한 시간: '+resultElapsed(view.uncheckedMs,l)+'. 어느 명식의 일치 시간에도 포함하지 않습니다.',ja:'両命式を確認できなかった時間：'+resultElapsed(view.uncheckedMs,l)+'。どちらの一致時間にも含めません。'})[l],'marker-lens');
  note.dataset.relationshipJointUnchecked=String(view.uncheckedMs);panel.append(note);
 }
 const labels={both:'Both charts',aOnly:'Chart A only',bOnly:'Chart B only',
  neither:dayOnly?'No exact repeat in the daily period':withoutDaeun?'No exact repeat in the checked periods':'No exact repeat on either chart'};
 const names={en:labels,ko:{both:'양쪽 명식',aOnly:'A 명식만',bOnly:'B 명식만',neither:'확인 범위에서 같은 조합 없음'},
  ja:{both:'両方の命式',aOnly:'命式 A のみ',bOnly:'命式 B のみ',neither:'確認範囲に同じ組み合わせなし'}};
 const elapsed=(ms,l)=>l==='en'?duration(ms):relationshipScaleDuration(ms,l)||(l==='ko'?'0초':'0秒');
 const totals=node('ul');
 for(const key of Object.keys(labels)){
  const ms=view.buckets[key],row=dateWindowText('li',l=>names[l][key]+': '+elapsed(ms,l));
  row.dataset.relationshipJointBucket=key;row.dataset.elapsedMs=String(ms);totals.append(row);
 }
 panel.append(totals);
 const clocks=Object.fromEntries(Object.entries({en:'en-GB',ko:'ko-KR',ja:'ja-JP'}).map(([key,locale])=>[key,new Intl.DateTimeFormat(locale,{timeZone:zone,day:'numeric',month:'short',year:'numeric',
  hour:'2-digit',minute:'2-digit',second:'2-digit',fractionalSecondDigits:3,hourCycle:'h23',timeZoneName:'shortOffset'})]));
 const stamp=utc=>{const value=dateWindowText('time',l=>clocks[l].format(new Date(utc)));value.dateTime=utc;return value;};
 const windows=node('ol');
 for(const {startUtc,endExclusiveUtc,kind,origins} of view.spans){
  const row=node('li');row.dataset.relationshipJointSpan=kind;
  row.append(stamp(startUtc),dateWindowText('span',l=>({en:' to ',ko:' ~ ',ja:' ～ '})[l]),stamp(endExclusiveUtc),dateWindowText('p',l=>names[l][kind]+(l==='ja'?'。':'.'),'marker-lens'));
  for(const [side,person] of [['a','Chart A'],['b','Chart B']])if(origins[side].length){
   const line=dateWindowText('p',l=>(l==='en'?person:(l==='ko'?'명식 ':'命式 ')+side.toUpperCase())+': '+origins[side].map(level=>nativeTimingLevel[l][level]).join(', '),'marker-lens');
   line.dataset.relationshipJointOrigin=side;row.append(line);
  }
  windows.append(row);
 }
 const local=dateWindowText('p',l=>({
  en:'Times are shown in '+zone+'. End times are not included.',
  ko:'표시된 시각의 시간대는 '+zone+'입니다. 각 구간의 끝 시각은 포함하지 않습니다.',
  ja:'時刻は '+zone+' で表示します。各区間の終了時刻は含みません。',
 })[l],'marker-lens');
 local.dataset.relationshipJointTimeZone=zone;
 panel.append(local,windows);
 return panel;
}

const relationshipSolarCutoverCopy={
 en:{title:'What changed at this solar term?',scales:{seun:'Yearly period',wolun:'Monthly period'},pair:(side,a,b)=>side+': birth '+a+' with observed '+b,
  endpoint:'This is the final observation. The incoming period adds no time to the interval.'},
 ko:{title:'절입 전후에 어떤 관계가 달라졌나요?',scales:{seun:'세운',wolun:'월운'},pair:(side,a,b)=>side+': 원국 '+a+'와 운의 '+b,
  endpoint:'두 번째 조회 시각에 절입했습니다. 새로 시작한 운의 시간은 비교 구간에 포함하지 않습니다.'},
 ja:{title:'節入りの前後で何が変わりましたか？',scales:{seun:'年運',wolun:'月運'},pair:(side,a,b)=>side+'：命式の'+a+'と運の'+b,
  endpoint:'2回目の観測時刻に切り替わりました。新しい運の経過時間は、この比較区間には含みません。'},
};
function showRelationshipSolarCutover(event,zone,axis){
 const word=(tag,fn,klass)=>dateWindowText(tag,l=>fn(relationshipSolarCutoverCopy[l],relationshipDailyClockCopy[l],l),klass);
 const box=node('details',null,'tg-trace');box.dataset.relationshipSolarCutover=event.utc;
 const summary=node('summary');
 const time=word('time',(_t,_c,l)=>calendarNoonClock(event.utc,zone,l));time.dateTime=event.utc;
 summary.append(word('span',t=>t.title+' '),time);box.append(summary);
 box.addEventListener('toggle',()=>{
  if(!box.open||box.childElementCount>1)return;
  for(const [level,{before,after}] of Object.entries(event.evidence)){
   const group=node('section');group.dataset.relationshipSolarCutoverLevel=level;
   group.append(word('h5',(t,_c,l)=>t.scales[level]+' '+untimedPillarText(before.pillar,l)+' → '+untimedPillarText(after.pillar,l)));
   const people=node('ul');
   for(const side of ['a','b']){
    const row=node('li');row.dataset.relationshipSolarCutoverPerson=side;
    row.append(word('strong',(_t,c)=>c.persons[side]+': '+c.statuses[before[side].status]+' → '+c.statuses[after[side].status]));
    const signs=node('ul');
    for(const [edge,evidence] of [['before',before[side]],['after',after[side]]]){
     const item=node('li');item.dataset.relationshipSolarCutoverSide=edge;item.dataset.status=evidence.status;
     item.append(word('span',(t,c,l)=>t.pair(c.parts[edge],branchOverlapGlyph(evidence.natal,l,axis==='branch'),
      branchOverlapGlyph(evidence.observed,l,axis==='branch'))+'. '));
     if(!evidence.rules.length)item.append(word('span',(_t,c)=>c.none));
     for(const [i,rule] of evidence.rules.entries()){
      if(i)item.append(', ');
      const link=word('a',(_t,_c,l)=>{
       const names=(axis==='branch'?branchOverlapRules:relationshipClockStemRules)[rule.label];
       return l==='en'?rule.label:names?.[l==='ko'?0:1]??rule.label;
      },'theory-link');
      link.href='natal-interactions.html#'+rule.id;item.append(link);
     }
     signs.append(item);
    }
    row.append(signs);people.append(row);
   }
   group.append(people);box.append(group);
  }
  if(event.endpoint)box.append(word('p',t=>t.endpoint,'marker-lens'));
 });
 return box;
}
function showRelationshipSolarIntervals(view,zone,axis){
 if(view?.status!=='checked'||!view.events.length)return null;
 const details=node('details',null,'tg-trace');details.dataset.relationshipSolarIntervals='';
 details.append(node('summary','Follow the year and month between the dates'),
  node('p','Both levels cover the same elapsed time. Read their totals separately, without adding them. A repeat means the exact sign and selected rule, not a better or worse relationship.','marker-lens'));
 const duration=elapsed=>{
  const units=[[86400000,'d'],[3600000,'h'],[60000,'min']];
  const parts=[];
  for(const [size,unit] of units){const n=Math.floor(elapsed/size);elapsed%=size;if(n)parts.push(n+' '+unit);}
  if(elapsed)parts.push(new Intl.NumberFormat('en-GB',{maximumFractionDigits:3}).format(elapsed/1000)+' s');
  return parts.join(' ')||'0 s';
 };
 for(const [level,buckets] of Object.entries(view.totals)){
  const totals=node('section');totals.dataset.relationshipSolarTotals=level;
  totals.append(dateWindowText('h5',l=>nativeTimingLevel[l][level]+({en:' elapsed evidence',ko:' 경과 시간',ja:'の経過時間'})[l]));
  const list=node('ul');
  for(const [key,label] of [['both','Both charts'],['aOnly','Chart A only'],['bOnly','Chart B only'],['neither','Neither chart']]){
   const names={en:label,ko:{both:'양쪽 명식',aOnly:'A 명식만',bOnly:'B 명식만',neither:'어느 쪽도 해당 없음'}[key],ja:{both:'両方の命式',aOnly:'命式 A のみ',bOnly:'命式 B のみ',neither:'どちらの命式にもなし'}[key]};
   const part=dateWindowText('li',l=>names[l]+': '+(l==='en'?duration(buckets[key]):resultElapsed(buckets[key],l)));
   part.dataset.relationshipSolarBucket=key;part.dataset.elapsedMs=String(buckets[key]);list.append(part);
  }
  totals.append(list);details.append(totals);
 }
 const fmt=new Intl.DateTimeFormat('en-GB',{timeZone:zone,day:'numeric',month:'short',year:'numeric',
  hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23',timeZoneName:'shortOffset'});
 const stamp=utc=>{const value=dateWindowText('time',l=>l==='en'?fmt.format(new Date(utc)):calendarNoonClock(utc,zone,l));value.dateTime=utc;return value;};
 const outcomes={'same-sign-and-rule':'Exact repeat','same-rule-different-sign':'Same rule, different sign',
  'different-rule':'Different checked rule','no-supported-match':'No supported match'};
 const list=node('ol');
 for(const span of view.spans){
  const item=node('li');item.dataset.relationshipSolarSpan='';item.dataset.elapsedMs=String(span.elapsedMs);
  item.append(stamp(span.startUtc),resultNative('span',{en:' to ',ko:' ~ ',ja:' ～ '}),stamp(span.endExclusiveUtc),dateWindowText('span',l=>' ('+(l==='en'?duration(span.elapsedMs):resultElapsed(span.elapsedMs,l))+')'));
  const edge=view.events.find(event=>event.utc===span.startUtc);
  if(edge)item.append(showRelationshipSolarCutover(edge,zone,axis));
  for(const [level,{pillar,a,b}] of Object.entries(span.evidence)){
   const group=node('p',null,'marker-lens');group.dataset.relationshipSolarSpanLevel=level;
   group.append(dateWindowText('span',l=>nativeTimingLevel[l][level]+' '+untimedPillarText(pillar,l)+(l==='ja'?'。 ':'. ')));
   for(const [person,entry] of [['a',a],['b',b]]){
    if(person==='b')group.append(' ');
    const line=dateWindowText('span',l=>resultPerson(person,l)+' '+resultSign(entry.natal,axis,l)+(l==='en'?' with ':' / ')+resultSign(entry.observed,axis,l)+': '+({
     en:outcomes,ko:{'same-sign-and-rule':'같은 글자와 같은 규칙','same-rule-different-sign':'규칙은 같고 글자는 다름','different-rule':'다른 규칙','no-supported-match':'해당 규칙 없음'},
     ja:{'same-sign-and-rule':'同じ文字・同じ規則','same-rule-different-sign':'同じ規則・別の文字','different-rule':'別の規則','no-supported-match':'該当規則なし'},
    })[l][entry.status]+(l==='ja'?'。':'.'));
    line.dataset.relationshipSolarSide=person;line.dataset.status=entry.status;group.append(line);
   }
   item.append(group);
  }
  list.append(item);
 }
 details.append(list,node('p','The later observation is checked separately; it contributes no elapsed time to an incoming period.','marker-lens'));
 const terminal=view.events.find(event=>event.endpoint);
 if(terminal)details.append(showRelationshipSolarCutover(terminal,zone,axis));
 const guide=node('a','See a worked comparison across Ipchun','theory-link');
 guide.href='relationship-temperature.html#occupied-solar-cues';details.append(guide);
 return details;
}

function showContextualRelationshipElapsed(view,zone){
 if(!view||view.status!=='checked')return null;
 const details=node('details',null,'hidden-card');details.dataset.relationshipContextElapsed=view.lens;
 const short=view.scales?.includes('ilun'),joint=view.scope==='with-both-personal-decades';
 if(short){
  delete details.dataset.relationshipContextElapsed;
  if(joint)details.dataset.relationshipContextJointElapsed=view.lens;
  else details.dataset.relationshipContextShortElapsed=view.lens;
 }
 const localizedBreakdowns=[];
 let locale='en';
 try{locale=relationshipScaleLocale(localStorage.getItem(RELATIONSHIP_SCALE_LOCALE_KEY));}catch{}
 const stamp=utc=>timingSolarBoundaryTime(utc,zone);
 const text=ms=>relationshipScaleDuration(ms,short?locale:'en');
 const shortTexts=short?{
  en:{title:'Exact repeats in this short interval, including Ilun',scope:'For each birth-chart pair in this question, compare the annual, monthly and daily matches together. Time that matches on several levels counts once per pair. Personal Daeun is not included in this view.',sources:'When the annual, monthly or daily source changes',none:'No exact repeat on the three checked levels',scaleScope:'The breakdown covers annual, monthly and daily periods, not a relationship rating.',ilun:'Ilun (daily)',wolun:'Wolun (monthly)',seun:'Seun (annual)'},
  ko:{title:'일운을 포함한 짧은 구간의 일치 근거',scope:'이 질문에 해당하는 간지 쌍마다 세운·월운·일운을 함께 확인합니다. 같은 시간에 두 가지 이상의 운에서 규칙이 성립해도 한 쌍당 한 번만 셉니다. 각자의 대운은 이 표에 포함하지 않습니다.',sources:'세운·월운·일운 중 일치 근거가 바뀌는 시점',none:'확인한 세 운에서는 같은 간지 쌍에 해당하는 관계가 없습니다.',scaleScope:'세운·월운·일운에서 확인한 간지 관계를 보여 줄 뿐, 두 사람의 관계에 점수를 매기지 않습니다.',ilun:'일운',wolun:'월운',seun:'세운'},
  ja:{title:'日運を含めた短い区間の一致',scope:'この問いに関連する命式の組ごとに、年運・月運・日運を合わせて確認します。同じ時間に複数の運で一致しても、組ごとに一度だけ数えます。この表に個人の大運は含めません。',sources:'年運・月運・日運の一致の根拠が変わる時刻',none:'確認した三つの運に同じ組の一致なし',scaleScope:'この内訳は年運・月運・日運の一致を示し、関係を評価するものではありません。',ilun:'日運',wolun:'月運',seun:'年運'},
 }:null;
 const jointText={"title": "Include both verified ten-year cycles", "scope": "Both personal ten-year cycles are confirmed throughout this interval. For each pair in the selected question, this wider comparison counts overlapping time only once. The calendar-only results above are unchanged.", "sources": "When the source changes across the four checked cycles", "none": "No exact repeat across the four checked cycles", "daeun": "Daeun (personal ten-year cycle)"};
 const shortCopy=joint?{...shortTexts.en,...jointText}:shortTexts?.[locale];
 const shortScopes=joint?{"en": "This comparison uses four verified cycles. It does not rate the relationship.", "ko": "\ud655\uc778\ud55c \ub300\uc6b4\u00b7\uc138\uc6b4\u00b7\uc6d4\uc6b4\u00b7\uc77c\uc6b4\uc744 \ud568\uaed8 \ube44\uad50\ud558\uba70, \uad00\uacc4\ub97c \ud3c9\uac00\ud558\uc9c0 \uc54a\uc2b5\ub2c8\ub2e4.", "ja": "\u78ba\u8a8d\u3057\u305f\u5927\u904b\u30fb\u5e74\u904b\u30fb\u6708\u904b\u30fb\u65e5\u904b\u3092\u6bd4\u8f03\u3059\u308b\u3082\u306e\u3067\u3001\u95a2\u4fc2\u3092\u8a55\u4fa1\u3059\u308b\u3082\u306e\u3067\u306f\u3042\u308a\u307e\u305b\u3093\u3002"}:shortTexts&&Object.fromEntries(Object.entries(shortTexts).map(([id,words])=>[id,words.scaleScope]));
 const labelForLevel=level=>shortCopy?.[level]??(level==='seun'?'Seun (annual)':'Wolun (monthly)');
 details.append(node('summary',shortCopy?.title??'Exact repeats between these observations'),
  node('p',shortCopy?.scope??'For each checked birth pair, an exact repeat can come from the year (Seun), the month (Wolun), or both. The same time counts only once for that pair. Different pairs may overlap, and these totals do not measure the relationship.','marker-lens'));
 if(joint){
  const reference=node('p'),practice=node('a',"Read why adding a verified ten-year cycle can change the overlap",'theory-link');
  practice.href='relationship-temperature.html#short-question-personal-decades';reference.append(practice);details.append(reference);
 }else if(short){
  const captions={en:'Try a worked example with overlapping daily and monthly evidence',ko:'월운과 일운에서 근거가 겹치는 예시 보기',ja:'月運と日運が重なる例を見る'};
  const practice=node('a',captions[locale],'theory-link');
  practice.href='relationship-temperature.html#short-relationship-question';practice.lang=locale;
  const reference=node('p');reference.append(practice);details.append(reference);
 }
 for(const block of view.blocks)for(const row of block.rows){
  const line=node('section');line.dataset.relationshipContextElapsedRule=row.rule.id;
  const axis=joint?' '+row.axis+' ': ' ';
  const caption=node('p','Chart A '+positionName(row.aPosition)+axis+row.left+' with Chart B '+positionName(row.bPosition)+axis+row.right+': ');
  const link=node('a',row.rule.label,'theory-link');link.href='natal-interactions.html#'+row.rule.id;caption.append(link);line.append(caption);
  const lengths=node('ul');
  for(const [id,label] of [['aOnly','Chart A only'],['bOnly','Chart B only'],['both','Both charts'],['neither','No exact repeat']]){
   const elapsed=row.union[id];if(!elapsed)continue;
   const names={en:label,ko:{aOnly:'A 명식만',bOnly:'B 명식만',both:'양쪽 명식',neither:'같은 조합 없음'}[id],
    ja:{aOnly:'命式 A のみ',bOnly:'命式 B のみ',both:'両方の命式',neither:'同じ組み合わせなし'}[id]};
   const one=dateWindowText('li',l=>names[l]+': '+(l==='en'?text(elapsed):relationshipScaleDuration(elapsed,l)));
   one.dataset.relationshipContextElapsedSide=id;one.dataset.elapsedMs=String(elapsed);lengths.append(one);
  }
  line.append(lengths);
  const scaleRows=[];
  for(const [id,key] of [['shared','sharedMs'],['disjoint','disjointMs']]){
   const elapsedMs=row.simultaneousScales?.[key];if(!elapsedMs)continue;
   const item=joint?dateWindowText('li',l=>relationshipScaleCopy[l][id]+': '+resultElapsed(elapsedMs,l)):node('li');
   item.dataset.relationshipScaleEvidence=id;item.dataset.elapsedMs=String(elapsedMs);
   scaleRows.push({id,item,elapsedMs});localizedBreakdowns.push({id,item,elapsedMs});
  }
  if(scaleRows.length){
   const both=lengths.querySelector('[data-relationship-context-elapsed-side=both]');
   const breakdown=node('ul');breakdown.append(...scaleRows.map(row=>row.item));both?.append(breakdown);
  }
  if(row.sourceSpans?.length>1&&row.sourceSpans.some(span=>span.status!=='neither')){
   const sources=node('details');sources.dataset.relationshipContextSourceSpans=String(row.sourceSpans.length);
   sources.append(dateWindowText('summary',l=>({en:shortCopy?.sources??'When the annual or monthly source changes',ko:'성립하는 세운·월운이 바뀌는 시점',ja:'成立する年運・月運が切り替わる時点'})[l]),
    dateWindowText('p',l=>({en:'Times in '+zone+'.',ko:zone+' 현지 시각입니다.',ja:zone+' の現地時刻です。'})[l],'marker-lens'));
   if(joint)sources.append(node('p','Intervals include the first instant but not the last one.','marker-lens'));
   const trace=node('ul');
   for(const span of row.sourceSpans){
    const item=node('li');
    item.dataset.elapsedMs=String(span.elapsedMs);
    item.dataset.relationshipContextSourceStatus=span.status;
    item.append(stamp(span.startUtc),joint?' – ':' to before ',stamp(span.endExclusiveUtc));
    const text=dateWindowText('span',l=>{
     const sides=['a','b'].filter(side=>span.origins[side].length).map(side=>
      ({en:'Chart ',ko:'명식 ',ja:'命式 '})[l]+side.toUpperCase()+': '+span.origins[side].map(level=>
       l==='en'?labelForLevel(level):nativeTimingLevel[l][level]).join(toolResultCopy[l].levelJoin));
     return ' · '+(sides.length?sides.join('; '):({en:shortCopy?.none??'No exact repeat in either checked layer',ko:'확인한 운에서 같은 조합 없음',ja:'確認した運に同じ組み合わせなし'})[l]);
    });
    text.dataset.relationshipContextSourceLabels='';
    if(joint){text.dataset.originA=span.origins.a.join(',');text.dataset.originB=span.origins.b.join(',');}
    item.append(text);trace.append(item);
   }
   sources.append(trace);line.append(sources);
  }
  if(row.alternate?.a.spans.length||row.alternate?.b.spans.length){
   const alternates=node('details');alternates.dataset.relationshipContextAlternateSigns='';
   alternates.append(dateWindowText('summary',l=>({en:'Same rule with a different sign',ko:'다른 글자로 같은 규칙이 성립한 경우',ja:'別の干支で同じ規則に該当した場合'})[l]),
    dateWindowText('p',l=>({en:'A different sign can match the rule without repeating the birth pair. These intervals are not extra time in the exact repeat totals. Times in '+zone+'.',ko:'원국과 같은 조합이 아니어도 다른 글자로 같은 규칙이 성립할 수 있습니다. 이 구간은 원국과 같은 조합이 반복된 시간에 더하지 않습니다. '+zone+' 현지 시각입니다.',ja:'命式と同じ組み合わせでなくても、別の干支で同じ規則に該当する場合があります。この区間は元の組み合わせが再現した時間には加えません。'+zone+' の現地時刻です。'})[l],'marker-lens'));
   const entries=node('ul');
   for(const side of ['a','b'])for(const span of row.alternate[side].spans){
    const label=node('li');label.append(dateWindowText('span',l=>resultPerson(side,l)+': '+span.evidence.map(e=>resultSign(e.sign,row.axis,l)+' / '+nativeTimingLevel[l][e.level]).join('; ')));
    label.dataset.relationshipAlternateSide=side;label.dataset.exactOverlap=String(span.withExact);
    if(joint){label.dataset.jointAlternateEvidence=JSON.stringify(span.evidence);label.dataset.natalAxis=row.axis;}
    label.dataset.elapsedMs=String(span.elapsedMs);
    if(span.withExact)label.append(dateWindowText('span',l=>({en:' (an exact match also appears in another checked layer)',ko:' (다른 주기에서는 원국과 같은 조합이 성립함)',ja:'（別の周期では命式と同じ組み合わせが成立）'})[l]));
    for(const [idx,utc] of [span.startUtc,span.endExclusiveUtc].entries()){
     label.append(idx===0?' · ':' to before ');
     label.append(stamp(utc));
    }
    entries.append(label);
   }
   alternates.append(entries);line.append(alternates);
  }
  details.append(line);
 }
 if(localizedBreakdowns.length&&!joint){
  const controls=node('div',null,'marker-lens');controls.dataset.relationshipScaleLanguage='';
  const label=node('label'),labelText=node('span'),select=node('select'),notice=node('p');
  const example=node('a',null,'theory-link');
  example.href='relationship.html?example=relationship-solar-layer-overlap#relationship-panel';
  example.target='_blank';example.rel='noopener';
  for(const [index,title] of ['English','한국어','日本語'].entries()){
   const option=node('option',title);option.value=RELATIONSHIP_SCALE_LOCALES[index];option.lang=option.value;select.append(option);
  }
  label.append(labelText,' ',select);controls.append(label,notice,example);details.insertBefore(controls,details.children[2]);
  const render=()=>{
   const copy=relationshipScaleCopy[locale];
   select.value=locale;controls.lang=locale;labelText.textContent=copy.language;notice.textContent=short?shortScopes[locale]:copy.scope;example.textContent=copy.practice;
   for(const {id,item,elapsedMs} of localizedBreakdowns){
    item.lang=locale;item.textContent=copy[id]+': '+relationshipScaleDuration(elapsedMs,locale);
   }
  };
  select.addEventListener('change',()=>{
   locale=relationshipScaleLocale(select.value);
   try{localStorage.setItem(RELATIONSHIP_SCALE_LOCALE_KEY,locale);}catch{}
   render();
  });
  bindNativePanelLanguage(controls,next=>{locale=next;render();});render();
 }
 return details;
}

const oneContextDecadeEditors=new WeakMap();
document.addEventListener('jeong:site-language',event=>{
 const language=relationshipScaleLocale(event.detail?.language);
 for(const root of document.querySelectorAll('[data-relationship-context-one-decade],[data-relationship-context-staggered-decades]'))
  oneContextDecadeEditors.get(root)?.(language);
});
const oneContextDecadeText={
 en:{title:'When only one ten-year cycle is verified',note:'Only Chart {side} has a verified personal ten-year cycle in this comparison. Each pair below shows where both charts repeat the same rule and signs, where a fully checked chart rules out overlap, or where a missing cycle leaves the answer open. These are not ratings of the relationship.',
  confirmed:'Overlap confirmed',ruledOut:'Overlap ruled out',unresolved:'Not enough evidence yet',show:'View the time windows and their evidence',checked:'Ten-year cycle verified',unchecked:'Ten-year cycle not verified',none:'No exact repeat in the checked periods',zero:'0 minutes',zone:'Times in {zone}. The end time is not included.',levels:['Ten-year','Annual','Monthly','Daily'],positions:['Year','Month','Day','Hour'],axis:['Stem','Branch']},
 ko:{title:'한 사람의 대운만 확인했을 때',note:'이 비교에는 {side}의 확인된 대운만 반영합니다. 간지와 규칙이 두 명식에 같은 시각에 나타난 구간, 한쪽에서 확인한 운을 근거로 겹침이 없다고 판단한 구간, 대운을 몰라 아직 판단할 수 없는 구간을 구분합니다. 궁합에 점수를 매기는 것이 아닙니다.',
  confirmed:'두 명식에서 일치 확인',ruledOut:'두 명식의 일치가 겹치지 않음',unresolved:'근거가 부족해 판단 보류',show:'시간대별 근거 보기',checked:'대운 확인',unchecked:'대운 미확인',none:'확인한 운에서 같은 간지와 규칙이 나타나지 않음',zero:'0분',zone:'{zone} 현지 시각입니다. 종료 시각은 구간에 포함되지 않습니다.',levels:['대운','세운','월운','일운'],positions:['연','월','일','시'],axis:['간','지']},
 ja:{title:'片方の大運だけ確認できた場合',note:'この比較では、{side}の大運だけを反映します。二人の命式に同じ干支と規則が同時に現れた区間、片方の運を確認した結果、重なりがなかった区間、大運が未確認で判断できない区間を分けて示します。相性を点数で評価するものではありません。',
  confirmed:'重なりを確認',ruledOut:'重なりなしと確認',unresolved:'確認できる根拠が不足',show:'時間帯ごとの根拠を見る',checked:'大運を確認済み',unchecked:'大運は未確認',none:'確認した運に同じ干支と規則は現れない',zero:'0分',zone:'{zone} の現地時刻です。終了時刻は区間に含めません。',levels:['大運','年運','月運','日運'],positions:['年','月','日','時'],axis:['干','支']},
};
const staggeredContextDecadeText={
 en:{title:'When the two ten-year cycles start at different times',note:'A and B do not have verified ten-year cycles for the same whole interval. Compare their exact matches only where the necessary evidence is available. A match from the annual, monthly, or daily cycle still counts even if that person’s ten-year cycle is not covered. A gap is not a negative.',coverage:'Time covered by each verified ten-year cycle'},
 ko:{title:'두 사람의 대운이 서로 다른 시점에 시작할 때',note:'두 명식에서 대운을 확인할 수 있는 시간대가 다릅니다. 필요한 근거가 있는 구간에서만 일치 여부를 판단합니다. 대운을 확인할 수 없는 때라도 세운·월운·일운에서 확인한 일치는 그대로 반영합니다. 확인하지 못한 구간을 일치가 없는 것으로 보지 않습니다.',coverage:'각 명식에서 대운을 확인한 시간'},
 ja:{title:'二人の大運が異なる時点から始まる場合',note:'大運を確認できる時間帯は二つの命式で異なります。必要な根拠が揃う区間に限って一致を判断します。大運を確認できない時間帯でも、年運・月運・日運で確認できた一致はそのまま扱います。未確認の区間を不一致とはみなしません。',coverage:'それぞれの命式で大運を確認できた時間'},
};
const contextualPairNames={
 'stem-combination':['천간합','天干五合'],'stem-clash':['천간충','天干相冲'],
 'six-harmony':['육합','六合'],'six-clash':['충','六冲'],'six-harm':['해','六害'],'six-break':['파','六破'],
 'mutual-punishment':['자묘형','子卯の刑'],'self-punishment':['자형','自刑'],'punishment-pair':['삼형에 속하는 두 지지','三刑をなす二支'],
 'half-combination':['반합','半合'],wonjin:['원진','怨嗔'],gwimun:['귀문관살','鬼門関殺'],
 'hidden-combination':['암합','暗合'],'heavenly-net':['천라','天羅'],'earthly-net':['지망','地網'],
};
function contextDecadeSign(sign,axis,language){
 if(language==='en')return sign;
 const list=axis==='stem'?'Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye':'Ja Chuk In Myo Jin Sa O Mi Sin Yu Sul Hae';
 const letters=axis==='stem'?(language==='ko'?'갑을병정무기경신임계':'甲乙丙丁戊己庚辛壬癸'):
  (language==='ko'?'자축인묘진사오미신유술해':'子丑寅卯辰巳午未申酉戌亥');
 return letters[list.split(' ').indexOf(sign)]??sign;
}
const partialContextSourceCopy={
 en:{title:'What confirms the overlap?',calendar:'Calendar periods suffice',a:'A’s checked Daeun is needed',b:'B’s checked Daeun is needed','a-b':'Both checked Daeun are needed'},
 ko:{title:'무엇으로 두 명식의 일치를 확인했나요?',calendar:'세운·월운·일운만으로 확인',a:'A의 확인된 대운이 필요',b:'B의 확인된 대운이 필요','a-b':'두 사람의 확인된 대운이 모두 필요'},
 ja:{title:'一致を確認できた根拠は？',calendar:'年運・月運・日運だけで確認',a:'Aの確認済みの大運が必要',b:'Bの確認済みの大運が必要','a-b':'二人の確認済みの大運が必要'},
};
const partialContextUnresolvedCopy={
 en:{title:'Whose Daeun is still unchecked?',note:'These times remain unresolved. Checking the missing Daeun could confirm or rule out the exact overlap.',a:'A only',b:'B only','a-b':'Both A and B'},
 ko:{title:'누구의 대운을 더 확인해야 하나요?',note:'이 시간은 아직 판정할 수 없습니다. 아래 대운을 확인하면 같은 관계가 성립하는지 가릴 수 있습니다.',a:'A만 확인 필요',b:'B만 확인 필요','a-b':'A와 B 모두 확인 필요'},
 ja:{title:'どちらの大運が未確認ですか？',note:'この時間帯の判定は保留です。未確認の大運を調べると、同じ関係が成立するかを判断できます。',a:'Aのみ未確認',b:'Bのみ未確認','a-b':'AとBの両方が未確認'},
};
function renderPartialContextDecade(view,zone){
 const staggered=view?.scope==='question-with-staggered-personal-decades';
 if(!view?.blocks?.length||(!staggered&&view.scope!=='question-with-one-personal-decade'))return null;
 const root=node('details',null,'hidden-card');
 if(staggered)root.dataset.relationshipContextStaggeredDecades=view.lens;
 else root.dataset.relationshipContextOneDecade=view.verifiedPerson;
 root.translate=false;
 const binds=[];let language=relationshipScaleLocale(document.documentElement.lang);
 const write=(tag,format,cls)=>{
  const el=node(tag,null,cls);binds.push(()=>{el.textContent=format(oneContextDecadeText[language],language);});return el;
 };
 const stamp=utc=>{
  const el=write('time',(_,l)=>new Intl.DateTimeFormat(l==='en'?'en-GB':l,{
   timeZone:zone,year:'numeric',month:'short',day:'numeric',hour:'2-digit',minute:'2-digit',second:'2-digit',
   ...(new Date(utc).getUTCMilliseconds()?{fractionalSecondDigits:3}:{}),hourCycle:'h23',timeZoneName:'shortOffset',
  }).format(new Date(utc)));
  el.dateTime=utc;return el;
 };
 const setLanguage=l=>{language=l;root.lang=l;for(const draw of binds)draw();};
 const paintSide=(side,p,axis,sign,copy,l)=>{
  const label=copy.positions[['year','month','day','hour'].indexOf(p)];
  const letter=side.toUpperCase();
  if(l==='en')return 'Chart '+letter+' '+label+' '+copy.axis[axis==='stem'?0:1].toLowerCase()+' '+sign;
  return letter+(l==='ja'?'の':' ')+label+copy.axis[axis==='stem'?0:1]+' '+contextDecadeSign(sign,axis,l);
 };
 root.append(write('summary',(t,l)=>staggered?staggeredContextDecadeText[l].title:t.title),
  write('p',(t,l)=>staggered?staggeredContextDecadeText[l].note:t.note.replace('{side}',view.verifiedPerson.toUpperCase()),'marker-lens'));
 if(staggered){
  const list=node('ul');
  for(const [side,ms] of Object.entries(view.verifiedDecadeMilliseconds)){
   const item=write('li',(t,l)=>side.toUpperCase()+(l==='ja'?'：':': ')+
    (relationshipScaleDuration(ms,l)||t.zero));
   item.dataset.contextStaggeredDecadeCoverage=side;item.dataset.elapsedMs=String(ms);list.append(item);
  }
  root.append(write('p',(_,l)=>staggeredContextDecadeText[l].coverage,'marker-lens'),list);
 }
 for(const block of view.blocks)for(const row of block.rows){
  const section=node('section');section.dataset.contextOneDecadeRule=row.rule.id;
  section.dataset.aPosition=row.aPosition;section.dataset.bPosition=row.bPosition;
  const pair=write('span',(t,l)=>paintSide('a',row.aPosition,row.axis,row.left,t,l)+' / '+paintSide('b',row.bPosition,row.axis,row.right,t,l)+' · ');
  const link=write('a',(_,l)=>contextualPairNames[row.rule.id]?.[l==='ko'?0:l==='ja'?1:-1]??row.rule.label,'theory-link');
  link.href='natal-interactions.html#'+row.rule.id;
  const p=node('p');p.append(pair,link);
  const list=node('ul');
  for(const id of ['confirmed','ruledOut','unresolved']){
   const elapsed=row.totals[id];
   const li=write('li',(t,l)=>t[id]+(l==='ja'?'：':': ')+(relationshipScaleDuration(elapsed,l)||t.zero));
   li.dataset.contextOneDecadeState=id;li.dataset.elapsedMs=String(elapsed);list.append(li);
  }
  const contributions=row.confirmedSources;
  if(contributions&&(contributions.a||contributions.b||contributions['a-b'])){
   const basis=node('section');basis.dataset.contextOneDecadeSourceSplit='';
   basis.append(write('h5',(_,l)=>partialContextSourceCopy[l].title));
   const breakdown=node('ul');
   for(const [kind,elapsed] of Object.entries(contributions)){
    const item=write('li',(t,l)=>partialContextSourceCopy[l][kind]+(l==='ja'?'：':': ')+(relationshipScaleDuration(elapsed,l)||t.zero));
    item.dataset.contextOneDecadeConfirmedBasis=kind;item.dataset.elapsedMs=String(elapsed);
    breakdown.append(item);
   }
   basis.append(breakdown);section.append(p,list,basis);
  }else section.append(p,list);
  if(row.totals.unresolved&&row.unresolvedDecades){
   const pending=node('section');pending.dataset.contextOneDecadeUnresolvedSplit='';
   pending.append(write('h5',(_,l)=>partialContextUnresolvedCopy[l].title),
    write('p',(_,l)=>partialContextUnresolvedCopy[l].note,'marker-lens'));
   const breakdown=node('ul');
   for(const [side,duration] of Object.entries(row.unresolvedDecades)){
    if(!duration)continue;
    const row=write('li',(_,l)=>partialContextUnresolvedCopy[l][side]+(l==='ja'?'：':': ')+relationshipScaleDuration(duration,l));
    row.dataset.contextOneDecadeUnresolvedBasis=side;row.dataset.elapsedMs=String(duration);breakdown.append(row);
   }
   pending.append(breakdown);section.append(pending);
  }
  const interval=node('details');
  interval.append(write('summary',t=>t.show),write('p',t=>t.zone.replace('{zone}',zone),'marker-lens'));
  const spans=node('ol');
  for(const span of row.spans){
   const li=node('li');li.dataset.contextOneDecadeSpan=span.status;
   li.append(write('strong',t=>t[span.status]),' · ',stamp(span.startUtc),' – ',stamp(span.endExclusiveUtc));
   if(contributions&&(contributions.a||contributions.b||contributions['a-b'])&&span.confirmedBasis){
    li.dataset.contextOneDecadeSpanBasis=span.confirmedBasis;
    li.append(write('p',(_,l)=>partialContextSourceCopy[l][span.confirmedBasis],'marker-lens'));
   }
   if(span.unresolvedDecades){
    li.dataset.contextOneDecadeSpanUnresolved=span.unresolvedDecades;
    li.append(write('p',(_,l)=>partialContextUnresolvedCopy[l][span.unresolvedDecades],'marker-lens'));
   }
   for(const [side,entry] of Object.entries(span.byPerson)){
    li.append(write('p',(t,l)=>{
     const names=entry.sources.map(level=>t.levels[['daeun','seun','wolun','ilun'].indexOf(level)]);
     return side.toUpperCase()+(l==='ja'?'：':': ')+(entry.decade==='checked'?t.checked:t.unchecked)+' · '+(names.join(l==='en'?', ':'・')||t.none);
    },'marker-lens'));
   }
   spans.append(li);
  }
  interval.append(spans);section.append(interval);root.append(section);
 }
 oneContextDecadeEditors.set(root,setLanguage);setLanguage(language);return root;
}

function showRelationshipQuestionProgression(view,elapsed,zone,shortElapsed=null,jointShortElapsed=null,oneDecadeElapsed=null,staggeredContextElapsed=null){
 if(!view||view.status==='clock-disagrees')return null;
 const panel=node('details',null,'tg-trace');panel.dataset.relationshipQuestionProgression=view.lens;
 panel.append(node('summary','What changes for this relationship context?'),
  node('p','Each chart is checked against its own birth sign. An exact repeat means the same signs and rule at the chosen observation, not a change in the relationship.','marker-lens'));
 const states={'exact-ended':'exact repeat no longer appears','exact-appeared':'exact repeat now appears',
  'exact-retained':'exact repeat at both observations','different-sign-evidence':'no exact repeat at either check',
  'no-exact-repeat':'no exact repeat at either checked observation',withheld:'not checked at both observations'};
 const alternateStates={appeared:'a different sign now matches this rule',ended:'the different sign no longer matches at the later check',
  retained:'the same alternate sign matches at both checks'};
 for(const block of view.blocks){
  const section=node('section');section.dataset.relationshipQuestionTimingBlock=block.id;
  section.append(node('h5',block.label));
  for(const pair of block.pairsWithoutTimedRows){
   const side=(person,position,sign)=>'Chart '+person+' '+positionName(position)+' '+pair.axis+' '+(sign??'(unknown)');
   const checked=pair.status==='no-structural-match';
   const line=node('p',side('A',pair.aPosition,pair.left)+' with '+side('B',pair.bPosition,pair.right)+
    (checked?': checked both birth signs. No supported structural rule for this pair.':
     ': not checked. The birth sign marked unknown is needed for this comparison.'),'marker-lens');
   line.dataset.relationshipQuestionTimingPair=pair.aPosition+'-'+pair.bPosition+'-'+pair.axis;
   line.dataset.relationshipQuestionTimingStatus=pair.status;
   section.append(line);
  }
  for(const row of block.rows){
   const line=node('p','Chart A '+positionName(row.aPosition)+' '+row.left+' with Chart B '+positionName(row.bPosition)+' '+row.right+': ','marker-lens');
   const source=node('a',row.rule.label,'theory-link');source.href='natal-interactions.html#'+row.rule.id;line.append(source);section.append(line);
   const evidence=node('ul');
   for(const level of row.levels){
    const item=node('li',timingLabels[level.level]+': ');item.dataset.relationshipQuestionTimingLevel=level.level;
    for(const [person,caption] of [['a','Chart A'],['b','Chart B']]){
     const side=level[person],detail=node('span',caption+' '+states[side.status]+
      (side.status==='withheld'?'.':' ('+side.first.observed+' to '+side.second.observed+').'));
     detail.dataset.relationshipQuestionTimingSide=person;detail.dataset.change=side.status;detail.dataset.natalAxis=row.axis;
     if(side.alternateTransition){
      const trace=dateWindowText('span',l=>{
       const state=side.alternateTransition;
       if(state==='alternate-to-exact'||state==='exact-to-alternate'){
        const a=contextDecadeSign(side.first.observed,row.axis,l),b=contextDecadeSign(side.second.observed,row.axis,l);
        const exactLater=state==='alternate-to-exact';
        const contrast={
         en:exactLater?' First, the same rule matched a different sign ('+a+'). Later, it matched the exact sign ('+b+').':
          ' First, the exact sign matched ('+a+'). Later, the same rule matched a different sign ('+b+').',
         ko:exactLater?' 첫 시점에는 다른 글자 '+a+'에 같은 규칙이 성립했고, 둘째 시점에는 원국에서 비교한 글자 '+b+'까지 일치했습니다.':
          ' 첫 시점에는 원국에서 비교한 글자 '+a+'까지 일치했고, 둘째 시점에는 다른 글자 '+b+'에 같은 규칙이 성립했습니다.',
         ja:exactLater?' 一つ目の時点では別の干支（'+a+'）に同じ規則が当てはまり、二つ目では命式で比較した干支（'+b+'）まで一致しました。':
          ' 一つ目の時点では命式で比較した干支（'+a+'）まで一致し、二つ目では別の干支（'+b+'）に同じ規則が当てはまりました。',
        };
        return contrast[l];
       }
       const copy={ko:{appeared:'이후에는 다른 글자로 같은 규칙이 성립합니다.',ended:'이후에는 그 글자로 같은 규칙이 성립하지 않습니다.',retained:'두 시점 모두 같은 다른 글자로 규칙이 성립합니다.'},ja:{appeared:'後の時点では別の干支で同じ規則に該当します。',ended:'後の時点ではその干支で同じ規則に該当しません。',retained:'両時点とも同じ別の干支で規則に該当します。'}};
       return ' '+(l==='en'?alternateStates[state].replace(/^./,c=>c.toUpperCase())+'.':copy[l][state]);
      });
      trace.dataset.alternateTransition=side.alternateTransition;detail.append(trace);
     }
     if(side.checkedChange){
      const {edge,state,rules}=side.checkedChange;
      const trace=node('span',null,'relationship-checked-change');
      trace.dataset.checkedChange=state;trace.dataset.checkedEndpoint=edge;
      const later=edge==='second',matched=state==='different-rule';
      trace.append(dateWindowText('span',l=>' '+({
       en:later?(matched?'At the later check, a different rule applies: ':'No supported rule applies at the later check.'):
        (matched?'At the earlier check, a different rule applied: ':'No supported rule applied at the earlier check.'),
       ko:later?(matched?'이후 시점에는 다른 규칙이 성립합니다: ':'이후 시점에는 성립하는 규칙을 찾지 못했습니다.'):
        (matched?'이전 시점에는 다른 규칙이 성립했습니다: ':'이전 시점에는 성립하는 규칙을 찾지 못했습니다.'),
       ja:later?(matched?'後の時点では別の規則に該当します：':'後の時点では該当する規則が見つかりませんでした。'):
        (matched?'前の時点では別の規則に該当していました：':'前の時点では該当する規則が見つかりませんでした。'),
      })[l]));
      rules.forEach((rule,i)=>{
       if(i)trace.append(dateWindowText('span',l=>l==='ja'?'、':', '));
       const link=dateWindowText('a',l=>contextualPairNames[rule.id]?.[l==='ko'?0:l==='ja'?1:-1]??rule.label,'theory-link');
       link.href='natal-interactions.html#'+rule.id;trace.append(link);
      });
      detail.append(trace);
     }
     item.append(detail,person==='a'?' ':'');
    }
    if(level.exactEndpointSideShift){
     const shift=level.exactEndpointSideShift,a=shift.first.toUpperCase(),b=shift.second.toUpperCase();
     const checked=level.checkedIlunHandoff;
     const note=dateWindowText('p',l=>{
      if(checked){
       const instant=new Date(checked.utc);
       const day=new Intl.DateTimeFormat({en:'en-GB',ko:'ko-KR',ja:'ja-JP'}[l],
        {timeZone:zone,year:'numeric',month:l==='en'?'short':'numeric',day:'numeric'}).format(instant);
       const parts=Object.fromEntries(new Intl.DateTimeFormat('en-GB',
        {timeZone:zone,hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23',timeZoneName:'shortOffset'})
        .formatToParts(instant).map(({type,value})=>[type,value]));
       const wallClock=parts.hour+':'+parts.minute+(parts.second==='00'?'':':'+parts.second);
       const clock=day+' '+wallClock+' ('+parts.timeZoneName+')';
       return {
        en:'In the checked interval, the exact Ilun match changes from Chart '+a+' to Chart '+b+' at '+clock+'. This is a change in the chart rule, not an event in the relationship.',
        ko:'확인한 구간에서 '+clock+'을 경계로 일운의 같은 지지 관계가 '+a+' 명식에서 '+b+' 명식으로 옮겨갑니다. 두 사람 사이에 일이 생긴 시각을 뜻하지는 않습니다.',
        ja:'確認した区間では、日運で同じ組み合わせに当てはまる命式が'+clock+'を境に'+a+'から'+b+'に変わります。二人の関係で何かが起きた時刻を示すものではありません。',
       }[l];
      }
      return ({
      en:'This sign pair and rule match only Chart '+a+' at the first observation, and only Chart '+b+' at the later observation. This does not establish when the change occurred.',
      ko:'첫 시점에는 '+a+' 명식에서만, 둘째 시점에는 '+b+' 명식에서만 같은 글자 쌍과 규칙이 확인됩니다. 두 시점 사이에 언제 달라졌는지는 알 수 없습니다.',
      ja:'同じ組み合わせと規則に当てはまるのは、一つ目の時点では'+a+'の命式、二つ目の時点では'+b+'の命式だけです。途中のいつ変わったかは分かりません。',
      })[l];
     },'marker-lens');
     if(checked)note.dataset.relationshipCheckedIlunHandoffUtc=checked.utc;
     note.dataset.relationshipExactEndpointShift=level.level;
     note.dataset.firstSide=shift.first;note.dataset.secondSide=shift.second;
     item.append(note);
    }
    evidence.append(item);
   }
   section.append(evidence);
  }
  panel.append(section);
 }
 if(view.lens==='partners-repair'){
  const guide=node('a','See why an unknown birth sign is not a nonmatch','theory-link');
  guide.href='relationship-temperature.html#relationship-repair-checked-pairs';
  const reference=node('p');reference.append(guide);panel.append(reference);
 }
 const short=showContextualRelationshipElapsed(shortElapsed,zone);
 if(short)panel.append(short);
 const joint=showContextualRelationshipElapsed(jointShortElapsed,zone);
 if(joint)panel.append(joint);
 const single=renderPartialContextDecade(oneDecadeElapsed??staggeredContextElapsed,zone);
 if(single)panel.append(single);
 const time=showContextualRelationshipElapsed(elapsed,zone);
 if(time)panel.append(time);
 return panel;
}

const relationshipDailyClockCopy={
 en:{title:'When a clock change moves the daily pillar',intro:'The two birth charts stay the same. This checks the selected rule against each chart at the clock change.',
  move:{back:'Clock moved back',ahead:'Clock moved forward'},persons:{a:'Chart A',b:'Chart B'},endpoint:'The change occurred at the final observation, so it adds no time to the interval.',
  statuses:{'same-sign-and-rule':'exact sign and rule match','same-rule-different-sign':'same rule, different sign','different-rule':'a different rule matches','no-supported-match':'no matching rule was found'},
  guide:'Why the same local time can occur twice',basis:'Which signs and rules were checked?',
  parts:{before:'Before',after:'After'},pair:(side,a,b)=>side+': birth '+a+' with daily '+b,
  none:'No match among the checked structural pair rules.'},
 ko:{title:'시계가 바뀔 때 일운에서 달라진 점',intro:'두 사람의 원국은 그대로 두고, 시계가 바뀌기 전후에 선택한 관계가 각각 어떻게 나타나는지 확인합니다.',
  move:{back:'시계를 뒤로 돌림',ahead:'시계를 앞으로 돌림'},persons:{a:'A 명식',b:'B 명식'},endpoint:'두 번째 조회 시각에 바뀌었으므로, 바뀐 뒤의 시간은 이 구간에 포함하지 않습니다.',
  statuses:{'same-sign-and-rule':'글자와 관계가 모두 일치','same-rule-different-sign':'관계는 같고 글자는 다름','different-rule':'다른 관계가 성립','no-supported-match':'해당 관계 없음'},
  guide:'같은 현지 시각이 두 번 나타나는 이유',basis:'어떤 글자와 관계를 확인했나요?',
  parts:{before:'교체 전',after:'교체 후'},pair:(side,a,b)=>side+': 원국 '+a+'와 일운 '+b,
  none:'대조한 간지 관계 가운데 성립한 것이 없습니다.'},
 ja:{title:'時計が変わると日運の何が変わるか',intro:'二人の出生の命式は変えず、時計が切り替わる前後で、選んだ関係がそれぞれどう現れるかを確認します。',
  move:{back:'時計を戻した',ahead:'時計を進めた'},persons:{a:'Aの命式',b:'Bの命式'},endpoint:'2回目の観測時刻で変わったため、切り替え後の時間はこの区間に含めません。',
  statuses:{'same-sign-and-rule':'文字と関係の両方が一致','same-rule-different-sign':'関係は同じだが文字は異なる','different-rule':'別の関係が成立','no-supported-match':'該当する関係なし'},
  guide:'同じ現地時刻が二度現れる理由',basis:'照合した文字と関係',
  parts:{before:'切り替え前',after:'切り替え後'},pair:(side,a,b)=>side+'：命式の'+a+'と日運の'+b,
  none:'照合した二文字の規則に該当する関係はありません。'},
};
const relationshipClockStemRules={
 'Stem combination':['천간합','天干の合'],'Stem clash':['천간충','天干の冲'],
};
function showRelationshipDailyClockChanges(changes,zone,axis){
 if(!changes?.length)return null;
 const word=(tag,fn,klass)=>dateWindowText(tag,l=>fn(relationshipDailyClockCopy[l],l),klass);
 const box=node('details',null,'tg-trace');box.dataset.relationshipDailyClockChanges='';
 box.append(word('summary',t=>t.title),word('p',t=>t.intro,'marker-lens'));
 for(const change of changes){
  const section=node('section');section.dataset.relationshipClockJump=change.direction;
  const time=word('time',(_,l)=>calendarNoonClock(change.utc,zone,l));time.dateTime=change.utc;
  const header=node('h5');header.append(word('span',t=>t.move[change.direction]+' · '),time);section.append(header);
  section.append(word('p',(_,l)=>untimedPillarText(change.beforePillar,l)+' → '+untimedPillarText(change.afterPillar,l)));
  const rows=node('ul');
  for(const [person,{before,after}] of Object.entries(change.byPerson)){
   const item=node('li');
   item.append(word('span',t=>t.persons[person]+': '+t.statuses[before.status]+' → '+t.statuses[after.status]));
   item.dataset.relationshipClockPerson=person;item.dataset.statusBefore=before.status;item.dataset.statusAfter=after.status;
   const proof=node('details',null,'tg-trace');proof.dataset.relationshipClockBasis=axis;
   proof.append(word('summary',t=>t.basis));
   const signs=node('ul');
   for(const [side,evidence] of Object.entries({before,after})){
    const line=node('li');line.dataset.relationshipClockBasisSide=side;
    line.append(word('span',(t,l)=>t.pair(t.parts[side],branchOverlapGlyph(evidence.natal,l,axis==='branch'),
     branchOverlapGlyph(evidence.observed,l,axis==='branch'))+'. '));
    if(!evidence.rules.length)line.append(word('span',t=>t.none));
    for(const [i,rule] of evidence.rules.entries()){
     if(i)line.append(', ');
     const link=word('a',(_,l)=>{
      const names=(axis==='branch'?branchOverlapRules:relationshipClockStemRules)[rule.label];
      return l==='en'?rule.label:names?.[l==='ko'?0:1]??rule.label;
     },'theory-link');
     link.href='natal-interactions.html#'+rule.id;line.append(link);
    }
    signs.append(line);
   }
   proof.append(signs);item.append(proof);rows.append(item);
  }
  section.append(rows);
  if(change.endpoint)section.append(word('p',t=>t.endpoint,'marker-lens'));
  box.append(section);
 }
 const link=word('a',t=>t.guide,'theory-link');link.href='ilun.html#repeated-clock-day-pillar';
 box.append(link);return box;
}

const relationshipObservationSnapshots=new WeakMap();
const relationshipLaterChecks=new WeakMap();
let switchingRelationshipObservation=null;

function showRelationshipObservationDelta(birthA,birthB,first,cue,daeunDirections,practice=null,contextLens=null,draft=null){
 const details=node('details',null,'tg-trace');details.dataset.relationshipObservationDelta='';
 details.append(node('summary','Check what changes on a later date'),
  node('p','Keep both birth charts, the chosen rule and the shared time zone. Compare one person’s evidence only against that same person’s evidence at the first observation.','marker-lens'));
 const link=node('a','See an example where the exact match changes sides','theory-link');link.href='relationship-temperature.html#two-observations';
 const intro=node('p');intro.append(link);details.append(intro);
 const controls=node('form',null,'endpoint-controls analysis-controls');
 // A rollback can make a later instant carry an earlier civil date.
 // Validate the resolved UTC order in compareRelationshipTimingObservations instead.
 const date=node('input');date.type='date';date.name='laterRelationshipDate';date.required=true;date.min='1901-01-01';date.max='2099-12-31';
 const time=node('input');time.type='time';time.name='laterRelationshipTime';
 if(draft){
  date.value=draft.date;time.value=draft.time;details.open=draft.open;
 }else if(practice){date.value=practice.second;time.value=practice.secondTime??practice.time;}
 const fold=node('select');fold.name='laterRelationshipFold';
 const copy={
  en:{date:'Later date',time:'Later time (noon if blank)',fold:'Repeated later time',ask:'Choose an occurrence',earlier:'Earlier occurrence',later:'Later occurrence'},
  ko:{date:'비교할 날짜',time:'비교할 시각 (기본: 정오)',fold:'중복 시각',ask:'순서 선택',earlier:'앞선 시각',later:'뒤의 시각'},
  ja:{date:'後の日付',time:'後の時刻（未入力は正午）',fold:'二度あった時刻',ask:'どちらかを選ぶ',earlier:'早い方',later:'遅い方'},
 };
 const local=(tag,key)=>dateWindowText(tag,l=>copy[l][key]);
 for(const [value,key] of [['','ask'],['earlier','earlier'],['later','later']]){
  const option=local('option',key);option.value=value;fold.append(option);
 }
 for(const [key,input] of [['date',date],['time',time],['fold',fold]]){
  const label=node('label');label.append(local('span',key),input);controls.append(label);
 }
 const foldLabel=fold.closest('label');
 function laterOptions(){
  let options=null;
  if(date.value)try{options=utcOptions(date.value,time.value||'12:00',first.zone);}catch{}
  const repeated=!!options&&options.length>1;
  foldLabel.hidden=!repeated;fold.disabled=!repeated;repeatOffsetNote(fold,options,first.zone);
  return options;
 }
 const laterRead=()=>({date:date.value,time:time.value,fold:fold.disabled?'':fold.value,open:details.open});
 const laterSignature=()=>{const {open,...fields}=laterRead();return JSON.stringify(fields);};
 let appliedLater=null;
 relationshipLaterChecks.set(details,()=>({...laterRead(),checked:appliedLater!==null&&appliedLater===laterSignature()}));
 const initialOptions=laterOptions();
 if(initialOptions?.length>1&&(draft?.fold==='earlier'||draft?.fold==='later'))fold.value=draft.fold;
 const button=node('button','Compare relationship dates');button.type='submit';controls.append(button);
 const status=node('p',null,'marker-lens');status.setAttribute('role','status');
 const results=node('div',null,'hidden-pillars');details.append(controls,status,results);
 if(draft?.date)status.append(dateWindowText('span',l=>({
  en:'Later date and time kept. Compare again to apply the new observation settings.',
  ko:'비교할 날짜와 시각은 그대로입니다. 새 기준으로 비교하려면 다시 비교를 누르세요.',
  ja:'比較先の日付と時刻は保持しています。新しい条件で比較するには、もう一度比較してください。',
 })[l]));
 function statusWith(message){
  status.replaceChildren(message);
  if(results.childElementCount)status.append(' ',timingSettingsText('span','stale'));
 }
 controls.addEventListener('input',event=>{
  if(event.target===date||event.target===time){fold.value='';laterOptions();}
  status.replaceChildren(...(results.childElementCount?[timingSettingsText('span','stale')]:[]));
 });
 controls.addEventListener('submit',event=>{
  event.preventDefault();
  const options=laterOptions();
  if(!options){statusWith(timingSettingsText('span','date'));date.focus();return;}
  if(!options.length){statusWith(timingSettingsText('span','gap'));time.focus();return;}
  if(options.length>1&&!fold.value){statusWith(timingSettingsText('span','repeat'));fold.focus();return;}
  try{
   const pending=document.createDocumentFragment();
   const next={date:date.value,time:time.value,fold:fold.value,zone:first.zone,dayRule:first.dayRule};
   const view=compareRelationshipTimingObservations(birthA,birthB,{...cue,first,second:next,daeunDirections,contextLens});
   const clockCard=node('section',null,'hidden-card');
   clockCard.dataset.relationshipAppliedClocks='';
   clockCard.append(dateWindowText('h4',l=>({
    en:'Observation times used',ko:'비교에 사용한 시각',ja:'比較に使った日時',
   })[l]));
   const clocks=node('dl');
   for(const [key,observation] of [['first',view.before],['second',view.after]]){
    const civil=civilClockAt(Date.parse(observation.utc),observation.zone);
    const values={
     first:{en:'First observation',ko:'기준 시각',ja:'最初の日時'},
     second:{en:'Second observation',ko:'비교 시각',ja:'比較先の日時'},
    };
    const stamp=dateWindowText('time',l=>{
     const locale={en:'en-GB',ko:'ko-KR',ja:'ja-JP'}[l];
     const local=new Intl.DateTimeFormat(locale,{timeZone:observation.zone,dateStyle:'medium',timeStyle:'short',hourCycle:'h23'})
      .format(new Date(observation.utc));
     return local+' ('+utcOffsetLabel(civil.offsetSeconds)+')';
    });
    stamp.dateTime=observation.utc;
    stamp.dataset.appliedDate=civil.date;stamp.dataset.appliedTime=civil.time;stamp.dataset.appliedOffset=utcOffsetLabel(civil.offsetSeconds);
    const line=node('dd');line.dataset.relationshipAppliedClock=key;line.append(stamp);
    if(observation.timeMode==='local-noon')line.append(dateWindowText('span',l=>({
     en:' · local noon (time not entered)',ko:' · 현지 정오 (시각 미입력)',ja:'・時刻未入力のため現地の正午',
    })[l]));
    const group=node('div');group.append(dateWindowText('dt',l=>values[key][l]),line);clocks.append(group);
   }
   const zoneLabel=dateWindowText('p',l=>{
    const locale={en:'en-GB',ko:'ko-KR',ja:'ja-JP'}[l];
    const parts=new Intl.DateTimeFormat(locale,{timeZone:view.before.zone,timeZoneName:'longGeneric'})
     .formatToParts(new Date(view.before.utc));
    const name=parts.find(p=>p.type==='timeZoneName')?.value??utcOffsetLabel(civilClockAt(Date.parse(view.before.utc),view.before.zone).offsetSeconds);
    return ({en:'Time zone: ',ko:'시간대: ',ja:'時間帯：'})[l]+name;
   },'marker-lens');
   zoneLabel.dataset.relationshipAppliedZone=view.before.zone;
   clockCard.append(clocks,zoneLabel);
   pending.append(clockCard,relationshipCutoffNote(view.before.dayRule,true));
   const noonDates=[...new Set([[view.before,first.date],[view.after,next.date]]
    .filter(([observation])=>observation.timeMode==='local-noon').map(([,date])=>date))];

   if(noonDates.length){
    let locale='en';try{locale=relationshipScaleLocale(localStorage.getItem(RELATIONSHIP_SCALE_LOCALE_KEY));}catch{}
    const dates=noonDates.join(', ');
    const copy={
     en:'No observation time was entered for '+dates+', so this comparison uses local noon for that date. Any Daeun duration shown uses that reference. Enter both times to check annual and monthly changes within the interval, or daily changes in a short interval.',
     ko:'시각을 입력하지 않은 날짜('+dates+')는 현지 정오로 비교했습니다. 표시된 대운의 적용 시간도 이 시각까지 계산했습니다. 두 날짜 사이에 세운·월운이 어떻게 달라지는지, 짧은 구간의 일운은 어떻게 바뀌는지 보려면 시각을 둘 다 입력하세요.',
     ja:'時刻を入力していない日（'+dates+'）は現地の正午を基準に比較しました。表示される大運の経過時間もこの正午を基準にしています。区間内の年運・月運や、短い区間の日運の変化を確認するには、両方の時刻を入力してください。',
    };
    const note=node('p',copy[locale],'marker-lens');note.lang=locale;
    note.dataset.relationshipComparisonNoon='';
    pending.append(note);
   }
   const readings={unchanged:'Same checked evidence',withheld:'Period not available at one or both observations',
    'exact-match-ended':'Exact other-chart sign match no longer appears',
    'exact-match-appeared':'Exact other-chart sign match now appears',
    'same-rule-other-sign-appeared':'The same rule now appears with a different sign',
    'same-rule-other-sign-ended':'The same rule no longer appears with that different sign',
    'observed-evidence-changed':'Observed evidence changes'};
   const repeated=showRepeatedRelationshipTimingCues(view.cueCoverage,cue.axis);
   const alignment=showExactRelationshipScaleAlignment(view.exactScaleAlignment);
   if(repeated)pending.append(repeated);
   if(alignment)pending.append(alignment);
   const boundaries=showRelationshipDaeunBoundaries(view.daeunBoundaries,view.before.zone,cue.axis);
   if(boundaries)pending.append(boundaries);
   const solar=showRelationshipSolarIntervals(view.solarIntervals,view.before.zone,cue.axis);
   if(solar)pending.append(solar);
   const dailyJoint=view.jointDailyPeriodEvidence?.status==='checked'?view.jointDailyPeriodEvidence:null;
   const joint=showRelationshipJointPeriods(dailyJoint??view.solarDailyPeriodEvidence??view.jointPeriodEvidence,view.before.zone,!!dailyJoint);
   if(joint)pending.append(joint);
   const dailyOnly=showRelationshipJointPeriods(view.dailyOnlyPeriodEvidence,view.before.zone);
   if(dailyOnly)pending.append(dailyOnly);
   const dailyClockChanges=showRelationshipDailyClockChanges(view.dailyClockChanges,view.before.zone,cue.axis);
   if(dailyClockChanges)pending.append(dailyClockChanges);
   const independent=showRelationshipOneDecade(view.singleDecadeDailyEvidence,view.before.zone)??
    showRelationshipOneDecadeSolar(view.singleDecadeSolarEvidence,view.before.zone);
   if(independent)pending.append(independent);
   const staggered=showRelationshipOneDecadeSolar(view.staggeredDecadeDailyEvidence??view.staggeredDecadeSolarEvidence,view.before.zone);
   if(staggered)pending.append(staggered);
   const balance=showRelationshipReadingBalance(view.questionReadingBalance,view.before.zone);
   if(balance)pending.append(balance);
   if(contextLens&&(!birthA.birthTime||!birthB.birthTime))
    pending.append(showConditionalRelationshipTiming(birthA,birthB,first,next,contextLens,cue));
   const contextual=showRelationshipQuestionProgression(view.questionProgression,view.solarIntervals?.context,view.before.zone,view.questionShortElapsed,view.questionShortJointElapsed,view.questionShortOneDecadeElapsed,view.questionShortStaggeredDecades);
   if(contextual)pending.append(contextual);
   for(const [level,layer] of Object.entries(view.layers)){
    const card=node('section',null,'hidden-card');card.dataset.relationshipDeltaPeriod=level;
    card.dataset.relationshipExactChange=layer.exactBothSides.scope;card.append(node('h4',timingLabels[level]));
    const ref=person=>person==='a'?'Chart A':'Chart B';
    if(layer.exactBothSides.scope==='switches-confirmed-side'){
     card.append(node('p','The exact match appears on '+ref(layer.exactBothSides.before[0])+' first, then on '+ref(layer.exactBothSides.after[0])+'.','marker-lens'));
    }
    const data=node('ul');
    for(const person of ['a','b']){
     const item=layer[person];
     const row=node('li');row.dataset.relationshipDeltaSide=person;row.dataset.change=item.status;row.dataset.natalAxis=cue.axis;
     row.append(dateWindowText('span',l=>{
      const copy={en:readings,ko:{unchanged:'확인한 근거가 같습니다',withheld:'한 시점 이상에서 해당 운을 확인할 수 없습니다','exact-match-ended':'상대 명식과 같던 조합이 이후에는 성립하지 않습니다','exact-match-appeared':'이후에는 상대 명식과 같은 조합이 성립합니다','same-rule-other-sign-appeared':'이후에는 다른 글자로 같은 규칙이 성립합니다','same-rule-other-sign-ended':'이후에는 그 글자로 같은 규칙이 성립하지 않습니다','observed-evidence-changed':'두 시점에서 확인한 근거가 다릅니다'},ja:{unchanged:'確認した根拠は同じです',withheld:'片方または両方の時点で対象の運を確認できません','exact-match-ended':'後の時点では相手の命式と同じ組み合わせが成立しません','exact-match-appeared':'後の時点では相手の命式と同じ組み合わせが成立します','same-rule-other-sign-appeared':'後の時点では別の干支で同じ規則に該当します','same-rule-other-sign-ended':'後の時点ではその干支で同じ規則に該当しません','observed-evidence-changed':'二つの時点で確認した根拠が異なります'}};
      return resultPerson(person,l)+': '+copy[l][item.status]+(l==='ja'?'。':'.');
     }));
     if(layer.periods){
      const summaries=Object.entries(layer.periods).map(([when,models])=>{
       const model=models[person],label=when==='before'?'First':'Later';
       row.dataset[when==='before'?'firstDecadeStatus':'laterDecadeStatus']=model.status;
       const reason=model.status==='direction-not-selected'?'not included in this comparison':
        describeComparisonPeriod({reason:model.status},null);
       return label+': '+(model.status==='active'?'decade '+model.order+', '+model.pillar:reason);
      });
      row.append(' '+summaries.join('; ')+'.');
     }else if(item.before.observed||item.after.observed)row.append(' Period sign: '+(item.before.observed??'not checked')+' / '+(item.after.observed??'not checked')+'.');
     const role=layer.roleChanges[person];
     if(item.status!=='unchanged'||role.status!=='same-ten-god')appendRelationshipRoleChange(row,role);
     data.append(row);
    }
    card.append(data,showJointRelationshipRoleChange(layer.jointRoleChange));pending.append(card);
   }
   results.replaceChildren(pending);
   results.dataset.relationshipLaterUtc=view.after.utc;appliedLater=laterSignature();
   status.replaceChildren(dateWindowText('span',l=>({
    en:'Compared the two observation times. The birth chart comparison is unchanged.',
    ko:'두 시각을 비교했습니다. 원국을 비교한 결과는 그대로입니다.',
    ja:'二つの日時を比較しました。生まれたときの命式の比較結果は変わりません。',
   })[l]));
  }catch(error){statusWith(node('span',error.message));}
 });
 return details;
}

const relationshipBalanceCopy={
 en:{heading:'When working together and adjustment both appear',
  note:'A shared interval is counted once, even when several rules match. The chart positions and timing periods show why the evidence belongs together or stays separate.',
  labels:{'same-pair':'Same pair of chart positions, same person','same-person-different-pairs':'Same person, different chart positions','across-people':'The two cues are on different sides','coordination-only':'Only cooperation cues in the checked evidence','adjustment-only':'Only adjustment cues in the checked evidence',neither:'Neither cue in the checked evidence',unresolved:'Not enough evidence to distinguish the two'},
  anchor:'Confirmed at the same pair of positions:',trace:'See the timing and the two sides',through:' until before ',unknown:'Some natal positions remain unconfirmed.'},
 ko:{heading:'협력과 조율의 근거가 함께 보이는 때',
  note:'같은 시간에 여러 규칙이 성립해도 한 번만 셉니다. 같은 자리의 근거인지, 서로 다른 사람이나 자리에서 나온 근거인지 나누어 봅니다.',
  labels:{'same-pair':'같은 사람의 같은 명식 자리에서 둘 다 확인','same-person-different-pairs':'같은 사람의 서로 다른 자리에서 확인','across-people':'두 근거가 서로 다른 사람 쪽에서 확인됨','coordination-only':'확인한 범위에서는 협력 근거만 있음','adjustment-only':'확인한 범위에서는 조율 근거만 있음',neither:'확인한 범위에서는 두 근거 모두 없음',unresolved:'두 근거를 구분할 정보가 부족함'},
  anchor:'같은 자리에서 두 근거가 확인된 시간:',trace:'시간대별로 두 사람의 근거 보기',through:'부터 다음 시각 직전까지: ',unknown:'원국에서 아직 확정하지 못한 자리도 있습니다.'},
 ja:{heading:'協力とすり合わせの根拠が重なるとき',
  note:'同じ時間帯に複数の規則が当てはまっても、一度だけ数えます。同じ位置の根拠か、別の人や位置から出た根拠かを分けて見ます。',
  labels:{'same-pair':'同じ人の同じ命式位置で両方を確認','same-person-different-pairs':'同じ人の異なる位置で確認','across-people':'二人それぞれに別の根拠がある','coordination-only':'確認した範囲では協力の根拠のみ','adjustment-only':'確認した範囲ではすり合わせの根拠のみ',neither:'確認した範囲ではどちらも該当なし',unresolved:'二つの根拠を区別する情報が不足'},
  anchor:'同じ位置で両方を確認した時間：',trace:'時間帯ごとに二人の根拠を見る',through:'から次の時刻の直前まで：',unknown:'命式には未確定の位置もあります。'},
};

const reciprocalPairCopy={
 en:{heading:'Do both people share the same pair of positions?',
  note:'Only the checked periods are shown. When both people have cues at different pairs of positions, their time is not counted as one shared pair.',
  states:{'both-same-pair':'Both people, at the same pair of positions','both-different-pairs':'Both people, at different pairs of positions',
   'a-only':'A only, at one or more pairs of positions','b-only':'B only, at one or more pairs of positions',
   neither:'Neither at a single pair of positions',unresolved:'Shared pair could not be verified','both-confirmed-pair-unresolved':'Both people have their own confirmed evidence; a shared pair is unverified'}},
 ko:{heading:'두 사람에게 같은 자리 조합이 나타나는 때',
  note:'확인한 운만 비교합니다. 두 사람에게 모두 근거가 있어도, 서로 다른 자리에서 나온 근거는 같은 관계로 묶지 않습니다.',
  states:{'both-same-pair':'같은 자리 조합에서 두 사람 모두 확인','both-different-pairs':'두 사람에게 다른 자리 조합이 각각 확인',
   'a-only':'A에게만 한 자리 조합에서 두 근거 확인','b-only':'B에게만 한 자리 조합에서 두 근거 확인',
   neither:'두 사람 모두 같은 자리에서 함께 확인된 근거 없음',unresolved:'같은 자리인지 확인하지 못함','both-confirmed-pair-unresolved':'두 사람 모두 근거가 확인됐지만 같은 자리 조합인지는 미확정'}},
 ja:{heading:'二人の根拠が同じ命式位置に重なるとき',
  note:'確認できた運だけを比べます。二人に根拠があっても、異なる組み合わせの位置から出たものは一つの関係にまとめません。',
  states:{'both-same-pair':'二人とも同じ組み合わせの位置で確認','both-different-pairs':'二人に異なる組み合わせの位置で確認',
   'a-only':'Aの一つ以上の組み合わせの位置だけで確認','b-only':'Bの一つ以上の組み合わせの位置だけで確認',
   neither:'どちらも一組の位置には両方の根拠なし',unresolved:'同じ組み合わせの位置か未確認','both-confirmed-pair-unresolved':'二人それぞれに確認済みの根拠があるが、同じ位置の組み合わせかは未確認'}},
};

function conditionalPairPositionText(x,l,positionOnly=false){
 const label=pos=>{
  const p={en:{year:'Year',month:'Month',day:'Day',hour:'Hour'},ko:{year:'연',month:'월',day:'일',hour:'시'},ja:{year:'年',month:'月',day:'日',hour:'時'}}[l][pos];
  return p+(x.axis==='branch'?{en:' Branch',ko:'지',ja:'支'}:{en:' Stem',ko:'간',ja:'干'})[l];
 };
 if(positionOnly)return 'A '+label(x.aPosition)+' × B '+label(x.bPosition);
 return 'A '+label(x.aPosition)+' '+branchOverlapGlyph(x.left,l,x.axis==='branch')+' × B '+
  label(x.bPosition)+' '+branchOverlapGlyph(x.right,l,x.axis==='branch');
}

function showConditionalPairTimeline(timeline,zone){
 if(!timeline?.intervals.some(x=>x.sharedPairs.length))return null;
 const copy={
  en:{title:'See what the possible charts share at each time',to:' until ',end:' (end time excluded)',case:(count,total)=>`${count} of ${total} chart pairings`,
   agreements:{'same-exact-pair-in-all':'All pairings share an exact pair of positions and signs.',
    'shared-in-all-pair-varies':'Every pairing has shared evidence, but the exact pair can differ.',
    'shared-in-some':'Only some pairings have shared evidence here.',
    'not-shared-in-checked-scope':'No checked pairing has shared evidence here.'}},
  ko:{title:'시간대별로 공통 근거 확인',to:'부터 ',end:' 직전까지',case:(count,total)=>`명식 조합 ${total}가지 중 ${count}가지`,
   agreements:{'same-exact-pair-in-all':'모든 조합에서 두 사람의 같은 자리와 글자가 확인됩니다.',
    'shared-in-all-pair-varies':'모든 조합에 두 사람의 공통 근거가 있지만, 그 자리나 글자는 달라질 수 있습니다.',
    'shared-in-some':'이 시간대에는 일부 명식 조합에서만 두 사람의 공통 근거가 확인됩니다.',
    'not-shared-in-checked-scope':'확인한 조합 중 이 시간대에 두 사람의 공통 근거가 나타난 경우는 없습니다.'}},
  ja:{title:'時間帯ごとに、命式に共通する根拠を見る',to:'から',end:'の直前まで',case:(count,total)=>`${total} 組中 ${count} 組`,
   agreements:{'same-exact-pair-in-all':'どの組み合わせでも、二人に共通する位置と干支が同じです。',
    'shared-in-all-pair-varies':'どの組み合わせにも二人に共通する根拠がありますが、位置や干支は異なることがあります。',
    'shared-in-some':'この時間帯に二人に共通する根拠があるのは、一部の組み合わせだけです。',
    'not-shared-in-checked-scope':'確認した組み合わせの中に、この時間帯に二人に共通する根拠があるものはありません。'}},
 };
 const t=(tag,fn)=>dateWindowText(tag,l=>fn(copy[l],l));
 const details=node('details',null,'tg-trace');details.dataset.conditionalPairTimeline='';
 details.append(t('summary',c=>c.title));
 const rows=node('ol');
 for(const {startUtc,endExclusiveUtc,elapsedMs,sharedAgreement,states,sharedPairs,sharedTransition,sharedSourceChanges,sharedPairMultiplicity,sharedDailyAlternatives,sharedDailyAnchor,exactPairChanges} of timeline.intervals){
  const row=node('li');row.dataset.conditionalPairInterval=sharedAgreement;row.dataset.elapsedMs=String(elapsedMs);
  const times=node('p');times.append(timingSolarBoundaryTime(startUtc,zone),t('span',c=>c.to),timingSolarBoundaryTime(endExclusiveUtc,zone),t('span',c=>c.end));
  row.append(times,t('p',c=>c.agreements[sharedAgreement]));
  const categories=node('ul');
  for(const {state,cases} of states){
   const item=t('li',(c,l)=>reciprocalPairCopy[l].states[state]+(l==='ja'?'：':': ')+c.case(cases,timeline.cases));
   item.dataset.conditionalPairIntervalState=state;item.dataset.caseCount=String(cases);categories.append(item);
  }
  row.append(categories);
  if(sharedTransition){
   const copy={
    en:{title:'Compared with the previous interval, using the same chart pairings:',retained:'Shared evidence in both intervals',gained:'Shared evidence began',ended:'Shared evidence ended',neither:'No shared evidence in either interval'},
    ko:{title:'같은 명식 조합으로 앞 구간과 비교:',retained:'두 구간 모두 공통 근거 확인',gained:'공통 근거가 새로 확인됨',ended:'공통 근거가 더 이상 확인되지 않음',neither:'두 구간 모두 공통 근거 없음'},
    ja:{title:'同じ命式の組み合わせで直前の時間帯と比較：',retained:'両方の時間帯に共通の根拠あり',gained:'新たに共通の根拠を確認',ended:'共通の根拠が確認できなくなった',neither:'どちらの時間帯にも共通の根拠なし'},
   };
   row.append(t('p',(_,l)=>copy[l].title));
   const changes=node('ul');changes.dataset.conditionalSharedTransition='';
   for(const [key,count] of Object.entries(sharedTransition)){
    if(!count)continue;
    const line=t('li',(c,l)=>copy[l][key]+(l==='ja'?'：':': ')+c.case(count,timeline.cases));
    line.dataset.conditionalSharedChange=key;line.dataset.caseCount=String(count);changes.append(line);
   }
   row.append(changes);
  }
  if(exactPairChanges){
   const words={
    en:{title:'Which exact pairs changed?',keep:'Stayed',start:'Began',end:'Ended',
     note:'An exact pair can end while the same charts still share evidence elsewhere.'},
    ko:{title:'어떤 자리와 글자 쌍이 달라졌나요?',keep:'유지',start:'새로 성립',end:'더는 성립하지 않음',
     note:'이 글자 쌍이 사라져도, 같은 명식 조합의 다른 자리에는 공통 근거가 남을 수 있습니다.'},
    ja:{title:'変わったのはどの位置と干・支の組ですか？',keep:'継続',start:'新たに成立',end:'成立しなくなった',
     note:'この組が成立しなくなっても、同じ命式の別の位置に共通の根拠が残ることがあります。'},
   };
   const changes=node('details',null,'tg-trace');changes.dataset.conditionalExactPairChanges='';
   changes.append(t('summary',(_,l)=>words[l].title),t('p',(_,l)=>words[l].note));
   const lines=node('ul');
   for(const {pair,retained,gained,ended} of exactPairChanges){
    const line=t('li',(c,l)=>conditionalPairPositionText(pair,l)+' · '+
     [[retained,'keep'],[gained,'start'],[ended,'end']].filter(([n])=>n)
      .map(([n,k])=>words[l][k]+(l==='ja'?'：':': ')+c.case(n,timeline.cases)).join(' · '));
    line.dataset.changedExactPair=[pair.axis,pair.aPosition,pair.bPosition].join(':');
    line.dataset.caseRetained=String(retained);line.dataset.caseGained=String(gained);line.dataset.caseEnded=String(ended);
    lines.append(line);
   }
   changes.append(lines);row.append(changes);
  }
  if(sharedSourceChanges){
   const title={en:'The same positions and signs stayed, but their supporting periods changed',
    ko:'자리와 글자는 그대로지만, 근거가 되는 운이 달라졌습니다',ja:'同じ位置と干支で、根拠となる運だけが変わりました'};
   row.append(t('p',(_,l)=>title[l]));
   const changes=node('ul');changes.dataset.conditionalSharedSourceChanges='';
   for(const {pair,before,after,cases} of sharedSourceChanges){
    const line=t('li',(c,l)=>{
     const levels=(values)=>values.map(level=>nativeTimingLevel[l][level]).join(l==='ja'?'・':', ');
     const path=(side,i)=>side+' '+levels(before[i])+(before[i].join(',')===after[i].join(',')?'':' → '+levels(after[i]));
     return conditionalPairPositionText(pair,l)+' · '+path('A',0)+' / '+path('B',1)+' · '+c.case(cases,timeline.cases);
    });
    line.dataset.conditionalSharedSourcePair=[pair.axis,pair.aPosition,pair.bPosition].join(':');
    line.dataset.caseCount=String(cases);
    line.dataset.sourceBefore=before.map(side=>side.join(',')).join('/');
    line.dataset.sourceAfter=after.map(side=>side.join(',')).join('/');
    changes.append(line);
   }
   row.append(changes);
  }
  if(sharedDailyAnchor){
   const {person,sharedCases,withMultiplePairs}=sharedDailyAnchor, side=person.toUpperCase();
   const wording={
    en:`Every checked route to a shared pair of signs needs ${side}’s Ilun. This also holds for the ${withMultiplePairs} of ${sharedCases} chart pairings that have more than one shared pair. Seun and Wolun stay fixed.`,
    ko:`두 사람에게 공통으로 확인된 글자 쌍은 모두 ${side}의 일운이 있어야 성립합니다. 공통 글자 쌍이 있는 명식 조합 ${sharedCases}가지 중 여러 쌍이 나온 ${withMultiplePairs}가지도 마찬가지입니다. 세운과 월운은 그대로 두고 비교했습니다.`,
    ja:`二人に共通する干支の組は、確認できたどの組にも ${side} の日運が必要です。共通する組がある命式 ${sharedCases} 組のうち、複数の組が見つかった ${withMultiplePairs} 組でも同じです。年運と月運は変えずに比較しています。`,
   };
   const sentence=t('p',(_,l)=>wording[l]);sentence.className='marker-lens';
   sentence.dataset.conditionalSharedDailyAnchor=side;
   sentence.dataset.sharedCases=String(sharedCases);sentence.dataset.multipleRoutes=String(withMultiplePairs);
   row.append(sentence);
  }
  if(sharedDailyAlternatives){
   const words={
    en:{intro:'With Seun and Wolun held fixed, one person’s Ilun can be enough to retain a shared pair of signs.',
     either:'Either person’s Ilun is enough',aOnly:'Only A’s Ilun is enough on its own',bOnly:'Only B’s Ilun is enough on its own',
     withoutDay:'No Ilun is needed',both:'Both people’s Ilun are needed'},
    ko:{intro:'세운과 월운은 그대로 두고, 한 사람의 일운만 반영해도 공통 근거가 남는지 비교했습니다.',
     either:'어느 쪽 일운을 반영해도 성립',aOnly:'한 사람만 반영한다면 A의 일운이 필요',bOnly:'한 사람만 반영한다면 B의 일운이 필요',
     withoutDay:'두 사람의 일운을 빼도 성립',both:'두 사람의 일운이 모두 필요'},
    ja:{intro:'年運と月運は固定し、一人の日運だけでも共通の根拠が残るかを比べました。',
     either:'どちらの日運だけでも成立',aOnly:'一人の日運だけなら A の日運が必要',bOnly:'一人の日運だけなら B の日運が必要',
     withoutDay:'二人の日運を除いても成立',both:'二人の日運が必要'},
   };
   const section=node('div');section.dataset.conditionalSharedDailyAlternatives='';
   section.append(t('p',(_,l)=>words[l].intro));
   const lines=node('ul');
   for(const [kind,count] of Object.entries(sharedDailyAlternatives.counts)){
    if(!count)continue;
    const line=t('li',(c,l)=>words[l][kind]+(l==='ja'?'：':': ')+c.case(count,sharedDailyAlternatives.sharedCases));
    line.dataset.conditionalSharedDailyKind=kind;line.dataset.caseCount=String(count);lines.append(line);
   }
   section.append(lines);row.append(section);
  }
  if(sharedPairs.length){
   if(sharedPairMultiplicity){
    const labels={
     en:{one:'Exactly one shared pair of signs',multiple:'Several shared pairs of signs in the same charts',note:'One chart pairing can occur in several rows below. Do not add the row counts.'},
     ko:{one:'공통 근거가 되는 글자 쌍이 하나',multiple:'같은 명식 조합에서 공통 글자 쌍이 두 개 이상',note:'한 명식 조합이 아래 여러 항목에 포함될 수 있으므로 항목별 개수를 합산하지 않습니다.'},
     ja:{one:'根拠となる共通の干・支の組が一つ',multiple:'同じ命式の組み合わせに共通の干・支の組が二つ以上',note:'同じ命式の組み合わせが下の複数の項目に含まれるため、項目ごとの件数は合算しません。'},
    };
    const counts=node('ul');counts.dataset.conditionalPairMultiplicity='';
    for(const key of ['one','multiple']){
     const count=sharedPairMultiplicity[key];
     const line=t('li',(c,l)=>labels[l][key]+(l==='ja'?'：':': ')+c.case(count,timeline.cases));
     line.dataset.conditionalPairMultiplicityKind=key;line.dataset.caseCount=String(count);counts.append(line);
    }
    row.append(counts,t('p',(_,l)=>labels[l].note));
   }
   const positions=node('ul');
   for(const pair of sharedPairs){
    // Localize the label, not the parent of the independently localized
    // disclosure. Replacing the parent's text would remove the applied evidence.
    const item=node('li');
    item.append(t('span',(c,l)=>conditionalPairPositionText(pair,l)+(l==='ja'?'：':': ')+c.case(pair.cases,timeline.cases)));
    item.dataset.conditionalExactPair=[pair.axis,pair.aPosition,pair.bPosition].join(':');item.dataset.caseCount=String(pair.cases);
    if(pair.dailyBasis){
     const labels={
      en:{title:'Is Ilun needed for this pair?',calendarWithoutDay:'Seun and Wolun suffice for both people',
       aNeedsDay:'A’s Ilun is needed',bNeedsDay:'B’s Ilun is needed',bothNeedDay:'Both people’s Ilun is needed',unverified:'The supporting periods are unverified'},
      ko:{title:'이 글자 쌍에 일운이 필요한가요?',calendarWithoutDay:'두 사람 모두 세운과 월운만으로 확인',
       aNeedsDay:'A의 일운이 필요함',bNeedsDay:'B의 일운이 필요함',bothNeedDay:'두 사람 모두 일운이 필요함',unverified:'어느 운이 근거인지는 미확인'},
      ja:{title:'この組に日運は必要ですか？',calendarWithoutDay:'二人とも年運と月運だけで確認',
       aNeedsDay:'Aの日運が必要',bNeedsDay:'Bの日運が必要',bothNeedDay:'二人とも日運が必要',unverified:'根拠となる運は未確認'},
     };
     const basis=node('details',null,'tg-trace');basis.dataset.conditionalExactPairDayBasis='';
     basis.append(t('summary',(_,l)=>labels[l].title));
     const choices=node('ul');
     for(const [kind,count] of Object.entries(pair.dailyBasis)){
      if(!count)continue;
      const line=t('li',(c,l)=>labels[l][kind]+(l==='ja'?'：':': ')+c.case(count,pair.cases));
      line.dataset.conditionalDayBasisKind=kind;line.dataset.caseCount=String(count);choices.append(line);
     }
     basis.append(choices);item.append(basis);
    }
    positions.append(item);
   }
   row.append(positions);
  }
  rows.append(row);
 }
 details.append(rows);
 return details;
}

function showConditionalRelationshipTiming(a,b,first,second,lens,rolePair){
 const copy={
  en:{title:'When a birth time is missing',action:'Compare the possible charts',
   note:'This comparison uses the annual, monthly and daily periods only. Each possible chart pair is kept the same through both dates. Case counts are not probabilities.',
   summary:(a,b,n)=>`Chart A: ${a} possible charts · Chart B: ${b} · ${n} distinct pairings checked`,
   pattern:n=>`${n} chart pairings with these durations`,traces:n=>`${n} distinct traces at the same duration totals`,
   unavailable:'The whole interval or the full set of possible charts could not be checked.',
   time:'Enter both observation times to compare the possible charts.',
   span:'Use two observations less than or equal to 72 hours apart.',track:'Example chart positions for this pattern'},
  ko:{title:'출생 시각을 모를 때',action:'가능한 명식으로 비교',
   note:'세운·월운·일운만 살핍니다. 각 명식 조합을 두 날짜에 똑같이 적용합니다. 경우의 수는 확률이 아닙니다.',
   summary:(a,b,n)=>`A 명식 ${a}가지 · B 명식 ${b}가지 · 총 ${n}가지 조합 확인`,
   pattern:n=>`이 시간 집계가 나온 명식 조합 ${n}가지`,traces:n=>`시간 집계는 같지만 자리나 시간대별 근거가 다른 경우 ${n}가지`,
   unavailable:'두 시점 사이의 운이나 가능한 명식 전체를 확인하지 못했습니다.',
   time:'가능한 명식을 비교하려면 두 시점의 시각을 모두 입력하세요.',
   span:'비교할 두 시점의 간격을 72시간 이내로 설정하세요.',track:'이 결과가 나온 자리 조합 예시'},
  ja:{title:'出生時刻が分からないとき',action:'考えられる命式で比較',
   note:'年運・月運・日運だけを見ます。二つの日時には同じ命式の組み合わせを当てはめます。組み合わせの数は確率ではありません。',
   summary:(a,b,n)=>`命式 A は ${a} 通り、命式 B は ${b} 通り。計 ${n} 組を確認`,
   pattern:n=>`この時間配分になる命式の組み合わせ：${n} 組`,traces:n=>`時間配分が同じでも、位置や時間帯ごとの根拠が異なるもの：${n} 通り`,
   unavailable:'区間全体の運、または考えられる命式のすべてを確認できませんでした。',
   time:'考えられる命式で比較するには、両方の日時の時刻を入力してください。',
   span:'二つの日時の間隔を72時間以内にしてください。',track:'この結果になる位置の組み合わせ例'},
 };
 const root=node('section',null,'hidden-card');root.dataset.conditionalRelationshipTiming='';
 const t=(tag,fn,cls)=>dateWindowText(tag,l=>fn(copy[l],l),cls);
 const button=t('button',c=>c.action);button.type='button';
 const panel=node('div');
 root.append(t('h4',c=>c.title),t('p',c=>c.note,'marker-lens'),button,panel);
 const duration=(ms,l)=>relationshipScaleDuration(ms,l);
 button.addEventListener('click',()=>{
  let result;
  try{result=compareConditionalRelationshipTiming(a,b,{first,second,lens,rolePair});}catch{}
  if(!result?.patterns){
   const kind=result?.reason==='observation-time-not-entered'?'time':result?.reason==='span-too-long'?'span':'unavailable';
   panel.replaceChildren(t('p',c=>c[kind],'marker-lens'));
   return;
  }
  panel.dataset.relationshipConditionalPairings=String(result.cases);
  panel.append(t('p',c=>c.summary(result.counts.a,result.counts.b,result.cases),'marker-lens'));
  const agreement=showConditionalPairTimeline(result.timeline,first.zone);if(agreement)panel.append(agreement);
  const roles=showConditionalRolePaths(result.roleEvidence,first.zone);if(roles)panel.append(roles);
  for(const pattern of result.patterns){
   const group=node('section');group.dataset.relationshipConditionalPattern=String(pattern.cases);
   group.append(t('h5',c=>c.pattern(pattern.cases)));
   const list=node('ul');
   for(const [state,ms] of Object.entries(pattern.totals)){
    if(!ms)continue;
    const line=t('li',(_,l)=>reciprocalPairCopy[l].states[state]+(l==='ja'?'：':': ')+duration(ms,l));
    line.dataset.relationshipConditionalState=state;line.dataset.elapsedMs=String(ms);list.append(line);
   }
   group.append(list);
   if(pattern.distinctTraces>1)group.append(t('p',c=>c.traces(pattern.distinctTraces),'marker-lens'));
   const example=pattern.witnesses[0]?.intervals.flatMap(r=>r.sharedPairs);
   if(example?.length){
    const details=node('details',null,'tg-trace');
    details.append(t('summary',c=>c.track));
    const pairs=node('ul');
    for(const x of new Map(example.map(x=>[[x.axis,x.aPosition,x.bPosition].join('/'),x])).values()){
     pairs.append(t('li',(_,l)=>conditionalPairPositionText(x,l)));
    }
    details.append(pairs);group.append(details);
   }
   panel.append(group);
  }
  button.remove();
 });
 return root;
}

function showConditionalRolePaths(view,zone){
 if(!view)return null;
 const labels={
  en:{title:'Do the possible charts give the same Ten Gods?',intro:'The same branch pair can repeat even when the Day Stem, or the period that supplies the branch, changes.',
   count:n=>n+' possible chart pairings',other:n=>n+' more pairings have other role sequences.',
   none:'This branch pair was not established in this window.',unchecked:'The pair repeats, but the source roles could not be verified.',
   clock:'Day Stem',visible:'Visible stem',principal:'Main hidden stem',to:' to ',end:''},
  ko:{title:'가능한 명식에서 십성도 같을까?',intro:'같은 지지 쌍이 다시 나타나도 일간이나 그 지지를 가져온 운이 달라지면 십성은 다를 수 있습니다.',
   count:n=>'가능한 명식 조합 '+n+'가지',other:n=>'그 밖의 '+n+'가지 조합에서는 다른 십성 흐름이 나타납니다.',
   none:'이 구간에서는 이 지지 쌍이 다시 나타나는 근거를 찾지 못했습니다.',unchecked:'지지 쌍은 다시 나타나지만 운의 십성은 확인하지 못했습니다.',
   clock:'일간',visible:'천간',principal:'지장간 본기',to:'부터 ',end:'까지'},
  ja:{title:'考えられる命式で通変星も同じか',intro:'同じ地支の組み合わせが現れても、日干やその地支が現れた運によって通変星は異なります。',
   count:n=>'考えられる命式の組み合わせ：'+n+' 組',other:n=>'残りの '+n+' 組では通変星の推移が異なります。',
   none:'この時間帯では、この地支の組み合わせの再現は確認できませんでした。',unchecked:'地支の組み合わせは再現しますが、運に対応する通変星は確認できません。',
   clock:'日干',visible:'天干',principal:'蔵干の本気',to:'〜',end:''},
 };
 const t=(tag,f)=>dateWindowText(tag,l=>f(labels[l],l));
 const root=node('details',null,'tg-trace');root.dataset.conditionalRolePaths=String(view.pathCount);
 root.append(t('summary',c=>c.title),t('p',c=>c.intro),t('p',(_,l)=>conditionalPairPositionText(view.position,l,true)));
 for(const path of view.paths){
  const group=node('section');group.dataset.conditionalRolePath=String(path.cases);
  group.append(t('h6',c=>c.count(path.cases)));
  const list=node('ul');
  for(const row of path.intervals){
   const li=node('li');li.dataset.conditionalRoleStatus=row.status;li.dataset.elapsedMs=String(row.elapsedMs);
   const date=node('p');date.append(timingSolarBoundaryTime(row.startUtc,zone),t('span',c=>c.to),timingSolarBoundaryTime(row.endExclusiveUtc,zone),t('span',c=>c.end));
   li.append(date);
   if(row.status!=='checked')li.append(t('p',c=>row.status==='not-established'?c.none:c.unchecked));
   else{
    li.append(t('p',(_,l)=>conditionalPairPositionText({...view.position,left:row.signs[0],right:row.signs[1]},l)));
    for(const [person,roles] of Object.entries(row.roles)){
    const basis=t('p',(c,l)=>person.toUpperCase()+' · '+c.clock+' '+resultSign(roles.anchor,'stem',l));
    basis.dataset.conditionalRoleAnchor=person+':'+roles.anchor;li.append(basis);
    const sources=node('ul');
    for(const source of roles.sources){
     const sub=node('li');sub.dataset.conditionalRoleSource=person+':'+source.level;
     sub.append(t('span',(_,l)=>nativeTimingLevel[l][source.level]+' '+dateResultPillar(source.pillar,l)));
     for(const slot of ['visible','principal']){
      const link=relationshipObservationRoleLink(source[slot].id);link.dataset.roleId=source[slot].id;
      sub.append(t('span',(c,l)=>' · '+c[slot]+(l==='ja'?'：':': ')),link);
     }
     sources.append(sub);
    }
    li.append(sources);
    }
   }
   list.append(li);
  }
  group.append(list);root.append(group);
 }
 if(view.remainingCases)root.append(t('p',c=>c.other(view.remainingCases)));
 return root;
}

function showRelationshipTimedRoleSources(sources){
 if(!sources||!Object.values(sources).some(side=>side.visible==='different-roles'||side.principal==='different-roles'))return null;
 const labels={
  en:{title:'Same branch, different Ten Gods',note:'Read each period’s stems from that person’s own Day Stem.',
   anchor:'Day Stem',visible:'Visible stem',principal:'Main hidden stem',missing:'This basis could not be verified.'},
  ko:{title:'같은 지지에 다른 십성이 나타날 때',note:'각 운의 천간과 지장간 본기를 그 사람의 일간을 기준으로 봅니다.',
   anchor:'일간',visible:'천간',principal:'지장간 본기',missing:'이쪽의 십성 근거는 확인하지 못했습니다.'},
  ja:{title:'地支は同じでも通変星が異なる場合',note:'それぞれの運の天干と蔵干の本気を、本人の日干を基準に見ます。',
   anchor:'日干',visible:'天干',principal:'蔵干の本気',missing:'こちらの通変星の根拠は確認できませんでした。'},
 };
 const t=(tag,fn)=>dateWindowText(tag,l=>fn(labels[l],l));
 const root=node('details',null,'tg-trace');root.dataset.relationshipTimedRoleSources='';
 root.append(t('summary',c=>c.title),t('p',c=>c.note));
 for(const [key,side] of Object.entries(sources)){
  const part=node('section');part.dataset.relationshipTimedRoleSide=key;part.dataset.roleCoverage=side.status;
  part.append(t('p',(c,l)=>key.toUpperCase()+(side.anchor?' · '+c.anchor+' '+resultSign(side.anchor,'stem',l):'')));
  if(side.status!=='checked'){part.append(t('p',c=>c.missing));root.append(part);continue;}
  part.dataset.visibleRoleStatus=side.visible;part.dataset.principalRoleStatus=side.principal;
  const list=node('ul');
  for(const source of side.sources){
   const row=node('li');row.dataset.relationshipTimedRoleLevel=source.level;
   row.append(t('span',(_,l)=>nativeTimingLevel[l][source.level]+' '+dateResultPillar(source.pillar,l)));
   for(const slot of ['visible','principal']){
    const role=relationshipObservationRoleLink(source[slot].id);
    role.dataset.relationshipTimedRoleSlot=slot;role.dataset.roleId=source[slot].id;
    row.append(t('span',(c,l)=>' · '+c[slot]+' '+resultSign(source[slot].stem,'stem',l)+(l==='ja'?'：':': ')),role);
   }
   list.append(row);
  }
  part.append(list);root.append(part);
 }
 return root;
}

function showSharedPairSources(view,zone){
 const result=view.exactPairSources;
 if(!result||!Object.values(result.elapsed).some(Boolean))return null;
 const copy={
  en:{title:'Which periods support the same pair?',note:'A shared annual, monthly or daily period is different from two separately calculated personal Daeun. These durations can overlap.',
   dependency:{a:'Requires A’s Daeun',b:'Requires B’s Daeun','a-b':'Requires both Daeun',neither:'Calendar evidence suffices for both'},
   scope:'Personal Daeun are outside this checked interval.',to:' until ',end:' (end time excluded)',
   elapsed:{sharedCalendar:'Same calendar period',bothPersonalDecades:'Both independently calculated Daeun',differentCalendarOrigins:'Different calendar periods',unconfirmed:'Some sources could not be verified'}},
  ko:{title:'같은 자리 조합을 어떤 운이 뒷받침하나',note:'공통으로 보는 세운·월운·일운과 두 사람에게 각각 계산한 대운을 구분합니다. 시간대는 서로 겹칠 수 있습니다.',
   dependency:{a:'A의 대운이 있어야 성립',b:'B의 대운이 있어야 성립','a-b':'두 사람의 대운이 모두 있어야 성립',neither:'두 사람 모두 세운·월운·일운 근거만으로 성립'},
   scope:'이 비교 구간에는 개인별 대운을 포함하지 않았습니다.',to:'부터 ',end:' 직전까지',
   elapsed:{sharedCalendar:'같은 세운·월운·일운에서 확인',bothPersonalDecades:'두 사람 각자의 대운에서 확인',differentCalendarOrigins:'서로 다른 세운·월운·일운에서 확인',unconfirmed:'일부 근거는 확인하지 못함'}},
  ja:{title:'同じ命式位置の組み合わせを支える運',note:'二人に共通する年運・月運・日運と、個別に計算した二人の大運とを分けて見ます。時間帯は重なることがあります。',
   dependency:{a:'Aの大運が必要',b:'Bの大運が必要','a-b':'二人の大運が必要',neither:'二人とも年運・月運・日運の根拠だけで成立'},
   scope:'この比較区間には個別の大運を含めていません。',to:'から',end:'の直前まで',
   elapsed:{sharedCalendar:'同じ年運・月運・日運で確認',bothPersonalDecades:'二人それぞれの大運で確認',differentCalendarOrigins:'異なる年運・月運・日運で確認',unconfirmed:'根拠の一部は未確認'}},
 };
 const t=(tag,fn,cls)=>dateWindowText(tag,l=>fn(copy[l],l),cls);
 const detail=node('details',null,'tg-trace');detail.dataset.sharedPairSources='';
 detail.append(t('summary',c=>c.title),t('p',c=>c.note,'marker-lens'));
 if(result.personalDecadeScope!=='both-personal-decades-checked')detail.append(t('p',c=>c.scope,'marker-lens'));
 const totals=node('ul');
 for(const [key,ms] of Object.entries(result.elapsed)){
  if(!ms)continue;
  const line=t('li',(c,l)=>c.elapsed[key]+(l==='ja'?'：':': ')+relationshipScaleDuration(ms,l));
  line.dataset.sharedPairSourceTotal=key;line.dataset.elapsedMs=String(ms);totals.append(line);
 }
 detail.append(totals);
 const scopes=result.scopeComparison;
 if(scopes&&(scopes.both.confirmed>scopes.calendar.confirmed||result.scopeNarrowing?.length)){
  const comparison=node('section');comparison.dataset.relationshipDaeunScopeComparison='';
  const words={
   en:{title:'What changes if only one Daeun is counted?',note:'The charts and dates stay fixed. Each interval counts once if any exact pair is shared.',calendar:'Calendar periods only','a-only':'Calendar periods + A’s Daeun','b-only':'Calendar periods + B’s Daeun',both:'Calendar periods + both Daeun',confirmed:'confirmed',notObserved:'no shared pair in the checked scope',unresolved:'not fully checked'},
   ko:{title:'한 사람의 대운만 반영하면 어떻게 달라질까?',note:'명식과 날짜는 그대로 비교합니다. 같은 자리와 글자의 공통 근거가 하나라도 확인되면 해당 시간을 한 번만 셉니다.',calendar:'세운·월운·일운만','a-only':'세운·월운·일운 + A의 대운','b-only':'세운·월운·일운 + B의 대운',both:'세운·월운·일운 + 두 사람의 대운',confirmed:'공통 근거 확인',notObserved:'확인한 범위에서 공통 근거 없음',unresolved:'일부 미확인'},
   ja:{title:'片方の大運だけを含めると何が変わるか',note:'命式と日付は変えません。同じ位置と干支の根拠が一つでもあれば、その時間は一度だけ数えます。',calendar:'年運・月運・日運のみ','a-only':'年運・月運・日運とAの大運','b-only':'年運・月運・日運とBの大運',both:'年運・月運・日運と二人の大運',confirmed:'共通の根拠あり',notObserved:'確認した範囲に共通の根拠なし',unresolved:'一部未確認'},
  };
  comparison.append(dateWindowText('h5',l=>words[l].title),dateWindowText('p',l=>words[l].note,'marker-lens'));
  const entries=node('ul');
  for(const [scope,coverage] of Object.entries(scopes)){
   const row=dateWindowText('li',l=>{
    const copy=words[l],amount=ms=>relationshipScaleDuration(ms,l);
    const values=Object.entries(coverage).filter(([,ms])=>ms).map(([key,ms])=>copy[key]+' ('+amount(ms)+')');
    return copy[scope]+(l==='ja'?'：':': ')+values.join(l==='ja'?'、':'; ');
   });
   row.dataset.relationshipDaeunScope=scope;row.dataset.confirmedMs=String(coverage.confirmed);
   row.dataset.notObservedMs=String(coverage.notObserved);row.dataset.unresolvedMs=String(coverage.unresolved);
   entries.append(row);
  }
  comparison.append(entries);
  if(result.scopeWindows?.length){
   const windows=node('details',null,'tg-trace');windows.dataset.relationshipDaeunScopeWindows='';
   const labels={
    en:{title:'When does a personal Daeun make a difference?',note:'These are checked intervals. If missing evidence could change which Daeun are needed, the interval is not listed.',
     calendar:'Calendar periods were enough','a-only':'A’s Daeun was needed; B’s alone was not enough','b-only':'B’s Daeun was needed; A’s alone was not enough',
     either:'Either Daeun was enough on its own',both:'Both personal Daeun were needed together'},
    ko:{title:'언제 어느 대운이 필요했나요?',note:'확인하지 못한 근거에 따라 필요한 대운이 달라질 수 있는 구간은 표시하지 않습니다.',
     calendar:'세운·월운·일운만으로 성립','a-only':'A의 대운이 필요했고 B의 대운만으로는 성립하지 않음','b-only':'B의 대운이 필요했고 A의 대운만으로는 성립하지 않음',
     either:'어느 한 사람의 대운만으로도 성립',both:'두 사람의 대운이 모두 있어야 성립'},
    ja:{title:'どの時間帯に、どちらの大運が必要でしたか？',note:'未確認の根拠によって必要な大運が変わり得る時間帯は表示しません。',
     calendar:'年運・月運・日運だけで成立','a-only':'Aの大運が必要で、Bの大運だけでは成立しない','b-only':'Bの大運が必要で、Aの大運だけでは成立しない',
     either:'どちらか一人の大運だけで成立',both:'二人の大運がそろって初めて成立'},
   };
   windows.append(dateWindowText('summary',l=>labels[l].title),dateWindowText('p',l=>labels[l].note,'marker-lens'));
   const rows=node('ul');
   for(const span of result.scopeWindows){
    const row=node('li');row.dataset.relationshipDaeunScopeWindow=span.kind;row.dataset.elapsedMs=String(span.elapsedMs);
    row.append(timingSolarBoundaryTime(span.startUtc,zone),t('span',c=>c.to),
     timingSolarBoundaryTime(span.endExclusiveUtc,zone),t('span',c=>c.end),
     dateWindowText('p',l=>labels[l][span.kind]));
    rows.append(row);
   }
   windows.append(rows);comparison.append(windows);
  }
  if(result.scopeNarrowing?.length){
   const proof=node('details',null,'tg-trace');proof.dataset.relationshipScopeNarrowing='';
   const labels={
    en:{title:'Which pairs remain when fewer Daeun are included?',note:'These intervals stay covered by a different exact pair. Only verified pairs are listed.',kept:'Still supported',omitted:'Not supported in this scope'},
    ko:{title:'대운을 일부 빼도 남는 자리 조합은?',note:'다른 자리 조합이 남아 있어 아래 시간에는 공통 근거가 유지됩니다. 확인된 조합만 표시합니다.',kept:'이 범위에서도 성립',omitted:'이 범위에서는 성립하지 않음'},
    ja:{title:'大運を一部除くと、どの組み合わせが残る？',note:'別の位置の組み合わせが残るため、下の時間帯には共通の根拠が引き続きあります。確認できた組み合わせだけを示します。',kept:'この範囲でも成立',omitted:'この範囲では成立しない'},
   };
   proof.append(dateWindowText('summary',l=>labels[l].title),dateWindowText('p',l=>labels[l].note,'marker-lens'));
   for(const {scope,elapsedMs,runs} of result.scopeNarrowing){
    const group=node('section');group.dataset.relationshipScopeNarrowed=scope;group.dataset.elapsedMs=String(elapsedMs);
    group.append(dateWindowText('h6',l=>words[l][scope]+' · '+relationshipScaleDuration(elapsedMs,l)));
    const rows=node('ul');
    for(const span of runs){
     const row=node('li');row.dataset.relationshipScopeNarrowedRun='';
     row.append(timingSolarBoundaryTime(span.startUtc,zone),t('span',c=>c.to),
      timingSolarBoundaryTime(span.endExclusiveUtc,zone),t('span',c=>c.end));
     for(const lane of ['kept','omitted']){
      const line=dateWindowText('p',l=>labels[l][lane]+(l==='ja'?'：':': ')+
       span[lane].map(x=>conditionalPairPositionText(x,l)).join(l==='ja'?'／':'; '));
      line.dataset.relationshipScopeNarrowedLane=lane;
      line.dataset.pairKeys=span[lane].map(x=>[x.axis,x.aPosition,x.bPosition,x.left,x.right].join(':')).join(',');
      row.append(line);
     }
     rows.append(row);
    }
    group.append(rows);proof.append(group);
   }
   comparison.append(proof);
  }
  detail.append(comparison);
 }
 const intervals=node('ul');
 for(const interval of view.intervals){
  if(!interval.sourceTrace?.details.length)continue;
  const row=node('li'),time=node('p');
  time.append(timingSolarBoundaryTime(interval.startUtc,zone),t('span',c=>c.to),timingSolarBoundaryTime(interval.endExclusiveUtc,zone),t('span',c=>c.end));
  row.append(time);
  for(const pair of interval.sourceTrace.details){
   const line=node('p',null,'marker-lens');
   line.append(t('span',(c,l)=>{
    const name=conditionalPairPositionText(pair,l);
    const origins=side=>[...(side.personalDecade?['daeun']:[]),...side.calendar].map(k=>nativeTimingLevel[l][k]).join(l==='ja'?'、':', ');
    return name+' · '+(pair.status==='checked'?'A '+origins(pair.checked.a)+' / B '+origins(pair.checked.b):c.elapsed.unconfirmed);
   }));
   line.dataset.sharedPairTimingSources=[pair.axis,pair.aPosition,pair.bPosition].join(':');
   line.dataset.sourceStatus=pair.status;
   if(pair.status==='checked'){
    line.dataset.aCalendar=pair.checked.a.calendar.join(' ');
    line.dataset.bCalendar=pair.checked.b.calendar.join(' ');
    line.dataset.bothPersonalDecades=String(pair.bothPersonalDecades);
   }
   if(pair.status==='checked'&&pair.decadeDependency!==null){
    const reliance=t('span',c=>' · '+c.dependency[pair.decadeDependency]);
    reliance.dataset.sharedPairDecadeDependency=pair.decadeDependency;
    line.append(reliance);
   }
   row.append(line);
   const roles=showRelationshipTimedRoleSources(pair.roleSources);
   if(roles){
    roles.dataset.relationshipTimedPair=[pair.axis,pair.aPosition,pair.bPosition].join(':');
    roles.dataset.roleElapsedMs=String(interval.elapsedMs);row.append(roles);
   }
  }
  intervals.append(row);
 }
 detail.append(intervals);return detail;
}

function showRelationshipReadingBalance(view,zone){
 if(view?.status!=='checked-evidence')return null;
 const block=node('section',null,'hidden-card');block.dataset.relationshipReadingBalance='';
 const text=(tag,fn,cls)=>dateWindowText(tag,l=>fn(relationshipBalanceCopy[l],l),cls);
 const duration=(ms,l)=>{
  const value=relationshipScaleDuration(ms,l);
  return l==='ja'?value.replace(/(\d)\s+(?=[日時間分秒])/gu,'$1'):value;
 };
 block.append(text('h4',c=>c.heading),text('p',c=>c.note,'marker-lens'));
 const totals=node('ul');
 for(const [state,ms] of Object.entries(view.totals)){
  if(!ms)continue;
  const item=text('li',(c,l)=>c.labels[state]+(l==='ja'?'：':': ')+duration(ms,l));
  item.dataset.relationshipBalanceState=state;item.dataset.elapsedMs=String(ms);totals.append(item);
 }
 block.append(totals);
 const pairTotals=view.exactPairAlignment?.totals;
 const showPairAlignment=pairTotals&&((pairTotals['both-same-pair']??0)+(pairTotals['both-different-pairs']??0)>0||
  view.intervals.some(span=>span.pairAlignment?.aPairs.length&&span.pairAlignment.bPairs.length));
 if(showPairAlignment){
  const shared=node('section');shared.dataset.relationshipExactPairAlignment='';
  const native=(tag,fn,cls)=>dateWindowText(tag,l=>fn(reciprocalPairCopy[l],l),cls);
  shared.append(native('h5',c=>c.heading),native('p',c=>c.note,'marker-lens'));
  const rows=node('ul');
  const unknownWithEvidence=view.exactPairAlignment.unresolvedWithBothSidesMs??0;
  for(const [state,ms] of Object.entries({...pairTotals,unresolved:pairTotals.unresolved-unknownWithEvidence,
   'both-confirmed-pair-unresolved':unknownWithEvidence})){
   if(!ms)continue;
   const line=native('li',(c,l)=>c.states[state]+(l==='ja'?'：':': ')+duration(ms,l));
   line.dataset.relationshipPairAlignmentState=state;line.dataset.elapsedMs=String(ms);rows.append(line);
  }
  shared.append(rows);block.append(shared);
  const sources=showSharedPairSources(view,zone);if(sources)shared.append(sources);
 }
 for(const side of ['a','b']){
  const ms=view.perPerson[side]['same-pair'];
  if(!ms)continue;
  const line=text('p',(c,l)=>side.toUpperCase()+' · '+c.anchor+' '+duration(ms,l),'marker-lens');
  line.dataset.relationshipBalancePerson=side;line.dataset.elapsedMs=String(ms);block.append(line);
 }
 if(view.someNatalRoutesUnconfirmed)block.append(text('p',c=>c.unknown,'marker-lens'));
 const detail=node('details',null,'tg-trace');detail.dataset.relationshipBalanceTrace='';detail.append(text('summary',c=>c.trace));
 const list=node('ul');
 for(const span of view.intervals){
  const row=node('li');row.dataset.relationshipBalanceInterval=span.state;
  row.append(timingSolarBoundaryTime(span.startUtc,zone),text('span',c=>c.through),timingSolarBoundaryTime(span.endExclusiveUtc,zone),text('span',c=>' · '+c.labels[span.state]));
  if(showPairAlignment){
   const actual=span.pairAlignment;
   const lead=dateWindowText('p',l=>reciprocalPairCopy[l].states[actual.bothSidesConfirmed?'both-confirmed-pair-unresolved':actual.state],'marker-lens');
   lead.dataset.relationshipPairAlignmentSpan=actual.state;row.append(lead);
   if(actual.sharedPairs.length){
    const names=node('ul');
    for(const pair of actual.sharedPairs){
     const item=dateWindowText('li',l=>{
      const positions={
       en:{year:'Year',month:'Month',day:'Day',hour:'Hour'},
       ko:{year:'연',month:'월',day:'일',hour:'시'},
       ja:{year:'年',month:'月',day:'日',hour:'時'},
      }[l];
      const axis=pair.axis==='branch'?{en:' Branch',ko:'지',ja:'支'}[l]:{en:' Stem',ko:'간',ja:'干'}[l];
      const name=position=>l==='ko'&&position==='hour'&&pair.axis==='stem'?'시주 천간':positions[position]+axis;
      const left=branchOverlapGlyph(pair.left,l,pair.axis==='branch'),right=branchOverlapGlyph(pair.right,l,pair.axis==='branch');
      return 'A '+name(pair.aPosition)+' '+left+' × B '+name(pair.bPosition)+' '+right;
     });
     item.dataset.relationshipSharedPair=[pair.axis,pair.aPosition,pair.bPosition].join(':');names.append(item);
    }
    row.append(names);
   }
  }
  const evidence=node('ul');
  for(const side of ['a','b'])for(const [lane,rows] of Object.entries(span.witnesses[side]))for(const proof of rows){
   const line=node('li');
   line.dataset.relationshipBalanceWitness=side;line.dataset.lane=lane;
   const link=text('a',(_,l)=>relationshipOverviewRule(proof.rule,l),'theory-link');link.href='natal-interactions.html#'+proof.rule.id;
   const location=text('span',(_,l)=>side.toUpperCase()+' · A '+chartPositionName(proof.aPosition,l)+' / B '+chartPositionName(proof.bPosition,l)+' · ');
   line.append(location,link,text('span',(_,l)=>' · '+proof.periods.map(level=>nativeTimingLevel[l][level]).join(l==='ja'?'、':', ')));
   evidence.append(line);
  }
  if(evidence.childElementCount)row.append(evidence);list.append(row);
 }
 detail.append(list);block.append(detail);
 return block;
}

function showRelationshipObservationSummary(coverage,axis){
 const box=node('section',null,'hidden-card');
 box.dataset.relationshipObservationSummary='';
 const copy={
  en:{title:'Where the selected rule appears',exact:'Same sign and rule',alternate:'Same rule, different sign',none:'No match for this rule in the periods checked.',unavailable:'No period could be checked.',withheld:'Unavailable',notRequested:'Not selected',scales:['Daeun','Year','Month','Day']},
  ko:{title:'이 날짜에 확인된 관계',exact:'같은 글자·같은 규칙',alternate:'다른 글자·같은 규칙',none:'확인한 운에서는 선택한 규칙이 나오지 않았습니다.',unavailable:'확인할 수 있는 운이 없습니다.',withheld:'미확정',notRequested:'미선택',scales:['대운','세운','월운','일운']},
  ja:{title:'この日に確認できた関係',exact:'同じ干支・同じ規則',alternate:'異なる干支・同じ規則',none:'確認した運では選んだ規則に該当しませんでした。',unavailable:'確認できる運がありません。',withheld:'未確定',notRequested:'未選択',scales:['大運','年運','月運','日運']},
 };
 const labels=['daeun','seun','wolun','ilun'];
 const periods=(levels,l)=>levels.map(level=>copy[l].scales[labels.indexOf(level)]).join(l==='ja'?'・':', ');
 box.append(dateWindowText('h4',l=>copy[l].title));
 for(const person of ['a','b']){
  const row=coverage[person],line=node('p',null,'marker-lens');
  line.dataset.relationshipObservationPerson=person;
  line.append(node('strong',person.toUpperCase()+': '));
  const groups=[...row.exact,...row.alternateSign];
  for(const [i,group] of groups.entries()){
   const exact=group.match==='same-sign-and-rule';
   if(i)line.append(' / ');
   const match=dateWindowText('span',l=>copy[l][exact?'exact':'alternate']+' ('+
    contextDecadeSign(group.observed,axis,l)+') · '+periods(group.levels,l));
   match.dataset.relationshipObservationMatch=exact?'exact':'alternate';
   match.dataset.periods=group.levels.join(' ');match.dataset.observed=group.observed;
   line.append(match);
  }
  if(!groups.length)line.append(dateWindowText('span',l=>copy[l][row.checked.length?'none':'unavailable']));
  for(const key of ['withheld','notRequested']){
   if(!row[key].length)continue;
   const gap=dateWindowText('span',l=>' · '+copy[l][key]+': '+periods(row[key],l));
   gap.dataset.relationshipObservationCoverage=key;
   line.append(gap);
  }
  box.append(line);
 }
 return box;
}

const relationshipDayCutoffCopy={
 en:{label:'When does the observation day change?',midnight:'00:00 (midnight)',late:'23:00 (Late Rat)',applied:'Both observations use',single:'Observation day changes at'},
 ko:{label:'관측일을 바꾸는 시각',midnight:'00:00 (자정)',late:'23:00 (야자시)',applied:'두 관측의 날짜 전환 기준',single:'관측일 전환 기준'},
 ja:{label:'観測日の切り替え時刻',midnight:'00:00（午前0時）',late:'23:00（夜子時）',applied:'両方の観測日の切り替え',single:'観測日の切り替え'},
};
function relationshipCutoffNote(dayRule,paired){
 const tag=dateWindowText('p',l=>{
  const copy=relationshipDayCutoffCopy[l];
  return copy[paired?'applied':'single']+': '+copy[dayRule==='late-rat'?'late':'midnight'];
 },'marker-lens');
 tag.dataset.relationshipAppliedDayRule=dayRule;
 return tag;
}
function showRelationshipTiming(pairs,birthA,birthB,contextLens=null,swapped=null){
 const cues=pairs.flatMap(pair=>['stem','branch'].flatMap(axis=>pair[axis].structural.map(rule=>({
  aPosition:pair.aPosition,bPosition:pair.bPosition,axis,ruleId:rule.id,label:rule.label,
  left:pair[axis].left,right:pair[axis].right,
 }))));
 if(!cues.length)return null;
 const scope=node('details',null,'calendar-trace');scope.id='relationship-timing-context';
 scope.append(node('summary','Check a relationship cue on a date'),
  node('p','Choose a date and time to see whether one confirmed pattern from the birth charts appears in each person’s cycles. This doesn’t change the relationship summary.','marker-lens'));
 const guide=node('a','See how the same two charts read on two different dates','theory-link');
 guide.href='relationship-temperature.html#shared-observation';
 const intro=node('p');intro.append(guide);scope.append(intro);
 const form=node('form',null,'endpoint-controls analysis-controls');
 const cue=node('select');cue.name='cue';cue.required=true;
 for(const [i,item] of cues.entries()){
  const option=node('option',item.label+' | A '+positionName(item.aPosition)+' '+item.left+' / B '+positionName(item.bPosition)+' '+item.right);
  option.value=String(i);option.dataset.relationshipCue=[item.axis,item.aPosition,item.bPosition,item.ruleId].join(':');cue.append(option);
 }
 const date=node('input');date.type='date';date.name='date';date.required=true;
 const time=node('input');time.type='time';time.name='time';
 const zone=relationshipForm.elements.zone.cloneNode(true);zone.removeAttribute('id');zone.value=birthA.zone;zone.name='zone';
 const fold=node('select');fold.name='fold';
 const foldCopy={
  en:{label:'Repeated observation time',ask:'Choose an occurrence',earlier:'Earlier occurrence',later:'Later occurrence'},
  ko:{label:'중복 시각',ask:'순서 선택',earlier:'앞선 시각',later:'뒤의 시각'},
  ja:{label:'二度あった時刻',ask:'どちらかを選ぶ',earlier:'早い方',later:'遅い方'},
 };
 const localFold=(tag,key)=>dateWindowText(tag,l=>foldCopy[l][key]);
 for(const [value,key] of [['','ask'],['earlier','earlier'],['later','later']]){
  const item=localFold('option',key);item.value=value;fold.append(item);
 }
 for(const [title,field] of [
  [{en:'Confirmed rule',ko:'확인된 규칙',ja:'確認済みの規則'},cue],
  [{en:'Observation date',ko:'비교 날짜',ja:'比較日'},date],
  [{en:'Time (noon if blank)',ko:'비교 시각 (기본: 정오)',ja:'比較時刻（未入力は正午）'},time],
  [{en:'Shared time zone',ko:'공통 시간대',ja:'共通の時間帯'},zone],
 ]){
  const label=node('label');label.append(dateWindowText('span',l=>title[l]),field);form.append(label);
 }
 const foldLabel=node('label');foldLabel.append(localFold('span','label'),fold);form.append(foldLabel);
 const boundary=node('select');boundary.name='observationDayRule';
 for(const [value,key] of [['midnight','midnight'],['late-rat','late']]){
  const option=dateWindowText('option',l=>relationshipDayCutoffCopy[l][key]);option.value=value;boundary.append(option);
 }
 const boundaryLabel=node('label');
 boundaryLabel.append(dateWindowText('span',l=>relationshipDayCutoffCopy[l].label),boundary);
 form.append(boundaryLabel);
 function clockOptions(){
  let options=null;
  if(date.value)try{options=utcOptions(date.value,time.value||'12:00',zone.value);}catch{}
  const repeated=!!options&&options.length>1;
  foldLabel.hidden=!repeated;fold.disabled=!repeated;
  repeatOffsetNote(fold,options,zone.value);
  return options;
 }
 const directionFields=node('details',null,'tg-trace');
 directionFields.append(node('summary','Add each person’s Daeun (optional)'));
 directionFields.append(node('p','Choose a direction separately for each chart, or request the traditional rule using the confirmed birth-year stem and the selected rule input. An unknown birth clock is not chosen.','marker-lens'));
 const directions={},sexRules={};
 for(const [key,person] of [['a','Chart A'],['b','Chart B']]){
  const select=node('select');select.name='observationDaeun'+key.toUpperCase();
  for(const [value,text] of [['','Do not include'],['forward','Forward'],['reverse','Reverse'],['birth-rule','Use the birth-year rule']]){
   const opt=node('option',text);opt.value=value;select.append(opt);
  }
  const label=node('label',person+' Daeun direction');label.append(select);directionFields.append(label);directions[key]=select;
  const field=node('select');field.name='observationDaeunSex'+key.toUpperCase();
  for(const [value,text] of [['','Choose rule input'],['male','Male rule input'],['female','Female rule input']]){
   const opt=node('option',text);opt.value=value;field.append(opt);
  }
  field.value=(key==='a'?birthA.daeunSex:birthB.daeunSex)??'';
  const sexLabel=node('label',person+' traditional Daeun rule input');sexLabel.append(field);
  sexLabel.hidden=true;field.disabled=true;
  directionFields.append(sexLabel);sexRules[key]=field;
  select.addEventListener('change',()=>{
   const chosen=select.value==='birth-rule';
   sexLabel.hidden=!chosen;field.disabled=!chosen;field.required=chosen;
  });
 }
 const decadeLesson=node('a','See one person’s decade change while the other is withheld','theory-link');
 decadeLesson.href='relationship-temperature.html#separate-daeun';
 const decadeGuide=node('p');decadeGuide.append(decadeLesson);directionFields.append(decadeGuide);
 form.append(directionFields);
 const matches=(chart,date)=>chart.birthDate===date&&chart.birthTime===relationshipPractice.time&&
  chart.zone===relationshipPractice.zone&&chart.dayRule===relationshipPractice.dayRule&&
  (chart.birthLongitude==null||chart.birthLongitude==="");
 const preset=relationshipPractice&&matches(birthA,relationshipPractice.aDate)&&matches(birthB,relationshipPractice.bDate)?relationshipPractice.observation:null;
 const cueIndex=preset?cues.findIndex(item=>Object.entries(preset.cue).every(([key,value])=>item[key]===value)):-1;
 let practice=cueIndex>=0?preset:null;
 if(practice){
  cue.value=String(cueIndex);date.value=practice.first;time.value=practice.time;
  directions.a.value=practice.directions.a;directions.b.value=practice.directions.b;
  directionFields.open=true;
  scope.open=true;
  scope.append(node('p','Two fictional observations are ready. Select Check this date first, then compare with the later date.','marker-lens'));
 }
 const submit=node('button','Check this date');submit.type='submit';form.append(submit);
 const status=node('p',null,'marker-lens');status.setAttribute('role','status');
 const results=node('div',null,'hidden-pillars');
 scope.append(form,status,results);clockOptions();
 let appliedCueAndZone=null,appliedFields=null;
 const getPerson=key=>({direction:directions[key].value,ruleInput:sexRules[key].value});
 const readFields=()=>({index:Number(cue.value),date:date.value,time:time.value,zone:zone.value,
  fold:fold.disabled?'':fold.value,cutoff:boundary.value,a:getPerson('a'),b:getPerson('b')});
 const signature=()=>JSON.stringify(readFields());
 relationshipObservationSnapshots.set(scope,()=>{
  const fields=readFields(),target=cues[fields.index];
  if(!target)return null;
  const checked=appliedFields!==null&&appliedFields===signature();
  const later=checked?results.querySelector(':scope > [data-relationship-observation-delta]'):null;
  return {fields,target,checked,later:relationshipLaterChecks.get(later)?.()??null,
   open:scope.open,openDirections:directionFields.open};
 });
 // Carry only the specific pair reflected by the two exchanged charts. A matching
 // rule name at a different position or with different signs is not the same cue.
 if(swapped){
  const {target,fields}=swapped;
  const i=cues.findIndex(x=>x.axis===target.axis&&x.ruleId===target.ruleId&&
    x.aPosition===target.bPosition&&x.bPosition===target.aPosition&&x.left===target.right&&x.right===target.left);
  if(i>=0){
   cue.value=String(i);date.value=fields.date;time.value=fields.time;
   zone.value=fields.zone;boundary.value=fields.cutoff;
   if(clockOptions()?.length>1)fold.value=fields.fold;
   for(const [key,saved] of [['a',fields.b],['b',fields.a]]){
    directions[key].value=saved.direction;
    directions[key].dispatchEvent(new Event('change'));
    sexRules[key].value=saved.ruleInput;
   }
   scope.open=swapped.open;directionFields.open=swapped.openDirections;
  }else swapped=null;
 }
 let restoreLater=swapped?.later;
 function statusWith(message){
  status.replaceChildren(message);
  if(results.childElementCount)status.append(' ',timingSettingsText('span','stale'));
 }
 form.addEventListener('input',event=>{
  if([date,time,zone].includes(event.target)){fold.value='';clockOptions();}
  status.replaceChildren(...(results.childElementCount?[timingSettingsText('span','stale')]:[]));
  if(practice){practice=null;relationshipPractice=null;}
 });
 form.addEventListener('submit',event=>{
  event.preventDefault();
  const heldLater=restoreLater;restoreLater=null;
  const picked=cues[Number(cue.value)];if(!picked)return;
  const options=clockOptions();
  if(!options){statusWith(timingSettingsText('span','date'));date.focus();return;}
  if(!options.length){statusWith(timingSettingsText('span','gap'));time.focus();return;}
  if(options.length>1&&!fold.value){statusWith(timingSettingsText('span','repeat'));fold.focus();return;}
  try{
   const daeunDirections=directions.a.value||directions.b.value?{a:directions.a.value,b:directions.b.value}:undefined;
   const observation={date:date.value,time:time.value,zone:zone.value,fold:fold.value,dayRule:boundary.value};
   const sourceA=directions.a.value==='birth-rule'?{...birthA,daeunSex:sexRules.a.value}:birthA;
   const sourceB=directions.b.value==='birth-rule'?{...birthB,daeunSex:sexRules.b.value}:birthB;
   const result=relationshipTimingContext(sourceA,sourceB,{...picked,daeunDirections,observation});
   if(result.status!=='compared'){
    statusWith(dateWindowText('span',l=>({en:'This cue does not have two confirmed birth signs.',ko:'이 관계를 확인하려면 두 출생 명식의 해당 글자가 모두 확정되어야 합니다.',ja:'この関係を確認するには、両方の命式で該当する干支が確定している必要があります。'})[l]));
    return;
   }
   const pending=document.createDocumentFragment();
   pending.append(relationshipCutoffNote(result.observation.dayRule,false),showRelationshipObservationSummary(result.cueCoverage,picked.axis));
   const descriptions={'same-sign-and-rule':'The period repeats the other person’s sign and the selected rule.',
    'same-rule-different-sign':'The selected rule recurs with a different sign.',
    'different-rule':'A different traditional rule matches here.',
    'no-supported-match':'No supported match at this position.',
    'period-unavailable':'This period is not available for the observation.'};
   for(const [level,row] of Object.entries(result.layers)){
    const card=node('section',null,'hidden-card');card.dataset.relationshipObservationLayer=level;
    card.append(node('h4',level==='daeun'?'Daeun: two separate decade sequences':timingLabels[level]+': '+(row.pillar??'Not available')));
    for(const [key,person] of [['a','Chart A'],['b','Chart B']]){
     const trace=row[key],line=node('p',person+' '+positionName(trace.position)+' '+trace.natal+
      (trace.observed?' / period '+trace.observed+'. ':'. ')+descriptions[trace.status],'marker-lens');
     line.dataset.natalAxis=picked.axis;
     if(level==='daeun'){
      const model=row.periods[key];
      const states={'direction-not-selected':'Direction not selected.','birth-time-required':'Birth time not confirmed.',
       'birth-rule-unresolved':'The possible birth years give no single selected direction.',
       'before-birth':'Observation is before birth.','before-first':'Observation is before the first modeled decade.',
       'after-coverage':'Observation is beyond the modeled decades.'};
      const detail=dateWindowText('p',l=>{
       if(l==='en')return person+': '+(model.status==='active'?'decade '+model.order+' ('+model.direction+'), '+model.pillar+'.':states[model.status]);
       const state=model.status==='direction-not-selected'?'not-selected':model.status;
       return resultPerson(key,l)+': '+(state==='active'?resultDecadeCandidate(model,l)+' ('+resultTimingDirection(model.direction,l)+')':(resultDecadeFallback[l][state]??resultDecadeFallback[l].unknown))+(l==='ja'?'。':'.');
      },'marker-lens');
      detail.dataset.observationDaeunStatus=model.status;card.append(detail);
      const basis=model.directionBasis;
      if(basis?.yearStem&&basis.yearStemPolarity)card.append(node('p',person+' birth-year rule: confirmed '+basis.yearStem+' ('+basis.yearStemPolarity+').','marker-lens'));
      if(basis?.alternatives.length){
       const alternatives=node('ul');alternatives.dataset.relationshipBirthRuleAlternatives=key;
       for(const row of basis.alternatives)alternatives.append(node('li',(row.condition==='before'?'Before':'At or after')+' '+basis.cutover.name+': '+row.yearStem+' → '+row.direction+'.'));
       card.append(alternatives);
      }
      if(model.window){
       const interval=node('p',null,'marker-lens');
       interval.dataset.relationshipDecadeWindow=key;
       interval.dataset.nativeDateWindowText='';
       const renderInterval=()=>{
        const lang=relationshipScaleLocale(document.documentElement.lang);
        const fmt=new Intl.DateTimeFormat({en:'en-GB',ko:'ko-KR',ja:'ja-JP'}[lang],{
         timeZone:result.observation.zone,year:'numeric',month:'long',day:'numeric',hour:'2-digit',minute:'2-digit',hourCycle:'h23',
        });
        const time=instant=>{const stamp=node('time',fmt.format(new Date(instant)));stamp.dateTime=instant;return stamp;};
        const start=time(model.window.startUtc),end=time(model.window.endExclusiveUtc);
        interval.lang=lang;
        if(lang==='ko')interval.replaceChildren('계산상 적용 기간: ',start,'부터 ',end,' 직전까지.');
        else if(lang==='ja')interval.replaceChildren('計算上の適用期間：',start,'から',end,'の直前まで。');
        else interval.replaceChildren('Calculated period: ',start,' up to, but not including, ',end,'.');
       };
       dateWindowTextBindings.set(interval,renderInterval);renderInterval();card.append(interval);
      }
     }
     line.dataset.relationshipObservationPerson=key;line.dataset.match=trace.status;card.append(line);
    const role=result.cueRoleTiming?.[level]?.[key];
    if(role?.status==='same-ten-god'&&trace.status!=='same-sign-and-rule'){
     const note=node('p',null,'marker-lens');note.dataset.relationshipRoleComparison=key;
     note.append(dateWindowText('span',l=>({en:person+': same Ten God (',ko:key.toUpperCase()+' 명식: 십성은 같습니다 (',ja:'命式'+key.toUpperCase()+'：通変星は同じです（'})[l]),
      relationshipObservationRoleLink(role.observedRole),
      dateWindowText('span',l=>({
       en:', '+(role.slot==='visible'?'visible stem':'principal hidden stem')+'), even though this period does not repeat the other chart’s sign and selected rule.',
       ko:' · '+(role.slot==='visible'?'천간':'지장간의 본기')+'). 다만 이 운에서는 상대 명식의 글자와 선택한 규칙이 함께 되풀이되지는 않습니다.',
       ja:'・'+(role.slot==='visible'?'天干':'蔵干の本気')+'）。ただし、この運では相手の命式の字と選んだ規則の両方が再現されるわけではありません。'
      })[l]));
     card.append(note);
    }
    }
    pending.append(card);
   }
   const pairedRoles=showRelationshipObservedRolesBetweenPeople(result.roleBetweenPeople);if(pairedRoles)pending.append(pairedRoles);
   const nextCueAndZone=JSON.stringify([picked.axis,picked.aPosition,picked.bPosition,picked.ruleId,result.observation.zone]);
   const previous=appliedCueAndZone===nextCueAndZone?results.querySelector(':scope > [data-relationship-observation-delta]'):null;
   const fields=previous?.querySelector(':scope > form')?.elements;
   const draft=fields?{
    date:fields.laterRelationshipDate.value,time:fields.laterRelationshipTime.value,
    fold:fields.laterRelationshipFold.disabled?'':fields.laterRelationshipFold.value,open:previous.open,
   }:heldLater??null;
   const delta=showRelationshipObservationDelta(sourceA,sourceB,observation,picked,daeunDirections,practice,contextLens,draft);
   pending.append(delta);
   results.replaceChildren(pending);
   appliedCueAndZone=nextCueAndZone;appliedFields=signature();
   results.dataset.relationshipObservationUtc=result.observation.utc;
   status.replaceChildren(dateWindowText('span',l=>({
    en:'Checked this observation in '+result.observation.zone+'.',
    ko:result.observation.zone+' 시간대에서 이 관측을 확인했습니다.',
    ja:result.observation.zone+' の時刻でこの観測を確認しました。',
   })[l]));
   if(heldLater?.checked&&delta.querySelector(':scope > form')?.checkValidity())
    delta.querySelector(':scope > form').requestSubmit();
  }catch(error){statusWith(node('span',error.message));}
 });
 return {scope,recheck:()=>{if(swapped?.checked&&form.checkValidity())form.requestSubmit();}};
}

function relationshipObservationRoleLink(id){
 const label=id.split('-').map(w=>w[0].toUpperCase()+w.slice(1)).join(' ');
 const cite=dateWindowText('a',l=>longSolarRoleName({id,label},l),'theory-link');cite.href='ten-gods.html#'+id;return cite;
}
function appendRelationshipObservationRole(line,key,role){
 const chart=key.toUpperCase();
 const label=dateWindowText('span',l=>({en:'Chart '+chart+': ',ko:chart+' 명식: ',ja:'命式'+chart+'：'})[l]);
 line.append(label);
 if(!role.role){
  line.append(dateWindowText('span',l=>({en:'Role withheld.',ko:'십성을 확인하지 못했습니다.',ja:'通変星は確定できません。'})[l]));return;
 }
 line.append(dateWindowText('span',l=>{
  const from=longSolarStemLabel(role.anchor,l),to=longSolarStemLabel(role.stem,l);
  return l==='en'?from+' reads '+to+' as ':l==='ko'?from+' 일간에서 '+to+'의 십성은 ':from+'の日干から見た'+to+'の通変星は';
 }),relationshipObservationRoleLink(role.role),dateWindowText('span',l=>({en:'.',ko:'입니다.',ja:'です。'})[l]));
}
function showRelationshipObservedRolesBetweenPeople(levels){
 if(!levels||!Object.keys(levels).length)return null;
 const details=node('details',null,'tg-trace');details.dataset.rolesBetweenPeople='';
 details.append(node('summary','Compare the two charts’ roles on this date'),
  node('p','For each person, read the Ten Gods from their own Day Stem. The same role can appear in both charts for different reasons. That doesn’t make the charts or the people alike, and it doesn’t change the relationship summary.','marker-lens'));
 const states={
  'same-role-same-basis':'Same role and same stem basis',
  'same-role-different-basis':'Same role, different stem bases',
  'same-relation-different-role':'Same Five-Phase relation, different Ten Gods',
  'different-relation':'Different Five-Phase relations',
  withheld:'One or both roles are not available',
 };
 for(const [level,view] of Object.entries(levels)){
  const section=node('div');section.dataset.observedRoleBetweenLevel=level;section.dataset.observedRoleBetweenStatus=view.status;
  section.append(node('h5',timingLabels[level]+': '+states[view.status]),
   node('p',view.slot==='visible'?'Visible stem check':'Principal hidden stem check','marker-lens'));
  const lines=node('ul');
  for(const key of ['a','b']){
   const line=node('li');line.dataset.observedRoleBetweenSide=key;
   appendRelationshipObservationRole(line,key,view[key]);lines.append(line);
  }
  section.append(lines);details.append(section);
 }
 const guide=node('a','See why the same timing sign can give two roles','theory-link');
 guide.href='relationship-temperature.html#observed-roles-across-charts';const line=node('p');line.append(guide);details.append(line);
 return details;
}

function conditionalPairWindow(order,current){
 const other=order.filter(candidate=>candidate!==current&&['a','b'].some(person=>{
  const first=current.natal[person],second=candidate.natal[person];
  const firstPossible=first.possibility?.supported.length>0,secondPossible=second.possibility?.supported.length>0;
  return firstPossible&&(secondPossible||second.status==='observed')||secondPossible&&first.status==='observed';
 }));
 if(!other.length)return null;
 const detail=node('details',null,'tg-trace');detail.dataset.relationshipJointOrigins='';
 detail.append(node('summary','Could two pairs appear in the same possible birth chart?'));
 const select=node('select');select.name='jointPairOrigin';
 const label=node('label',null,'marker-select');
 label.append(dateWindowText('span',l=>({en:'Second pair',ko:'함께 볼 관계',ja:'もう一方の関係'})[l]),' ',select);
 const placeholder=dateWindowText('option',l=>({en:'Choose another pair',ko:'비교할 관계 선택',ja:'比較する関係を選択'})[l]);
 placeholder.value='';select.append(placeholder);
 for(const [i,row] of other.entries()){
  const option=dateWindowText('option',l=>resultRule(row.label,l)+' · '+
   row.signs.map(sign=>resultSign(sign,row.axis,l)).join(' / '));
  option.value=String(i);option.dataset.jointPairRule=row.id;option.dataset.jointPairSigns=row.signs.join('/');
  select.append(option);
 }
 const result=node('div');
 result.setAttribute('aria-live','polite');
 select.addEventListener('change',()=>{
  result.replaceChildren();
  if(select.value==='')return;
  const both=compareConditionalPairOrigins(order,current,other[Number(select.value)]);
  for(const [person,title] of [['a','Chart A'],['b','Chart B']]){
   const {status,witnesses,confirmedPair}=both[person];
   if(status==='not-compared')continue;
   const sentences={
    'shared-natal-candidate':{en:'Both pairs can appear in the same modeled birth chart.',
     ko:'두 관계가 같은 명식 후보에 함께 나타날 수 있습니다.',ja:'同じ命式候補に二つの関係が現れることがあります。'},
    'separate-natal-candidates':{en:'Each pair is individually possible, but no single modeled birth chart contains both.',
     ko:'각 관계는 따로 성립할 수 있지만, 두 관계가 함께 나타나는 후보는 없습니다.',
     ja:'それぞれの関係が成立する候補はありますが、両方がそろう候補はありません。'},
    'one-pair-not-modeled':{en:'At least one pair is absent from the modeled birth charts.',
     ko:'적어도 한 관계는 명식 후보 어디에도 나타나지 않습니다.',ja:'少なくとも一方の関係は、どの命式候補にも現れません。'},
   };
   const line=node('p',null,'marker-lens');
   line.append(dateWindowText('span',l=>({en:title,ko:'사주 '+person.toUpperCase(),ja:'命式 '+person.toUpperCase()})[l]+
    (l==='ja'?'：':': ')+sentences[status][l]));
   if(confirmedPair){
    line.dataset.jointPairConfirmed=confirmedPair;
    line.append(dateWindowText('span',l=>{
     const first=confirmedPair==='first';
     return {en:' The '+(first?'first':'second')+' pair is already confirmed. The other pair appears in at least one possible chart.',
      ko:' '+(first?'첫 번째':'두 번째')+' 관계는 원국에서 이미 확인됐고, 나머지 관계가 성립하는 명식 후보가 하나 이상 있습니다.',
      ja:' '+(first?'一つ目':'二つ目')+'の関係は命式で確認済みです。もう一方の関係が現れる候補も一つ以上あります。'}[l];
    }));
   }
   line.dataset.jointPairSide=person;line.dataset.jointPairStatus=status;
   if(witnesses.length){
    const w=witnesses[0].pillars;
    const example=dateWindowText('span',l=>({en:' One possible chart: ',ko:' 명식 후보 예: ',ja:' 命式候補の例：'})[l]+
     Object.entries(w).map(([name,value])=>resultPosition(name,l)+(l==='ja'?'：':' ')+untimedPillarText(value,l))
      .join(l==='ja'?'、':', ')+(l==='ja'?'。':'.'));
    example.dataset.jointPairHour=w.hour;line.append(example);
   }
   result.append(line);
  }
  result.append(node('p','No birth time was chosen. This check does not change the relationship temperature.','marker-lens'));
 });
 const guide=node('a','See when two possible pairs cannot coexist','theory-link');
 guide.href='relationship-temperature.html#joint-natal-pairs';
 const line=node('p');line.append(guide);detail.append(label,result,line);return detail;
}

function showRelationshipPairOrigins(groups,{symbolic=false}={}){
 if(!groups.length)return null;
 const details=node('details',null,'tg-trace');details.dataset[symbolic?'symbolicPairOrigins':'relationshipPairOrigins']='';
 details.append(node('summary',symbolic?'Where do the same symbolic markers already appear?':'Where do the same sign pairs already appear?'),
  node('p',symbolic?'Wonjin, Gwimun and other symbolic checks are listed separately. They do not contribute to the relationship temperature or describe anyone’s character.':
   'A rule can already link the same two signs within one birth chart. Repeated locations describe where that pair appears, not extra weight or a change to the relationship temperature.','marker-lens'));
 const select=node('select');select.name=symbolic?'markerOrigin':'pairOrigin';
 const caption=node('label',symbolic?'Symbolic rule and sign pair ':'Structural rule and sign pair ','marker-select');caption.append(select);
 const body=node('div');body.dataset[symbolic?'symbolicPairOriginResult':'relationshipPairOriginResult']='';
 const order=[...groups].sort((a,b)=>a.label.localeCompare(b.label)||a.signs.join(' ').localeCompare(b.signs.join(' ')));
 for(const [i,item] of order.entries()){
  const option=node('option',item.label+' | '+item.signs.join(' / '));option.value=String(i);
  option.dataset.pairOriginRule=item.id;option.dataset.pairOriginSigns=item.signs.join('/');select.append(option);
 }
 const render=()=>{
  const current=order[Number(select.value)];
  body.replaceChildren();
  if(!current)return;
  body.dataset.origin=current.status;
  const link=node('a',current.label,'theory-link');link.href='natal-interactions.html#'+current.id;
  const lead=node('p','Rule: ','marker-lens');lead.append(link);body.append(lead);
  for(const [person,label] of [['a','Chart A'],['b','Chart B']]){
const evidence=current.natal[person];
   const line=dateWindowText('p',l=>{
    const title=({en:label,ko:'명식 '+person.toUpperCase(),ja:'命式 '+person.toUpperCase()})[l]+': ';
    if(evidence.status==='observed'){
     const pairs=evidence.positions.map(positions=>positions.map(({position,sign})=>resultPosition(position,l)+' '+resultSign(sign,current.axis??'branch',l)).join(toolResultCopy[l].levelJoin)).join('; ');
     const rest=evidence.unchecked.length?({en:' Other birth positions remain unchecked.',ko:' 다른 원국 자리는 아직 확인되지 않았습니다.',ja:' 命式の他の位置は未確認です。'})[l]:'';
     return title+pairs+(l==='ja'?'。':'.')+rest;
    }
    return title+(evidence.status==='unchecked'?{en:'No confirmed occurrence; some birth positions remain unchecked.',ko:'확인한 원국 자리에는 없으며, 아직 확인하지 못한 자리가 있습니다.',ja:'確認した位置にはなく、一部に未確認の位置があります。'}[l]:
     {en:'Not found among the confirmed birth signs.',ko:'확인한 원국 자리에서는 찾지 못했습니다.',ja:'確認した命式の位置には見つかりませんでした。'}[l]);
   },'marker-lens');
   line.dataset.natalPairOriginSide=person;body.append(line);
   if(evidence.possibility){
    const {status,supported}=evidence.possibility;
    const caption={
     'no-modeled-chart':'None of the modeled birth charts contain this exact pair.',
     'all-modeled-charts':'Every modeled birth chart contains this pair, though its positions can depend on birth time.',
     'some-modeled-charts':'Some modeled birth charts contain this pair; others do not.'
    }[status];
    const note=node('p',label+': '+caption,'marker-lens');note.dataset.natalPairPossibleSide=person;
    if(status==='some-modeled-charts'){
     const hours=[...new Set(supported.map(row=>row.pillars.hour))];
     note.append(' Example compatible Hour Pillars: '+hours.slice(0,3).join(', ')+
      (hours.length>3?' and others.':'.')+' No birth hour is selected.');
    }
    body.append(note);
   }
  }
  const seen=node('ul');
  for(const {a,b} of current.cross){
   seen.append(dateWindowText('li',l=>resultPerson('a',l)+' '+resultPositionSign(a,l,current.axis??'branch')+' / '+resultPerson('b',l)+' '+resultPositionSign(b,l,current.axis??'branch')));
  }
  body.append(node('p','Checked cross-chart positions:','marker-lens'),seen);
  if(!symbolic){const joint=conditionalPairWindow(order,current);if(joint)body.append(joint);}
 };
 select.addEventListener('change',render);render();
 details.append(caption,body);
 if(symbolic){
  const guide=node('a','See how two symbolic rules can use the same signs','theory-link');
  guide.href='relationship-temperature.html#symbolic-pair-origins';const line=node('p');line.append(guide);details.append(line);
 }
 return details;
}

function traditionalPartnerSymbolPanel(a,b){
 const panel=node('details',null,'hidden-card');panel.dataset.traditionalPartnerSymbols='';
 const guide=node('a','Read how this historical convention works','theory-link');
 guide.href='relationship-temperature.html#traditional-partner-symbols';
 panel.append(node('summary','Optional: historical partner symbols'),
  node('p','Compare Wealth or Authority as a symbol within either birth chart. This is separate from the relationship reading. No choice is inferred from sex or from the other person’s chart.','marker-lens'),guide);
 for(const [side,birth] of [['a',a],['b',b]]){
  const key=side.toUpperCase(),chartLabel='Chart '+key;
  const group=node('section');group.dataset.traditionalPartnerSymbolSide=side;
  const label=node('label',chartLabel+' historical symbol ');
  const select=node('select');
  for(const [value,copy] of [['','Off'],['wealth','Wealth'],['authority','Authority']]){
   const option=node('option',copy);option.value=value;select.append(option);
  }
  label.append(select);
  const result=node('div');result.setAttribute('aria-live','polite');
  select.addEventListener('change',()=>{
   result.replaceChildren();delete result.dataset.traditionalPartnerSymbolResult;
   if(!select.value)return;
   const report=traditionalPartnerSymbolFor(birth,select.value);
   result.dataset.traditionalPartnerSymbolResult=report.family;
   result.append(node('p','Day branch: '+(report.dayBranch.sign??'not confirmed')+'. This position is reported separately from the selected symbol.','marker-lens'));
   const found=node('ul'),missing=[];
   for(const row of report.evidence)for(const slot of ['visible','principal']){
    const v=row[slot],stemName=slot==='visible'?'visible stem':'principal hidden stem',position=positionName(row.position);
    if(v.status==='unconfirmed')missing.push(position+' '+stemName);
    if(v.status!=='matched')continue;
    const link=node('a',v.role.label,'theory-link');link.href='ten-gods.html#'+v.role.id;
    const li=node('li',position+' '+stemName+' '+v.role.stem+': ');li.append(link);found.append(li);
   }
   if(found.childElementCount)result.append(found);
   else if(report.coverage!=='unresolved')
    result.append(node('p','The selected family did not match in the checked positions.','marker-lens'));
   if(missing.length)result.append(node('p','Unconfirmed: '+missing.join(', ')+'.','marker-lens'));
   if(!birth.birthTime){
    const optional=node('details',null,'tg-trace');optional.dataset.historicalHourPossibilities='';
    const possibleGuide=node('a','Follow the worked example','theory-link');
    possibleGuide.href='relationship-temperature.html#possible-partner-hour-example';
    optional.append(node('summary','Could any possible birth Hour match?'),possibleGuide);
    optional.addEventListener('toggle',()=>{
     if(!optional.open||optional.dataset.historicalHourStatus)return;
     const models=possibleHourPartnerSymbolsFor(birth,select.value);
     optional.dataset.historicalHourStatus=models.status;
     if(models.status==='withheld'){
      optional.append(node('p','The possible birth clocks cannot be compared while preserving the confirmed signs. No possible Hour match is reported.','marker-lens'));return;
     }
     const matching=models.options.filter(row=>row.placements.some(p=>p.matched));
     optional.append(node('p',matching.length+' of '+models.options.length+' modeled Day Stem and Hour combinations match the selected family in at least one Hour slot. These are distinct chart combinations, not odds or a selected birth time.','marker-lens'));
     const items=node('ul');
     for(const row of models.options){
      const entry=node('li','Day Stem '+row.dayStem+' / Hour '+row.hour+': ');
      entry.dataset.historicalHourPillar=row.hour;entry.dataset.historicalHourDayStem=row.dayStem;
      const placements=row.placements.filter(p=>p.matched);
      if(!placements.length)entry.append('neither checked Hour slot matches.');
      for(const [i,p] of placements.entries()){
       if(i)entry.append('; ');
       entry.append((p.slot==='visible'?'visible stem ':'principal hidden stem ')+p.stem+' (');
       const link=node('a',p.label,'theory-link');link.href='ten-gods.html#'+p.roleId;
       entry.append(link,')');
      }
      if(placements.length)entry.append('.');
      items.append(entry);
     }
     optional.append(items);
    });
    result.append(optional);
   }
  });
  group.append(label,result);panel.append(group);
 }
 return panel;
}

function renderRelationshipQuestionEvidence(view,reflection,conditionalPair){
 const panel=node('section',null,'hidden-card');panel.dataset.relationshipQuestion=view.lens;
 panel.append(node('h3',reflection.label+': which chart evidence matters here?'),
  node('p','Changing the context changes which positions are read together. The birth charts and overall temperature do not change.','marker-lens'));
 const states={unconfirmed:'A birth sign is not confirmed.',mixed:'Both coordination and adjustment rules appear here.',
  coordination:'A coordination rule appears.',adjustment:'An adjustment rule appears.',
  'other-structural':'A different structural rule appears.','no-structural-match':'No checked structural rule matches here.'};
 for(const block of view.blocks){
  const part=node('section');part.dataset.relationshipQuestionBlock=block.id;
  part.append(node('h4',block.label));
  const rows=node('ul');
  for(const entry of block.evidence){
   const item=node('li','Chart A '+positionName(entry.aPosition)+' '+entry.axis+' '+(entry.left??'(unknown)')+
    ' with Chart B '+positionName(entry.bPosition)+' '+entry.axis+' '+(entry.right??'(unknown)')+'. '+states[entry.status]);
   item.dataset.relationshipQuestionPair=entry.aPosition+'-'+entry.bPosition+'-'+entry.axis;
   item.dataset.relationshipQuestionStatus=entry.status;
   if(entry.rules.length){
    const detail=node('p',null,'marker-lens');
    for(const [i,rule] of entry.rules.entries()){
     if(i)detail.append('; ');
     const link=node('a',rule.label,'theory-link');link.href='natal-interactions.html#'+rule.id;detail.append(link);
    }
    item.append(detail);
   }
   if(entry.status==='unconfirmed'&&conditionalPair){
    const action=resultNative('button',{en:'Check possible rules for this pair',ko:'이 두 기둥에서 가능한 관계 보기',ja:'この二つの柱で考えられる関係を見る'},'relationship-pair-action');
    action.type='button';
    action.setAttribute('aria-controls',conditionalPair.details.id);
    action.dataset.openRelationshipConditionalPair=entry.aPosition+'-'+entry.bPosition;
    action.addEventListener('click',()=>conditionalPair.inspect(entry.aPosition,entry.bPosition));
    const line=node('p',null,'marker-lens');line.append(action);item.append(line);
   }
   rows.append(item);
  }
  part.append(rows);panel.append(part);
 }
 const guide=node('a','See how a different context changes the evidence','theory-link');
 guide.href='relationship-temperature.html#relationship-context-evidence';panel.append(guide);
 return panel;
}

// Syntax validation belongs to the visible birth fields, not the lunar settings.
let relationshipMainBirthError=null;
const relationshipMainBirthCopy={
 date:{en:'Enter a valid birth date in YYYY-MM-DD or YYYYMMDD form.',ko:'B의 생년월일을 확인해 주세요. YYYY-MM-DD 또는 YYYYMMDD 형식으로 입력할 수 있습니다.',ja:'Bの生年月日を確認してください。YYYY-MM-DDまたはYYYYMMDD形式で入力できます。'},
 time:{en:'Enter a local birth time from 00:00 through 23:59, or leave it blank.',ko:'B의 출생 시각을 00:00~23:59 사이로 입력하세요. 모르면 비워 두세요.',ja:'Bの出生時刻は00:00〜23:59で入力してください。不明な場合は空欄にできます。'},
 gap:{en:'This birth time did not occur in the selected time zone. Check the recorded time.',ko:'선택한 시간대에 이 출생 시각은 없었습니다. 기록된 시각을 확인해 주세요.',ja:'選択した時間帯にこの出生時刻はありません。記録された時刻を確認してください。'},
};
function relationshipMainBirthIssue(){
 let date;
 try{
  date=normalizeBirthFields(relationFields.date.value,'').birthDate;
  if(relationFields.calendar.value==='korean-lunar'){
   const [year,month,day]=date.split('-').map(Number);
   if(year<1901||year>2050||month<1||month>12||day<1||day>30)return 'date';
  }else readCivil(date);
 }catch{return 'date';}
 try{
  const {birthTime}=normalizeBirthFields(date,relationFields.time.value);
  if(birthTime&&!/^(?:[01]\d|2[0-3]):[0-5]\d$/u.test(birthTime))return 'time';
 }catch{return 'time';}
 return null;
}
function clearRelationshipMainBirthError(){
 if(!relationshipMainBirthError)return;
 const {field,description,message}=relationshipMainBirthError;relationshipMainBirthError=null;
 message.remove();
 field.removeAttribute('aria-invalid');
 if(description===null)field.removeAttribute('aria-describedby');
 else field.setAttribute('aria-describedby',description);
}
function focusRelationshipMainBirthError(kind){
 clearRelationshipMainBirthError();
 const field=relationFields[kind==='date'?'date':'time'];
 const message=dateWindowText('span',l=>relationshipMainBirthCopy[kind][l]);
 message.id='relationship-main-birth-error';message.className='relationship-field-error';message.setAttribute('role','alert');
 const description=field.getAttribute('aria-describedby');relationshipMainBirthError={field,description,message};
 field.setAttribute('aria-invalid','true');field.setAttribute('aria-describedby',[description,message.id].filter(Boolean).join(' '));
 relationshipStatus.textContent='';field.closest('label').append(message);field.focus();
}
function relationshipBirthInput(){
 const raw=Object.fromEntries(new FormData(relationshipForm));
 const birthFields=normalizeBirthFields(raw.date,raw.time);
 const b={...birthFields,zone:raw.zone,fold:raw.fold,
  ...resolveBirthClockConvention({...raw,...birthFields,recorded:raw.recordedBirthClock==='on'})};
 if(raw.calendar==='korean-lunar')b.birthDate=koreanLunarToGregorian(b.birthDate,{leap:raw.leap==='on'}).gregorian;
 return {raw,b};
}
function relationshipClockIssue(b){
 if(!b.birthTime)return null;
 const options=utcOptions(b.birthDate,b.birthTime,b.zone);
 return options.length===0?'gap':options.length>1&&!b.fold?'repeat':null;
}
function mountComparisonBirthSettings(){
 const dialog=node('dialog',null,'chart-settings comparison-birth-settings');
 if(toolView!=='relationship'||typeof dialog.showModal!=='function')return null;
 dialog.id='comparison-birth-settings';dialog.setAttribute('aria-labelledby','comparison-birth-settings-title');
 const copy={
  en:{open:'Chart B settings',title:'Chart B settings',cancel:'Cancel',apply:'Apply',longitude:'Enter longitude between −180 and 180.',repeat:'The birth time occurred twice. Choose the earlier or later occurrence.',gap:'The birth time did not occur in this time zone. Cancel and check the recorded time.',date:'Check Chart B’s birth date, calendar and time.'},
  ko:{open:'사주 B 설정',title:'사주 B 설정',cancel:'취소',apply:'적용',longitude:'경도는 -180에서 180 사이의 숫자로 입력하세요.',repeat:'같은 출생 시각이 두 번 있었습니다. 앞선 시각과 나중 시각 중 하나를 선택하세요.',gap:'선택한 시간대에 이 출생 시각은 없었습니다. 취소한 뒤 기록된 시각을 확인하세요.',date:'B의 출생일, 양력·음력 구분과 출생 시각을 확인하세요.'},
  ja:{open:'命式 B の設定',title:'命式 B の設定',cancel:'キャンセル',apply:'適用',longitude:'経度は−180から180までの数値で入力してください。',repeat:'同じ出生時刻が二度ありました。早い方か遅い方を選んでください。',gap:'この時間帯に指定の出生時刻はありません。キャンセルして記録された時刻を確認してください。',date:'Bの生年月日、暦、出生時刻を確認してください。'},
 };
 const text=(tag,key,cls)=>dateWindowText(tag,l=>copy[l][key],cls);
 const trigger=node('button',null,'comparison-settings-open'),cancel=text('button','cancel','chart-settings-cancel'),apply=text('button','apply','chart-settings-apply');
 for(const button of [trigger,cancel,apply])button.type='button';
 trigger.setAttribute('aria-haspopup','dialog');trigger.setAttribute('aria-controls',dialog.id);
 const header=node('header',null,'chart-settings-header'),title=text('h2','title');
 title.id='comparison-birth-settings-title';header.append(title);
 const body=node('div',null,'chart-settings-body'),actions=node('div',null,'chart-settings-actions');
 const entry=node('div',null,'comparison-settings-entry');
 const previous=get('relationship-birth-longitude-options');
 previous.before(dialog);
 trigger.append(text('span','open'));
 const head=relationshipForm.querySelector('.relationship-card-head');
 if(head)head.append(trigger);
 else {dialog.before(entry);entry.append(trigger,relationshipForm.querySelector('button[type=submit]'),get('relationship-swap'));}
 const fields=[relationFields.calendar,relationFields.leap,relationFields.dayRule,relationFields.fold,relationFields.birthLongitude];
 for(const field of fields)body.append(field.closest('label'));
 let calendarHintValue='';
 const calendarHint=dateWindowText('span',l=>({
  en:{lunar:'Korean lunar date',leap:'Korean lunar date · Leap month'},
  ko:{lunar:'음력 날짜',leap:'음력 날짜 · 윤달'},
  ja:{lunar:'韓国旧暦の日付',leap:'韓国旧暦の日付・閏月'}
 })[l][calendarHintValue]??'','comparison-calendar-hint');
 relationFields.date.closest('label').append(calendarHint);
 showComparisonCalendar=()=>{
  calendarHintValue=relationFields.calendar.value==='korean-lunar'?(relationFields.leap.checked?'leap':'lunar'):'';
  calendarHint.hidden=!calendarHintValue;
  dateWindowTextBindings.get(calendarHint)?.();
 };
 previous.open=true;body.append(previous,relationshipClockHint);
 if(secondaryBirthClock?.pick)fields.push(secondaryBirthClock.pick);
 actions.append(cancel,apply);dialog.append(header,body,actions);
 showComparisonCalendar();bindSettingsSubmit(dialog,relationshipForm,apply);
 const value=e=>e.type==='checkbox'?e.checked:e.value;
 let draft=null,alert=null,invalidField=null,previousDescription=null,forced=false,pendingBeforeSettings=false;
 function clear(){
  alert?.remove();alert=null;
  if(!invalidField)return;
  invalidField.removeAttribute('aria-invalid');
  if(previousDescription===null)invalidField.removeAttribute('aria-describedby');
  else invalidField.setAttribute('aria-describedby',previousDescription);
  invalidField=null;
 }
 function error(reason,field){
  clear();alert=text('p',reason,'chart-settings-error');
  alert.id='comparison-birth-settings-alert';alert.setAttribute('role','alert');
  if(field){
   invalidField=field;previousDescription=field.getAttribute('aria-describedby');
   field.setAttribute('aria-invalid','true');field.setAttribute('aria-describedby',[previousDescription,alert.id].filter(Boolean).join(' '));
   field.closest('label').after(alert);field.focus();
  }else{body.prepend(alert);cancel.focus();}
 }
 function refreshOffsets(){
  try{const {b}=relationshipBirthInput();repeatOffsetNote(relationFields.fold,b.birthTime?utcOptions(b.birthDate,b.birthTime,b.zone):null,b.zone);}
  catch{repeatOffsetNote(relationFields.fold,null,null);}
 }
 function show(repeat=false){
  if(!dialog.open){
   draft=fields.map(value);forced=repeat;pendingBeforeSettings=relationshipEditPending();
   refreshOffsets();
   dialog.showModal();
  }
  if(repeat)error('repeat',relationFields.fold);
 }
 function close(accept){
  if(!draft)return;
  if(!accept)fields.forEach((e,i)=>{if(e.type==='checkbox')e.checked=draft[i];else e.value=draft[i];});
  draft=null;syncRelationshipLunar();showComparisonCalendar();clear();if(dialog.open)dialog.close();
  trigger.focus({preventScroll:true});
 }
 trigger.addEventListener('click',()=>show());
 cancel.addEventListener('click',()=>close(false));
 dialog.addEventListener('cancel',e=>{e.preventDefault();close(false);});
 dialog.addEventListener('close',()=>{if(!dialog.open)close(false);});
 for(const type of ['input','change'])dialog.addEventListener(type,e=>{
  if(e.target===relationFields.calendar||e.target===relationFields.leap){
   syncRelationshipLunar();relationFields.fold.value='';refreshOffsets();
  }
  clear();e.stopPropagation();
 });
 apply.addEventListener('click',()=>{
  if(!(draft&&fields.some((e,i)=>value(e)!==draft[i]))&&!forced){close(true);return;}
  try{parseBirthLongitude(relationFields.birthLongitude.value);}
  catch{error('longitude',relationFields.birthLongitude);return;}
  if(relationFields.date.value.trim()){
   const fieldIssue=relationshipMainBirthIssue();
   if(fieldIssue){close(true);paintRelationshipDraft();focusRelationshipMainBirthError(fieldIssue);return;}
   try{
    const issue=relationshipClockIssue(relationshipBirthInput().b);
    if(issue==='repeat'){error(issue,relationFields.fold);return;}
    if(issue==='gap'){close(true);paintRelationshipDraft();focusRelationshipMainBirthError('gap');return;}
   }catch{
    if(relationFields.calendar.value==='korean-lunar'&&relationFields.leap.checked){error('date',relationFields.leap);return;}
    close(true);paintRelationshipDraft();focusRelationshipMainBirthError('date');return;
   }
  }
  const refresh=forced||relationshipResults.childElementCount>0&&!pendingBeforeSettings;
  close(true);
  if(refresh&&relationshipForm.reportValidity())relationshipForm.requestSubmit();
  else paintRelationshipDraft();
 });
 return {show};
}

for(const name of ['date','time','zone','calendar','leap']){
 const field=relationFields[name];field.addEventListener(field.type==='text'?'input':'change',()=>{relationFields.fold.value='';});
}
function readFirstRelationshipBirth(){
 const raw=relationshipPrimaryState(),fields=relationshipPrimaryControls(),status=get('calc-status');
 const errors={
  date:{en:'Enter a valid birth date for Chart A.',ko:'사주 A의 생년월일을 확인해 주세요.',ja:'命式 A の生年月日を確認してください。'},
  time:{en:'Enter a valid birth time for Chart A, or leave it blank.',ko:'사주 A의 출생 시각을 확인해 주세요. 모르면 비워 두세요.',ja:'命式 A の出生時刻を確認してください。不明な場合は空欄にしてください。'},
  lunar:{en:'Check Chart A’s lunar date and leap-month setting.',ko:'사주 A의 음력 날짜와 윤달 설정을 확인해 주세요.',ja:'命式 A の旧暦の日付と閏月の設定を確認してください。'},
  clock:{en:'Check the birth time and time zone for Chart A.',ko:'사주 A의 출생 시각과 시간대를 확인해 주세요.',ja:'命式 A の出生時刻とタイムゾーンを確認してください。'},
 };
 const fail=(key,field)=>{
  status.replaceChildren(dateWindowText('span',l=>errors[key][l]));
  field.focus();return null;
 };
 let birthFields;
 try{const {birthDate}=normalizeBirthFields(raw.date,'');if(raw.calendar!=='korean-lunar')readCivil(birthDate);}catch{return fail('date',fields.date);}
 try{
  birthFields=normalizeBirthFields(raw.date,raw.time);
  if(birthFields.birthTime&&!/^(?:[01]\d|2[0-3]):[0-5]\d$/u.test(birthFields.birthTime))return fail('time',fields.time);
 }catch{return fail('time',fields.time);}
 const a={...birthFields,zone:raw.zone,fold:raw.fold,
  ...resolveBirthClockConvention({...birthFields,zone:raw.zone,dayRule:raw.dayRule,birthLongitude:raw.longitude,recorded:raw.recorded})};
 if(raw.calendar==='korean-lunar'){
  try{a.birthDate=koreanLunarToGregorian(a.birthDate,{leap:raw.leap}).gregorian;}
  catch{return fail('lunar',fields.date);}
 }
 try{
  const issue=relationshipClockIssue(a);
  if(issue==='repeat'&&chartSettings){
   compareAfterPrimaryFold=true;chartSettings.revealBirthFold();return null;
  }
  if(issue)return fail('clock',fields.time);
 }catch{return fail('clock',fields.zone);}
 return a;
}
relationshipForm.addEventListener('submit',event=>{
 event.preventDefault();
 const a=toolView==='relationship'?readFirstRelationshipBirth():dailyCalendarContext?.chartInput;
 if(!a){
  if(toolView!=='relationship'){resetRelationship();relationshipStatus.textContent='Calculate Chart A before comparing the two charts.';get('birth-date').focus();}
  return;
 }
 clearRelationshipMainBirthError();
 const fieldIssue=relationshipMainBirthIssue();
 if(fieldIssue){focusRelationshipMainBirthError(fieldIssue);return;}
 try{
  const {raw,b}=relationshipBirthInput();
  const clockIssue=relationshipClockIssue(b);
  if(clockIssue==='repeat'&&comparisonBirthSettings){comparisonBirthSettings.show(true);return;}
  if(clockIssue==='gap'){focusRelationshipMainBirthError('gap');return;}
  const r=analyzeRelationship(a,b,raw.lens);
  resetRelationship();
  if(toolView==='relationship'){
   comparedRelationshipFields=relationshipInputState();
   comparedPrimaryRelationshipFields=relationshipPrimaryState();
   get('calc-status').textContent='';
  }
  paintRelationshipDraft();
  relationshipStatus.textContent='Chart B: '+b.birthDate+' in '+b.zone+'. Unconfirmed signs are withheld.';
  const dedicated=toolView==='relationship';
  const possible=showConditionalRelationshipPair(a,b,r.pairs);
  const evidence=dedicated?node('details',null,'calendar-trace'):relationshipResults;
  if(dedicated){
   evidence.id='relationship-evidence-details';
   evidence.append(node('summary','Show the calculation details'));
   const guide=node('a','What stays the same if you swap the charts?','theory-link');
   guide.href='relationship-temperature.html#chart-order';
   const guideLine=node('p');guideLine.append(guide);evidence.append(guideLine);
   relationshipResults.append(showRelationshipReading(relationshipReading(r),r.temperature,{a,b},r.roles),renderRelationshipQuestionEvidence(r.questionEvidence,r.reflection,possible));
   if(r.reflection.id==='partners'||r.reflection.id.startsWith('partners-'))
    relationshipResults.append(traditionalPartnerSymbolPanel(a,b));
   const observation=showRelationshipTiming(r.pairs,a,b,raw.lens,switchingRelationshipObservation);
   if(observation){relationshipResults.append(observation.scope);observation.recheck();}
   relationshipResults.append(evidence);
  }
  evidence.append(showRelationshipTemperature(r.temperature,a,b,r.pairs),node('h3','Day Stem roles in both directions'));
  const bridge=displayRelationshipPhaseBridge(r.roles);
  if(bridge)evidence.append(bridge);
  evidence.append(displayRelationshipRoles(r.roles),
   node('p','These traditional labels describe calculated stem roles, not personality or likely events.','marker-lens'));
  const roleLesson=node('a','Compare the two role sources in a worked example','theory-link');
  roleLesson.href='relationship-temperature.html#day-role-sources';
  const lessonLine=node('p');lessonLine.append(roleLesson);evidence.append(lessonLine);
  const roles=r.pairs.find(p=>p.aPosition==='day'&&p.bPosition==='day');
  evidence.append(displayRelationshipPair(roles));
  const more=node('details',null,'tg-trace');
  more.append(node('summary','Explore the other 15 position pairs'));
  for(const pair of r.pairs)if(pair!==roles)more.append(displayRelationshipPair(pair));
  const reflection=node('aside',null,'hidden-card');
  reflection.append(node('h3',r.reflection.label+': a question to ask'),node('p',r.reflection.prompt));
  evidence.append(showRelationshipBirthClocks(r.birthClocks),showRelationshipPairCoverage(r.coverage));
  if(possible)evidence.append(possible.details);
  evidence.append(more,showRelationshipPositionRoles(r.rolePositions,a,b),showCrossChartBranchGroups(r.branchGroups),showRelationshipHiddenSlots(r.hiddenSlots));
  const pairOrigins=showRelationshipPairOrigins(r.pairOrigins);
  if(pairOrigins)evidence.append(pairOrigins);
  const markerOrigins=showRelationshipPairOrigins(r.markerPairOrigins,{symbolic:true});
  if(markerOrigins)evidence.append(markerOrigins);
  if(!dedicated)evidence.append(reflection);
 }catch(error){relationshipStatus.textContent=error.message;}
});

const dateReviewPanel=get('date-review-panel');
const dateChartMode=get('date-chart-mode');
let dateChartNeedsUpdate=false,dateScheduleOnlyMode=false,dateBirthStepApplied=false,dateAppliedBirthFields=null;
const dedicatedBirthControls=()=>[
 get('birth-date'),get('birth-time'),get('birth-time-unknown'),get('birth-calendar'),get('birth-lunar-leap'),
 form.elements.zone,form.elements.dayRule,form.elements.fold,form.elements.birthLongitude,primaryBirthClock.pick,
 ...(form.elements.daeunSex?[form.elements.daeunSex]:[])
];
const dedicatedBirthValues=()=>dedicatedBirthControls().map(e=>e.type==='checkbox'?e.checked:e.value);
function restoreDedicatedBirthFields(snapshot){
 const fields=dedicatedBirthControls();
 fields.forEach((e,i)=>{e[e.type==='checkbox'?'checked':'value']=snapshot[i];});
 syncBirthTimeUnknown();syncCalendarInput();
 form.elements.zone.dispatchEvent(new Event('change'));
 form.elements.fold.value=snapshot[fields.indexOf(form.elements.fold)];
 clearRecordedClockAlert();get('calc-status').textContent='';
}
function restoreAppliedDateBirth(){
 if(!dateAppliedBirthFields)return;
 restoreDedicatedBirthFields(dateAppliedBirthFields);
 dateChartNeedsUpdate=false;describeDateChartMode();
 get('date-birth-options')?.querySelector('summary')?.focus({preventScroll:true});
}
const personalDateModeCopy={
 en:{ready:'Birth chart active: {date} · {zone}. Candidate dates are compared with this chart.',apply:'Calculate your birth chart to compare personal dates.',draft:'Apply the edited birth details before comparing personal dates.',schedule:'Schedule checks only. No birth-chart rules are applied.',compare:'Compare dates with your birth chart',check:'Check candidate schedules'},
 ko:{ready:'{date} · {zone} 출생 사주를 기준으로 후보 날짜를 비교합니다.',apply:'내 사주를 먼저 계산한 뒤 후보 날짜를 비교하세요.',draft:'출생 정보를 수정했습니다. 변경한 사주를 먼저 적용하세요.',schedule:'일정 조건만 확인합니다. 사주 규칙은 적용하지 않습니다.',compare:'내 사주로 날짜 비교',check:'후보 일정 확인'},
 ja:{ready:'{date}・{zone} の出生時の命式を基準に候補日を比べます。',apply:'先に出生時の命式を計算してから候補日を比べてください。',draft:'出生情報を変更しました。先に変更後の命式を適用してください。',schedule:'日程条件のみを確認します。命式の規則は適用しません。',compare:'自分の命式で候補日を比較',check:'候補日の日程を確認'}
};
function describeDateChartMode(){
 if(!dateChartMode)return;
 const chart=dailyCalendarContext?.chartInput;
 if(toolView==='date-selection'){
  const submit=dateReviewForm.querySelector(':scope button[type=submit]');
  const link=get('date-schedule-only'),ready=!!chart&&!dateChartNeedsUpdate;
  const clear=get('clear-date-birth');
  if(clear)clear.hidden=!chart&&!get('birth-date').value.trim();
  const mode=ready?'ready':dateScheduleOnlyMode?'schedule':dateChartNeedsUpdate?'draft':'apply';
  dateChartMode.replaceChildren(dateWindowText('span',l=>{
   const message=personalDateModeCopy[l][mode].replace('{date}',chart?.birthDate??'').replace('{zone}',chart?.zone??'');
   if(mode!=='draft'||!dateReviewResults.childElementCount)return message;
   return message+' '+({en:'The previous personal comparison remains below.',ko:'아래에는 이전 사주로 비교한 결과가 남아 있습니다.',ja:'下には前回の命式で比較した結果が表示されています。'})[l];
  }));
  if(dateBirthDiscard)dateBirthDiscard.hidden=mode!=='draft'||!dateAppliedBirthFields;
  dateChartMode.dataset.dateBasis=mode;
  submit.disabled=!ready&&!dateScheduleOnlyMode;
  submit.replaceChildren(dateWindowText('span',l=>personalDateModeCopy[l][dateScheduleOnlyMode&&!ready?'check':'compare']));
  if(link)link.hidden=!!chart||dateScheduleOnlyMode;
  return;
 }
 dateChartMode.textContent=dateChartNeedsUpdate?'Schedule only until you add the edited birth chart.':
  chart?'Saju comparison active. The last calculated birth chart will be used.':
  'Schedule only. Add a birth chart to use Saju.';
}

const dateReviewForm=get('date-review-form');
const dateReviewStatus=get('date-review-status');
const dateReviewResults=get('date-review-results');
let dateBirthDiscard=null;
dateReviewForm.elements.zone.replaceChildren(...[...form.elements.zone.children].map(o=>o.cloneNode(true)));
dateReviewForm.elements.viewerZone.append(...[...dateReviewForm.elements.zone.children].map(o=>o.cloneNode(true)));
for(const option of dateReviewForm.elements.viewerZone.querySelectorAll('[selected]'))option.removeAttribute('selected');
dateReviewForm.elements.viewerZone.value='';
function syncViewerWindows(){
 const available=!!dateReviewForm.elements.viewerZone.value;
 const detail=get('date-viewer-start-window');detail.hidden=!available;
 for(const key of ['viewerStartFrom','viewerStartUntil'])dateReviewForm.elements[key].disabled=!available;
 const canCheckEnd=available&&!!dateReviewForm.elements.windowEnd.value;
 get('date-viewer-end-window').hidden=!canCheckEnd;
 for(const key of ['viewerEndFrom','viewerEndUntil'])dateReviewForm.elements[key].disabled=!canCheckEnd;
}
dateReviewForm.elements.viewerZone.addEventListener('change',syncViewerWindows);
dateReviewForm.elements.windowEnd.addEventListener('input',syncViewerWindows);
dateReviewForm.addEventListener('reset',()=>queueMicrotask(syncViewerWindows));
syncViewerWindows();
let dateReviewSettings;
let dateReviewZoneIsSeparate=false;
let dateReviewUsesCurrentRange=toolView==='date-selection';
function fillCurrentCandidateRange(){
 const f=dateReviewForm.elements;
 const today=civilDateAt(Date.now(),f.zone.value||form.elements.zone.value||'Asia/Seoul');
 const [year,month,day]=today.split('-').map(Number);
 const last=new Date(Date.UTC(year,month,0)).getUTCDate();
 f.start.value=today;f.end.value=today.slice(0,8)+String(Math.min(day+2,last)).padStart(2,'0');
 recheckDateRangeChoices();
}
function setInheritedCandidateZone(zone){
 if(dateReviewZoneIsSeparate)return;
 const clock=dateReviewForm.elements.zone;
 // An occurrence choice identifies an instant in the old candidate zone,
 // even when the zone was inherited before the first review.
 if(clock.value!==zone){
  clock.value=zone;
  clearDateOccurrenceChoices(dateClockUses.zone);
 }
 if(dateReviewUsesCurrentRange)fillCurrentCandidateRange();
}
dateReviewForm.elements.zone.addEventListener('change',()=>{
 dateReviewZoneIsSeparate=true;
 if(dateReviewUsesCurrentRange)fillCurrentCandidateRange();
});
// An explicit earlier/later choice belongs to the actual repeated local instant.
// Keep an intentional "Use start setting" policy for the end.
const dateClockUses={
 time:['fold'],windowEnd:['endFold'],endDayOffset:['endFold'],
 readyFrom:['readyFold'],readyTime:['readyFold'],zone:['fold','endFold','readyFold'],
};
function clearDateOccurrenceChoices(choices){
 for(const name of choices){
  const choice=dateReviewForm.elements[name];
  if(choice.value==='earlier'||choice.value==='later')choice.value='';
 }
}
for(const [cause,choices] of Object.entries(dateClockUses)){
 const field=dateReviewForm.elements[cause];
 field.addEventListener(field.tagName==='SELECT'?'change':'input',()=>clearDateOccurrenceChoices(choices));
}
function candidateRangeInputs(){
 const f=dateReviewForm.elements;return {start:f.start.value,end:f.end.value};
}
function validCandidateRange(range){
 try{const days=(readCivil(range.end)-readCivil(range.start))/86400000;return days>=0&&days<MAX_CANDIDATE_DATES;}catch{return false;}
}
let previousCandidateRange=candidateRangeInputs();
function recheckDateRangeChoices(){
 const range=candidateRangeInputs();
 if(!validCandidateRange(range))return; // Keep the last valid range while one endpoint is being edited.
 if(range.start===previousCandidateRange.start&&range.end===previousCandidateRange.end)return;
 const f=dateReviewForm.elements;
 for(const [field,time,dayOffset] of [[f.fold,f.time.value,0],[f.endFold,f.windowEnd.value,Number(f.endDayOffset.value)]]){
  if(!['earlier','later'].includes(field.value))continue;
  const input={time,zone:f.zone.value,dayOffset};
  const next=candidateRepeatScope({...range,...input});
  if(next!==null&&next!==candidateRepeatScope({...previousCandidateRange,...input}))field.value='';
 }
 previousCandidateRange=range;
}
for(const name of ['start','end'])dateReviewForm.elements[name].addEventListener('input',()=>{
 dateReviewUsesCurrentRange=false;
 recheckDateRangeChoices();
});
dateReviewForm.addEventListener('reset',()=>queueMicrotask(()=>{previousCandidateRange=candidateRangeInputs();}));
const dateReviewReasons={
 availability:'Outside your chosen days of the week.',
 'clock-gap':'This local clock time did not occur. Choose another time.',
 'clock-ambiguous':'This local time occurred twice. Choose earlier or later.',
 'solar-cycle-range':'The annual and solar-month overlays are outside the supported range. The day comparison and scheduling checks are still available.',
};
const weekdayName=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];

let dateRangeFeedback=null;
function clearDateRangeFeedback(){
 if(!dateRangeFeedback)return;
 const {field,invalid,description}=dateRangeFeedback;
 dateRangeFeedback=null;
 if(invalid===null)field.removeAttribute('aria-invalid');else field.setAttribute('aria-invalid',invalid);
 if(description===null)field.removeAttribute('aria-describedby');else field.setAttribute('aria-describedby',description);
}
function reportDateRangeFeedback(issue){
 clearDateRangeFeedback();
 const field=dateReviewForm.elements.end;
 const kept=dateReviewResults.childElementCount>0;
 const message=dateWindowText('span',l=>{
  const copy=({
   en:{order:'Choose a last date on or after the first date.',limit:'Choose a range of up to '+MAX_CANDIDATE_DATES+' days.',previous:'The previous comparison is still shown below.'},
   ko:{order:'마지막 날짜를 시작일과 같거나 그 이후로 선택하세요.',limit:'한 번에 '+MAX_CANDIDATE_DATES+'일까지만 비교할 수 있습니다.',previous:'아래에는 이전 비교 결과가 남아 있습니다.'},
   ja:{order:'終了日は開始日と同じ日か、それ以降を選んでください。',limit:'一度に比較できるのは'+MAX_CANDIDATE_DATES+'日までです。',previous:'下には前回の比較結果を表示しています。'},
  })[l];
  return copy[issue]+(kept?' '+copy.previous:'');
 });
 message.id='date-review-range-error';message.dataset.dateRangeIssue=issue;
 dateRangeFeedback={field,invalid:field.getAttribute('aria-invalid'),description:field.getAttribute('aria-describedby')};
 field.setAttribute('aria-invalid','true');
 field.setAttribute('aria-describedby',[dateRangeFeedback.description,message.id].filter(Boolean).join(' '));
 dateReviewStatus.replaceChildren(message);
 field.focus();
}
function clearDateReview(){
 clearDateRangeFeedback();
 dateReviewStatus.textContent='';
 dateReviewResults.replaceChildren();
}
dateReviewForm.addEventListener('input',()=>{
 clearDateRangeFeedback();
 const stale=!!(dateReviewResults.childElementCount||dateReviewStatus.textContent);
 if(stale){
  dateReviewStatus.replaceChildren(dateWindowText('span',l=>({
   en:'Inputs changed. The dates below are from the previous review.',
   ko:'입력값이 바뀌었습니다. 아래에는 이전에 검토한 날짜가 보입니다.',
   ja:'入力が変わりました。下には前回確認した日付を表示しています。',
  })[l]));
 }
});

function endOfDateTrace(clock,row){
 const window=row.window;
 const p=node('p',null,'marker-lens');
 const start=clock.reference;
 const end=window.time;
 p.textContent='Clock window: '+start+' to '+(row.date!==window.date?window.date+' ':'')+end+' local time'+(row.date!==window.date?' (following date)':'');
 if(window.elapsedMinutes!==null){
  const offset=new Intl.DateTimeFormat('en-GB',{timeZone:clock.zone,hour:'2-digit',hourCycle:'h23',timeZoneName:'shortOffset'});
  const label=(instant,occurrence)=>{
   const gmt=offset.formatToParts(new Date(instant)).find(x=>x.type==='timeZoneName')?.value??'';
   return (occurrence?occurrence+' occurrence, ':'')+gmt;
  };
  if(row.selectedOccurrence||window.selectedOccurrence)
   p.append(' (start: '+label(row.utc,row.selectedOccurrence)+'; end: '+label(window.utc,window.selectedOccurrence)+')');
  p.append(' · '+window.elapsedMinutes+' elapsed minutes.');
  if(row.date!==window.date&&window.occupiesEndDate===false){
   p.append(' Ends as the following local date begins; no time is used on that date.');
  }
  if(window.rollbackDate){
   p.append(' The window also used time on '+window.rollbackDate+' when the clock moved back.');
  }
  if(window.wallMinutes<=0&&!window.rollbackDate){
   p.append(' The clock moved back between these two instants.');
  }else if(window.wallMinutes>0&&window.wallMinutes!==window.elapsedMinutes){
   p.append(' The clock labels look '+window.wallMinutes+' minutes apart. Check the actual time available.');
  }
 }else p.append(' · End time needs confirmation.');
 return p;
}

function dateOccupiedTimingEvidence(samples,zone){
 if(!samples)return null;
 const rows=[['start','Start',samples.start],['last','Last included instant',samples.lastOccupied],['finish','Finish (not included)',samples.finish]];
 const levels=['ilun','seun','wolun'].filter(level=>new Set(rows.map(([, ,value])=>value.pillars[level]).filter(Boolean)).size>1);
 if(!levels.length)return null;
 const details=node('details',null,'tg-trace');details.dataset.dateOccupiedEvidence='';
 details.append(node('summary','Which timing signs are inside the window?'));
 const fmt=new Intl.DateTimeFormat('en-GB',{timeZone:zone,day:'numeric',month:'short',
  hour:'2-digit',minute:'2-digit',second:'2-digit',fractionalSecondDigits:3,hourCycle:'h23',timeZoneName:'shortOffset'});
 const list=node('ul');
 for(const [key,label,sample] of rows){
  const row=node('li',label+': ');row.dataset.dateOccupiedSample=key;
  const stamp=node('time',fmt.format(new Date(sample.utc)));stamp.dateTime=sample.utc;row.append(stamp);
  for(const level of levels){
   const line=node('p',timingLabels[level]+': '+(sample.pillars[level]??'Not available'),'marker-lens');line.dataset.dateOccupiedLevel=level;row.append(line);
  }
  if(levels.includes('ilun')){
   const matches=Object.values(sample.dayEvidence).flatMap(axis=>axis.matches??[]);
   if(matches.length){
    const rules=node('p','Selected birth position / Ilun: ','marker-lens');
    for(const [i,match] of matches.entries()){
     const link=node('a',match.label,'theory-link');link.href='natal-interactions.html#'+match.id;
     if(i)rules.append(' / ');rules.append(link);
    }
    row.append(rules);
   }else if(Object.values(sample.dayEvidence).some(axis=>['unknown','ambiguous'].includes(axis.status))){
    row.append(node('p','Some day comparisons need a confirmed birth sign.','marker-lens'));
   }else row.append(node('p','No traditional match at the selected birth position.','marker-lens'));
  }
  list.append(row);
 }
 const atFinish=levels.filter(level=>samples.lastOccupied.pillars[level]&&samples.finish.pillars[level]&&
  samples.lastOccupied.pillars[level]!==samples.finish.pillars[level]);
 if(atFinish.length)details.append(node('p',atFinish.map(level=>timingLabels[level]).join(' and ')+
  ' differs at the finish, which is outside the scheduled window.','marker-lens'));
 const lesson=node('a','Compare midnight with one minute after','theory-link');lesson.href='date-review-guide.html#occupied-window-evidence';
 const line=node('p');line.append(lesson);
 details.append(list,node('p','These are timestamp samples, not a verdict about the whole window. They do not change schedule fit.','marker-lens'),line);
 return details;
}

function renderDateWindowLocalCutovers(section,zone){
 const details=node('details',null,'tg-trace');details.dataset.occupiedWindowCutovers='';
 details.append(node('summary','What changes at a checked boundary inside this window?'),
  node('p','Each entry compares the last instant before a verified boundary with the boundary itself. It does not claim that every possible change was found. The schedule checks are unchanged.','marker-lens'));
 const fmt=new Intl.DateTimeFormat('en-GB',{timeZone:zone,day:'numeric',month:'short',year:'numeric',
  hour:'2-digit',minute:'2-digit',second:'2-digit',fractionalSecondDigits:3,hourCycle:'h23',timeZoneName:'shortOffset'});
 for(const entry of section){
  const group=node('div');group.dataset.occupiedWindowCutover=entry.utc;
  const stamp=node('time',fmt.format(new Date(entry.utc)));stamp.dateTime=entry.utc;
  const title=node('h5');title.append(entry.names.join(' and ')+': ',stamp);group.append(title);
  const changes=node('ul');
  for(const level of entry.levels){
   const row=node('li',timingLabels[level]+': '+entry.before.pillars[level]+' to '+entry.after.pillars[level]+'.');
   row.dataset.occupiedWindowLevel=level;changes.append(row);
  }
  group.append(changes);
  for(const [level,checked] of Object.entries(entry.solarEvidence??{})){
   const trace=node('div');trace.dataset.occupiedWindowSolarEvidence=level;
   trace.append(node('h6',timingLabels[level]+' rules at the selected birth position'));
   for(const [side,caption] of [['before','Just before'],['after','At the boundary']]){
    const rows=Object.values(checked[side]),line=node('p',caption+': ','marker-lens');
    line.dataset.occupiedWindowSolarSide=side;
    const unknown=rows.some(axis=>['unknown','ambiguous'].includes(axis.status));
    const matches=rows.flatMap(axis=>axis.matches??[]);
    for(const [i,match] of matches.entries()){
     if(i)line.append(' / ');
     const link=node('a',match.label,'theory-link');link.href='natal-interactions.html#'+match.id;line.append(link);
    }
    if(unknown)line.append(matches.length?' Some birth signs are not confirmed.':'Birth sign not confirmed.');
    else if(!matches.length)line.append('No traditional match at the selected birth position.');
    trace.append(line);
   }
   group.append(trace);
  }
  if(entry.levels.includes('ilun')){
   for(const [side,caption] of [['before','Just before'],['after','At the boundary']]){
    const evidence=Object.values(entry[side].dayEvidence),line=node('p',caption+': ','marker-lens');
    line.dataset.occupiedWindowCutoverSide=side;
    const matches=evidence.flatMap(axis=>axis.matches??[]);
    if(!matches.length)line.append(evidence.some(axis=>['unknown','ambiguous'].includes(axis.status))?
     dateResultText('span','Birth position not fully confirmed.','원국의 해당 자리가 확정되지 않았습니다.','命式の該当位置は確定していません。'):
     dateResultText('span','No match at the selected birth position.','선택한 원국 자리에는 해당 관계가 없습니다.','指定した命式の位置には該当する関係がありません。'));
    else for(const [i,match] of matches.entries()){
     if(i)line.append('; ');
     const label=node('a',match.label,'theory-link');label.href='natal-interactions.html#'+match.id;line.append(label);
    }
    group.append(line);
   }
  }
  details.append(group);
 }
 const guide=node('a','See a scheduled window with one or two day changes','theory-link');guide.href='date-review-guide.html#checked-cutover-inside-window';
 const line=node('p');line.append(guide);details.append(line);
 return details;
}

const occupiedDateDayCopy={
 en:{title:'Time spent under each day pillar',intro:'Separate visits to a day pillar are shown as separate intervals. The exact finish is not counted.',
  row:(pillar,elapsed)=>pillar+' · '+elapsed,span:(a,b)=>a+' to before '+b,lesson:'See a day pillar that returns within a window'},
 ko:{title:'이 구간에서 일진이 이어진 시간',intro:'같은 일진이 다시 나타나도 앞뒤 구간을 나누어 표시합니다. 종료 시각 자체는 포함하지 않습니다.',
  row:(pillar,elapsed)=>pillar+' · '+elapsed,span:(a,b)=>a+'부터 '+b+' 직전까지',lesson:'구간 중간에 일진이 바뀌었다 돌아오는 예시'},
 ja:{title:'日柱ごとの経過時間',intro:'同じ日柱に戻った場合も、別々の区間として示します。終了時刻そのものは含めません。',
  row:(pillar,elapsed)=>pillar+' · '+elapsed,span:(a,b)=>a+'から'+b+'の直前まで',lesson:'区間内で元の日柱に戻る例'},
};
function showOccupiedDateDaySpans(checked,zone){
 if(!checked?.spans?.length)return null;
 const word=(tag,fn,klass)=>dateWindowText(tag,l=>fn(occupiedDateDayCopy[l],l),klass);
 const box=node('details',null,'tg-trace');box.dataset.dateOccupiedDaySpans='';
 box.append(word('summary',t=>t.title),word('p',t=>t.intro,'marker-lens'));
 const list=node('ol');
 for(const span of checked.spans){
  const row=node('li');row.dataset.dateDaySpan=span.pillar;row.dataset.elapsedMs=span.elapsedMs;
  row.dataset.startUtc=span.startUtc;row.dataset.endExclusiveUtc=span.endExclusiveUtc;
  row.append(word('b',(t,l)=>t.row(untimedPillarText(span.pillar,l),dateElapsedDuration(span.elapsedMs,l))),
   word('p',(t,l)=>t.span(calendarNoonClock(span.startUtc,zone,l),calendarNoonClock(span.endExclusiveUtc,zone,l)),'marker-lens'));
  list.append(row);
 }
 const link=word('a',t=>t.lesson,'theory-link');link.href='date-review-guide.html#returning-day-pillar';
 box.append(list,link);return box;
}
function dateEndpointEvidence(window,zone){
 const view=node('div',null,'date-endpoint-evidence');
 const limited=!!window.dayEndpoints;
 if(limited)view.append(node('p','Only Ilun can be compared at both ends of this window. The solar year and month are withheld.','marker-lens'));
 if(window.status==='different-at-endpoints'||limited&&window.changed.length){
  view.append(node('p',limited?'The day pillar differs at the two checked times; interpret them separately.':
   'Different pillars at the two checked times; interpret them separately.','marker-lens'));
  const list=node('ul');
  for(const r of window.changed)list.append(node('li',timingLabels[r.level]+': '+r.before+' → '+r.after));
  view.append(list);
  const cutovers=new Map();
  for(const {boundary,level,boundaryPosition,earlierBoundaries=[]} of window.changed){
   const points=earlierBoundaries.map(point=>({point,position:'within'}));
   if(boundary)points.push({point:boundary,position:boundaryPosition});
   for(const {point,position} of points){
    const entry=cutovers.get(point.utc)??{...point,boundaryPosition:position,levels:[]};
    entry.levels.push(timingLabels[level]);cutovers.set(point.utc,entry);
   }
  }
  if(cutovers.size){
   const civilDate=new Intl.DateTimeFormat('en-GB',{timeZone:zone,year:'numeric',month:'short',day:'numeric'});
   const dates=new Set([...cutovers.values()].map(({utc})=>civilDate.format(new Date(utc))));
   const times=node('ul',null,'date-window-boundaries');
   for(const boundary of [...cutovers.values()].sort((a,b)=>a.utc.localeCompare(b.utc))){
    const item=node('li',boundary.name+' ('+boundary.levels.join(' and ')+'): ');
    const stamp=dateWindowText('time',l=>dateConcurrentClock(boundary.utc,zone,l,{includeYear:dates.size>1}));
    stamp.dateTime=boundary.utc;item.append(stamp);
    if(boundary.boundaryPosition==='at-end')item.append(' (at the end, not during the scheduled window)');
    times.append(item);
   }
   view.append(times);
  }
 }else if(limited){
  view.append(node('p','The day pillar is '+window.dayEndpoints.before+' at both checked times. This does not establish an all-day result.','marker-lens'));
 }else if(window.status==='same-at-endpoints'){
  view.append(node('p','The Seun, Wolun and Ilun pillars agree at the two checked times. This does not establish an all-day result.','marker-lens'));
 }else if(window.status==='unresolved'){
  view.append(node('p','No end-of-window comparison until the clock time is resolved.','marker-lens'));
 }else view.append(node('p','Traditional timing cannot be compared at both ends of this window.','marker-lens'));
 const samples=window.occupiedContext;
 const returningDay=samples&&samples.start.pillars.ilun===samples.finish.pillars.ilun&&
  samples.cutovers.some(point=>point.levels.includes('ilun'));
 if(returningDay){
  const note=node('p','The day pillar matches at the two endpoints but changes inside the window. The boundary details below show the intermediate day.','marker-lens');
  note.dataset.dateInternalDayChange='';const guide=node('a','Work through a returning day pillar','theory-link');guide.href='date-review-guide.html#returning-day-pillar';note.append(' ',guide);view.append(note);
 }
 const daySpans=showOccupiedDateDaySpans(window.occupiedDaySpans,zone);if(daySpans)view.append(daySpans);
 const occupied=dateOccupiedTimingEvidence(samples,zone);
 if(occupied)view.append(occupied);
 if(window.occupiedContext?.cutovers?.length)view.append(renderDateWindowLocalCutovers(window.occupiedContext.cutovers,zone));
 return view;
}

function dateResultText(tag,en,ko,ja,cls){
 return dateWindowText(tag,l=>({en,ko,ja})[l],cls);
}
function dateResultPillar(value,l){
 if(!value)return l==='en'?'Not available':l==='ko'?'확인할 수 없음':'確認できません';
 const [stem,branch]=value.split(' ');
 return l==='en'?value:branchOverlapGlyph(stem,l,false)+branchOverlapGlyph(branch,l,true);
}
function candidateSignTrace(kind,row){
 const group=node('div',null,'date-review-axis');
 const copy={
  ko:{stem:'천간',branch:'지지',birth:'원국',period:'후보일의 운',matched:'',unknown:'원국의 글자를 확인할 수 없습니다.',ambiguous:'원국의 글자가 하나로 확정되지 않습니다.','no-supported-match':'확인한 규칙 가운데 해당하는 관계가 없습니다.','outside-supported-range':'지원하는 절기 범위를 벗어났습니다.'},
  ja:{stem:'天干',branch:'地支',birth:'命式',period:'候補日の運',matched:'',unknown:'命式の干支を確認できません。',ambiguous:'命式の干支が一つに定まりません。','no-supported-match':'確認した規則に該当する関係はありません。','outside-supported-range':'対応する節気の範囲外です。'},
 };
 group.append(dateWindowText('p',l=>{
  const c=copy[l];
  if(!c)return positionName(kind)+': birth '+(row.natal??row.status)+' / period '+row.observed;
  const sign=x=>x?branchOverlapGlyph(x,l,kind==='branch'):'未確定';
  return c[kind]+': '+c.birth+' '+(row.natal?sign(row.natal):(l==='ko'?'미확정':'未確定'))+' / '+c.period+' '+(row.observed?sign(row.observed):(l==='ko'?'미확정':'未確定'));
 },'marker-lens'));
 if(row.status!=='matched'){
  group.append(dateWindowText('p',l=>copy[l]?.[row.status]??analysisLabels[row.status],'marker-lens'));
  return group;
 }
 const matches=node('ul');
 for(const {id,label,category} of row.matches){
  const link=node('a',label,'theory-link');link.href='natal-interactions.html#'+id;
  const li=node('li');li.append(link);if(category==='symbolic-marker')li.append(' ',dateResultText('span','(Korean symbolic pair)','(신살 관계)','（神殺の関係）'));
  matches.append(li);
 }
 group.append(matches);
 return group;
}

const dateFitLabels={
 'preferred-fit':'Matches your preferences',possible:'Fits required conditions',
 'outside-plan':'Outside your plan','confirm-clock':'Confirm a time',
};
function datePlanSummary(r){
 const wrap=node('section',null,'date-plan-summary');
 wrap.append(node('h3','Dates that fit your plan'));
 if(r.plan.readyClock){
  const ready=r.plan.readyClock;
  const cutoff=node('p','Earliest start: '+dateClockLabel(ready)+' in '+ready.zone+'.','marker-lens');
  cutoff.dataset.dateReadyClock=ready.utc;wrap.append(cutoff);
  const example=node('a','See why the ready time can repeat','theory-link');
  example.href='date-review-guide.html#ready-clock';
  const help=node('p');help.append(example);wrap.append(help);
 }
 if(r.clock.endDayOffset===1){
  const example=node('a','See how a following-date window is checked','theory-link');
  example.href='date-review-guide.html#overnight-window';
  const line=node('p');line.append(example);wrap.append(line);
 }
 if(r.plan.minimumMinutes!==null){
  const n=r.plan.minimumMinutes;
  const threshold=dateResultText('p','Minimum for this plan: '+n+' elapsed minutes.','필요한 최소 경과 시간: '+n+'분.','必要な最短経過時間：'+n+'分。','marker-lens');
  threshold.dataset.dateMinimumDuration=String(r.plan.minimumMinutes);
  const example=dateResultText('a','See how elapsed time changes a shortlist','경과 시간이 후보 목록에 미치는 영향 보기','経過時間によって候補が変わる例を見る','theory-link');
  example.href='date-review-guide.html#minimum-duration';
  threshold.append(' ',example);wrap.append(threshold);
 }
 const {shortlist}=r;
 const preferred=r.rows.filter(row=>shortlist['preferred-fit'].includes(row.date));
 const available=r.rows.filter(row=>shortlist.possible.includes(row.date));
 const clock=shortlist['confirm-clock'].length,outside=shortlist['outside-plan'].length;
 const countText=[preferred.length+' match your preferences',available.length+' other workable',clock+' need a time check',outside+' outside your plan'];
 if(r.clock.viewerStartWindow&&(!shortlist['viewer-both'].length||shortlist['viewer-start'].length))countText.push(shortlist['viewer-start'].length+' start outside the second-zone window');
 if(r.clock.viewerEndWindow&&(!shortlist['viewer-both'].length||shortlist['viewer-end'].length))countText.push(shortlist['viewer-end'].length+' end outside the second-zone window');
 if(shortlist['viewer-both'].length)countText.push(shortlist['viewer-both'].length+' outside both second-zone windows');
 wrap.append(node('p',countText.join(' · '),'marker-lens'));
 const mixed=preferred.length>0&&available.length>0;
 for(const [heading,picks,isPreferred] of [
  ['Matches your preferences',preferred,true],
  ['Other workable dates',available,false],
 ]){
  if(!picks.length)continue;
  if(mixed)wrap.append(node('h4',heading));
  const list=node('ul',null,'date-plan-picks');
  list.setAttribute('aria-label',heading);
  for(const row of picks){
   const item=node('li');
   const link=node('a',row.date,'theory-link');link.href='#date-plan-'+row.date;
   link.addEventListener('click',event=>{
    if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
    event.preventDefault();
    const target=get('date-plan-'+row.date);
    target.open=true;
    target.querySelector('summary').focus({preventScroll:true});
    target.scrollIntoView({block:'start'});
   });
   const why=isPreferred?row.fit.reasons.find(r=>r.id==='preferred-weekday')?.text:null;
   item.append(link,why?' · '+why:' · '+weekdayName[row.weekday]);
   list.append(item);
  }
  wrap.append(list);
 }
 if(!preferred.length&&!available.length){
  const next=r.rows.find(row=>dateShortlistLane(row)==='confirm-clock')??r.rows[0];
  const issue=next.fit.needs[0]?.id??dateShortlistLane(next);
  const extra=({
   availability:'The weekday settings rule out this start.',
   'availability-end-date':'The weekday settings rule out part of this overnight window.',
   'availability-rollback-date':'The weekday settings rule out the date reached when the clock moves back.',
   'unavailable-date':'This start is on a blocked date.',
   'unavailable-end-date':'The window continues into a blocked date.',
   'unavailable-rollback-date':'The clock moves back into a blocked date.',
   readiness:'The start is before your earliest ready date.',
   'readiness-before-time':'The start is before your earliest ready time.',
   'duration-short':'The window is shorter than your required duration.',
   'clock-gap':'Try another start time around this clock change.',
   'clock-ambiguous':'Choose which occurrence of the repeated start you mean.',
   'end-clock-gap':'Try another finish time around this clock change.',
   'end-clock-ambiguous':'Choose which occurrence of the repeated finish you mean.',
   'clock-order':'Resolve the clock settings so the finish is after the start.',
   'end-date-range':'The finish is beyond the supported dates.',
   'viewer-start':'Check the second time zone at the start.',
   'viewer-end':'Check the second time zone at the finish.',
   'viewer-both':'Check both endpoints in the second time zone.',
  })[issue]??'Open the day to see the scheduling check that did not pass.';
  const line=node('p','No workable date under the current settings. ','marker-lens');
  line.dataset.datePlanFirstBlockingCheck=next.date;line.dataset.datePlanBlockingReason=issue;
  const repeat=issue==='clock-ambiguous'||issue==='end-clock-ambiguous';
  const link=repeat?dateWindowText('a',l=>({en:'Check '+next.date,ko:next.date+' 확인',ja:next.date+'を確認'})[l],'theory-link'):node('a','Check '+next.date,'theory-link');
  link.href='#date-plan-'+next.date;
  link.addEventListener('click',event=>{
   if(event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
   event.preventDefault();
   const target=get('date-plan-'+next.date);target.open=true;target.querySelector('summary').focus();
  });
  const prompt=repeat?dateWindowText('span',l=>({
   en:extra,ko:issue==='clock-ambiguous'?'시작 시각이 두 번 있었습니다. 어느 쪽인지 선택하세요.':'종료 시각이 두 번 있었습니다. 어느 쪽인지 선택하세요.',
   ja:issue==='clock-ambiguous'?'開始時刻が二度ありました。どちらかを選んでください。':'終了時刻が二度ありました。どちらかを選んでください。',
  })[l]):extra;
  line.append(link,': ',prompt);wrap.append(line);
 }
 wrap.append(node('p','This shortlist uses your schedule constraints and preferences. It does not measure the chance of an outcome.','marker-lens'));
 return wrap;
}

function dateShortlistLabel(row){
 const lane=dateShortlistLane(row);
 return ({'viewer-start':'Outside the second-zone start window','viewer-end':'Outside the second-zone end window',
  'viewer-both':'Outside the second-zone start and end windows'})[lane]??dateFitLabels[lane];
}

function dateFitTrace(row){
 const section=node('section',null,'date-fit-trace');
 section.append(node('h4',dateShortlistLabel(row)));
 if(!row.fit.reasons.length&&!row.fit.needs.length){
  section.append(node('p',dateShortlistLane(row).startsWith('viewer-')?'See the second-zone clock check below.':'No additional scheduling preference was specified.','marker-lens'));
  return section;
 }
 if(row.excludedStartClock){
  section.append(node('p','Candidate start: '+dateClockLabel(row.excludedStartClock)+'.','marker-lens'));
 }
 const list=node('ul');
 const clockFacts={
  'clock-gap':['선택한 현지 시각이 존재하지 않습니다. 다른 시각을 입력하세요.','指定した現地時刻は存在しません。別の時刻を入力してください。'],
  'clock-ambiguous':['현지 시작 시각이 두 번 있었습니다. 이른 시각이나 늦은 시각을 선택하세요.','現地の開始時刻が二度あります。早い方か遅い方を選んでください。'],
  'end-date-range':['종료일이 지원 범위를 벗어났습니다. 후보일을 앞당겨 주세요.','終了日が対応範囲外です。より早い候補日を選んでください。'],
  'end-clock-gap':['선택한 현지 종료 시각이 존재하지 않습니다. 다른 종료 시각을 입력하세요.','指定した現地の終了時刻は存在しません。別の終了時刻を入力してください。'],
  'end-clock-ambiguous':['현지 종료 시각이 두 번 있었습니다. 이른 시각이나 늦은 시각을 선택하세요.','現地の終了時刻が二度あります。早い方か遅い方を選んでください。'],
  'clock-order':['종료 시각이 시작 시각보다 늦어야 합니다. 선택한 시각을 확인하세요.','終了時刻は開始時刻より後である必要があります。指定した時刻を確認してください。'],
 };
 for(const fact of [...row.fit.needs,...row.fit.reasons]){
  const localized=clockFacts[fact.id];
  list.append(localized?dateWindowText('li',l=>l==='en'?fact.text:localized[l==='ko'?0:1]):node('li',fact.text));
 }
 section.append(list);
 if(row.repeatedLocalClocks){
  const {endpoint,choices}=row.repeatedLocalClocks;
  const repeats=node('div',null,'marker-lens');repeats.dataset.dateRepeatedClock=endpoint;
  repeats.append(dateWindowText('p',l=>({
   en:endpoint==='start'?'The local start has two occurrences:':'The local finish has two occurrences:',
   ko:endpoint==='start'?'현지 시작 시각이 두 번 있었습니다.':'현지 종료 시각이 두 번 있었습니다.',
   ja:endpoint==='start'?'現地の開始時刻が二度あります。':'現地の終了時刻が二度あります。',
  })[l]));
  const choicesList=node('ul');
  for(const choice of choices){
   const item=node('li');item.append(node('span',(choice.occurrence==='earlier'?'Earlier':'Later')+': '+dateClockLabel(choice)));
   if(choice.startsBeforeFinish===false)item.append(dateWindowText('span',l=>({
    en:endpoint==='start'?' · not before the selected finish':' · not after the selected start',
    ko:endpoint==='start'?' · 선택한 종료 시각보다 앞서지 않음':' · 선택한 시작 시각보다 늦지 않음',
    ja:endpoint==='start'?' · 選択した終了時刻より前ではありません':' · 選択した開始時刻より後ではありません',
   })[l]));
   else if(choice.elapsedMinutes!=null){
    const n=choice.elapsedMinutes;
    item.append(dateResultText('span',' · '+n+(endpoint==='start'?' minutes until the selected finish':' minutes after the selected start'),
     ' · '+(endpoint==='start'?'선택한 종료까지 ':'선택한 시작부터 ')+n+'분',
     ' · '+(endpoint==='start'?'選択した終了まで':'選択した開始から')+n+'分'));
   }
   choicesList.append(item);
  }
  repeats.append(choicesList,node('p','Choose one in the time options. This clock preview does not check all scheduling constraints.'));
  section.append(repeats);
 }
 if(row.repeatedWindowPairs){
  const options=node('details',null,'tg-trace');options.dataset.dateRepeatedPairPreview='';
  const [startIsOpen,endIsOpen]=['start','end'].map(side=>new Set(row.repeatedWindowPairs.map(pair=>pair[side].occurrence)).size>1);
  options.append(startIsOpen&&endIsOpen?node('summary','Compare both repeated times'):
   dateWindowText('summary',l=>({
    en:startIsOpen?'Compare the two possible starts':'Compare the two possible finishes',
    ko:startIsOpen?'두 가지 시작 시각 비교':'두 가지 종료 시각 비교',
    ja:startIsOpen?'二つの開始時刻を比べる':'二つの終了時刻を比べる',
   })[l]));
  const plan=row.repeatedPairPlan;
  if(plan){
   const which=plan.both?0:!plan.usable?1:plan.ready&&plan.duration?2:!plan.ready&&!plan.duration?3:!plan.ready?4:5;
   const summary=dateWindowText('p',l=>({
    en:['Both conditions met in '+plan.both+' of '+plan.usable+' possible intervals.',
     'None of the possible clock pairs gives a positive interval.','Readiness and duration can each be met, but not by the same possible interval.',
     'No possible interval meets the ready time or the minimum duration.','No possible interval starts at or after your earliest ready time.','No possible interval meets the minimum duration.'],
    ko:['가능한 '+plan.usable+'개 시간대 중 '+plan.both+'개가 두 조건을 모두 충족합니다.',
     '종료가 시작보다 늦은 조합이 없습니다.','준비 시각과 최소 소요 시간은 각각 충족할 수 있지만, 같은 시간대에서 두 조건을 모두 충족할 수는 없습니다.',
     '준비 시각도 최소 소요 시간도 충족하는 시간대가 없습니다.','준비 가능 시각 이후에 시작하는 시간대가 없습니다.','최소 소요 시간을 충족하는 시간대가 없습니다.'],
    ja:['候補'+plan.usable+'件のうち、'+plan.both+'件が両方の条件を満たします。',
     '終了が開始より後になる組み合わせがありません。','準備が整う時刻と最短所要時間はそれぞれ満たせますが、同じ時間帯で両方は満たせません。',
     '準備が整う時刻と最短所要時間のどちらも満たす候補がありません。','準備が整う時刻以降に開始する候補がありません。','最短所要時間を満たす候補がありません。'],
   })[l][which],'marker-lens');
   summary.dataset.dateRepeatedPairPlan='';options.append(summary);
  }
  if(row.repeatedViewerWindows){
   const {usable,both}=row.repeatedViewerWindows;
   const summary=dateWindowText('p',l=>({
    en:both?'Both second-zone windows are met in '+both+' of '+usable+' possible intervals.':'No single possible interval meets both second-zone windows.',
    ko:both?'가능한 '+usable+'개 중 '+both+'개가 상대 시간대의 시작·종료 조건을 모두 충족합니다.':'상대 시간대의 시작·종료 조건을 모두 충족하는 시간대가 없습니다.',
    ja:both?'候補'+usable+'件のうち、'+both+'件が別のタイムゾーンの開始・終了条件を満たします。':'別のタイムゾーンの開始と終了の両方の条件を満たす候補がありません。',
   })[l],'marker-lens');
   summary.dataset.dateRepeatedViewerWindows='';options.append(summary);
  }
  const list=node('ul');
  const caption=(clock,l)=>clock.occurrence?
   ({en:['Earlier','Later'],ko:['이른 시각','늦은 시각'],ja:['早い方','遅い方']})[l][clock.occurrence==='earlier'?0:1]+' '+dateClockLabel(clock):
   dateClockLabel(clock);
  for(const {start,end,elapsedMinutes,durationCheck,readyCheck,viewerClock,viewerStartCheck,viewerEndCheck} of row.repeatedWindowPairs){
   const item=node('li');
   item.dataset.dateRepeatedPair=(start.occurrence??'fixed')+'-'+(end.occurrence??'fixed');
   item.append(dateWindowText('span',l=>{
    const a=caption(start,l),b=caption(end,l);
    if(l==='ko')return '시작: '+a+' / 종료: '+b+'. '+(elapsedMinutes===null?'종료 시각이 시작보다 늦지 않아 이 조합은 성립하지 않습니다.':'실제 경과 시간: '+elapsedMinutes+'분.');
    if(l==='ja')return '開始：'+a+'／終了：'+b+'。'+(elapsedMinutes===null?'終了が開始より後ではないため、この組み合わせは成立しません。':'実際の経過時間：'+elapsedMinutes+'分。');
    return 'Start: '+a+'; finish: '+b+'. '+(elapsedMinutes===null?'No window: the finish does not follow the start.':'Elapsed: '+elapsedMinutes+' minutes.');
   }));
   if(durationCheck){
    const meets=durationCheck.status==='meets-minimum',n=durationCheck.requiredMinutes;
    const threshold=dateResultText('p',(meets?'Meets':'Below')+' the minimum of '+n+' elapsed minutes.',
     '최소 '+n+'분 조건'+(meets?'을 충족합니다.':'에 못 미칩니다.'),
     '最短'+n+'分の条件を'+(meets?'満たします。':'満たしません。'),'marker-lens');
    threshold.dataset.datePairDurationCheck=durationCheck.status;
    item.append(threshold);
   }
   if(readyCheck){
    const early=readyCheck.status==='before-ready';
    const readiness=dateWindowText('p',l=>({
     en:early?'Starts before your earliest ready time.':'Starts at or after your earliest ready time.',
     ko:early?'준비 가능 시각보다 먼저 시작합니다.':'준비 가능 시각 이후에 시작합니다.',
     ja:early?'準備が整う前に始まります。':'準備が整う時刻以降に始まります。',
    })[l],'marker-lens');
    readiness.dataset.datePairReadyCheck=readyCheck.status;
    item.append(readiness);
   }
   if(viewerClock){
    const possible=dateWindowText('p',l=>{
     const {zone,start,end}=viewerClock;
     const a=dateClockLabel(start),b=dateClockLabel(end);
     return l==='ko'?zone+'에서 가능한 시간: '+a+'부터 '+b+'까지.':
      l==='ja'?zone+' での候補時間：'+a+'から'+b+'まで。':'Possible window in '+zone+': '+a+' to '+b+'.';
    },'marker-lens');
    possible.dataset.datePairViewerClock=viewerClock.zone;item.append(possible);
    for(const [endpoint,check] of [['start',viewerStartCheck],['end',viewerEndCheck]]){
     if(!check)continue;
     const inside=check.status==='inside-'+endpoint+'-window';
     const line=dateWindowText('p',l=>({
      en:'Second-zone '+endpoint+': '+(inside?'inside':'outside')+' your requested window.',
      ko:'상대 시간대의 '+(endpoint==='start'?'시작':'종료')+' 조건'+(inside?'을 충족합니다.':'을 충족하지 않습니다.'),
      ja:'別のタイムゾーンの'+(endpoint==='start'?'開始':'終了')+'条件を'+(inside?'満たします。':'満たしません。'),
     })[l],'marker-lens');
     line.dataset.datePairViewerCheck=endpoint;line.dataset.windowFit=check.status;item.append(line);
    }
   }
   list.append(item);
  }
  options.append(list,startIsOpen&&endIsOpen?
   node('p','These are clock possibilities only. No start or finish was selected and scheduling constraints still need to be checked.','marker-lens'):
   resultNative('p',{
    en:'Only the listed scheduling checks are shown. The repeated time has not been selected.',
    ko:'여기에 표시된 일정 조건만 비교했습니다. 두 번 있었던 시각 중 어느 쪽도 선택하지 않았습니다.',
    ja:'表示されている日程条件だけを比較しています。二度あった時刻のどちらかは選んでいません。',
   },'marker-lens'));
  section.append(options);
 }
 return section;
}

function utcOffsetLabel(offsetSeconds){
  const two=n=>String(n).padStart(2,'0');
  const sign=offsetSeconds<0?'-':'+',offset=Math.abs(offsetSeconds);
  const hours=two(Math.floor(offset/3600)),minutes=two(Math.floor(offset/60)%60),seconds=offset%60;
  return 'UTC'+sign+hours+':'+minutes+(seconds?':'+two(seconds):'');
}
function dateClockLabel({date,time,offsetSeconds}){
  return date+' '+(time.endsWith(':00')?time.slice(0,5):time)+' ('+utcOffsetLabel(offsetSeconds)+')';
}
function showViewerDateClock(clock,row){
 const section=node('section',null,'marker-lens');
 section.dataset.dateViewerClock=clock.viewerZone;
 const title=node('h4','Same instants in '+clock.viewerZone);
 section.append(title,node('p','Start: '+dateClockLabel(row.viewerClock.start)));
 if(clock.windowEnd)section.append(node('p',row.viewerClock.end?'End: '+dateClockLabel(row.viewerClock.end):'End: not yet confirmed.'));
 if(clock.viewerStartWindow&&row.viewerStartFit){
  const w=clock.viewerStartWindow;
  const status=row.viewerStartFit.status;
  const check=node('p',status==='inside-start-window'?'The start fits the second-zone window.':
   status==='outside-start-window'?'The start is outside the second-zone window.':'Second-zone start not confirmed.');
  check.dataset.viewerStartFit=status;
  check.append(' Local starts: '+w.from+' to before '+w.until+(w.overnight?' (overnight).':'.')+' The end is not checked here.');
  const study=node('a','Try a second-zone start window','theory-link');
  study.href='date-review-guide.html#second-zone-start-window';
  section.append(check,study);
 }
 if(clock.viewerEndWindow&&row.viewerEndFit){
  const w=clock.viewerEndWindow,status=row.viewerEndFit.status;
  const check=node('p',status==='inside-end-window'?'The end fits the second-zone window.':
   status==='outside-end-window'?'The end is outside the second-zone window.':'Second-zone end not confirmed.');
  check.dataset.viewerEndFit=status;
  check.append(' Local finishes: '+w.from+' to before '+w.until+(w.overnight?' (overnight).':'.')+
   ' This checks only the end, not the time in between.');
  section.append(check);
 }
 const example=node('a','See why the local date or offset can change','theory-link');
 example.href='date-review-guide.html#second-time-zone';
 const help=node('p',row.viewerStartFit?'Date rules and the organizer’s availability still use '+clock.zone+'. ':'For coordination only. Date rules and availability still use '+clock.zone+'. ');
 help.append(example);section.append(help);
 return section;
}

const dateSajuEmphasisCopy={
 'shared-capacity':{ko:'역할 분담과 서로의 범위',ja:'役割分担と互いの範囲'},
 output:{ko:'만들고 표현하기',ja:'つくることと伝えること'},
 allocation:{ko:'시간과 자원을 어디에 쓸지',ja:'時間と資源の使い方'},
 constraints:{ko:'기대와 제약',ja:'期待と制約'},
 support:{ko:'준비와 지원',ja:'準備と支援'},
};
function dateSajuRoleList(period){
 const roleList=node('ul');roleList.dataset.dateSajuRoles='true';
 for(const item of period.emphases)for(const role of item.basis){
  const line=node('li'),visible=role.slot==='visible';
  const stem=dateWindowText('span',l=>{
   const sign=branchOverlapGlyph(role.observedStem,l,false);
   return l==='ko'?(visible?'천간 ':'지장간 본기 ')+sign+': ':l==='ja'?(visible?'天干':'蔵干の本気')+' '+sign+'：':(visible?'Visible stem ':'Principal hidden stem ')+sign+': ';
  });
  const link=dateWindowText('a',l=>l==='en'?role.role:(branchOverlapRoles[role.role]?.[l==='ko'?0:1]??role.role),'theory-link');
  link.href='ten-gods.html#'+role.roleId;
  const emphasis=dateWindowText('span',l=>' · '+(dateSajuEmphasisCopy[item.id]?.[l]??item.label)+(l==='en'?'.':''));
  line.append(stem,link,emphasis);roleList.append(line);
 }
 return roleList.childElementCount?roleList:node('p','Day Stem roles are withheld because the birth Day Stem is not confirmed.','marker-lens');
}

function dateSajuReading(value,clock){
 const box=node('section',null,'date-saju-reading');box.dataset.dateSajuReading='true';
 const day=value.day,checks=day.structure;
 box.append(node('h4','Birth chart × '+day.pillar.pillar+' day'),
  node('p','Checked at '+clock.reference+' local time in '+clock.zone+'. The reading applies to this observation, not the entire day.','marker-lens'));
 const roleList=dateSajuRoleList(day);
 const anchor=day.emphases.flatMap(item=>item.basis).find(row=>row.dayStem)?.dayStem;
 if(anchor){
  const basis=dateWindowText('p',l=>{
   const sign=branchOverlapGlyph(anchor,l,false);
   return l==='ko'?'원국의 일간은 '+sign+'입니다. 아래 십성은 후보일의 천간과 지장간 본기를 이 일간과 대조한 결과입니다.':
    l==='ja'?'命式の日干は'+sign+'です。下の通変星は、候補日の天干と蔵干の本気を、この日干と照らし合わせた結果です。':
    'Birth Day Stem: '+sign+'. The roles below compare it with the candidate day.';
  });
  basis.dataset.dateSajuDayStem='';box.append(basis);
 }
 box.append(roleList);
 const overlap=showTimingCueOverlap(checks.overlap);
 if(overlap){
  const details=node('details',null,'tg-trace');details.dataset.dateCueOverlap='true';
  details.append(node('summary','Which cues come from the same pair?'),overlap);
  box.append(details);
 }
 const grid=node('div',null,'date-saju-evidence');
 for(const [key,label] of [['coordination','Where the signs connect'],['adjustment','Where the signs pull differently']]){
  const section=node('section');section.dataset.dateSajuLane=key;
  section.append(node('h5',label));
  const matches=checks[key];
  if(!matches.length){section.append(node('p','No matching cue among the confirmed checks.'));grid.append(section);continue;}
  const list=node('ul');
  const show=(set,into)=>set.forEach(row=>{
   const line=node('li',positionName(row.position)+' '+row.axis+' '+row.natal+' / '+row.observed+': ');
   const link=node('a',row.label,'theory-link');link.href='natal-interactions.html#'+row.id;
   line.append(link);into.append(line);
  });
  show(matches.slice(0,2),list);section.append(list);
  if(matches.length>2){
   const more=node('details',null,'tg-trace'),rest=node('ul');
   more.append(node('summary','See the other '+(matches.length-2)+' matches'));show(matches.slice(2),rest);more.append(rest);section.append(more);
  }
  grid.append(section);
 }
 box.append(grid,dateWindowText('p',l=>checks.withheld?({
  en:checks.withheld+' chart checks were withheld. Neither checked lane cancels the other.',
  ko:'정보가 부족한 '+checks.withheld+'개 항목은 판정을 보류했습니다. 서로 다른 관계가 함께 나타날 수 있습니다.',
  ja:'情報が不足している'+checks.withheld+'項目は判定を保留しました。異なる関係が同時に現れることがあります。',
 })[l]:({
  en:'These are traditional chart relationships, not a rating or a prediction.',
  ko:'명리 규칙에서 확인한 관계입니다. 날짜에 점수를 매기거나 결과를 예측하지 않습니다.',
  ja:'命理の規則で確認した関係です。日取りの採点や結果の予測ではありません。',
 })[l],'marker-lens'));
 const dates=node('details',null,'tg-trace');
 dates.append(node('summary','See the month and year context'));
 dates.append(dateWindowText('p',l=>({
  en:'These pillars set the broader timing context at the same clock. Compare each against the birth Day Stem; do not count their roles as extra votes for the day.',
  ko:'같은 시각의 월운과 세운을 원국 일간과 각각 대조합니다. 일운 풀이에 가산점을 더하는 항목은 아닙니다.',
  ja:'同じ時刻の月運と年運を、命式の日干とそれぞれ照らし合わせます。日運に加点する項目ではありません。',
 })[l],'marker-lens'));
 for(const [key,label] of [['month','Solar month'],['year','Solar year']]){
  const row=value[key],context=node('section');
  context.dataset.dateSolarContext=key;
  context.append(dateWindowText('h5',l=>(l==='en'?label:l==='ko'?(key==='month'?'월운':'세운'):(key==='month'?'月運':'年運'))+': '+dateResultPillar(row?.pillar.pillar,l)),
   row?dateSajuRoleList(row):dateResultText('p','Outside the supported solar-cycle range.','지원하는 절기 범위 밖입니다.','対応する節気の範囲外です。','marker-lens'));
  dates.append(context);
 }
 box.append(dates);return box;
}

function showPairedDateCueScales(view){
 const changed=view?.cues.filter(cue=>cue.status==='retained-levels-changed')??[];
 if(!changed.length)return null;
 const panel=node('details',null,'tg-trace');panel.dataset.pairedDateCueScales='';
 panel.append(node('summary','Same chart cue, different timing periods'),
  node('p','A day-level match can stop while the same sign pair is still present in the month or year. This changes the chart evidence, not the scheduling fit.','marker-lens'));
 const list=node('ul');
 for(const cue of changed){
  const item=node('li',positionName(cue.axis)+' '+cue.natal+' with '+cue.observed+': ');
  item.dataset.pairedCueRule=cue.id;item.dataset.pairedCueSign=cue.observed;
  const link=node('a',cue.label,'theory-link');link.href='natal-interactions.html#'+cue.id;
  item.append(link, ' / First date: '+cue.firstLevels.map(l=>timingLabels[l]).join(', ')+
   '. Second date: '+cue.secondLevels.map(l=>timingLabels[l]).join(', ')+'.');
  if(cue.uncheckedFirst.length||cue.uncheckedSecond.length)item.append(' Some periods could not be checked.');
  list.append(item);
 }
 panel.append(list);return panel;
}

function showPairedOccupiedDays(view,zone){
 if(!view?.observed.length)return null;
 const details=node('details',null,'tg-trace');details.dataset.pairedOccupiedDays='';
 details.append(node('summary','Compare day signs inside the scheduled windows'),
  node('p','This checks the start and the witnessed changes during each window, separately from the date comparison at the starting clock. The finish is excluded. Nothing here changes scheduling fit.','marker-lens'));
 const states={
  'witnessed-in-both':'Checked inside both windows',
  'witnessed-in-first-only':'Seen only inside the first checked window',
  'witnessed-in-second-only':'Seen only inside the second checked window',
  'first-window-unchecked':'Seen in the second window; first window evidence unavailable',
  'second-window-unchecked':'Seen in the first window; second window evidence unavailable',
 };
 const elapsedLabel=ms=>ms===null?'elapsed time not checked':ms===0?'not occupied':
  ms%60000===0?(ms/60000)+' min':(ms/1000)+' sec';
 const elapsedByName=(side,pillar)=>{
  const tally=view.elapsed?.[side];
  return tally?tally.byPillar.find(row=>row.pillar===pillar)?.elapsedMs??0:null;
 };
 const list=node('ul');
 for(const row of view.observed){
  const item=node('li',row.pillar+': '+states[row.status]+'.');item.dataset.pairedOccupiedPillar=row.pillar;
  item.dataset.pairedOccupiedStatus=row.status;
  if(view.elapsed?.first||view.elapsed?.second){
   const line=node('p',null,'marker-lens');
   for(const [side,name] of [['first','First window'],['second','Second window']]){
    const elapsed=elapsedByName(side,row.pillar);
    const segment=node('span',name+': '+elapsedLabel(elapsed));
    segment.dataset.pairedOccupiedElapsed=side;
    if(elapsed!==null)segment.dataset.elapsedMs=String(elapsed);
    if(line.childElementCount)line.append(' / ');
    line.append(segment);
   }
   item.append(line);
  }
  list.append(item);
 }
 details.append(list);
 const fmt=new Intl.DateTimeFormat('en-GB',{timeZone:zone,day:'numeric',month:'short',
  hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23',timeZoneName:'shortOffset'});
 for(const [side,label] of [['first','First window'],['second','Second window']]){
  const {status,sequence,clockIssue}=view[side];
  details.append(dateResultText('h5',label,side==='first'?'첫 번째 시간대':'두 번째 시간대',side==='first'?'一つ目の時間帯':'二つ目の時間帯'));
  if(status!=='checked'){
   const reasons={
    'clock-gap':['The entered start time did not occur in this time zone. Choose another start time.','이 시간대에는 입력한 시작 시각이 없었습니다. 다른 시작 시각을 선택하세요.','このタイムゾーンでは入力した開始時刻が存在しません。別の開始時刻を選んでください。'],
    'clock-ambiguous':['The start time occurred twice. Choose the first or second occurrence.','시작 시각이 두 번 있었습니다. 앞선 시각과 나중 시각 중 하나를 선택하세요.','開始時刻が二度ありました。早い方か遅い方を選んでください。'],
    'end-clock-gap':['The entered finish time did not occur in this time zone. Choose another finish time.','이 시간대에는 입력한 종료 시각이 없었습니다. 다른 종료 시각을 선택하세요.','このタイムゾーンでは入力した終了時刻が存在しません。別の終了時刻を選んでください。'],
    'end-clock-ambiguous':['The finish time occurred twice. Choose the first or second occurrence.','종료 시각이 두 번 있었습니다. 앞선 시각과 나중 시각 중 하나를 선택하세요.','終了時刻が二度ありました。早い方か遅い方を選んでください。'],
    'clock-order':['The finish is not after the start. Check the times and dates for this window.','종료가 시작보다 늦지 않습니다. 이 구간의 날짜와 시각을 확인하세요.','終了が開始より後になっていません。この区間の日付と時刻を確認してください。'],
    'end-date-range':['The finish date is outside the range this calendar can check.','종료 날짜가 이 달력의 계산 범위를 벗어납니다.','終了日がこの暦で確認できる範囲外です。'],
    'outside-plan':['This date was excluded from the schedule.','선택한 일정에서 제외된 날짜입니다.','選んだ日程から除外された日です。'],
    'not-checked':['No complete window was checked.','시작과 종료를 모두 확인한 구간이 없습니다.','開始と終了の両方を確認できた区間がありません。'],
   };
   const reason=reasons[clockIssue]??reasons[status]??reasons['not-checked'];
   const note=dateResultText('p',...reason,'marker-lens');
   note.dataset.pairedOccupiedUncheckedSide=side;note.dataset.reason=clockIssue??status;
   details.append(note);continue;
  }
  const visits=node('ol');visits.dataset.pairedOccupiedSequence=side;
  for(const row of sequence){
   const item=node('li',({start:'At the start',boundary:'At a checked change','last-occupied':'Last included instant'})[row.where]+': ');
   const time=node('time',fmt.format(new Date(row.utc)));time.dateTime=row.utc;
   item.append(time,' / '+row.pillar);visits.append(item);
  }
  details.append(visits);
 }
 const guide=node('a','Compare a day sign that occurs only inside the other window','theory-link');
 guide.href='date-review-guide.html#paired-occupied-days';const text=node('p');text.append(guide);details.append(text);
 return details;
}

const dateBranchCorrectionNote=()=>dateResultText('p','Possible birth branches use the entered longitude. Only candidates consistent with the confirmed birth signs can be compared here.','출생지 경도를 반영한 지지 후보입니다. 원국에서 이미 확인한 간지와 어긋나지 않을 때만 비교합니다.','出生地の経度を反映した地支の候補です。命式で確認済みの干支と矛盾しない場合に限って比較します。','marker-lens');

const pairedDateLayerCopy={
 en:{stem:'Stem',branch:'Branch',unknown:'Not available',birthMissing:'The birth sign at this position is unconfirmed.',
  first:'First date',second:'Second date',outside:'outside the supported solar-term range.',
  unchecked:'period not available.',anchor:'birth sign unconfirmed.',empty:'no matching rule in the checked signs.',
  checked:(n,o)=>'checked '+n+' against '+o+'.',
  noMatch:'No matching rule on either of the two checked dates.',
  changed:(f,s)=>'Same rule, with a different sign at each date ('+f+' / '+s+').'},
 ko:{stem:'천간',branch:'지지',unknown:'확인할 수 없음',birthMissing:'원국에서 이 자리의 글자를 확인하지 못했습니다.',
  first:'첫 날짜',second:'둘째 날짜',outside:'지원하는 절기 계산 범위를 벗어납니다.',
  unchecked:'이 운을 확인할 수 없습니다.',anchor:'원국의 글자를 확인하지 못했습니다.',empty:'확인한 글자에서 성립하는 관계가 없습니다.',
  checked:(n,o)=>'대조한 글자: 원국 '+n+' / 해당 날짜 '+o+'.',
  noMatch:'확인한 두 날짜 모두 성립하는 관계가 없습니다.',
  changed:(f,s)=>'규칙은 같지만 날짜별로 성립하는 글자가 다릅니다 ('+f+' / '+s+').'},
 ja:{stem:'天干',branch:'地支',unknown:'確認できません',birthMissing:'命式のこの位置の文字は未確認です。',
  first:'一つ目の日付',second:'二つ目の日付',outside:'節気を計算できる範囲外です。',
  unchecked:'この運を確認できません。',anchor:'命式の文字は未確認です。',empty:'確認した文字に該当する関係はありません。',
  checked:(n,o)=>'命式の'+n+'と日付の'+o+'を照合しました。',
  noMatch:'確認した両日とも該当する関係はありません。',
  changed:(f,s)=>'規則は同じですが、日付ごとに該当する文字が異なります（'+f+'／'+s+'）。'},
};
const pairedDateRuleName=(rule,l)=>l==='en'?rule.label:contextualPairNames[rule.id]?.[l==='ko'?0:1]??rule.label;
function pairedDateRuleLink(rule){
 const link=dateWindowText('a',l=>pairedDateRuleName(rule,l),'theory-link');
 link.href='natal-interactions.html#'+rule.id;return link;
}

function showDateBranchTransitions(rows,position){
 if(!rows?.length)return null;
 const day=position==='day';
 const block=node('section',null,'hidden-card');
 block.dataset.dateBranchTransitions=position;
 const select=node('select');select.dataset.dateBranchTransitionSelect='';
 const label=node('label');
 label.append(dateResultText('span',day?'Possible birth Day branch':'Possible birth Hour branch',
  day?'일지 후보':'시지 후보',day?'日支の候補':'時支の候補'),select);
 const description=dateResultText('p','Keep one possible birth branch fixed and see which relations are shared or change between the two dates.',
  '지지 후보 하나를 고정한 뒤 두 날짜에 공통으로 성립하는 관계와 한쪽에서만 성립하는 관계를 비교합니다.',
  '出生時の地支候補を一つに固定し、両日に成立する関係と片方だけに成立する関係を比べます。','marker-lens');
 const title=dateResultText('h5','Hold the birth branch fixed','같은 지지 후보로 두 날짜 비교','同じ地支の候補で両日を比較');
 const output=node('dl',null,'birth-date-pair');output.setAttribute('aria-live','polite');
 for(const {natalBranch} of rows){
  const choice=dateWindowText('option',l=>branchOverlapGlyph(natalBranch,l,true));choice.value=natalBranch;select.append(choice);
 }
 const render=()=>{
  const value=rows.find(row=>row.natalBranch===select.value);
  if(!value)return;
  output.replaceChildren();output.dataset.dateBranchTransition=value.natalBranch;
  for(const [key,en,ko,ja] of [['shared','Both dates','두 날짜 공통','両日に共通'],
   ['firstOnly','First date only','첫 날짜에만','一つ目の日付のみ'],['secondOnly','Second date only','둘째 날짜에만','二つ目の日付のみ']]){
   const row=node('dd');row.dataset.dateBranchTransitionSide=key;
   if(!value[key].length)row.append(dateResultText('span','None','없음','なし'));
   else for(const [i,rule] of value[key].entries()){
    if(i)row.append(' · ');
    const link=dateWindowText('a',l=>l==='en'?rule.label:contextualPairNames[rule.id]?.[l==='ko'?0:1]??rule.label,'theory-link');
    link.href='natal-interactions.html#'+rule.id;link.dataset.dateBranchTransitionRule=rule.id;row.append(link);
   }
   output.append(dateResultText('dt',en,ko,ja),row);
  }
 };
 select.addEventListener('change',render);render();
 block.append(title,description,label,output);return block;
}

function showPossibleDateBirthBranches(view,position){
 const day=position==='day',label=day?'Day':'Hour';
 if(!view)return null;
 const correctedConflict=view.reason==='longitude-correction-unresolved';
 if(!day&&!correctedConflict&&(view.status!=='conditional'||!view.rules.length))return null;
 const panel=node('details',null,'tg-trace');panel.dataset['possibleDate'+label+'Branches']='';
 panel.append(dateResultText('summary',day?'Would the same birth Day branch support both dates?':'Would the same birth hour support both dates?',
  day?'같은 일지 후보에서 두 날짜 모두 해당할까요?':'같은 시지 후보에서 두 날짜 모두 해당할까요?',
  day?'同じ日支の候補で両日とも該当しますか？':'同じ時支の候補で両日とも該当しますか？'));
 if(view.status!=='conditional'){
  if(correctedConflict){
   panel.dataset.possibleDateWithheldReason=view.reason;
   panel.append(dateResultText('p',
    'Longitude correction can change birth signs that were confirmed without it. These results are kept separate, so no birth branch is assigned to either date. If you know the birth time, enter it and compare again.',
    '출생지 경도를 반영하면 보정 전에 확인한 원국의 간지가 달라질 수 있습니다. 서로 다른 기준을 섞지 않기 위해 두 날짜 모두에 지지 후보를 표시하지 않습니다. 출생 시각을 안다면 입력한 뒤 다시 비교하세요.',
    '出生地の経度を反映すると、補正前に確認できた干支が変わる場合があります。異なる基準を混ぜないよう、どちらの日にも地支の候補は表示しません。出生時刻が分かる場合は、入力して比べ直してください。',
    'marker-lens'));
   return panel;
  }
  panel.append(dateResultText('p','The natal Day branch is unresolved and the possible branches could not be checked for these dates.',
   '일지가 확정되지 않아 두 날짜의 관계를 대조하지 못했습니다.',
   '日支が確定していないため、両日の関係を照合できませんでした。','marker-lens'));
  return panel;
 }
 panel.append(dateResultText('p',day?'The birth time and chosen day boundary leave more than one possible natal Day branch. This checks the Ilun branch at each chosen clock against those branches. It does not pick a birth time or rank either date.':
  'The birth hour is unknown. This checks the Day branch at each chosen clock against possible birth Hour branches. It does not pick a birth time or rank either date.',
  '출생 시각과 날짜 전환 기준이 남긴 '+(day?'일지':'시지')+' 후보를 각 날짜의 지지와 대조합니다. 출생 시각을 추정하거나 날짜에 순위를 매기지 않습니다.',
  '出生時刻と日の切り替え規則から考えられる'+(day?'日支':'時支')+'を、各日付の地支と照らし合わせます。出生時刻の推定や日付の順位付けは行いません。','marker-lens'),
  dateResultText('p','First date Ilun: '+view.firstIlun+'; second date Ilun: '+view.secondIlun+'.',
   '첫 날짜 일운: '+dateResultPillar(view.firstIlun,'ko')+' / 둘째 날짜 일운: '+dateResultPillar(view.secondIlun,'ko'),
   '一つ目の日運：'+dateResultPillar(view.firstIlun,'ja')+'／二つ目の日運：'+dateResultPillar(view.secondIlun,'ja'),'marker-lens'));
 if(view.clockBasis==='mean-solar'){
  panel.dataset.possibleDateBirthClockBasis=view.clockBasis;
  panel.append(dateBranchCorrectionNote());
 }
 if(!view.rules.length)panel.append(dateResultText('p','None of the checked structural branch rules matched either date.',
  '두 날짜 모두 확인한 지지 관계에 해당하지 않습니다.','両日とも確認した地支の関係に該当しません。','marker-lens'));
 const labels={
  ['shared-'+position+'-branch']:['Some possible '+label+' branches support this rule on both dates.','같은 후보 지지에서 두 날짜 모두 이 관계가 성립할 수 있습니다.','同じ地支の候補で両日ともこの関係が成立する場合があります。'],
  ['different-'+position+'-branches']:['The rule can match either date, but not both with the same '+label+' branch.','두 날짜 모두에서 성립할 수 있지만, 같은 후보 지지가 두 날짜에 모두 해당하지는 않습니다.','どちらの日付でも成立する場合がありますが、同じ地支では両日に成立しません。'],
  'possible-first-only':['The rule can match only the first date under the checked '+label+' branches.','확인한 후보 중 첫 번째 날짜에만 해당하는 경우가 있습니다.','確認した候補では一つ目の日付でのみ該当する場合があります。'],
  'possible-second-only':['The rule can match only the second date under the checked '+label+' branches.','확인한 후보 중 두 번째 날짜에만 해당하는 경우가 있습니다.','確認した候補では二つ目の日付でのみ該当する場合があります。'],
 };
 const list=node('ul');
 for(const row of view.rules){
  const item=node('li');item.dataset['possibleDate'+label+'Rule']=row.id;item.dataset['possibleDate'+label+'Status']=row.status;
  const theory=dateWindowText('a',l=>l==='en'?row.label:(branchOverlapRules[row.label]?.[l==='ko'?0:1]??row.label),'theory-link');
  theory.href='natal-interactions.html#'+row.id;
  const phrasing=labels[row.status];
  if(phrasing)item.append(theory,dateResultText('p',phrasing[0],phrasing[1],phrasing[2],'marker-lens'));
  else item.append(theory);
  item.append(dateWindowText('p',l=>{
   const names=l==='en'?['First date','second date','shared','none']:l==='ko'?['첫 날짜','둘째 날짜','공통','없음']:['一つ目の日付','二つ目の日付','共通','なし'];
   const sign=xs=>xs.map(x=>branchOverlapGlyph(x,l,true)).join(', ')||names[3];
   return names[0]+': '+sign(row.first)+'; '+names[1]+': '+sign(row.second)+(row.shared.length?'; '+names[2]+': '+sign(row.shared):'')+'.';
  },'marker-lens'));
  list.append(item);
 }
 const guide=dateResultText('a',day?'Try this Day branch comparison':'Try this Hour branch comparison',
  day?'일지 후보 비교 예시 보기':'시지 후보 비교 예시 보기',day?'日支の候補を比べる例を見る':'時支の候補を比べる例を見る','theory-link');
 guide.href='date-review-guide.html#'+(day?'date-comparison-uncertain-birth-day':'date-comparison-unknown-hour');
 const held=showDateBranchTransitions(view.branchTransitions,position);
 if(held)panel.append(held);
 if(list.childElementCount)panel.append(list);
 panel.append(guide);return panel;
}

function showPairedDateWindowShares(view,position,pair){
 const items=view.pairedComparisons.filter(row=>row.windowShares?.cases.some(item=>item.firstMs||item.secondMs));
 if(!items.length)return null;
 const sameLength=view.firstElapsedMs===view.secondElapsedMs;
 const panel=node('details',null,'tg-trace');panel.dataset.pairedDateShares='';panel.translate=false;
 const title=node('summary'),scope=node('p',null,'marker-lens'),controls=node('div',null,'analysis-controls');
 const equalHour=sameLength&&position==='hour';
 const practice=node('a',null,'theory-link');practice.href=equalHour?'date-review-guide.html#equal-length-hour-window-shares':
  'date-selection.html?example=date-selection-'+position+'-window-shares#date-review-panel';
 practice.target='_blank';practice.rel='noopener';
 const menu=(id)=>{
  const input=node('select'),caption=node('span'),label=node('label');input.dataset[id]='';
  label.append(caption,input);controls.append(label);return {input,caption};
 };
 const rule=menu('pairedDateShareRule'),branch=menu('pairedDateShareBranch'),language=menu('pairedDateShareLanguage');
 const result=node('div');result.setAttribute('aria-live','polite');
 const option=(select,id,text)=>{const x=node('option',text);x.value=id;select.append(x);};
 const rulesById=new Map(items.map(item=>[item.id,item]));
 for(const item of items)option(rule.input,item.id,item.label);
 for(const [i,locale] of RELATIONSHIP_SCALE_LOCALES.entries())option(language.input,locale,['English','한국어','日本語'][i]);
 let locale=relationshipScaleLocale(document.documentElement.lang);
 const selected=()=>rulesById.get(rule.input.value);
 const populateBranches=()=>{
  const prior=branch.input.value,cases=selected().windowShares.cases;
  branch.input.replaceChildren();
  for(const row of cases)option(branch.input,row.natalBranch,row.natalBranch);
  branch.input.value=cases.some(x=>x.natalBranch===prior)?prior:
   (cases.find(x=>x.firstMs||x.secondMs)??cases[0]).natalBranch;
 };
 const render=()=>{
  const matchedRule=selected(),share=matchedRule.windowShares,item=share.cases.find(x=>x.natalBranch===branch.input.value);
  const copy=pairedDateWindowShareCopy[locale];
  panel.lang=locale;panel.dataset.pairedDateWindows=sameLength?'equal-length':'different-length';
  title.textContent=copy.title;scope.textContent=copy.scope+(sameLength?' '+copy.sameWindowLength:'');
  practice.textContent=equalHour?copy.equalHourPractice:position==='day'?copy.dayPractice:copy.practice;
  rule.caption.textContent=copy.rule;branch.caption.textContent=copy.branch;language.caption.textContent=copy.language;
  // Update labels without rebuilding the controls or replacing their selected values.
  for(const entry of rule.input.options)entry.textContent=dateRuleName(rulesById.get(entry.value),locale);
  for(const entry of branch.input.options)entry.textContent=contextDecadeSign(entry.value,'branch',locale);
  language.input.value=locale;
  const summaryOpen=result.querySelector('[data-paired-date-branch-summary]')?.open??false;
  result.replaceChildren();
  if(!item)return;
  const decision=node('p',copy[item.firstMs||item.secondMs?item.order:'neither'],'marker-lens');
  decision.dataset.pairedDateShareOrder=item.order;
  const percent=pairedDateWindowShareLabels(item,share,locale);
  const list=node('ul');
  list.dataset.pairedDateSharePrecision=String(percent.precision);
  for(const id of ['first','second']){
   const ms=item[id+'Ms'],windowMs=share[id+'WindowMs'];
   const date=pair[id].date, dateLabel=new Intl.DateTimeFormat(locale,{
    year:'numeric',month:'short',day:'numeric',timeZone:'UTC',
   }).format(new Date(date+'T12:00:00Z'));
   const stamp=node('time',dateLabel);
   stamp.dateTime=date;
   const row=node('li');
   row.append(stamp,locale==='ja'?'：':': ',
    (ms>0?copy.matchedOf:copy.noMatchIn)
     .replace('{matched}',()=>dateElapsedDuration(ms,locale)).replace('{total}',()=>dateElapsedDuration(windowMs,locale)),
    ' · '+percent[id]);
   row.dataset.pairedDateShareSide=id;row.dataset.matchedMs=String(ms);row.dataset.windowMs=String(windowMs);
   list.append(row);
  }
  result.append(decision,list);
  if(percent.sameDisplay){
   const note=node('p',copy.sameDisplay,'marker-lens');note.dataset.pairedDateSameDisplay='';result.append(note);
  }
  const contrast=matchedRule.windowShareContrasts?.find(row=>row.natalBranch===item.natalBranch);
  if(contrast){
   const detail=node('p',dateDurationShareContrastCopy[locale][contrast.kind],'marker-lens');
   detail.dataset.pairedDateDurationShareContrast=contrast.kind;
   detail.dataset.pairedDateElapsedOrder=contrast.elapsed;detail.dataset.pairedDateShareContrastOrder=contrast.share;
   result.append(detail);
  }
  const offsets=matchedRule.windowOffsetContrasts?.find(row=>row.natalBranch===item.natalBranch);
  if(offsets){
   const detail=node('div');detail.dataset.pairedDateOffsetContrast=offsets.commonMs?'partial':'disjoint';
   detail.dataset.commonMs=String(offsets.commonMs);
   const wording={
    en:'The rule matches for the same length, but at different elapsed offsets from each booking’s start.',
    ko:'성립 시간의 합계는 같지만, 각 일정의 시작을 기준으로 성립하는 구간은 다릅니다.',
    ja:'成立時間の合計は同じですが、各予定の開始から数えた成立区間は異なります。',
   }[locale];
   const placement=alignedDateRuleCopy[locale];
   detail.append(node('p',wording,'marker-lens'),
    node('p',offsets.commonMs?placement.shared(dateElapsedDuration(offsets.commonMs,locale)):placement.none,'marker-lens'));
   const marks=node('ul');
   for(const side of ['first','second'])for(const run of offsets[side]){
    const line=node('li',pair[side].date+(locale==='ja'?'：':': ')+placement.span(
     dateElapsedDuration(run.startOffsetMs,locale),dateElapsedDuration(run.endOffsetMs,locale)));
    line.dataset.pairedDateMatchOffsetSide=side;line.dataset.startOffsetMs=String(run.startOffsetMs);
    line.dataset.endOffsetMs=String(run.endOffsetMs);marks.append(line);
   }
   detail.append(marks);result.append(detail);
  }
  const tail=matchedRule.windowTailContrasts?.find(row=>row.natalBranch===item.natalBranch);
  if(tail){
   const local=(tag,fn,cls)=>node(tag,fn(locale),cls);
   const placement=renderAlignedDateRulePlacement({alignedComparablePrefix:tail},pair,local,'h4');
   placement.dataset.pairedDateTailContrast=item.natalBranch;result.append(placement);
  }
  if(share.branchCounts){
   const aggregate=node('details',null,'tg-trace');aggregate.dataset.pairedDateBranchSummary='';aggregate.open=summaryOpen;
   aggregate.append(node('summary',copy.branchSummary),node('p',copy.branchScope,'marker-lens'));
   const counts=node('dl',null,'birth-date-pair');
   for(const [key,label] of [['first','branchFirst'],['equalMatched','branchEqualMatched'],['second','branchSecond'],['neither','branchNeither']]){
    const value=node('dd',new Intl.NumberFormat(locale).format(share.branchCounts[key]));
    value.dataset.pairedDateBranchCount=key;value.dataset.count=String(share.branchCounts[key]);
    counts.append(node('dt',copy[label]),value);
   }
   aggregate.append(counts);result.append(aggregate);
  }
 };
 rule.input.addEventListener('change',()=>{populateBranches();render();});
 branch.input.addEventListener('change',render);
 language.input.addEventListener('change',()=>{
  locale=relationshipScaleLocale(language.input.value);
  render();
 });
 panel.append(title,scope,controls,result,practice);
 bindNativePanelLanguage(panel,next=>{locale=next;render();});populateBranches();render();
 return panel;
}

const dateWindowTextBindings=new WeakMap();
document.addEventListener('jeong:site-language',()=>{
 for(const element of document.querySelectorAll('[data-native-date-window-text]'))dateWindowTextBindings.get(element)?.();
});
function dateWindowText(tag,format,className){
 const element=node(tag,null,className);element.dataset.nativeDateWindowText='';
 // Own only the translated text so later callers can add controls, links
 // or clues beside it without losing their state on a language switch.
 const caption=document.createTextNode('');element.append(caption);
 const render=()=>{
  const locale=relationshipScaleLocale(document.documentElement.lang);
  element.lang=locale;caption.data=String(format(locale,pairedDateWindowShareCopy[locale])??'');
 };
 dateWindowTextBindings.set(element,render);render();return element;
}
function dateElapsedCaption(ms,locale){
 if(ms==null)return null;
 if(locale==='en')return new Intl.NumberFormat('en',{maximumFractionDigits:3}).format(ms%60000===0?ms/60000:ms/1000)+(ms%60000===0?' min':' sec');
 return ms===0?(locale==='ko'?'0분':'0分'):(locale==='ja'?relationshipScaleDuration(ms,locale).replace(/(\d)\s+(?=[日時間分秒])/gu,'$1'):relationshipScaleDuration(ms,locale));
}
function showPossibleBranchWindowEvidence(view, position, pair){
 if(!view?.alternatives?.length)return null;
 const label=position==='hour'?'Hour':'Day';
 const field=suffix=>'possible'+label+'Window'+suffix;
 const panel=node('details',null,'tg-trace');panel.dataset[field('Evidence')]='';
 panel.append(node('summary','How long would each possible birth '+label+' branch support a rule?'));
 const partial=view.status==='partial';
 if(partial){
  panel.dataset.windowCoverage='partial';
  panel.append(dateWindowText('p',(_,copy)=>copy.partial,'marker-lens'));
  for(const [side,issue] of Object.entries(view.clockIssues)){
   if(!issue)continue;
   const status=dateWindowText('p',(locale,copy)=>copy[side+'Window']+(locale==='ja'?'：':': ')+copy[issue],'marker-lens');
   status.dataset.partialWindowSide=side;status.dataset.clockIssue=issue;panel.append(status);
  }
 }else panel.append(node('p','Each row uses the same possible birth branch on both dates, without choosing a birth time. Minutes can support more than one rule. They are not added or used to rank the dates.','marker-lens'));
 if(view.clockBasis==='mean-solar'){panel.dataset.possibleDateWindowClockBasis=view.clockBasis;panel.append(dateBranchCorrectionNote());}
 const shares=showPairedDateWindowShares(view,position,pair);if(shares)panel.append(shares);
 const number=new Intl.NumberFormat('en',{maximumFractionDigits:3});
 const elapsed=ms=>ms%60000===0?number.format(ms/60000)+' min':number.format(ms/1000)+' sec';
 if(view.pairedComparisons?.length){
  const list=node('ul');list.dataset[field('Comparison')]='';
  const descriptions={
   'first-always-longer':'The rule matches for longer in the first booking in every checked birth case.',
   'second-always-longer':'The rule matches for longer in the second booking in every checked birth case.',
   'always-equal':'Neither booking has more matched time in any checked birth case.',
   'first-longer-or-equal':'The first booking has more matched time or ties with the second.',
   'second-longer-or-equal':'The second booking has more matched time or ties with the first.',
   'depends-on-possible-branch':'Which booking has more matched time depends on the possible birth '+label+' branch.',
  };
  for(const row of view.pairedComparisons){
   const statusCopy={
    'first-always-longer':['확인한 모든 후보에서 첫 일정의 성립 시간이 더 깁니다.','確認したすべての候補で、一つ目の予定のほうが成立時間が長くなります。'],
    'second-always-longer':['확인한 모든 후보에서 둘째 일정의 성립 시간이 더 깁니다.','確認したすべての候補で、二つ目の予定のほうが成立時間が長くなります。'],
    'always-equal':['확인한 어느 후보에서도 한쪽의 성립 시간이 더 길지 않습니다.','確認したどの候補でも、片方だけ成立時間が長くなることはありません。'],
    'first-longer-or-equal':['첫 일정의 성립 시간이 더 길거나 두 일정의 성립 시간이 같습니다.','一つ目の予定の成立時間が長いか、両方で同じです。'],
    'second-longer-or-equal':['둘째 일정의 성립 시간이 더 길거나 두 일정의 성립 시간이 같습니다.','二つ目の予定の成立時間が長いか、両方で同じです。'],
    'depends-on-possible-branch':['어느 일정에서 성립 시간이 더 긴지는 원국 지지 후보에 따라 달라집니다.','どちらの予定で成立時間が長いかは、命式の地支候補によって変わります。'],
   };
   const item=node('li');item.append(dateWindowText('span',l=>{
    if(l==='en')return row.label+': '+descriptions[row.status];
    const i=l==='ko'?0:1,rule=branchOverlapRules[row.label]?.[i]??row.label;
    return rule+': '+(statusCopy[row.status]?.[i]??descriptions[row.status]);
   }));
   item.dataset.pairedRule=row.id;item.dataset.pairedOrder=row.status;
   if(row.branchCases?.length){
    const cases=node('ul');
    for(const {natalBranch,firstMs,secondMs,differenceMs} of row.branchCases){
     const explanation=differenceMs===0
      ?(firstMs?'Equal on both ('+elapsed(firstMs)+' each).':'No match in either window.')
      :(differenceMs>0?'First':'Second')+' window has '+elapsed(Math.abs(differenceMs))+' more matched time.';
     const witness=node('li',natalBranch+': '+explanation);
     witness.dataset.pairedBranch=natalBranch;witness.dataset.differenceMs=String(differenceMs);
     cases.append(witness);
    }
    item.append(cases);
   }
   list.append(item);
  }
  panel.append(list);
 }
 for(const alt of view.alternatives){
  const group=node('section');group.dataset[field('Branch')]=alt.natalBranch;
  group.append(dateWindowText('h5',locale=>{
   const sign=branchOverlapGlyph(alt.natalBranch,locale,true);
   if(locale==='ko')return (position==='hour'?'시지':'일지')+' 후보: '+sign;
   if(locale==='ja')return (position==='hour'?'時支':'日支')+'の候補：'+sign;
   return 'If the birth '+label+' branch is '+alt.natalBranch;
  }));
  if(!alt.rules.length){
   const message={en:'No checked structural rule matched in either window.',ko:'확인한 두 구간 모두에서 성립하는 지지 관계가 없습니다.',ja:'確認した二つの時間帯では、該当する地支の関係がありません。'};
   group.append(dateWindowText('p',(locale,copy)=>partial?copy.noneChecked:message[locale],'marker-lens'));
  }
  const list=node('ul');
  for(const rule of alt.rules){
   const row=node('li');row.dataset[field('Rule')]=rule.id;
   const link=node('a',rule.label,'theory-link');link.href='natal-interactions.html#'+rule.id;row.append(link);
   for(const [side,label,total] of [['first','First window',view.firstElapsedMs],['second','Second window',view.secondElapsedMs]]){
    const value=rule[side+'Ms'],signs=rule[side+'Signs'];
    const part=dateWindowText('p',(locale,copy)=>{
     const name=locale==='en'?label:copy[side+'Window'];
     if(value===null)return name+(locale==='ja'?'：':': ')+copy.unchecked;
     const time=dateElapsedCaption(value,locale),full=dateElapsedCaption(total,locale);
     const branch=signs.map(sign=>branchOverlapGlyph(sign,locale,true)).join(locale==='en'?', ':'·');
     const counted=locale==='ko'?(value===0?'전체 '+full+' 동안 해당 없음':'전체 '+full+' 중 '+time+' 동안 해당'):
      locale==='ja'?(value===0?'全'+full+'で該当する時間なし':'全'+full+'のうち'+time+'で該当'):time+' of '+full;
     return name+(locale==='ja'?'：':': ')+counted+(branch?(locale==='ja'?'（'+branch+'）':' ('+branch+')'):'')+(locale==='ja'?'。':'.');
    },'marker-lens');
    part.dataset[field('Side')]=side;
    if(value===null)part.dataset.coverage='unresolved';
    else part.dataset.elapsedMs=String(value);
    row.append(part);
   }
   list.append(row);
  }
  if(list.childElementCount)group.append(list);
  panel.append(group);
 }
 const link=partial?dateWindowText('a',(_,copy)=>copy.partialGuide,'theory-link'):
  dateResultText('a',position==='hour'?'Try two windows with an unknown birth hour':'Try an evening window with two possible birth branches',
   position==='hour'?'시지가 미확정인 명식의 두 시간대 예시':'두 지지가 가능한 저녁 시간대 예시',
   position==='hour'?'時支が未確定の命式で二つの時間帯を比べる例':'地支の候補が二つある夜の時間帯の例','theory-link');
 link.href=partial?'date-review-guide.html#one-unresolved-booking-window':'date-review-guide.html#possible-birth-'+position+'-window';
 panel.append(link);
 return panel;
}

const concurrentDateCopy={
 en:{title:'See the day, month and year together',note:'Each row shows the pillars in effect at the same time. The finish itself is not included.',side:['First window','Second window'],notChecked:'Not checked',unavailable:'Period unavailable.',changed:'Pillars changing here: ',guide:'See a window with two different changes',against:p=>'Rules checked against the birth '+p+' pillar',position:['year','month','day','hour'],axis:['Stem','Branch'],ambiguity:'More than one birth sign is possible.',unknown:'The birth sign is not known.',signs:(a,b)=>'Birth '+a+' / window '+b,noMatch:'No supported match.',
 states:{'outside-plan':'This date is outside the chosen schedule.','start-clock-unresolved':'The start time could not be confirmed in this time zone.','finish-clock-unresolved':'The finish time could not be confirmed in this time zone.','not-checked':'No completed window was checked.'},levels:['Seun','Wolun','Ilun']},
 ko:{title:'같은 시간에 드는 세운·월운·일운',note:'각 줄은 같은 시간에 적용되는 세운·월운·일운을 보여 줍니다. 종료 시각 자체는 구간에 포함하지 않습니다.',side:['첫 번째 시간대','두 번째 시간대'],notChecked:'확인하지 못함',unavailable:'이 운은 확인할 수 없습니다.',changed:'이 시각에 바뀌는 운: ',guide:'두 번의 전환이 있는 시간대 예시 보기',against:p=>'원국의 '+p+'를 기준으로 확인한 관계',position:['연주','월주','일주','시주'],axis:['천간','지지'],ambiguity:'원국의 글자 후보가 둘 이상입니다.',unknown:'원국의 글자를 알 수 없습니다.',signs:(a,b)=>'원국 '+a+' / 이 시간대 '+b,noMatch:'해당하는 관계가 없습니다.',
 states:{'outside-plan':'선택한 일정에 포함되지 않는 날짜입니다.','start-clock-unresolved':'이 시간대에서 시작 시각을 확정하지 못했습니다.','finish-clock-unresolved':'이 시간대에서 종료 시각을 확정하지 못했습니다.','not-checked':'시작과 끝을 모두 확인한 구간이 없습니다.'},levels:['세운','월운','일운']},
 ja:{title:'同じ時間帯の年運・月運・日運',note:'各行は、同じ時間帯に適用される三つの干支を示します。終了時刻そのものは区間に含めません。',side:['一つ目の時間帯','二つ目の時間帯'],notChecked:'未確認',unavailable:'この運は確認できません。',changed:'この時刻に切り替わる運：',guide:'切り替わりが二度ある時間帯の例を見る',against:p=>'命式の'+p+'を基準に確認した関係',position:['年柱','月柱','日柱','時柱'],axis:['天干','地支'],ambiguity:'命式の文字に複数の候補があります。',unknown:'命式の文字を確認できません。',signs:(a,b)=>'命式 '+a+'／この時間帯 '+b,noMatch:'該当する関係はありません。',
 states:{'outside-plan':'選んだ日程には含まれない日です。','start-clock-unresolved':'このタイムゾーンで開始時刻を確定できませんでした。','finish-clock-unresolved':'このタイムゾーンで終了時刻を確定できませんでした。','not-checked':'開始と終了の両方を確認できた区間がありません。'},levels:['年運','月運','日運']},
};
const concurrentLevels=['seun','wolun','ilun'];
const concurrentWrite=(tag,format,cls)=>dateWindowText(tag,l=>format(concurrentDateCopy[l],l),cls);
const concurrentLevel=(level,copy)=>copy.levels[concurrentLevels.indexOf(level)];
function concurrentDateNatalRules(evidence,position){
 const trace=node('details',null,'tg-trace');trace.dataset.concurrentDateNatalRules='';
 trace.append(concurrentWrite('summary',t=>t.against(t.position[['year','month','day','hour'].indexOf(position)])));
 const rows=node('ul');
 for(const [level,axes] of Object.entries(evidence)){
  const item=node('li');item.dataset.concurrentDateNatalLevel=level;
  item.append(concurrentWrite('strong',t=>concurrentLevel(level,t)));
  if(!axes)item.append(concurrentWrite('p',t=>t.unavailable,'marker-lens'));
  else for(const [axis,entry] of Object.entries(axes)){
   const line=node('p',null,'marker-lens');
   line.dataset.concurrentDateNatalAxis=axis;line.dataset.natalEvidenceStatus=entry.status;
   line.append(concurrentWrite('span',(t,l)=>{
    const label=t.axis[axis==='stem'?0:1]+(l==='ja'?'：':': ');
    return label+(!entry.natal?(entry.status==='ambiguous'?t.ambiguity:t.unknown):
     t.signs(contextDecadeSign(entry.natal,axis,l),contextDecadeSign(entry.observed,axis,l))+(l==='ja'?'。':'. '));
   }));
   if(entry.natal){
    if(!entry.matches.length)line.append(concurrentWrite('span',t=>t.noMatch));
    else for(const [i,match] of entry.matches.entries()){
     if(i)line.append(' · ');
     const link=concurrentWrite('a',(_,l)=>contextualPairNames[match.id]?.[l==='ko'?0:l==='ja'?1:-1]??match.label,'theory-link');
     link.href='natal-interactions.html#'+match.id;line.append(link);
    }
   }
   item.append(line);
  }
  rows.append(item);
 }
 if(rows.childElementCount)trace.append(rows);
 return trace;
}

function renderDateWindowShares(fractions,pair){
 if(!fractions?.first||!fractions.second||fractions.first.windowMs===fractions.second.windowMs)return null;
 const write=(tag,fn,cls)=>dateWindowText(tag,l=>fn(dateWindowShareCopy[l],l),cls);
 const panel=node('details',null,'marker-lens');
 panel.dataset.dateWindowShare=fractions.comparison;panel.translate=false;
 const complete=['first','second'].every(side=>fractions[side].observedMs===fractions[side].upperMs);
 const order={'first-larger-share':'first','second-larger-share':'second','equal-checked-share':'equal'}[fractions.comparison];
 const knownShares=complete&&order?Object.fromEntries(['en','ko','ja'].map(l=>[l,pairedDateWindowShareLabels(
  {firstMs:fractions.first.observedMs,secondMs:fractions.second.observedMs,order},
  {firstWindowMs:fractions.first.windowMs,secondWindowMs:fractions.second.windowMs},l)])):null;
 const list=node('ul');
 for(const side of ['first','second']){
  const data=fractions[side],item=write('li',(copy,l)=>{
   const min=knownShares?.[l][side]??dateWindowSharePercent(data.observedMs,data.windowMs,l);
   const text=data.observedMs===data.upperMs?min:
    copy.range.replace('{min}',min).replace('{max}',dateWindowSharePercent(data.upperMs,data.windowMs,l));
   return pair[side].date+(l==='ja'?'：':': ')+text;
  });
  item.dataset.dateWindowShareSide=side;item.dataset.windowMs=String(data.windowMs);
  item.dataset.observedMs=String(data.observedMs);item.dataset.upperMs=String(data.upperMs);
  list.append(item);
 }
 panel.append(write('summary',t=>t.title),write('p',t=>t.scope),list);
 if(knownShares&&Object.values(knownShares).some(value=>value.sameDisplay)){
  const note=write('p',(_,l)=>knownShares[l].sameDisplay?pairedDateWindowShareCopy[l].sameDisplay:'','marker-lens');
  note.dataset.dateWindowSameDisplay='';panel.append(note);
 }
 panel.append(write('p',t=>t[fractions.comparison]));
 return panel;
}

const dateRuleFamilyCopy={
 en:{heading:'Compare the same rule with different signs',scope:'Different signs stay separate. When more than one sign supports this rule at the same moment, elapsed time counts once.',none:'No checked sign matched',matched:'Checked match time',upper:'Possible upper bound',unknown:'Window not checked',ready:'The fictional chart and two overnight Seoul bookings are loaded. Add the chart and compare March 6 with March 8.',lesson:'Walk through the two matched 23-hour windows'},
 ko:{heading:'간지 쌍이 달라도 같은 규칙이 적용된 시간 비교',scope:'간지는 각각 표시하되, 같은 규칙이 여러 간지에 동시에 적용된 시간은 한 번만 셉니다.',none:'확인한 간지에서는 해당 관계 없음',matched:'확인된 일치 시간',upper:'가능한 최대 시간',unknown:'일정 시간 미확인',ready:'가상 명식과 서울의 두 야간 일정이 준비됐습니다. 명식을 추가하고 3월 6일과 8일을 비교하세요.',lesson:'두 일정에서 규칙이 각각 23시간 적용된 예시 보기'},
 ja:{heading:'異なる干支に当てはまる同じ規則を比較',scope:'干支は別々に示します。同じ時間に複数の干支で規則が当てはまっても、その時間は一度だけ数えます。',none:'確認した干支に一致なし',matched:'確認できた一致時間',upper:'最大で一致し得る時間',unknown:'予定時間は未確認',ready:'架空の命式とソウルの夜間予定が入力されています。命式を追加し、3月6日と8日を比較します。',lesson:'二つの予定で23時間一致する例を見る'},
};
const dateRuleFamilyTrace={
 en:{title:'Which signs supported the rule, and when?',scope:z=>'Shown in '+z+'. Only checked matches are listed.',partial:'Other sources were not fully checked'},
 ko:{title:'어떤 간지가 언제 이 관계를 이루었나요?',scope:z=>'표시 시간대: '+z+'. 성립을 확인한 구간만 표시합니다.',partial:'다른 운의 근거는 확인하지 못한 부분이 있습니다'},
 ja:{title:'どの干支が、いつこの関係を作ったか',scope:z=>'表示時刻は '+z+'。関係を確認できた時間帯のみを示します。',partial:'他の運には未確認の根拠があります'},
};
function dateDurationLimitCopy(l,cannot,other){
 return {
  en:'Even if every unchecked moment matches, '+cannot+' cannot have more matching time than '+other+'. A tie cannot be ruled out.',
  ko:'미확인 구간에서 모두 성립하더라도 '+cannot+'의 성립 시간이 '+other+'보다 길어질 수는 없습니다. 같을 가능성은 배제할 수 없습니다.',
  ja:'未確認の時間帯がすべて成立しても、'+cannot+'の成立時間は'+other+'より長くなりません。同じになる可能性は否定できません。',
 }[l];
}
function showDateRuleFamilyWindows(pair,zone){
 const families=pair.occupiedDateRuleDurations?.ruleFamilies;
 if(!families?.length)return null;
 const write=(tag,fn,cls)=>dateWindowText(tag,l=>fn(dateRuleFamilyCopy[l],l),cls);
 const panel=node('details',null,'tg-trace');panel.dataset.dateWindowRuleFamilies='';panel.translate=false;
 panel.append(write('summary',t=>t.heading),write('p',t=>t.scope,'marker-lens'));
 for(const item of families){
  const section=node('section');section.dataset.dateWindowRuleFamily=item.id;section.dataset.natalSign=item.natal;
  section.dataset.durationComparison=item.durationBounds.comparison;
  const axis=item.axis??(item.id.startsWith('stem-')?'stem':'branch');
  section.append(write('h5',(_,l)=>contextDecadeSign(item.natal,axis,l)+' · '+dateRuleName(item,l)));
  const list=node('ul');
  for(const side of ['first','second']){
   const bounds=item.durationBounds[side],signs=item.signs[side];
   const row=node('li',pair[side].date+': ');row.dataset.dateWindowRuleFamilySide=side;row.dataset.observedSigns=signs.join(',');
   if(!bounds){
    row.dataset.coverage='unresolved';row.append(write('span',t=>t.unknown));
   }else{
    row.dataset.elapsedMs=String(bounds.observedMs);row.dataset.upperMs=String(bounds.upperMs);
    row.append(write('span',(t,l)=>(signs.length?signs.map(sign=>contextDecadeSign(sign,axis,l)).join(l==='ja'?'・':', '):t.none)+' · '+t.matched+(l==='ja'?'：':': ')+dateElapsedDuration(bounds.observedMs,l)));
    if(bounds.upperMs!==bounds.observedMs)row.append(write('span',(t,l)=>' · '+t.upper+(l==='ja'?'：':': ')+dateElapsedDuration(bounds.upperMs,l)));
    const spans=item[side].spans;
    if(spans.length){
     const trace=node('details');trace.dataset.dateRuleFamilyTrace=side;
     trace.append(dateWindowText('summary',l=>dateRuleFamilyTrace[l].title),
      dateWindowText('p',l=>dateRuleFamilyTrace[l].scope(zone),'marker-lens'));
     const times=node('ul');
     for(const span of spans){
      const line=node('li');line.dataset.dateRuleFamilySpan=span.sources.map(source=>source.sign).join(',');
      line.dataset.elapsedMs=String(span.elapsedMs);line.dataset.coverage=span.partial?'partial':'checked';
      line.append(timingSolarBoundaryTime(span.startUtc,zone),dateWindowText('span',l=>exactDateRuleCopy[l].until),
       timingSolarBoundaryTime(span.endExclusiveUtc,zone),dateWindowText('span',l=>{
        const t=exactDateRuleCopy[l],sources=span.sources.map(({sign,levels})=>contextDecadeSign(sign,axis,l)+' ('+
         levels.map(level=>concurrentLevel(level,t)).join(t.join)+')').join(l==='ja'?'、':'; ');
        return (l==='ko'?' 직전까지':l==='ja'?'の直前まで':'')+' · '+sources+(span.partial?' · '+dateRuleFamilyTrace[l].partial:'');
       }));
      times.append(line);
     }
     trace.append(times);row.append(trace);
    }
   }
   list.append(row);
  }
  section.append(list);
  if(item.durationCannotBeLonger){
   const side=item.durationCannotBeLonger,other=side==='first'?'second':'first';
   const limit=dateWindowText('p',l=>dateDurationLimitCopy(l,pair[side].date,pair[other].date),'marker-lens');
   limit.dataset.dateDurationCannotBeLonger=side;section.append(limit);
  }
  const continuous=renderDateRuleContinuity(item,pair);if(continuous)section.append(continuous);
  const aligned=renderAlignedDateRulePlacement(item,pair);if(aligned)section.append(aligned);
  panel.append(section);
 }
 const lesson=write('a',t=>t.lesson,'theory-link');lesson.href='date-review-guide.html#occupied-rule-across-signs';panel.append(lesson);
 return panel;
}

const dateRuleName=(item,l)=>contextualPairNames[item.id]?.[l==='ko'?0:l==='ja'?1:-1]??item.label;
const exactDateRuleCopy={
 en:{title:'Compare time under the same birth-chart rule',note:'Count each moment once, even if more than one period supports the same rule. This does not rank dates.',label:'Birth-chart sign pair and rule',choose:'Choose a rule to compare',pair:(a,b,n)=>a+' and '+b+' / '+n,guide:'See why two different windows can have equal match time',excluded:'Excluded by the schedule.',unknown:'The window was not checked.',matched:d=>d+' matched.',noMatch:'No exact match in the checked window.',partial:d=>d+' could not be checked for this rule.',bounds:(a,b)=>'Checked minimum: '+a+'. Possible maximum: '+b+'.',trace:'When the rule matched, and in which periods',zone:z=>'Times in '+z+'.',until:' to just before ',levels:['Annual (Seun)','Monthly (Wolun)','Daily (Ilun)'],join:' and ',longerChecked:d=>'The rule matches for longer on '+d+'.',compare:{'not-comparable':()=> 'At least one booked window was not checked, so the durations cannot be compared.','equal-checked':()=> 'The rule matched for the same amount of time in both windows.','first-longer':d=>d+' matches for longer, even if every unchecked part of the other window matched.','second-longer':d=>d+' matches for longer, even if every unchecked part of the other window matched.','ordering-unresolved':()=> 'The unchecked time could change which window matches for longer.'}},
 ko:{title:'같은 명리 관계가 성립한 시간 비교',note:'세운·월운·일운 가운데 여러 곳에서 같은 관계가 성립해도 시간이 겹치면 한 번만 셉니다. 날짜의 좋고 나쁨을 가리는 비교는 아닙니다.',label:'비교할 글자 쌍과 명리 관계',choose:'비교할 관계를 선택하세요',pair:(a,b,n)=>a+'·'+b+' · '+n,guide:'서로 다른 일정에서 일치 시간이 같은 예시 보기',excluded:'일정 조건에 맞지 않아 비교하지 않았습니다.',unknown:'이 일정의 시간을 확인하지 못했습니다.',matched:d=>d+' 동안 관계가 성립합니다.',noMatch:'확인한 시간에는 이 관계가 성립하지 않았습니다.',partial:d=>'성립 여부를 확인하지 못한 시간: '+d+'.',bounds:(a,b)=>'확인된 시간: '+a+'. 가능한 최대 시간: '+b+'.',trace:'관계가 성립한 시각과 운의 종류',zone:z=>'표시 시간대: '+z,until:'부터 ',levels:['세운','월운','일운'],join:'·',longerChecked:d=>d+' 일정에서 이 관계가 성립하는 시간이 더 깁니다.',compare:{'not-comparable':()=> '시간을 확인하지 못한 일정이 있어 비교할 수 없습니다.','equal-checked':()=> '두 일정 모두 이 관계가 성립하는 시간이 같습니다.','first-longer':d=>'확인하지 못한 시간이 다른 일정에서 모두 성립하더라도 '+d+'의 일치 시간이 더 깁니다.','second-longer':d=>'확인하지 못한 시간이 다른 일정에서 모두 성립하더라도 '+d+'의 일치 시간이 더 깁니다.','ordering-unresolved':()=> '아직 확인하지 못한 시간에 따라 어느 쪽이 더 긴지 달라질 수 있습니다.'}},
 ja:{title:'同じ命式上の関係が成立する時間を比較',note:'年運・月運・日運の複数で同じ関係が成立しても、重なる時間は一度だけ数えます。日取りの吉凶を判定するものではありません。',label:'比較する干支の組み合わせと関係',choose:'比較する関係を選ぶ',pair:(a,b,n)=>a+'と'+b+'・'+n,guide:'異なる予定で一致時間が同じになる例を見る',excluded:'日程の条件に合わないため、比較の対象外です。',unknown:'この予定の時間は確認できていません。',matched:d=>d+'にわたり関係が成立します。',noMatch:'確認できた時間内には、この関係は成立しませんでした。',partial:d=>d+'は、関係が成立するかどうか確認できませんでした。',bounds:(a,b)=>'確認できた時間：'+a+'。成立し得る最大時間：'+b+'。',trace:'関係が成立した時刻と運の種類',zone:z=>'表示時間帯：'+z,until:'から',levels:['年運','月運','日運'],join:'・',longerChecked:d=>d+'の予定のほうが、この関係が成立する時間は長くなります。',compare:{'not-comparable':()=> '時間を確認できていない予定があるため、比較できません。','equal-checked':()=> '二つの予定で、この関係が成立する時間は同じです。','first-longer':d=>'もう一方の未確認の時間がすべて一致しても、'+d+'の一致時間の方が長くなります。','second-longer':d=>'もう一方の未確認の時間がすべて一致しても、'+d+'の一致時間の方が長くなります。','ordering-unresolved':()=> '未確認の時間によって、どちらが長いか変わる可能性があります。'}},
};
const dateRulePlacementCopy={
 en:{title:'Where does the match fall in each booking?',start:'At the start only',finish:'At the end only',inside:'Between the start and end',split:'In separate intervals',throughout:'Throughout the booking',none:'No checked match',partial:'Some of the booking was not checked',unknown:'Booking not checked'},
 ko:{title:'일정 중 어느 때에 이 관계가 성립하나요?',start:'시작 쪽에서만 성립',finish:'종료 쪽에서만 성립',inside:'시작과 종료 사이에 성립',split:'서로 떨어진 구간에서 성립',throughout:'일정 전체에서 성립',none:'확인된 관계 없음',partial:'일정 일부는 확인하지 못함',unknown:'일정 미확인'},
 ja:{title:'予定のどの時間帯にこの関係が成立しますか？',start:'予定の初めだけ',finish:'予定の終わりだけ',inside:'開始と終了の間',split:'離れた複数の時間帯',throughout:'予定の全時間帯',none:'確認できた該当なし',partial:'予定の一部は未確認',unknown:'予定は未確認'},
};
const dateContinuityCopy={
 en:{title:'Longest uninterrupted match',exact:d=>d+' without a break',range:(a,b)=>a+' confirmed; at most '+b+' if the unchecked time also matches',
  equalTotal:'The totals are equal, but they do not provide the same uninterrupted time.',limit:(a,b)=>'Even if every unchecked part matches, '+a+' cannot have a longer uninterrupted match than '+b+'.',
  orderingUnresolved:'The unchecked time could change which booking has the longer uninterrupted match.',none:'No uninterrupted match',unknown:'Window not checked'},
 ko:{title:'가장 길게 이어진 성립 시간',exact:d=>d+' 연속 성립',range:(a,b)=>'확인된 연속 시간 '+a+' · 미확인 구간까지 성립할 경우 최대 '+b,
  equalTotal:'성립한 시간을 모두 더하면 같지만, 한 번에 이어지는 시간은 다릅니다.',limit:(a,b)=>'미확인 구간이 전부 성립해도 '+a+' 일정이 '+b+' 일정보다 더 길게 이어지지는 않습니다.',
  orderingUnresolved:'미확인 구간까지 확인해야 어느 일정에서 더 오래 이어지는지 알 수 있습니다.',none:'확인된 연속 구간 없음',unknown:'일정 미확인'},
 ja:{title:'途切れずに成立する最長時間',exact:d=>d+'連続で成立',range:(a,b)=>'確認できた連続時間は'+a+'。未確認の時間も成立する場合は最大'+b,
  equalTotal:'成立時間の合計は同じですが、途切れずに続く長さは異なります。',limit:(a,b)=>'未確認の時間がすべて成立しても、'+a+'の連続時間は'+b+'より長くなりません。',
  orderingUnresolved:'未確認の時間帯によって、どちらの予定で長く続くかが変わる可能性があります。',none:'確認できた連続区間なし',unknown:'予定は未確認'},
};
function renderDateRuleContinuity(item,pair){
 const view=item.continuity;
 if(!view||![view.first,view.second].some(side=>side&&(side.runCount>1||side.upperMs>side.observedMs)))return null;
 const box=node('section');box.dataset.dateRuleContinuity=view.comparison;
 box.append(dateWindowText('h5',l=>dateContinuityCopy[l].title));
 const list=node('ul');
 for(const side of ['first','second']){
  const value=view[side];
  const row=dateWindowText('li',l=>{
   const t=dateContinuityCopy[l],d=ms=>dateElapsedDuration(ms,l);
   const caption=!value?t.unknown:value.upperMs===0?t.none:value.observedMs===value.upperMs?t.exact(d(value.observedMs)):t.range(d(value.observedMs),d(value.upperMs));
   return pair[side].date+(l==='ja'?'：':': ')+caption;
  });
  row.dataset.dateRuleContinuitySide=side;
  if(value){row.dataset.observedMs=String(value.observedMs);row.dataset.upperMs=String(value.upperMs);}
  list.append(row);
 }
 box.append(list);
 if(item.durationBounds.comparison==='equal-checked'&&['first-longer','second-longer'].includes(view.comparison)){
  const note=dateWindowText('p',l=>dateContinuityCopy[l].equalTotal,'marker-lens');
  note.dataset.dateContinuityEqualTotal='';box.append(note);
 }
 if(view.comparison==='ordering-unresolved'){
  const note=dateWindowText('p',l=>dateContinuityCopy[l].orderingUnresolved,'marker-lens');
  note.dataset.dateContinuityUnresolved='';box.append(note);
  if(view.cannotBeLonger){
   const side=view.cannotBeLonger,other=side==='first'?'second':'first';
   const limit=dateWindowText('p',l=>dateContinuityCopy[l].limit(pair[side].date,pair[other].date),'marker-lens');
   limit.dataset.dateContinuityCannotExceed=side;box.append(limit);
  }
 }
 return box;
}
const alignedDateRuleCopy={
 en:{title:'Equal match time, different points in the booking',none:'No shared match at the same elapsed time from the start.',shared:d=>d+' matched at the same elapsed time in both bookings.',each:d=>d+' matched at different points in each booking.',span:(a,b)=>a+' to just before '+b+' after the start'},
 ko:{title:'성립한 시간은 같지만 일정 안의 위치가 다릅니다',none:'각 일정의 시작을 기준으로 보면 같은 시점에 성립한 구간이 없습니다.',shared:d=>'두 일정에서 시작 후 같은 구간에 '+d+' 동안 성립했습니다.',each:d=>'각 일정에서 '+d+'은 서로 다른 구간에 성립했습니다.',span:(a,b)=>'시작 후 '+a+'부터 '+b+' 직전까지'},
 ja:{title:'成立時間は同じでも、予定内の位置は異なります',none:'各予定の開始を基準にすると、同じ経過時間帯で成立する区間はありません。',shared:d=>'両方で開始から同じ時間帯に'+d+'成立しました。',each:d=>'各予定で'+d+'は異なる時間帯に成立しました。',span:(a,b)=>'開始から'+a+'経過した時点から'+b+'の直前まで'},
};
function renderAlignedDateRulePlacement(item,pair,writePrefix=dateWindowText,prefixHeading='h5'){
 const prefix=item.alignedComparablePrefix;
 if(prefix){
  const copy={
   en:{title:'Compare from the start, up to the shorter booking’s end',
    shared:(window,match)=>'Both bookings cover the first '+window+' from their starts. The rule matched at the same offsets for '+match+'.',
    only:(date,d)=>'Only the '+date+' booking matched at some offsets in that shared span: '+d+'.',
    tail:(date,d,tail)=>'After that, only the '+date+' booking continued. The rule matched for '+d+' of its final '+tail+'.',
    noTail:(date,tail)=>'Only the '+date+' booking continued. No match in that extra '+tail+'.'},
   ko:{title:'각 일정의 시작부터 짧은 일정이 끝날 때까지 비교',
    shared:(window,match)=>'두 일정 모두 시작 후 '+window+'까지 이어집니다. 그중 두 일정에서 같은 구간에 성립한 시간은 '+match+'입니다.',
    only:(date,d)=>'비교 구간 중 '+date+' 일정에서만 성립한 시간: '+d+'.',
    tail:(date,d,tail)=>'이후에는 '+date+' 일정만 이어집니다. 남은 '+tail+' 중 '+d+' 동안 성립했습니다.',
    noTail:(date,tail)=>date+' 일정이 '+tail+' 더 이어졌지만, 그 구간에서는 성립하지 않았습니다.'},
   ja:{title:'各予定の開始から、短い方の終了までを比較',
    shared:(window,match)=>'どちらの予定も開始から'+window+'続きます。そのうち、開始後の同じ時間帯に成立した時間は'+match+'です。',
    only:(date,d)=>'比較した時間帯のうち、'+date+'の予定だけで成立した時間：'+d+'。',
    tail:(date,d,tail)=>'その後は'+date+'の予定だけが続きます。残り'+tail+'のうち'+d+'成立しました。',
    noTail:(date,tail)=>date+'の予定はさらに'+tail+'続きましたが、その時間帯には成立しませんでした。'},
  };
  const box=node('section');box.dataset.dateRuleAlignedPrefix=prefix.longer;
  box.dataset.prefixMs=String(prefix.prefixMs);box.dataset.commonMs=String(prefix.commonMs);
  box.dataset.tailMs=String(prefix.tailMs);box.dataset.tailMatchedMs=String(prefix.tailMatchedMs);
  box.append(writePrefix(prefixHeading,l=>copy[l].title),writePrefix('p',l=>{
   const d=ms=>dateElapsedDuration(ms,l);
   return copy[l].shared(d(prefix.prefixMs),d(prefix.commonMs));
  },'marker-lens'));
  for(const [side,ms] of [['first',prefix.firstOnlyMs],['second',prefix.secondOnlyMs]])if(ms){
   box.append(writePrefix('p',l=>copy[l].only(pair[side].date,dateElapsedDuration(ms,l)),'marker-lens'));
  }
  const tail=writePrefix('p',l=>{
   const date=pair[prefix.longer].date,duration=dateElapsedDuration(prefix.tailMs,l);
   return prefix.tailMatchedMs?copy[l].tail(date,dateElapsedDuration(prefix.tailMatchedMs,l),duration):copy[l].noTail(date,duration);
  },'marker-lens');
  if(!prefix.tailMatchedMs)tail.dataset.checkedNoTailMatch='';
  box.append(tail);
  return box;
 }
 const bounds=item.alignedPlacementBounds;
 if(bounds){
  const copy={
   en:{title:'Shared match time measured from each start',fixed:d=>d+' matched at the same offset in both bookings. Unchecked time cannot extend it.',none:'Even if every unchecked slice matched, there would be no shared offset.',range:(a,b)=>'Confirmed: '+a+'. Possible maximum: '+b+'.'},
   ko:{title:'각 일정의 시작을 기준으로 겹치는 성립 시간',fixed:d=>'두 일정에서 시작 후 같은 구간에 '+d+' 동안 성립했습니다. 미확인 시간이 이 구간을 늘릴 수는 없습니다.',none:'미확인 구간이 모두 성립해도 두 일정에서 시작 후 같은 시점에 성립하는 구간은 없습니다.',range:(a,b)=>'겹쳐서 성립한 시간: '+a+'. 가능한 최대 시간: '+b+'.'},
   ja:{title:'各予定の開始を基準にした共通の成立時間',fixed:d=>'両方で開始から同じ時間帯に'+d+'成立しました。未確認の時間を含めても、この長さは増えません。',none:'未確認の時間帯がすべて成立しても、開始から同じ経過時間で成立する区間はありません。',range:(a,b)=>'確認できた時間：'+a+'。最大で成立し得る時間：'+b+'。'},
  };
  const box=node('section');box.dataset.dateRuleAlignedBounds=bounds.observedMs===bounds.upperMs?(bounds.upperMs?'fixed':'disjoint'):'range';
  box.dataset.observedMs=String(bounds.observedMs);box.dataset.upperMs=String(bounds.upperMs);
  box.append(dateWindowText('h5',l=>copy[l].title),dateWindowText('p',l=>{
   const f=ms=>dateElapsedDuration(ms,l),t=copy[l];
   return !bounds.upperMs?t.none:bounds.observedMs===bounds.upperMs?t.fixed(f(bounds.observedMs)):
    t.range(f(bounds.observedMs),f(bounds.upperMs));
  },'marker-lens'));
  return box;
 }
 const uneven=item.alignedUnequalMatch;
 if(uneven){
  const copy={
   en:{title:'Compare when the rule matched within each booking',
    contained:(a,b)=>'Every match in the '+a+' booking falls at an offset that also matches in the '+b+' booking.',
    distinct:'Each booking has matched time at offsets where the other does not.',
    duration:(date,d)=>'Matched only on '+date+': '+d+'.'},
   ko:{title:'각 일정의 시작을 기준으로 성립 구간 비교',
    contained:(a,b)=>a+' 일정에서 성립한 구간은 시작을 기준으로 보면 모두 '+b+' 일정에서도 성립합니다.',
    distinct:'두 일정 모두 상대 일정에서는 성립하지 않는 구간이 있습니다.',
    duration:(date,d)=>date+' 일정에서만 성립: '+d+'.'},
   ja:{title:'各予定の開始を基準に成立した時間帯を比較',
    contained:(a,b)=>a+'の予定で成立したのは、開始から同じ時間帯に'+b+'の予定でも成立する区間だけです。',
    distinct:'どちらの予定にも、もう一方では成立しない時間帯があります。',
    duration:(date,d)=>date+'の予定だけで成立：'+d+'。'},
  };
  const box=node('section');box.dataset.dateRuleAlignedUnequalMatch=uneven.status;
  box.dataset.commonMs=String(uneven.commonMs);box.dataset.firstOnlyMs=String(uneven.firstOnlyMs);box.dataset.secondOnlyMs=String(uneven.secondOnlyMs);
  box.append(dateWindowText('h5',l=>copy[l].title),dateWindowText('p',l=>{
   if(uneven.status==='both-exclusive')return copy[l].distinct;
   const a=uneven.status==='first-contained'?'first':'second',b=a==='first'?'second':'first';
   return copy[l].contained(pair[a].date,pair[b].date);
  },'marker-lens'),
   dateWindowText('p',l=>uneven.commonMs?alignedDateRuleCopy[l].shared(dateElapsedDuration(uneven.commonMs,l)):alignedDateRuleCopy[l].none,'marker-lens'));
  for(const [side,ms] of [['first',uneven.firstOnlyMs],['second',uneven.secondOnlyMs]])if(ms)
   box.append(dateWindowText('p',l=>copy[l].duration(pair[side].date,dateElapsedDuration(ms,l)),'marker-lens'));
  return box;
 }
 const value=item.alignedPlacement;
 if(!value)return null;
 const box=node('section');box.dataset.dateRuleAlignedPlacement=value.commonMs?'partial':'disjoint';
 box.dataset.commonMs=String(value.commonMs);
 box.append(dateWindowText('h5',l=>alignedDateRuleCopy[l].title),
  dateWindowText('p',l=>value.commonMs?alignedDateRuleCopy[l].shared(dateElapsedDuration(value.commonMs,l)):
   alignedDateRuleCopy[l].none,'marker-lens'));
 if(value.common.length){
  box.append(dateWindowText('p',l=>alignedDateRuleCopy[l].each(dateElapsedDuration(value.eachOnlyMs,l)),'marker-lens'));
  const list=node('ul');
  for(const run of value.common){
   const row=dateWindowText('li',l=>alignedDateRuleCopy[l].span(dateElapsedDuration(run.startOffsetMs,l),dateElapsedDuration(run.endOffsetMs,l)));
   row.dataset.startOffsetMs=String(run.startOffsetMs);row.dataset.endOffsetMs=String(run.endOffsetMs);list.append(row);
  }
  box.append(list);
 }
 return box;
}
function showDateWindowRuleDurations(pair,zone){
 const view=pair.occupiedDateRuleDurations;
 if(!view?.rules.length)return null;
 const write=(tag,fn,cls)=>dateWindowText(tag,l=>fn(exactDateRuleCopy[l],l),cls);
 const details=node('details',null,'tg-trace');details.dataset.occupiedDateRuleDurations='';details.translate=false;
 details.append(write('summary',t=>t.title),write('p',t=>t.note,'marker-lens'));
 const label=node('label');label.dataset.occupiedDateRulePicker='';
 label.append(write('span',t=>t.label),' ');
 const select=node('select');
 const empty=write('option',t=>t.choose);empty.value='';select.append(empty);
 for(const [i,item] of view.rules.entries()){
  const axis=item.axis??(item.id.startsWith('stem-')?'stem':'branch');
  const option=write('option',(t,l)=>t.pair(contextDecadeSign(item.natal,axis,l),contextDecadeSign(item.observed,axis,l),dateRuleName(item,l)));
  option.value=String(i);option.dataset.axis=axis;option.dataset.rule=item.id;option.dataset.natal=item.natal;option.dataset.observed=item.observed;
  select.append(option);
 }
 label.append(select);details.append(label);
 const results=node('div');results.setAttribute('aria-live','polite');details.append(results);
 const guide=write('a',t=>t.guide,'theory-link');guide.href='date-review-guide.html#occupied-exact-rule-duration';details.append(guide);
 const stamp=utc=>{
  const value=write('time',(_,l)=>dateConcurrentClock(utc,zone,l,{includeYear:true}));value.dateTime=utc;return value;
 };
 select.addEventListener('change',()=>{
  results.replaceChildren();
  if(select.value==='')return;
  const item=view.rules[Number(select.value)];
  const list=node('ul');
  for(const side of ['first','second']){
   const data=item[side];
   const line=node('li',pair[side].date+': ');line.dataset.occupiedDateRuleSide=side;line.dataset.coverage=data.status;
   if(data.elapsedMs===null){line.append(write('span',t=>data.status==='outside-plan'?t.excluded:t.unknown));}
   else{
    line.dataset.elapsedMs=String(data.elapsedMs);line.dataset.unresolvedMs=String(data.unresolvedMs);
    if(data.elapsedMs)line.append(write('span',(t,l)=>t.matched(dateElapsedDuration(data.elapsedMs,l))));
    else if(!data.unresolvedMs)line.append(write('span',t=>t.noMatch));
    if(data.unresolvedMs){
     const limits=item.durationBounds[side];
     line.append(write('span',(t,l)=>(data.elapsedMs&&l!=='ja'?' ':'')+t.partial(dateElapsedDuration(data.unresolvedMs,l))+(l==='ja'?'':' ')+t.bounds(dateElapsedDuration(limits.observedMs,l),dateElapsedDuration(limits.upperMs,l))));
    }
   }
   if(data.spans.length){
    // Merge only a touching pair with the same checked origins. A gap or
    // a change in the supporting level remains visible even if totals agree.
    const spans=[];
    for(const segment of data.spans){
     const previous=spans.at(-1),key=segment.levels.join('/');
     if(previous?.endExclusiveUtc===segment.startUtc&&previous.key===key){
      previous.endExclusiveUtc=segment.endExclusiveUtc;
      previous.elapsedMs+=segment.elapsedMs;
     }else spans.push({...segment,key});
    }
    const trace=node('details');trace.dataset.occupiedDateRuleSources=side;
    trace.append(write('summary',t=>t.trace),write('p',t=>t.zone(zone),'marker-lens'));
    const rows=node('ul');
    for(const span of spans){
     const source=node('li');source.dataset.occupiedDateRuleSourceLevels=span.levels.join(',');
     source.dataset.elapsedMs=String(span.elapsedMs);
     source.append(stamp(span.startUtc),write('span',t=>t.until),stamp(span.endExclusiveUtc),write('span',(t,l)=>(l==='ko'?' 직전까지':l==='ja'?'の直前まで':'')+' · '+span.levels.map(level=>concurrentLevel(level,t)).join(t.join)));
     rows.append(source);
    }
    trace.append(rows);line.append(trace);
   }
   list.append(line);
  }
  const outcome=item.durationBounds.comparison;
  const bothChecked=item.first.status==='checked'&&item.second.status==='checked';
  const date=outcome==='first-longer'?pair.first.date:pair.second.date;
  const limited=item.durationCannotBeLonger,other=limited==='first'?'second':'first';
  const note=write('p',(t,l)=>limited?dateDurationLimitCopy(l,pair[limited].date,pair[other].date):
   bothChecked&&(outcome==='first-longer'||outcome==='second-longer')?
   t.longerChecked(date):(t.compare[outcome]?.(date)??''),'marker-lens');
  if(limited)note.dataset.dateDurationCannotBeLonger=limited;
  note.dataset.occupiedDateRuleTimingComparison=outcome;
  note.dataset.occupiedDateDurationCoverage=bothChecked?'checked':outcome==='not-comparable'?'unavailable':'partial';
  results.append(list,note);
  const {first,second}=item.placement??{};
  const interesting=[first,second].some(x=>x&&['start','finish','inside','split'].includes(x.status));
  if(interesting&&(first?.status!==second?.status||first?.status==='split')){
   const placement=node('section');placement.dataset.dateRuleWindowPlacement='';
   placement.append(dateWindowText('h5',l=>dateRulePlacementCopy[l].title));
   const rows=node('ul');
   for(const [side,data] of [['first',first],['second',second]]){
    const state=data?.status??'unknown';
    const row=dateWindowText('li',l=>pair[side].date+(l==='ja'?'：':': ')+dateRulePlacementCopy[l][state]);
    row.dataset.dateRulePlacementSide=side;row.dataset.placement=state;rows.append(row);
   }
   placement.append(rows);results.append(placement);
  }
  const continuity=renderDateRuleContinuity(item,pair);if(continuity)results.append(continuity);
  const aligned=renderAlignedDateRulePlacement(item,pair);if(aligned)results.append(aligned);
  const contrast=item.durationShareContrast;
  if(contrast){
   const distinction=dateWindowText('p',l=>dateDurationShareContrastCopy[l][contrast.kind],'marker-lens');
   distinction.dataset.dateDurationShareContrast=contrast.kind;
   distinction.dataset.dateElapsedOrder=contrast.elapsed;
   distinction.dataset.dateShareOrder=contrast.share;
   results.append(distinction);
  }
  const shares=renderDateWindowShares(item.windowFractions,pair);
  if(shares)results.append(shares);
 });
 return details;
}

function showConcurrentDateWindows(view,zone,position){
 if(!view||![view.first,view.second].some(side=>side.changed.some(level=>level==='seun'||level==='wolun')))return null;
 const details=node('details',null,'tg-trace');details.dataset.concurrentDateWindows='';details.translate=false;
 details.append(concurrentWrite('summary',t=>t.title),concurrentWrite('p',t=>t.note,'marker-lens'));
 for(const [i,side] of ['first','second'].entries()){
  const data=view[side],group=node('section');group.dataset.concurrentDateSide=side;
  group.dataset.concurrentDateStatus=data.status;
  group.append(concurrentWrite('h5',t=>t.side[i]));
  if(!data.slices.length){
   group.append(concurrentWrite('p',t=>t.states[data.status]??t.states['not-checked'],'marker-lens'));details.append(group);continue;
  }
  const list=node('ol');
  for(const row of data.slices){
   const item=node('li');item.dataset.concurrentDateLevels=row.changes.join(',');
   const time=utc=>{const el=concurrentWrite('time',(_,l)=>dateConcurrentClock(utc,zone,l));el.dateTime=utc;return el;};
   const duration=concurrentWrite('span',(_,l)=>(l==='ja'?'（':' (')+dateElapsedDuration(row.elapsedMs,l)+(l==='ja'?'）':')'));
   duration.dataset.concurrentDateElapsed=String(row.elapsedMs);
   item.append(time(row.startUtc),' – ',time(row.endExclusiveUtc),duration,concurrentWrite('p',(t,l)=>
    Object.entries(row.pillars).map(([level,pillar])=>concurrentLevel(level,t)+(l==='ja'?'：':': ')+
     (pillar?untimedPillarText(pillar,l):t.notChecked)).join(l==='ja'?' ／ ':' · '),'marker-lens'));
   if(row.changes.length)item.append(concurrentWrite('p',(t,l)=>t.changed+row.changes.map(level=>concurrentLevel(level,t)).join(l==='ja'?'・':', '),'marker-lens'));
   const trace=concurrentDateNatalRules(row.natalEvidence,position);
   if(trace.childElementCount>1)item.append(trace);
   list.append(item);
  }
  group.append(list);details.append(group);
 }
 const guide=concurrentWrite('a',t=>t.guide,'theory-link');guide.href='date-review-guide.html#concurrent-window-periods';
 details.append(guide);return details;
}

const occupiedSolarCopy={
 en:{title:'How long the year and month pillars are in effect',note:'Year and month describe the same time window at two scales. Do not add their durations. The finish is excluded.',guide:'Compare a window that crosses the start of spring',
  reasons:{'outside-supported-range':'Year and month timing is outside the supported range.','clock-unresolved':'The finish time was not confirmed.','start-clock-unresolved':'The start time was not confirmed.','outside-plan':'This date is outside the chosen schedule.','not-checked':'No completed window was checked.','transition-unresolved':'The change inside this window could not be established.'}},
 ko:{title:'세운과 월운이 각각 적용되는 시간',note:'세운과 월운은 같은 시간대를 두 기준으로 나눈 것입니다. 두 시간을 더하지 않으며, 종료 시각은 포함하지 않습니다.',guide:'입춘을 지나는 시간대 비교 예시 보기',
  reasons:{'outside-supported-range':'이 날짜의 세운·월운은 계산 범위를 벗어납니다.','clock-unresolved':'종료 시각을 확정하지 못했습니다.','start-clock-unresolved':'시작 시각을 확정하지 못했습니다.','outside-plan':'선택한 일정에 포함되지 않는 날짜입니다.','not-checked':'시작과 끝을 모두 확인한 구간이 없습니다.','transition-unresolved':'시간대 안에서 운이 바뀌는 시점을 확정하지 못했습니다.'}},
 ja:{title:'年運と月運がそれぞれ適用される時間',note:'年運と月運は同じ時間帯を別の尺度で示します。両方の時間を足さず、終了時刻は区間に含めません。',guide:'立春をまたぐ時間帯の比較例を見る',
  reasons:{'outside-supported-range':'この日の年運・月運は計算対象の範囲外です。','clock-unresolved':'終了時刻を確定できませんでした。','start-clock-unresolved':'開始時刻を確定できませんでした。','outside-plan':'選んだ日程には含まれない日です。','not-checked':'開始と終了の両方を確認できた区間がありません。','transition-unresolved':'時間帯の途中で運が変わる時刻を確定できませんでした。'}},
};
function showOccupiedSolarPeriods(view){
 if(!view)return null;
 const scope=Object.keys(view.levels).filter(level=>{
  const row=view.levels[level];
  return view.changesInside.includes(level)||Boolean(row.first.elapsed)!==Boolean(row.second.elapsed);
 });
 if(!scope.length)return null;
 const details=node('details',null,'tg-trace');details.dataset.pairedSolarElapsed='';details.translate=false;
 details.append(concurrentWrite('summary',(_,l)=>occupiedSolarCopy[l].title),
  concurrentWrite('p',(_,l)=>occupiedSolarCopy[l].note,'marker-lens'));
 for(const level of scope){
  const group=node('section');group.dataset.pairedSolarLevel=level;
  group.append(concurrentWrite('h5',copy=>concurrentLevel(level,copy)));
  for(const [index,side] of ['first','second'].entries()){
   const data=view.levels[level][side],block=node('div');block.dataset.pairedSolarSide=side;block.dataset.pairedSolarStatus=data.status;
   block.append(concurrentWrite('p',copy=>copy.side[index],'marker-lens'));
   if(!data.elapsed){
    block.append(concurrentWrite('p',(_,l)=>occupiedSolarCopy[l].reasons[data.status]??occupiedSolarCopy[l].reasons['not-checked'],'marker-lens'));
    group.append(block);continue;
   }
   const list=node('ul');
   for(const {pillar,elapsedMs} of data.elapsed.byPillar){
    const item=concurrentWrite('li',(_,l)=>untimedPillarText(pillar,l)+(l==='ja'?'：':': ')+dateElapsedDuration(elapsedMs,l));
    item.dataset.solarElapsedPillar=pillar;item.dataset.elapsedMs=String(elapsedMs);list.append(item);
   }
   block.append(list);group.append(block);
  }
  details.append(group);
 }
 const guide=concurrentWrite('a',(_,l)=>occupiedSolarCopy[l].guide,'theory-link');
 guide.href='date-review-guide.html#solar-duration-by-pillar';
 details.append(guide);return details;
}

function showConditionalDateDualContacts(pair,zone){
 const view=pair.conditionalDualContacts;
 if(!view?.alternatives?.length)return null;
 const copy={
  en:{title:'Compare both windows by possible birth branch',basis:'Use the same possible birth branch for both windows. These are counts of possible branches, not probabilities or an estimate of birth time.',choose:'Birth branch to inspect',blank:'Choose a possible branch',both:'Both windows',firstOnly:'First window only',secondOnly:'Second window only',neither:'Neither window'},
  ko:{title:'가능한 출생 지지로 두 시간대 비교',basis:'두 시간대를 같은 출생 지지로 비교합니다. 아래는 지지 후보의 개수이며, 확률을 뜻하거나 출생 시각을 추정하지 않습니다.',choose:'살펴볼 출생 지지',blank:'가능한 지지 선택',both:'두 시간대 모두',firstOnly:'첫 시간대만',secondOnly:'둘째 시간대만',neither:'두 시간대 모두 해당 없음'},
  ja:{title:'出生時の地支候補で二つの時間帯を比較',basis:'二つの時間帯を同じ地支候補で比較します。示すのは候補の数で、確率や出生時刻の推定ではありません。',choose:'確認する地支候補',blank:'地支候補を選択',both:'両方の時間帯',firstOnly:'一つ目の時間帯のみ',secondOnly:'二つ目の時間帯のみ',neither:'どちらの時間帯にも該当なし'},
 };
 const t=(tag,fn,cls)=>dateWindowText(tag,l=>fn(copy[l],l),cls);
 const panel=node('details',null,'tg-trace');panel.dataset.conditionalDateDualContacts=pair.position;
 const partialCopy={
  en:{title:'Check the verified window by possible birth branch',basis:(a,b)=>a+' is checked. '+b+' has an unresolved clock, so it is not treated as a non-match. These counts do not identify a birth time.',seen:'Both types of evidence found in the checked window',notSeen:'Both types not found together in the checked window'},
  ko:{title:'확인한 시간대만 출생 지지 후보별로 보기',basis:(a,b)=>a+' 일정은 확인했습니다. '+b+' 일정은 시각을 확정하지 못해 해당 없음으로 세지 않습니다. 지지 후보의 개수로 출생 시각을 정하지 않습니다.',seen:'확인한 시간대에 두 관계 모두 성립',notSeen:'확인한 시간대에 두 관계가 함께 성립하지 않음'},
  ja:{title:'確認済みの時間帯を出生時の地支候補ごとに見る',basis:(a,b)=>a+'の時間帯は確認済みです。'+b+'は時刻が未確定なので、該当なしとは数えません。候補の数から出生時刻を決めるものではありません。',seen:'確認済みの時間帯で二つの関係が成立',notSeen:'確認済みの時間帯では二つの関係が同時に成立しない'},
 };
 if(view.checkedSide){
  panel.dataset.conditionalDualCheckedSide=view.checkedSide;
  panel.append(t('summary',(_,l)=>partialCopy[l].title),
   t('p',(_,l)=>partialCopy[l].basis(pair[view.checkedSide].date,pair[view.unresolvedSide].date),'marker-lens'));
 }else panel.append(t('summary',c=>c.title),t('p',c=>c.basis,'marker-lens'));
 const counts=node('dl',null,'birth-date-pair');
 for(const [key,count] of Object.entries(view.groups)){
  const value=t('dd',(_,l)=>new Intl.NumberFormat(l).format(count));
  value.dataset.conditionalDualGroup=key;value.dataset.count=String(count);
  counts.append(t('dt',(c,l)=>view.checkedSide?partialCopy[l][key]:c[key]),value);
 }
 const label=node('label');label.append(t('span',c=>c.choose));
 const input=node('select');input.dataset.conditionalDualBranch='';
 const choose=t('option',c=>c.blank);choose.value='';input.append(choose);
 for(const {branch} of view.alternatives){
  const option=t('option',(_,l)=>contextDecadeSign(branch,'branch',l));option.value=branch;input.append(option);
 }
 const result=node('div');result.dataset.conditionalDualResult='';
 label.append(input);panel.append(counts,label,result);
 input.addEventListener('change',()=>{
  result.replaceChildren();
  const scenario=view.alternatives.find(x=>x.branch===input.value);if(!scenario)return;
  const details=showOccupiedDateDualContacts({...pair,occupiedDualContacts:scenario.comparison},zone,true);
  if(details){details.open=true;result.append(details);}
 });
 return panel;
}

function showOccupiedDateDualContacts(pair,zone,conditional=false){
 const view=pair.occupiedDualContacts;
 const sides=['first','second'],axes=['stem','branch'];
 const dual=['same-contact','different-contacts','both-contact-unresolved'];
 const interesting=conditional?['branch']:axes.filter(axis=>sides.some(side=>dual.some(key=>view?.[side]?.axes?.[axis]?.totals?.[key])));
 if(!interesting.length)return null;
 const copy={
  en:{title:'When both kinds of chart evidence appear',note:'Equal time can have different evidence. These intervals do not rank dates or change whether an event fits your schedule.',
   unavailable:'This window was not verified.',to:' until ',end:' (end time excluded)',
   states:{'same-contact':'Same sign pair supports both','different-contacts':'Different sign pairs support each','both-contact-unresolved':'Both are present; common sign pair is unconfirmed',
    'coordination-only':'Coordination only','adjustment-only':'Adjustment only',neither:'Neither in the checked periods',unresolved:'Part of the picture is unverified'}},
  ko:{title:'두 종류의 관계가 겹치는 구간',note:'겹치는 시간이 같아도 근거는 다를 수 있습니다. 이 비교는 날짜의 순위를 매기거나 일정 조건을 바꾸지 않습니다.',
   unavailable:'이 시간대의 근거를 확인하지 못했습니다.',to:'부터 ',end:' 직전까지',
   states:{'same-contact':'같은 글자 쌍에 두 관계가 성립','different-contacts':'서로 다른 글자 쌍에서 각각 성립','both-contact-unresolved':'두 관계는 성립하지만 같은 글자 쌍인지는 미확인',
    'coordination-only':'서로 맞물리는 관계만 확인','adjustment-only':'조정이 필요한 관계만 확인',neither:'확인한 운에서 두 종류 모두 해당 없음',unresolved:'일부 관계는 미확인'}},
  ja:{title:'二つの種類の関係が重なる時間帯',note:'重なる時間が同じでも、根拠は異なることがあります。日取りに順位をつけたり、予定の条件を変えたりする比較ではありません。',
   unavailable:'この時間帯の根拠は確認できていません。',to:'から',end:'の直前まで',
   states:{'same-contact':'同じ干支の組み合わせに二つの関係が成立','different-contacts':'異なる干支の組み合わせでそれぞれ成立','both-contact-unresolved':'両方とも成立するが、同じ組み合わせかは未確認',
    'coordination-only':'かみ合う関係のみ','adjustment-only':'すり合わせが必要な関係のみ',neither:'確認した運ではどちらも該当しない',unresolved:'一部の関係は未確認'}},
 };
 const t=(tag,fn,cls)=>dateWindowText(tag,l=>fn(copy[l],l),cls);
 const details=node('details',null,'tg-trace');details.dataset.dateDualContacts='';
 details.append(t('summary',c=>c.title),t('p',c=>c.note,'marker-lens'));
 for(const axis of interesting){
  const panel=node('section');panel.dataset.dateDualAxis=axis;
  panel.append(t('h5',(_,l)=>pairedDateLayerCopy[l][axis]));
  const contrast=view.coexistenceContrast?.[axis];
  if(contrast){
   const crossCopy={
    en:{intro:d=>'Both windows contain '+d+' with both kinds of evidence, but how long both come from the same sign pair differs.',split:(one,two)=>'Same sign pair: '+one+'; different sign pairs: '+two},
    ko:{intro:d=>'두 시간대 모두 두 관계가 '+d+' 동안 겹치지만, 같은 글자 쌍에서 두 관계가 성립하는 시간은 다릅니다.',split:(one,two)=>'같은 글자 쌍 '+one+' · 서로 다른 글자 쌍 '+two},
    ja:{intro:d=>'二つの関係が重なる長さは、どちらも'+d+'です。ただし、同じ組み合わせに二つの関係が成立する長さは異なります。',split:(one,two)=>'同じ組み合わせ：'+one+'、異なる組み合わせ：'+two},
   };
   const summary=node('div');summary.dataset.equalCoexistenceContrast=axis;summary.dataset.elapsedMs=String(contrast.elapsedMs);
   summary.append(t('p',(_,l)=>crossCopy[l].intro(dateElapsedDuration(contrast.elapsedMs,l)),'marker-lens'));
   const list=node('ul');
   for(const side of sides){
    const {sameMs,separateMs}=contrast[side];
    const row=t('li',(_,l)=>pairedDateLayerCopy[l][side]+' ('+pair[side].date+')'+(l==='ja'?'：':': ')+
     crossCopy[l].split(dateElapsedDuration(sameMs,l),dateElapsedDuration(separateMs,l)));
    row.dataset.equalCoexistenceSide=side;row.dataset.sameMs=String(sameMs);row.dataset.separateMs=String(separateMs);
    list.append(row);
   }
   summary.append(list);panel.append(summary);
  }
  const offsets=view.coexistenceOffsets?.[axis];
  if(offsets){
   const box=node('div'),list=node('ul');
   box.dataset.dateDualElapsedOffsets=axis;
   box.dataset.commonMs=String(offsets.commonMs);box.dataset.eachOnlyMs=String(offsets.eachOnlyMs);
   const copy={
    en:{note:d=>'Both bookings have '+d+' with both kinds of evidence. The overlap occurs at different points after each booking starts.',
     common:d=>d+' falls at the same elapsed offsets.',none:'None of the overlap falls at the same elapsed offsets.',range:(a,b)=>a+' to just before '+b+' after the start'},
    ko:{note:d=>'두 일정에서 두 관계가 '+d+' 동안 겹칩니다. 다만 각 일정이 시작된 뒤 어느 구간에서 겹치는지는 다릅니다.',
     common:d=>d+'은 일정 시작 후 같은 구간에 해당합니다.',none:'일정 시작 후 경과 시간을 나란히 놓으면 겹치는 구간이 하나도 없습니다.',range:(a,b)=>'시작 후 '+a+'부터 '+b+' 직전까지'},
    ja:{note:d=>'二つの関係が重なる長さはどちらも'+d+'ですが、各予定の開始から数えると、重なる時間帯が異なります。',
     common:d=>d+'は、開始から同じ経過時間帯に当たります。',none:'予定の開始から数えて、同じ経過時間帯に当たる重なりはありません。',range:(a,b)=>'開始から'+a+'後～'+b+'後の直前'},
   };
   box.append(t('p',(_,l)=>copy[l].note(dateElapsedDuration(offsets.elapsedMs,l))+' '+
    (offsets.commonMs?copy[l].common(dateElapsedDuration(offsets.commonMs,l)):copy[l].none),'marker-lens'));
   for(const side of sides){
    const item=t('li',(_,l)=>pair[side].date+(l==='ja'?'：':': ')+offsets[side].map(({startOffsetMs,endOffsetMs})=>
     copy[l].range(dateElapsedDuration(startOffsetMs,l),dateElapsedDuration(endOffsetMs,l))).join(l==='ja'?'、':'; '));
    item.dataset.dateDualElapsedOffsetsSide=side;
    item.dataset.offsets=offsets[side].map(({startOffsetMs,endOffsetMs})=>startOffsetMs+':'+endOffsetMs).join(',');
    list.append(item);
   }
   const guide=t('a',(_,l)=>({en:'See the Seoul booking example',ko:'서울의 두 일정 예시 보기',ja:'ソウルの二つの予定の例を見る'})[l],'theory-link');
   guide.href='date-review-guide.html#same-overlap-different-offsets';
   box.append(list,guide);panel.append(box);
  }
  const prefix=view.coexistenceUnequalOffsets?.[axis];
  if(prefix){
   const words={
    en:{title:'Compare both kinds of evidence from each booking’s start',shared:(p,d)=>'During the first '+p+' of both bookings, both kinds of evidence appeared at the same offsets for '+d+'.',
     only:(date,d)=>'Within that shared span, both kinds appeared only in the '+date+' booking for '+d+'.',
     tail:(date,d,p)=>'Only the '+date+' booking continued. Both kinds appeared for '+d+' of its final '+p+'.',
     noTail:(date,p)=>'Only the '+date+' booking continued. The two kinds did not appear together in that extra '+p+'.'},
    ko:{title:'각 일정의 시작을 기준으로 두 관계 비교',shared:(p,d)=>'두 일정 모두 시작 후 '+p+'까지 이어지고, 그중 두 관계가 같은 구간에 함께 성립한 시간은 '+d+'입니다.',
     only:(date,d)=>'비교 구간 중 '+date+' 일정에서만 두 관계가 함께 성립한 시간: '+d+'.',
     tail:(date,d,p)=>'이후에는 '+date+' 일정만 이어집니다. 남은 '+p+' 중 '+d+' 동안 두 관계가 함께 성립했습니다.',
     noTail:(date,p)=>date+' 일정만 '+p+' 더 이어졌고, 그 구간에서 두 관계가 함께 성립하지는 않았습니다.'},
    ja:{title:'各予定の開始を基準に二つの関係を比較',shared:(p,d)=>'どちらの予定も開始から'+p+'続きます。その間に二つの関係が同じ経過時間帯で重なったのは'+d+'です。',
     only:(date,d)=>'比較区間のうち、'+date+'の予定だけで二つの関係が重なった時間：'+d+'。',
     tail:(date,d,p)=>'その後は'+date+'の予定だけが続きます。残り'+p+'のうち'+d+'、二つの関係が重なりました。',
     noTail:(date,p)=>date+'の予定だけがさらに'+p+'続きましたが、その間に二つの関係は重なりませんでした。'},
   };
   const box=node('section');box.dataset.dateDualComparablePrefix=axis;box.dataset.longer=prefix.longer;
   for(const key of ['prefixMs','commonMs','firstOnlyMs','secondOnlyMs','tailMs','tailMatchedMs'])box.dataset[key]=String(prefix[key]);
   const d=(ms,l)=>dateElapsedDuration(ms,l);
   box.append(t('h6',(_,l)=>words[l].title),
    t('p',(_,l)=>words[l].shared(d(prefix.prefixMs,l),d(prefix.commonMs,l)),'marker-lens'));
   for(const side of sides)if(prefix[side+'OnlyMs'])
    box.append(t('p',(_,l)=>words[l].only(pair[side].date,d(prefix[side+'OnlyMs'],l)),'marker-lens'));
   box.append(t('p',(_,l)=>{
    const date=pair[prefix.longer].date,tail=d(prefix.tailMs,l);
    return prefix.tailMatchedMs?words[l].tail(date,d(prefix.tailMatchedMs,l),tail):words[l].noTail(date,tail);
   },'marker-lens'));
   const guide=t('a',(_,l)=>({en:'Try the extra-hour example',ko:'추가 한 시간 예제 보기',ja:'片方だけの一時間を確かめる例題'})[l],'theory-link');
   guide.href='date-review-guide.html#dual-evidence-extra-hour';box.append(guide);panel.append(box);
  }
  const share=view.coexistenceWindowShare?.[axis];
  if(share){
   const list=node('ul'),box=node('div');
   box.dataset.dateDualOverlapShare=axis;box.dataset.elapsedMs=String(share.elapsedMs);box.dataset.largerShare=share.order;
   const note={en:d=>'Both windows contain '+d+' with both kinds of evidence. The bookings have different lengths, so the shares differ.',
    ko:d=>'두 일정에서 두 관계가 '+d+' 동안 겹칩니다. 일정 전체의 길이가 달라 그 시간이 차지하는 비율도 다릅니다.',
    ja:d=>'両方の予定で二つの関係が'+d+'重なります。予定全体の長さが異なるので、その時間が占める割合も異なります。'};
   box.append(t('p',(_,l)=>note[l](dateElapsedDuration(share.elapsedMs,l)),'marker-lens'));
   const labels=Object.fromEntries(['en','ko','ja'].map(l=>[l,pairedDateWindowShareLabels(
    {firstMs:share.elapsedMs,secondMs:share.elapsedMs,order:share.order},share,l)]));
   for(const side of sides){
    const ms=share[side+'WindowMs'];
    const li=t('li',(_,l)=>pair[side].date+(l==='ja'?'：':': ')+labels[l][side]+' ('+dateElapsedDuration(ms,l)+')');
    li.dataset.dateDualOverlapShareSide=side;li.dataset.windowMs=String(ms);list.append(li);
   }
   const guide=t('a',(_,l)=>({en:'See the New York rollback example',ko:'뉴욕의 표준시 전환 예시 보기',ja:'ニューヨークの標準時切り替え例を見る'})[l],'theory-link');
   guide.href='date-review-guide.html#same-overlap-different-share';
   box.append(list,guide);panel.append(box);
   if(Object.values(labels).some(x=>x.sameDisplay))
    box.append(t('p',(_,l)=>labels[l].sameDisplay?pairedDateWindowShareCopy[l].sameDisplay:'','marker-lens'));
  }
  for(const side of sides){
   const checked=view[side].axes?.[axis];
   const sideBox=node('div');sideBox.dataset.dateDualSide=side;
   sideBox.append(t('h6',(_,l)=>pairedDateLayerCopy[l][side]+': '+pair[side].date));
   if(checked?.status!=='checked-intersections'){
    sideBox.append(t('p',c=>c.unavailable,'marker-lens'));panel.append(sideBox);continue;
   }
   const list=node('ul');
   for(const span of checked.intervals){
    const row=node('li');row.dataset.dateDualState=span.state;row.dataset.elapsedMs=String(span.elapsedMs);
    row.append(timingSolarBoundaryTime(span.startUtc,zone),t('span',c=>c.to),timingSolarBoundaryTime(span.endExclusiveUtc,zone),
     t('span',c=>c.end+' · '+c.states[span.state]));
    if(span.contacts.length){
     const causes=node('ul');
     for(const contact of span.contacts){
      const witness=node('li');witness.dataset.dateDualSigns=contact.natal+':'+contact.observed;
      witness.append(t('span',(_,l)=>contextDecadeSign(contact.natal,axis,l)+' × '+contextDecadeSign(contact.observed,axis,l)+' · '));
      for(const [i,item] of [...contact.coordination,...contact.adjustment].entries()){
       if(i)witness.append(' / ');
       witness.append(t('span',(_,l)=>nativeTimingLevel[l][item.level]+' '),pairedDateRuleLink(item));
      }
      causes.append(witness);
     }
     row.append(causes);
    }
    list.append(row);
   }
   sideBox.append(list);panel.append(sideBox);
  }
  details.append(panel);
 }
 return details;
}

function showPairedDateRules(review){
 const hasStartIssue=row=>review.clock.windowEnd&&row.status==='unavailable'&&['clock-gap','clock-ambiguous'].includes(row.reason);
 const options=review.rows.filter(row=>row.layers||hasStartIssue(row));
 if(options.length<2||!options.some(row=>row.layers))return null;
 const scope=node('details',null,'calendar-trace');scope.id='paired-date-rules';
 scope.append(node('summary','Compare the chart evidence on two dates'),
  node('p','Both dates use the same birth position and observation clock settings. This does not change scheduling fit or rank either date.','marker-lens'));
 const link=node('a','Read a worked pair comparison','theory-link');link.href='date-review-guide.html#paired-date-evidence';
 const intro=node('p');intro.append(link);scope.append(intro);
 const native={
  en:{first:'First date',second:'Second date',choose:'Choose a date',compare:'Compare dates',previous:'The previous comparison is still shown below.',same:'Choose two different reviewed dates.',error:'These two dates could not be compared.',differences:'Same rule, different signs',desc:'The same rule applies on both dates, but the signs supporting it have changed.'},
  ko:{first:'첫 날짜',second:'둘째 날짜',choose:'날짜 선택',compare:'두 날짜 비교',previous:'아래에는 이전 비교 결과가 남아 있습니다.',same:'서로 다른 날짜 두 개를 선택하세요.',error:'두 날짜를 비교할 수 없습니다.',differences:'같은 규칙, 달라진 글자',desc:'두 날짜에 같은 규칙이 성립하지만, 그 근거가 되는 글자는 다릅니다.'},
  ja:{first:'最初の日付',second:'二つ目の日付',choose:'日付を選択',compare:'二つの日付を比較',previous:'下には前回の比較結果を表示しています。',same:'異なる日付を二つ選んでください。',error:'二つの日付を比較できませんでした。',differences:'同じ規則・異なる干支',desc:'両日で同じ規則が成り立ちますが、その根拠となる干支は異なります。'},
 };
 const local=(tag,key,cls)=>dateWindowText(tag,l=>native[l][key],cls);
 const controls=node('form',null,'endpoint-controls analysis-controls');
 const selects=['first','second'].map((label,index)=>{
  const select=node('select');select.name=index?'pairDateSecond':'pairDateFirst';select.required=true;
  const blank=local('option','choose');blank.value='';select.append(blank);
  for(const row of options){
   const option=dateWindowText('option',(l,copy)=>row.date+(hasStartIssue(row)?' ('+copy.unresolvedStart+')':''));
   option.value=row.date;select.append(option);
  }
  const title=node('label');title.append(local('span',label),select);controls.append(title);return select;
 });
 const button=local('button','compare');button.type='submit';controls.append(button);
 const status=node('p',null,'marker-lens');status.setAttribute('role','status');
 const output=node('div',null,'hidden-pillars');
 scope.append(controls,status,output);
 const priorExactEvidence=(pair)=>{
  const previous=output.querySelector('[data-date-pair-applied]')?.dataset.datePairApplied?.split(',');
  const current=[pair.first.date,pair.second.date];
  if(previous?.length!==2||!current.every(date=>previous.includes(date)))return null;
  const panel=output.querySelector('[data-occupied-date-rule-durations]');
  if(!panel)return null;
  const selected=panel.querySelector('[data-occupied-date-rule-picker] select')?.selectedOptions[0];
  const traceDates=[...panel.querySelectorAll('[data-occupied-date-rule-sources][open]')]
   .map(e=>previous[e.dataset.occupiedDateRuleSources==='first'?0:1]);
  const key=option=>['axis','rule','natal','observed'].map(name=>option.dataset[name]);
  return {open:panel.open,selected:selected?.value?key(selected):null,traceDates,current,key};
 };
 const restoreExactEvidence=(panel,prior)=>{
  if(!panel||!prior)return;
  panel.open=prior.open;
  if(!prior.selected)return;
  const picker=panel.querySelector('[data-occupied-date-rule-picker] select');
  const matches=[...picker.options].filter(option=>option.value&&prior.key(option).every((value,i)=>value===prior.selected[i]));
  if(matches.length!==1)return;
  picker.value=matches[0].value;
  picker.dispatchEvent(new Event('change'));
  for(const node of panel.querySelectorAll('[data-occupied-date-rule-sources]')){
   const date=prior.current[node.dataset.occupiedDateRuleSources==='first'?0:1];
   if(prior.traceDates.includes(date))node.open=true;
  }
 };
 const report=(key=null)=>{
  status.replaceChildren();
  if(key)status.append(local('span',key));
  if(output.childElementCount){if(key)status.append(' ');status.append(local('span','previous'));}
 };
 controls.addEventListener('input',()=>report());
 controls.addEventListener('submit',event=>{
  event.preventDefault();
  if(selects[0].value===selects[1].value){report('same');selects[1].focus();return;}
  try{
   const pair=compareReviewedDateEvidence(review,...selects.map(item=>item.value));
   const pending=document.createDocumentFragment();
   const applied=dateWindowText('p',l=>pair.first.date+' → '+pair.second.date+' · '+chartPositionName(pair.position,l),'marker-lens');
   applied.dataset.datePairApplied=pair.first.date+','+pair.second.date;pending.append(applied);
   const differences=Object.entries(pair.layers).flatMap(([level,layer])=>['stem','branch'].flatMap(axis=>
    layer[axis].sameRuleDifferentSign.map(row=>({level,axis,...row}))));
   if(differences.length){
    const card=node('section',null,'hidden-card');card.dataset.datePairDifferentSigns='';
    card.append(local('h4','differences'),local('p','desc','marker-lens'));
    const list=node('ul');
    for(const row of differences){
     const item=node('li');item.dataset.datePairWitness=row.id;item.dataset.datePairLevel=row.level;
     const link=dateWindowText('a',l=>l==='en'?row.label:contextualPairNames[row.id]?.[l==='ko'?0:1]??row.label,'theory-link');
     link.href='natal-interactions.html#'+row.id;
     item.append(dateWindowText('span',l=>nativeTimingLevel[l][row.level]+' · '),link,
      dateWindowText('span',l=>': '+contextDecadeSign(row.first,row.axis,l)+' → '+contextDecadeSign(row.second,row.axis,l)));
     list.append(item);
    }
    card.append(list);pending.append(card);
   }
   const scaleEvidence=showPairedDateCueScales(pair.cueCoverage);
   if(scaleEvidence)pending.append(scaleEvidence);
   const occupied=showPairedOccupiedDays(pair.occupiedDays,review.clock.zone);if(occupied)pending.append(occupied);
   const solarDuration=showOccupiedSolarPeriods(pair.occupiedSolarPeriods);if(solarDuration)pending.append(solarDuration);
   const occupiedDual=showOccupiedDateDualContacts(pair,review.clock.zone);if(occupiedDual)pending.append(occupiedDual);
   const conditionalDual=showConditionalDateDualContacts(pair,review.clock.zone);if(conditionalDual)pending.append(conditionalDual);
   const durations=showDateWindowRuleDurations(pair,review.clock.zone);
   if(durations){restoreExactEvidence(durations,priorExactEvidence(pair));pending.append(durations);}
   const ruleFamilies=showDateRuleFamilyWindows(pair,review.clock.zone);if(ruleFamilies)pending.append(ruleFamilies);
   const concurrent=showConcurrentDateWindows(pair.concurrentWindowPeriods,review.clock.zone,review.position);if(concurrent)pending.append(concurrent);
   for(const [position,branches] of [['day',pair.possibleDayBranchRules],['hour',pair.possibleHourBranchRules]]){
    const panel=showPossibleDateBirthBranches(branches,position);if(panel)pending.append(panel);
   }
   for(const [position,windows] of [['day',pair.possibleDayBranchWindowEvidence],['hour',pair.possibleHourBranchWindowEvidence]]){
    const possibleWindows=showPossibleBranchWindowEvidence(windows,position,pair);if(possibleWindows)pending.append(possibleWindows);
   }
   for(const [level,view] of Object.entries(pair.layers)){
    const card=node('section',null,'hidden-card');card.dataset.pairedDatePeriod=level;
    card.append(dateWindowText('h4',l=>{
     const p=value=>value?dateResultPillar(value,l):pairedDateLayerCopy[l].unknown;
     return nativeTimingLevel[l][level]+(l==='ja'?'：':': ')+p(view.firstPillar)+' / '+p(view.secondPillar);
    }));
    for(const axis of ['stem','branch']){
     const trace=view[axis],group=node('div');group.dataset.pairedDateAxis=axis;group.dataset.coverage=trace.status;
     group.append(dateWindowText('h5',l=>pairedDateLayerCopy[l][axis]));
     if(trace.status==='period-not-available'){
      for(const key of ['first','second']){
       const evidence=trace[key],date=pair[key];
       const line=dateWindowText('p',l=>{
        const copy=pairedDateLayerCopy[l],sign=x=>branchOverlapGlyph(x,l,axis==='branch');
        const reason=!evidence?(date.reason==='solar-cycle-range'?copy.outside:copy.unchecked):
         !evidence.natal?copy.anchor:evidence.matches.length?copy.checked(sign(evidence.natal),sign(evidence.observed)):copy.empty;
        return copy[key]+(l==='ja'?'：':': ')+reason;
       },'marker-lens');line.dataset.datePairObservation=key;
       group.append(line);
       if(evidence?.matches.length){
        const list=node('ul');
        for(const row of evidence.matches){
         const item=node('li');item.append(pairedDateRuleLink(row));list.append(item);
        }
        group.append(list);
       }
      }
     }else if(trace.status==='unconfirmed-birth-sign'){
      group.append(dateWindowText('p',l=>pairedDateLayerCopy[l].birthMissing,'marker-lens'));
     }else{
      const buckets=[['shared','Same sign pair on both dates'],['firstOnly','Evidence on the first date'],['secondOnly','Evidence on the second date']];
      const list=node('ul');
      for(const [bucket,caption] of buckets)for(const row of trace[bucket]){
       const item=node('li');item.dataset.datePairRelation=bucket;
       item.append(dateWindowText('span',l=>{
        if(l==='en')return caption+': '+row.natal+' with '+row.observed+'; ';
        const label=({ko:{shared:'두 날짜에서 같은 관계',firstOnly:'첫 번째 날짜의 근거',secondOnly:'두 번째 날짜의 근거'},
         ja:{shared:'両日で同じ関係',firstOnly:'一つ目の日付の根拠',secondOnly:'二つ目の日付の根拠'}})[l][bucket];
        const sign=s=>branchOverlapGlyph(s,l,axis==='branch');
        return label+': '+sign(row.natal)+' / '+sign(row.observed)+' · ';
       }));
       item.append(pairedDateRuleLink(row));list.append(item);
      }
      for(const row of trace.sameRuleDifferentSign){
       const item=node('li');
       const change=dateWindowText('span',l=>{
        const sign=s=>branchOverlapGlyph(s,l,axis==='branch');
        return pairedDateLayerCopy[l].changed(sign(row.first),sign(row.second));
       });
       item.append(pairedDateRuleLink(row),' · ',change);
       item.dataset.datePairRelation='same-rule-different-sign';list.append(item);
      }
      if(list.childElementCount)group.append(list);
      else group.append(dateWindowText('p',l=>pairedDateLayerCopy[l].noMatch,'marker-lens'));
     }
     card.append(group);
    }
    pending.append(card);
   }
   output.replaceChildren(pending);status.replaceChildren();
  }catch{report('error');}
 });
 return scope;
}

function readDateReviewResult(){
 recheckDateRangeChoices();
 const a=dateChartNeedsUpdate?null:(dailyCalendarContext?.chartInput??null);
 if(!a&&(toolView!=='date-selection'||!dateScheduleOnlyMode))return null;
 const fields=new FormData(dateReviewForm);
 const {unavailableDateList,endFold,endDayOffset,...candidateFields}=Object.fromEntries(fields);
 const unavailableDates=unavailableDateList.split(',').map(value=>value.trim()).filter(Boolean);
 return reviewCandidateDates(a,{...candidateFields,endDayOffset:Number(endDayOffset),endFold:endFold==='inherit'?undefined:endFold,unavailableDates,preferredWeekdays:fields.getAll('preferredWeekday').map(Number)});
}
function paintDateReviewResult(r){
 if(!r)return;
 clearDateReview();
  // A reviewed schedule already uses the displayed clock, even if it was the default.
  if(toolView==='date-selection')dateReviewZoneIsSeparate=true;
  const clock=r.clock;
  const reviewed=r.rows.filter(row=>row.status==='reviewed').length;
  const partial=r.rows.filter(row=>row.status==='partial-timing').length;
  const personal=r.mode==='with-birth-evidence',dedicated=toolView==='date-selection';
  const receipt=dateWindowText('span',l=>{
   const atNoon=clock.timeMode==='local-noon',late=clock.dayRule==='late-rat';
   if(l==='ko')return '후보 '+r.rows.length+'개 중 '+reviewed+'개를 '+clock.zone+' 현지 '+clock.reference+(atNoon?'(정오)':'')+' 기준으로 확인했습니다. '+
    (personal?'일주 전환 기준: '+(late?'23:00(야자시)':'00:00(자정)')+'.':'명식 없이 일정 조건만 확인했습니다.')+
    (partial?' 이와 별도로 '+partial+'개 날짜는 일운과 일정만 확인했습니다.':'');
   if(l==='ja')return r.rows.length+'件の候補のうち'+reviewed+'件を'+clock.zone+'の現地時刻'+clock.reference+(atNoon?'（正午）':'')+'で確認しました。'+
    (personal?'日柱の切り替え：'+(late?'23:00（夜子時）':'00:00（午前0時）')+'。':'命式は使わず、予定の条件だけを確認しました。')+
    (partial?'このほか'+partial+'件は日運と予定のみ確認しました。':'');
   return reviewed+' of '+r.rows.length+' dates checked at '+clock.reference+(atNoon?' (local noon)':'')+' in '+clock.zone+'. '+
    (personal?'Day boundary: '+(late?'23:00 (Late Rat)':'00:00 (midnight)')+'.':'Schedule checks only; no birth chart is attached.')+
    (partial?' '+partial+' additional '+(partial===1?'date has':'dates have')+' day and schedule checks only.':'');
  });receipt.dataset.dateReviewReceipt='';dateReviewStatus.replaceChildren(receipt);
  const prompt=node('aside',null,'hidden-card');
  prompt.append(node('h3',r.purpose.label),node('p',r.purpose.question));
  const checks=node('ul');for(const item of r.purpose.checklist)checks.append(node('li',item));
  prompt.append(checks);
  if(dedicated&&personal){
   const feasible=r.rows.filter(row=>['preferred-fit','possible'].includes(dateShortlistLane(row))).length;
   const summary=dateWindowText('p',l=>({
    en:'Each date is compared with your birth chart at the selected time. '+feasible+' of '+r.rows.length+' dates pass the scheduling checks.',
    ko:'선택한 시각을 기준으로 후보일과 원국을 대조했습니다. 후보 '+r.rows.length+'일 중 '+feasible+'일이 별도의 일정 조건을 충족합니다.',
    ja:'指定した時刻を基準に、候補日を命式と照合しました。候補'+r.rows.length+'日のうち'+feasible+'日が別途確認した日程条件を満たします。',
   })[l]);
   summary.dataset.dateReviewFirstLook=String(feasible);
   dateReviewResults.append(dateWindowText('h3',l=>({en:'Candidate dates and your chart',ko:'후보일과 내 사주',ja:'候補日と自分の命式'})[l]),summary);
  }
  else dateReviewResults.append(datePlanSummary(r),prompt);
  if(dedicated&&dateReviewSettings){
   const start=r.rows.some(row=>row.reason==='clock-ambiguous');
   const finish=r.rows.some(row=>row.window?.clockIssue==='end-clock-ambiguous');
   if(start||finish){
    const label=dateWindowText('button',l=>({
     en:'Choose which occurrence of the repeated time to use',
     ko:'두 번 있었던 시각의 순서 선택',
     ja:'二度あった時刻のどちらかを選ぶ',
    })[l]);
    label.type='button';label.dataset.dateResolveRepeatedClock='';
    label.setAttribute('aria-haspopup','dialog');label.setAttribute('aria-controls','date-review-settings');
    label.addEventListener('click',()=>dateReviewSettings.open(start?'fold':'endFold'));
    const row=node('p',null,'marker-lens');row.append(label);
    dateReviewResults.append(row);
   }
  }
  const evaluated=row=>row.status==='reviewed'||row.status==='partial-timing';
  const feasible=row=>evaluated(row)&&['preferred-fit','possible'].includes(dateShortlistLane(row));
  // Keep calendar order; choose the default disclosure by scheduling constraints only.
  const initial=(dedicated?r.rows.find(feasible):null)??r.rows.find(evaluated)??
   (dedicated?r.rows.find(row=>dateShortlistLane(row)==='confirm-clock')??r.rows[0]:null);
  const dateCards=new Map();
  if(dedicated&&personal&&r.rows.length>1){
   const jump=node('div',null,'date-result-jump');
   const choice=node('select');choice.id='date-result-jump-date';
   const label=dateWindowText('label',l=>({en:'Jump to a date',ko:'날짜 바로 보기',ja:'日付へ移動'})[l]);
   label.htmlFor=choice.id;
   for(const row of r.rows){
    const option=node('option',row.date);option.value=row.date;choice.append(option);
   }
   choice.value=initial.date;
   const go=dateWindowText('button',l=>({en:'Show date',ko:'보기',ja:'表示'})[l]);
   go.type='button';
   go.addEventListener('click',()=>{
    const card=dateCards.get(choice.value);
    if(!card)return;
    for(const other of dateCards.values())if(other!==card)other.open=false;
    card.open=true;
    card.querySelector(':scope > summary').focus({preventScroll:true});
    card.scrollIntoView({block:'start'});
   });
   jump.append(label,choice,go);dateReviewResults.append(jump);
  }
  for(const row of r.rows){
   const detail=node('details',null,'tg-trace date-review-day');
   dateCards.set(row.date,detail);
   detail.dataset.dateReview=row.date;detail.id='date-plan-'+row.date;
   const label=dateShortlistLabel(row);
   const suffix=' · '+label;
   detail.append(node('summary',row.date+' · '+weekdayName[row.weekday]+suffix));
   if(dedicated&&row.saju)detail.append(dateSajuReading(row.saju,clock));
   detail.append(dateFitTrace(row));
   if(row.window)detail.append(endOfDateTrace(clock,row));
   if(row.viewerClock)detail.append(showViewerDateClock(clock,row));
   if(row.reason==='solar-cycle-range')detail.append(node('p',dateReviewReasons[row.reason],'marker-lens'));
   detail.open=row===initial;
   if(row.layers){
    const tradition=node('details',null,'tg-trace');
    tradition.append(node('summary','Traditional timing evidence'),
     node('p','Reference: '+row.utc.replace('T',' ').replace('.000Z',' UTC')+
      '. Birth '+positionName(r.position)+' position. These rule checks are not an all-day reading or a measure of risk.','marker-lens'));
    const list=node('div',null,'hidden-pillars date-review-periods');
    for(const [level,data] of Object.entries(row.layers)){
     const card=node('article',null,'hidden-card');
     card.dataset.level=level;
     card.append(node('h4',timingLabels[level]+' · '+data.pillar.pillar),
      candidateSignTrace('stem',data.evidence.stem),candidateSignTrace('branch',data.evidence.branch));
     list.append(card);
    }
    if(row.window)tradition.append(dateEndpointEvidence(row.window,clock.zone));
    tradition.append(list);
    const paired=renderContextualRolePairs(Object.fromEntries(Object.entries(row.layers).map(([level,data])=>[level,data.contextualRoles])),
     'Ten Gods and sign rules at the selected birth position');
    if(paired)tradition.append(paired);
    detail.append(tradition);
   }
   dateReviewResults.append(detail);
  }
  if(dedicated&&personal){
   const compare=showPairedDateRules(r);
   if(compare)dateReviewResults.append(compare);
   const practical=node('details',null,'calendar-trace');practical.dataset.dateResultSchedule='';
   practical.append(dateWindowText('summary',l=>({en:'Scheduling constraints',ko:'일정 조건',ja:'日程条件'})[l]),datePlanSummary(r),prompt);
   dateReviewResults.append(practical);
  }
}
const dateFinishOrderCopy={
 en:{message:'On these dates, the finish does not occur after the start. Change the time or choose the following date as the finish.',previous:'The previous comparison is still shown below.'},
 ko:{message:'선택한 날짜에는 종료 시각이 시작 시각보다 늦지 않습니다. 시각을 바꾸거나 종료 날짜를 다음 날로 설정하세요.',previous:'아래에는 이전에 조회한 결과가 남아 있습니다.'},
 ja:{message:'選んだ日付では終了時刻が開始時刻より後になりません。時刻を変更するか、終了日を翌日に設定してください。',previous:'下には前回の比較結果を表示しています。'},
};
const dateFinishOrderError=message=>message.includes('after the start time');
const dateReadyClocks={
 missing:{field:'readyFrom',en:'Enter the date on which you will be ready.',ko:'준비가 끝나는 날짜를 입력하세요.',ja:'準備が整う日付を入力してください。'},
 repeat:{field:'readyFold',en:'This readiness time occurred twice. Choose the earlier or later occurrence.',ko:'준비가 끝나는 시각이 두 번 있었습니다. 앞선 시각과 나중 시각 중 하나를 선택하세요.',ja:'準備が整う時刻が二度ありました。早い方か遅い方を選んでください。'},
 gap:{field:'readyTime',en:'This readiness time did not occur in the selected zone. Enter a different time.',ko:'선택한 시간대에는 이 시각이 없었습니다. 준비가 끝나는 시각을 다시 입력하세요.',ja:'選んだ時間帯にこの時刻はありませんでした。準備が整う時刻を入力し直してください。'},
};
const dateReadyClockIssue=message=>message.includes('earliest ready date with the ready time')?'missing':
 message.includes('ready time occurred twice')?'repeat':message.includes('ready time did not occur')?'gap':null;
dateReviewForm.addEventListener('submit',event=>{
 event.preventDefault();
 clearDateRangeFeedback();
 try{paintDateReviewResult(readDateReviewResult());}
 catch(error){
  if(error.message==='The last date cannot be before the first date.'){reportDateRangeFeedback('order');return;}
  if(error.message==='Review at most '+MAX_CANDIDATE_DATES+' dates at a time.'){reportDateRangeFeedback('limit');return;}
  const issue=dateReadyClockIssue(error.message);
  if(issue){
   const feedback=dateReadyClocks[issue];
   if(dateReviewSettings){dateReviewSettings.open(feedback.field,issue);return;}
   dateReviewStatus.replaceChildren(dateWindowText('span',l=>feedback[l]));return;
  }
  if(!dateFinishOrderError(error.message)){dateReviewStatus.textContent=error.message;return;}
  const previous=dateReviewResults.childElementCount>0;
  const warning=dateWindowText('span',l=>dateFinishOrderCopy[l].message+(previous?' '+dateFinishOrderCopy[l].previous:''));
  warning.dataset.dateFinishOrder='';dateReviewStatus.replaceChildren(warning);
 }
});
function mountDateReviewSettings(){
 const dialog=node('dialog',null,'chart-settings date-review-settings');
 if(toolView!=='date-selection'||typeof dialog.showModal!=='function')return;
 dialog.id='date-review-settings';dialog.setAttribute('aria-labelledby',dialog.id+'-title');
 const copy={
  en:{open:'Date settings',title:'Date review settings',cancel:'Cancel',apply:'Apply',minimum:'Enter a start and end time to check minimum duration.',second:'Enter a start time before using a second time zone.',overnight:'Enter both times to compare a window that ends the next day.',order:'The last date cannot be before the first date.',end:'Check the start and end times or select the following date.',check:'Check the date range, times and availability settings.'},
  ko:{open:'택일 설정',title:'택일 비교 설정',cancel:'취소',apply:'적용',minimum:'최소 소요 시간을 확인하려면 시작 시각과 종료 시각을 모두 입력하세요.',second:'다른 시간대를 함께 보려면 시작 시각을 먼저 입력하세요.',overnight:'다음 날에 끝나는 일정은 시작 시각과 종료 시각을 모두 입력하세요.',order:'마지막 날짜는 첫 날짜보다 앞설 수 없습니다.',end:'시작·종료 시각을 확인하거나 종료 날짜를 다음 날로 바꾸세요.',check:'후보 날짜 범위, 시작·종료 시각, 가능한 요일을 확인하세요.'},
  ja:{open:'日取りの設定',title:'日取り比較の設定',cancel:'キャンセル',apply:'適用',minimum:'最低所要時間を確認するには、開始時刻と終了時刻を入力してください。',second:'別の時間帯を表示するには、先に開始時刻を入力してください。',overnight:'翌日に終了する予定は、開始時刻と終了時刻を入力してください。',order:'終了日は開始日より前にできません。',end:'開始・終了時刻を確認するか、終了日を翌日にしてください。',check:'候補日の範囲、開始・終了時刻、都合のよい曜日を確認してください。'},
 };
 const text=(tag,key,cls)=>dateWindowText(tag,l=>copy[l][key],cls);
 const header=node('header',null,'chart-settings-header'),title=text('h2','title');
 title.id=dialog.id+'-title';header.append(title);
 const body=node('div',null,'chart-settings-body'),footer=node('div',null,'chart-settings-actions');
 const entry=node('div',null,'date-review-settings-entry'),trigger=text('button','open','date-review-settings-open');
 const cancel=text('button','cancel','chart-settings-cancel'),apply=text('button','apply','chart-settings-apply');
 for(const button of [trigger,cancel,apply])button.type='button';
 trigger.setAttribute('aria-haspopup','dialog');trigger.setAttribute('aria-controls',dialog.id);
 const primary=dateReviewForm.querySelector('button[type=submit]');
 const sections=['date-time-options','date-planning-options','date-position-options'].map(get);
 sections[0].before(entry);entry.append(trigger,primary);
 const firstDisclosure=sections[0].querySelector('summary');
 for(const section of sections)body.append(section);
 const readyFold=body.querySelector('[name=readyFold]');
 const askReady=dateWindowText('option',l=>({en:'Ask when repeated',ko:'겹치면 선택',ja:'重なる場合は選択'})[l]);
 askReady.value='';const previousReadyChoice=readyFold.value;readyFold.querySelector('option[value=""]').replaceWith(askReady);readyFold.value=previousReadyChoice;
 footer.append(cancel,apply);dialog.append(header,body,footer);dateReviewForm.append(dialog);
 bindSettingsSubmit(dialog,dateReviewForm,apply);
 const fields=[...body.querySelectorAll('input,select')],value=f=>f.type==='checkbox'?f.checked:f.value;
 let saved=null,inlineError=null,invalidReadyField=null;
 function clear(){
  inlineError?.remove();inlineError=null;
  if(invalidReadyField){
   invalidReadyField.removeAttribute('aria-invalid');
   const ids=(invalidReadyField.getAttribute('aria-describedby')??'').split(/\s+/u).filter(id=>id&&id!=='date-ready-clock-error');
   if(ids.length)invalidReadyField.setAttribute('aria-describedby',ids.join(' '));else invalidReadyField.removeAttribute('aria-describedby');
   invalidReadyField=null;
  }
 }
 function revealField(field){
  for(let p=field.parentElement;p&&p!==body;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true;
 }
 function showReadyError(issue){
  clear();const feedback=dateReadyClocks[issue],field=dateReviewForm.elements[feedback.field];
  revealField(field);
  inlineError=dateWindowText('p',l=>feedback[l],'chart-settings-error');
  inlineError.id='date-ready-clock-error';inlineError.dataset.readyClockError=issue;inlineError.setAttribute('role','alert');
  field.closest('label').before(inlineError);invalidReadyField=field;
  field.setAttribute('aria-invalid','true');
  field.setAttribute('aria-describedby',[field.getAttribute('aria-describedby'),inlineError.id].filter(Boolean).join(' '));
  field.focus();
  const bottom=field.closest('label').getBoundingClientRect().bottom;
  const visibleBottom=body.getBoundingClientRect().bottom;
  if(bottom>visibleBottom-8)body.scrollTop+=bottom-visibleBottom+8;
 }
 function close(accept){
  if(!saved)return;
  if(!accept){
   fields.forEach((field,i)=>{if(field.type==='checkbox')field.checked=saved[i];else field.value=saved[i];});
   syncViewerWindows();
  }
  saved=null;clear();if(dialog.open)dialog.close();
  trigger.focus({preventScroll:true});
 }
 function refreshOccurrenceOffsets(){
  const f=dateReviewForm.elements,range=candidateRangeInputs();
  for(const [field,time,dayOffset] of [[f.fold,f.time.value,0],[f.endFold,f.windowEnd.value,Number(f.endDayOffset.value)]]){
   const scope=candidateRepeatScope({...range,time,dayOffset,zone:f.zone.value});
   // A single hint describes one real repeated date; do not imply one offset pair fits several dates.
   const instants=scope&&!scope.includes(';')?scope.split(',').map(Number):null;
   repeatOffsetNote(field,instants,f.zone.value);
  }
  let readyInstants=null;
  if(f.readyFrom.value&&f.readyTime.value)try{readyInstants=utcOptions(f.readyFrom.value,f.readyTime.value,f.zone.value);}catch{}
  repeatOffsetNote(f.readyFold,readyInstants,f.zone.value);
 }
 function open(focusName=null,readyIssue=null){
  if(dialog.open)return;
  saved=fields.map(value);
  refreshOccurrenceOffsets();
  const focused=focusName?dateReviewForm.elements[focusName]:null;
  if(focused)revealField(focused);
  dialog.showModal();
  if(readyIssue)showReadyError(readyIssue);else (focused??firstDisclosure).focus();
 }
 trigger.addEventListener('click',()=>open());
 cancel.addEventListener('click',()=>close(false));
 dialog.addEventListener('cancel',event=>{event.preventDefault();close(false);});
 dialog.addEventListener('close',()=>{if(!dialog.open)close(false);});
 for(const type of ['input','change'])dialog.addEventListener(type,event=>{
  clear();if(['windowEnd','endDayOffset','readyFrom','readyTime'].includes(event.target.name))refreshOccurrenceOffsets();event.stopPropagation();
 });
 apply.addEventListener('click',()=>{
  const invalid=fields.find(field=>!field.validity.valid);
  if(invalid){
   for(let p=invalid.parentElement;p&&p!==body;p=p.parentElement)if(p.tagName==='DETAILS')p.open=true;
   invalid.reportValidity();return;
  }
  const changed=saved&&fields.some((field,i)=>value(field)!==saved[i]);
  const f=dateReviewForm.elements;
  if(!changed||!f.start.value||!f.end.value){close(true);return;}
  let review;
  try{review=readDateReviewResult();}
  catch(error){
   const message=error.message,issue=dateReadyClockIssue(error.message);
   if(issue){showReadyError(issue);return;}
   const key=message.includes('minimum duration')?'minimum':message.includes('second time zone')?'second':
    message.includes('window that ends the next day')?'overnight':message.includes('last date cannot be before')?'order':
    /end time|end window/u.test(message)?'end':'check';
   clear();inlineError=dateFinishOrderError(message)?dateWindowText('p',l=>dateFinishOrderCopy[l].message,'chart-settings-error'):text('p',key,'chart-settings-error');inlineError.setAttribute('role','alert');
   body.prepend(inlineError);inlineError.tabIndex=-1;inlineError.focus();return;
  }
  close(true);paintDateReviewResult(review);
 });
 return {open};
}


// The calendar landing page keeps the natal grid next to the current four
// periods. Dedicated analysis routes still mount their original controls.
const calendarBasicFields=new Set(['stem','branch','stem-role','principal-role','hidden']);
let calendarLayout;
const calendarLayoutCopy={
 en:{heading:'Natal chart',principalRole:'Principal Qi Ten God',caption:'Only confirmed birth signs are shown.',now:'Current periods',names:['Daeun','Annual','Monthly','Daily'],nowText:(z,d)=>d+' · '+z,sequence:n=>'Cycle '+n,dayRollover:d=>'The 23:00 rule uses the day pillar for '+d+'.',showRows:'Show stages, voids, and markers',hideRows:'Hide supplementary rows',details:'See how these periods were calculated',groups:['Birth time, solar terms, and chart details','Interactions and markers','Period details'],unknown:'Not determined',reasons:{'direction-not-selected':'Select sex or set the direction.','birth-time-required':'An exact birth time is needed.','birth-month-unresolved':'The birth Month Pillar is unresolved.','before-birth':'The observation is before birth.','before-first':'The first cycle has not started.','after-coverage':'Beyond the available cycles.','outside-supported-range':'Outside the supported dates.'}},
 ko:{heading:'사주 원국',principalRole:'본기 십성',caption:'확인된 원국 정보만 표시합니다.',now:'현재 운세',names:['대운','세운','월운','일운'],nowText:(z,d)=>d+' · '+z+' 기준',sequence:n=>n+'번째 대운',dayRollover:d=>'23시부터 '+d+'의 일진을 적용합니다.',showRows:'12운성·공망·신살 더 보기',hideRows:'추가 항목 접기',details:'운세 계산 근거 보기',groups:['출생 시각·절기·원국 세부 정보','합충 관계·공망·신살','운세 계산 근거'],unknown:'미확정',reasons:{'direction-not-selected':'성별 또는 순행·역행을 선택하세요.','birth-time-required':'출생 시각이 있어야 확인할 수 있습니다.','birth-month-unresolved':'월주를 확정할 수 없습니다.','before-birth':'출생 전입니다.','before-first':'첫 대운이 시작되지 않았습니다.','after-coverage':'표시할 수 있는 대운 범위를 벗어났습니다.','outside-supported-range':'계산할 수 있는 날짜 범위를 벗어났습니다.'}},
 ja:{heading:'命式',principalRole:'本気の通変星',caption:'確認できた命式だけを表示します。',now:'現在の運勢',names:['大運','年運','月運','日運'],nowText:(z,d)=>d+' · '+z+' の現地時刻',sequence:n=>'第'+n+'大運',dayRollover:d=>'23時から'+d+'の日柱で計算します。',showRows:'十二運・空亡・神殺を見る',hideRows:'補足項目を閉じる',details:'運の計算根拠を見る',groups:['出生時刻・節入り・命式の詳細','合冲の関係・空亡・神殺','運の計算根拠'],unknown:'未確定',reasons:{'direction-not-selected':'性別または順行・逆行を選んでください。','birth-time-required':'出生時刻が必要です。','birth-month-unresolved':'月柱を確定できません。','before-birth':'出生前です。','before-first':'最初の大運はまだ始まっていません。','after-coverage':'表示できる大運の範囲外です。','outside-supported-range':'計算対象の日付の範囲外です。'}},
};
const currentPeriodGuides={
 daeun:'daeun.html#modeled-calendar-span',
 seun:'seun.html#boundary',
 wolun:'wolun.html#interval',
 ilun:'ilun.html#time',
};
const calendarLabels=new WeakMap();
function calendarLabel(tag,format,cls){
 const element=node(tag,null,cls);element.translate=false;element.dataset.calendarLabel='';
 const paint=()=>{const lang=relationshipScaleLocale(document.documentElement.lang);element.lang=lang;element.textContent=format(calendarLayoutCopy[lang],lang);};
 calendarLabels.set(element,paint);paint();return element;
}
function setupCalendarLayout(){
 if(toolView!=='calendar')return;
 const result=get('natal-basic-panel').parentElement;
 const autoCopy={
  en:['Blank uses the current solar year.','Blank uses the current solar month.','Blank uses the day pillar at lookup time. Enter a date to compare another day.','Current solar month'],
  ko:['비워 두면 현재 세운을 표시합니다.','비워 두면 현재 월운을 표시합니다.','비워 두면 조회 시각의 일운을 표시합니다. 다른 날을 보려면 날짜를 입력하세요.','현재 절기월'],
  ja:['空欄の場合は現在の年運を表示します。','空欄の場合は現在の月運を表示します。','空欄の場合は照会時点の日運を表示します。別の日を見るには日付を入力してください。','現在の節月'],
 };
 for(const [index,id] of ['seun-options','wolun-options','ilun-options'].entries()){
  get(id).querySelector('small')?.replaceWith(dateWindowText('small',l=>autoCopy[l][index]));
 }
 const autoMonth=dateWindowText('option',l=>autoCopy[l][3]);autoMonth.value='';autoMonth.defaultSelected=true;
 const monthInput=form.elements.wolunOrdinal;
 monthInput.querySelector('option[value=""]').replaceWith(autoMonth);
 monthInput.value='';
 result.classList.add('calendar-room');
 const resultHead=result.querySelector('.result-head');
 resultHead.querySelector('h2').remove();
 const theoryLinks=[...resultHead.querySelectorAll(':scope > a')];
 const grid=node('div',null,'calendar-overview');
 grid.hidden=true;grid.id='calendar-overview';
 const originalPanel=get('natal-basic-panel');
 const natal=node('section',null,'calendar-natal-overview calendar-trace');
 natal.id=originalPanel.id;natal.hidden=true;
 const natalHeading=calendarLabel('h2',t=>t.heading);natalHeading.id='calendar-natal-heading';
 natal.setAttribute('aria-labelledby',natalHeading.id);
 const distribution=get('distribution');
 const distributionTitle=dateWindowText('h3',l=>({en:'Chart basics',ko:'원국 기본 정보',ja:'命式の基本情報'})[l]);
 distributionTitle.id='distribution-title';
 const distributionNote=distribution.querySelector(':scope > p');
 distributionNote.id='calendar-tally-note';distributionNote.hidden=true;
 const legend=dateWindowText('button',l=>({en:'What is counted?',ko:'집계 기준',ja:'集計の範囲'})[l],'theory-link');
 legend.type='button';legend.setAttribute('aria-controls',distributionNote.id);legend.setAttribute('aria-expanded','false');
 legend.addEventListener('click',()=>{distributionNote.hidden=!distributionNote.hidden;legend.setAttribute('aria-expanded',String(!distributionNote.hidden));});
 const distributionHead=node('div',null,'calendar-tally-head');
 get('distribution-title').replaceWith(distributionHead);distributionHead.append(distributionTitle,legend);
 const polarityReference=distribution.querySelector('a[href^="yin-yang.html"]');
 const natalActions=node('div');natalActions.id='calendar-natal-actions';
 natal.append(natalHeading,get('lunar-conversion'),get('natal-basic-summary'),distribution,natalActions);
 originalPanel.remove();
 const now=node('aside',null,'calendar-fortune-column');now.id='calendar-current-periods';
 const daily=get('daily-calendar-layer');daily.classList.add('calendar-daily-panel');
 const dailyHeading=calendarLabel('h2',t=>t.names[3]);dailyHeading.id='daily-calendar-title';get('daily-calendar-title').replaceWith(dailyHeading);
 const values={},drawers={},sources={},strips={};
 const periodSettings=makeFortuneTableSettings();
 for(const [i,key] of ['daeun','seun','wolun','ilun'].entries()){
  const panel=key==='ilun'?daily:node('section',null,'calendar-fortune-panel');
  panel.dataset.fortunePanel=key;
  const heading=key==='ilun'?dailyHeading:calendarLabel('h2',t=>t.names[i]);
  if(key!=='ilun'){heading.id='calendar-'+key+'-heading';panel.setAttribute('aria-labelledby',heading.id);panel.append(heading);}
  const selected=node('div',null,'calendar-fortune-selected'),strip=node('div',null,'calendar-fortune-strip');
  const guide=dateWindowText('a',l=>({ko:'해설',ja:'解説',en:'Guide'})[l],'theory-link calendar-fortune-guide');
  guide.href=currentPeriodGuides[key];
  const rail=node('div',null,'calendar-fortune-rail');rail.hidden=true;
  {
   const step=(direction)=>{
    const button=node('button',null,'calendar-fortune-scroll');
    button.type='button';
    const chevron=node('span',direction<0?'‹':'›');chevron.setAttribute('aria-hidden','true');
    button.append(chevron,dateWindowText('span',l=>direction<0?({en:'Earlier choices',ko:'이전 항목',ja:'前の候補'})[l]:
     ({en:'Later choices',ko:'다음 항목',ja:'次の候補'})[l],'calendar-visually-hidden'));
    button.addEventListener('click',()=>strip.scrollBy({left:direction*strip.clientWidth*.75}));
    return button;
   };
   rail.append(step(-1),strip,step(1));heading.after(selected,rail);
  }
  if(key==='daeun')rail.after(periodSettings);
  if(key==='ilun'){
   const calendar=node('details',null,'calendar-fortune-drawer calendar-month-view');
   calendar.append(fortuneWords('summary',['Calendar view','달력으로 보기','カレンダー表示']),get('daily-calendar-grid'),get('daily-calendar-detail'));
   panel.append(calendar);
  }
  heading.parentElement.classList.add('calendar-fortune-shell');
  const header=node('header',null,'calendar-fortune-header');panel.prepend(header);header.append(heading,guide);
  const drawer=node('details',null,'calendar-fortune-drawer');drawer.id='calendar-'+key+'-details';
  drawer.append(dateWindowText('summary',l=>({ko:'계산 근거',ja:'計算根拠',en:'Calculation details'})[l]),get(key+'-layer'));
  panel.append(drawer);
  if(i!==3)now.append(panel);
  values[key]=selected;drawers[key]=drawer;sources[key]=panel;strips[key]=strip;
 }
 grid.append(natal,now);
 const status=node('p',null,'calendar-observation-status');status.id='calendar-period-details';status.hidden=true;status.tabIndex=-1;
 status.setAttribute('role','status');
 const natalEvidence=node('details',null,'calendar-trace calendar-supplement');
 natalEvidence.id='calendar-natal-details';natalEvidence.hidden=true;
 natalEvidence.append(dateWindowText('summary',l=>({
  en:'Birth clock and solar terms',ko:'출생 시각·절기 계산',ja:'出生時刻と節気の計算',
 })[l]),get('pillars'),get('birth-clock-trace'),get('calendar-trace'));
 const ruleEvidence=node('section',null,'calendar-compact-natal');
 ruleEvidence.id='calendar-rule-details';ruleEvidence.hidden=true;
 const heading=dateWindowText('h3',l=>({en:'Chart relationships and void branches',ko:'합충·형해파·공망',ja:'命式の干支関係・空亡'})[l]);
 const link=dateWindowText('a',l=>({en:'Guide',ko:'해설',ja:'解説'})[l],'theory-link calendar-fortune-guide');
 link.href='natal-interactions.html';
 const header=node('header',null,'calendar-fortune-header');header.append(heading,link);
 const relations=node('div');relations.id='calendar-compact-relations';
 const voids=node('div');voids.id='calendar-compact-voids';
 ruleEvidence.append(header,relations,voids);
 natal.append(ruleEvidence,natalEvidence);
 const groups=[natalEvidence,ruleEvidence];
 const legacy=node('div');legacy.hidden=true;
 legacy.append(...['hidden-layer','ten-gods-layer','interactions-layer','stages-layer','spirits-layer','void-layer',
  'dohwa-layer','yeokma-layer','cheonmun-layer','day-stem-markers','month-branch-markers','pillar-pair-markers'].map(get));
 result.append(legacy);
 resultHead.after(status,grid,daily);
 calendarLayout={grid,values,groups,drawers,sources,strips,status,dayRows:[],syncDayTable:null,selectObservation:null};
 groups.push(...Object.values(drawers));
 const reveal=hash=>{
  if(!/^#[a-z\d-]+$/iu.test(hash))return;
  const target=get(hash.slice(1));
  if(!target||!groups.some(group=>group.contains(target)))return;
  for(let parent=target;parent&&parent!==result;parent=parent.parentElement){
   if(parent.tagName==='DETAILS'&&!parent.hidden)parent.open=true;
  }
 };
 result.addEventListener('click',event=>{
  const link=event.target.closest('a[href^="#"]');
  if(link)reveal(link.getAttribute('href'));
 });
 window.addEventListener('hashchange',()=>reveal(location.hash));
 calendarLayout.reveal=reveal;
}
document.addEventListener('jeong:site-language',()=>{
 for(const e of document.querySelectorAll('[data-calendar-label]'))calendarLabels.get(e)?.();
});
const currentDaeunOptionsCopy={
 en:{title:'Check possible current Daeun',observationTitle:'Check possible Daeun on this date',directionWithheld:'Daeun not confirmed: the birth-year rule can give different directions.',scope:'These are outcomes for possible birth times to the minute. No time, period or exact starting age is assigned.',
  row:(month,direction)=>'Birth Month Pillar '+month+' · '+direction+': ',none:'No supported birth time could be checked.',failed:'The possible periods could not be checked.',
  optionsGuide:'See how an unknown birth time affects the current period',beforeBirth:'The observation is before birth.',beforeFirst:'The first period has not started.',afterCoverage:'Beyond the modeled periods.'},
 ko:{title:'현재 대운 후보 보기',observationTitle:'이 날짜의 대운 후보 보기',directionWithheld:'대운 미확정: 출생 시각에 따라 순행과 역행이 달라질 수 있습니다.',scope:'가능한 출생 시각을 분 단위로 대조한 결과입니다. 출생 시각이나 현재 대운, 정확한 시작 나이를 확정하지 않습니다.',
  row:(month,direction)=>month+' 월주 · '+direction+': ',none:'대조할 수 있는 출생 시각이 없습니다.',failed:'대운 후보를 계산하지 못했습니다.',
  optionsGuide:'생시를 모를 때 현재 대운을 확인하는 방법',beforeBirth:'출생 전',beforeFirst:'첫 대운 시작 전',afterCoverage:'계산 범위를 벗어남'},
 ja:{title:'現在の大運の候補を見る',observationTitle:'この日時の大運の候補を見る',directionWithheld:'大運は未確定です。出生時刻によって順行・逆行が異なる場合があります。',scope:'出生時刻の候補を分単位で照合した結果です。出生時刻や現在の大運、正確な開始年齢は確定しません。',
  row:(month,direction)=>month+'の月柱・'+direction+'：',none:'照合できる出生時刻がありません。',failed:'大運の候補を計算できませんでした。',
  optionsGuide:'出生時刻が不明な場合の大運の調べ方',beforeBirth:'出生前',beforeFirst:'最初の大運が始まる前',afterCoverage:'計算範囲外'},
};
const currentDaeunWindowCopy={
 en:{title:'See possible dates for this period',labels:{earliest:'Earliest start',latest:'Latest start',only:'One modeled date pair'},to:' to ',
  scope:'Each date pair comes from one possible birth time. The second date marks when the period stops applying. These are limits, not confirmed dates.'},
 ko:{title:'이 대운의 시작·종료일 범위 보기',labels:{earliest:'가장 이른 시작',latest:'가장 늦은 시작',only:'계산된 시작·종료일'},to:' ~ ',
  scope:'한 줄의 시작일과 종료일은 같은 출생 시각을 가정해 계산했습니다. 종료 시각부터는 해당 대운이 적용되지 않습니다. 실제 대운 날짜가 확정된 것은 아닙니다.'},
 ja:{title:'この大運の開始・終了日の範囲を見る',labels:{earliest:'最も早い開始',latest:'最も遅い開始',only:'計算上の開始・終了日'},to:' ～ ',
  scope:'各行の開始日と終了日は、同じ出生時刻を仮定して計算しています。終了時刻以降はその大運に含まれません。実際の日付を確定するものではありません。'},
};
function currentDaeunWindowDetails({earliest,latest},zone){
 const detail=node('details',null,'tg-trace');detail.dataset.currentDaeunWindows='';
 const copy=(tag,fn)=>dateWindowText(tag,l=>fn(currentDaeunWindowCopy[l],l));
 detail.append(copy('summary',t=>t.title));
 const pairs=earliest.startUtc===latest.startUtc?[['only',earliest]]:[['earliest',earliest],['latest',latest]];
 const stamp=(utc,edge)=>{
  const time=copy('time',(_,lang)=>new Intl.DateTimeFormat({en:'en-GB',ko:'ko-KR',ja:'ja-JP'}[lang],{
   timeZone:zone,year:'numeric',month:'short',day:'numeric',hour:'2-digit',minute:'2-digit',hourCycle:'h23',timeZoneName:'shortOffset',
  }).format(new Date(utc)));
  time.dateTime=utc;time.dataset.daeunBoundary=edge;
  return time;
 };
 for(const [kind,{startUtc,endExclusiveUtc}] of pairs){
  const row=node('p');row.dataset.currentDaeunWindowPair=kind;
  row.append(copy('strong',t=>t.labels[kind]+': '),stamp(startUtc,'start'),copy('span',t=>t.to),stamp(endExclusiveUtc,'end'));
  detail.append(row);
 }
 const zoneLabel=copy('p',t=>t.scope);zoneLabel.classList.add('marker-lens');detail.append(zoneLabel);
 return detail;
}
function currentDaeunDisclosure(periods,birth){
 if(birth?.birthTime||!['birth-month-unresolved','birth-time-required'].includes(periods.daeun.status))return null;
 if(!['forward','reverse'].includes(birth?.daeunDirection)&&!['male','female'].includes(birth?.daeunSex))return null;
 return daeunOptionsDisclosure({forObservation:false,zone:periods.zone,load:()=>currentDaeunOptions(birth,periods)});
}
function daeunOptionsDisclosure({forObservation,zone,load}){
 const word=(tag,fn,klass)=>dateWindowText(tag,l=>fn(currentDaeunOptionsCopy[l],l),klass);
 const box=node('details',null,'tg-trace');
 box.dataset[forObservation?'timingDaeunBirthOptions':'currentDaeunOptions']='';
 const content=node('div');
 box.append(word('summary',t=>forObservation?t.observationTitle:t.title),content);
 box.addEventListener('toggle',()=>{
  if(!box.open||content.childElementCount)return;
  const fail=()=>content.append(word('p',t=>t.failed,'marker-lens'));
  try{
   const checked=load();
   if(!checked){fail();return;}
   box.dataset.currentDaeunCoverage=checked.status;
   box.dataset.observationUtc=checked.observationUtc;
   content.append(word('p',t=>t.scope,'marker-lens'));
   if(!checked.options.length){content.append(word('p',t=>t.none,'marker-lens'));return;}
   const list=node('ul');
   const key={'before-birth':'beforeBirth','before-first':'beforeFirst','after-coverage':'afterCoverage'};
   for(const option of checked.options){
    const row=node('li');
    row.append(word('span',(t,l)=>t.row(untimedPillarText(option.month,l),daeunCalendarCopy[l][option.direction])+
     (option.pillar?daeunCalendarCopy[l].option(option.order,untimedPillarText(option.pillar,l)):t[key[option.status]])));
    if(option.windowLimits)row.append(currentDaeunWindowDetails(option.windowLimits,zone));
    row.dataset.currentDaeunOption=option.status;row.dataset.month=option.month;row.dataset.direction=option.direction;
    if(option.pillar)row.dataset.pillar=option.pillar;list.append(row);
   }
   const link=word('a',t=>t.optionsGuide,'theory-link');link.href='daeun.html#unknown-clock-observation';content.append(list,link);
  }catch{fail();}
 });
 return box;
}
const fortuneRowLabels={
 stem:['Heavenly Stem','천간','天干'],branch:['Earthly Branch','지지','地支'],
 stemRole:['Stem Ten God','천간 십성','天干の通変星'],branchRole:['Branch Ten God','지지 십성','地支の通変星'],
 hidden:['Hidden Stems','지장간','蔵干'],stages:['Twelve Stages','12운성','十二運'],
 spirits:['Twelve Branch Markers (Day)','12신살(일지)','十二神殺（日支）'],
 yearSpirits:['Twelve Branch Markers (Year)','12신살(년지)','十二神殺（年支）'],
 markers:['Other markers','기타 신살','その他の神殺'],
};
const fortuneSettings={roles:true,hidden:true,stages:true,spirits:true,yearSpirits:false,markers:true};
try{
 const saved=JSON.parse(localStorage.getItem('jeong.manse.fortune-display')??'null');
 for(const k of Object.keys(fortuneSettings))if(typeof saved?.[k]==='boolean')fortuneSettings[k]=saved[k];
}catch{}
const fortuneWords=(tag,words)=>dateWindowText(tag,l=>words[l==='ko'?1:l==='ja'?2:0]);
const applyFortuneTableSettings=()=>{
 for(const row of document.querySelectorAll('tr[data-fortune-row-group]'))row.hidden=!fortuneSettings[row.dataset.fortuneRowGroup];
};
function makeFortuneTableSettings(){
 const d=node('details',null,'calendar-natal-display calendar-fortune-preferences');
 d.append(fortuneWords('summary',['Period table display','운세 표 표시 설정','運勢表の表示設定']));
 const controls=node('div',null,'calendar-natal-display-choices');
 for(const [k,enabled] of Object.entries(fortuneSettings)){
  const label=node('label'),choice=node('input');choice.type='checkbox';choice.checked=enabled;choice.name='fortune-display-'+k;
  choice.addEventListener('change',()=>{
   fortuneSettings[k]=choice.checked;
   try{localStorage.setItem('jeong.manse.fortune-display',JSON.stringify(fortuneSettings));}catch{}
   applyFortuneTableSettings();
  });
  label.append(choice,dateWindowText('span',l=>natalDisplayText[l][k]));controls.append(label);
 }
 d.append(controls);return d;
}
function fortuneAnchors(model){
 const confirmed=(p,axis)=>model.pillars?.[p]?.[axis]??model.candidateAgreement?.signs?.[p]?.[axis]?.value??null;
 return {dayStem:confirmed('day','stem'),dayBranch:confirmed('day','branch'),
  yearBranch:confirmed('year','branch'),monthBranch:confirmed('month','branch')};
}
function fortuneMarkerLinks(f,cheonbok){
 const box=node('span',null,'calendar-fortune-marker-links');
 const sym=f.symbolic, matches=new Map();
 for(const r of [...(sym.dayStem??[]),...(sym.monthBranch??[]),...sym.targetPair]){
  if(r.evidence?.match)matches.set(r.id,r);
 }
 for(const id of ['dohwa','yeokma'])if(sym.movement[id].evidence.reasons.length)matches.set(id,{id});
 if(sym.cheonmun.match)matches.set('cheonmun',{id:'cheonmun'});
 if(sym.hyosin?.match)matches.set('hyosin',{id:'hyosin'});
 if(cheonbok?.match)matches.set('cheonbok',{id:'cheonbok',label:'Cheonbok'});
 for(const m of matches.values()){
  const label=m.label??m.id.split('-').map(x=>x[0].toUpperCase()+x.slice(1)).join(' ');
  box.append(natalMarkerLink({...m,label}));
 }
 return box.childElementCount?box:node('span','–');
}
function paintFortuneTable(key,strip,options,active,model){
 strip.replaceChildren();
 if(strip.parentElement)strip.parentElement.hidden=!options.length;
 if(!options.length)return;
 const anchors=fortuneAnchors(model);
 const rows=options.map(x=>({...x,fields:x.fields??periodPillarFields(x.pillar,anchors),
  cheonbok:x.cheonbok??(anchors.dayStem?cheonbokFor(anchors.dayStem,x.pillar.branch):null)}));
 const table=node('table',null,'calendar-fortune-table');table.dataset.fortuneTable=key;
 const top=node('tr'), head=node('thead'),body=node('tbody');
 const corner=calendarLabel('th',t=>t.names[['daeun','seun','wolun','ilun'].indexOf(key)]);corner.scope='col';top.append(corner);
 const selected=(el,id)=>{el.toggleAttribute('data-fortune-active',id===active);return el;};
 const role=r=>{
  if(!r)return node('span','–');
  const a=dateWindowText('a',l=>longSolarRoleName(r,l));a.href='ten-gods.html#'+r.id;return a;
 };
 function sign(s,axis,pillar){
  const a=dateWindowText('a',l=>contextDecadeSign(s,axis,l),'calendar-fortune-sign');
  a.href=(axis==='stem'?'stems.html#stem-':'branches.html#branch-')+s.toLowerCase();
  a.dataset.element=(axis==='stem'?pillar.stemElement:pillar.branchElement).toLowerCase();
  return a;
 }
 for(const x of rows){
  const th=selected(node('th'),x.id);th.scope='col';
  const label=dateWindowText('small',l=>{
   if(key==='daeun')return ({en:'Age '+x.countedAge,ko:x.countedAge+'세',ja:x.countedAge+'歳'})[l];
   if(key==='wolun')return ({en:new Intl.DateTimeFormat('en-GB',{timeZone:'UTC',month:'short'}).format(new Date(Date.UTC(2000,x.civilMonth-1,1))),ko:x.civilMonth+'월',ja:x.civilMonth+'月'})[l];
   if(key==='ilun')return ({en:String(x.day),ko:x.day+'일',ja:x.day+'日'})[l];
   return String(x.id);
  });
  const button=node('button');button.type='button';button.dataset.fortuneChoice=String(x.id);
  button.setAttribute('aria-pressed',String(x.id===active));button.append(label);
  button.addEventListener('click',()=>{
   if(x.id!==active)calendarLayout.selectObservation(x.at,key);
  });
  th.append(button);top.append(th);
 }
 const specs=[
  ['stemRole','roles','ten-gods.html',x=>role(x.fields.stemTenGod)],
  ['stem',null,'stems.html',x=>sign(x.pillar.stem,'stem',x.pillar)],
  ['branch',null,'branches.html',x=>sign(x.pillar.branch,'branch',x.pillar)],
  ['branchRole','roles','ten-gods.html',x=>role(x.fields.principalTenGod)],
  ['hidden','hidden','hidden-stems.html',x=>{
   const stack=node('span',null,'calendar-fortune-hidden-list');
   for(const h of x.fields.hiddenStems){
    const line=node('span'),a=dateWindowText('a',l=>longSolarStemLabel(h.stem,l));
    a.href='hidden-stems.html#hidden-'+x.pillar.branch.toLowerCase();
    line.append(a,' ',role(h.tenGod));stack.append(line);
   }
   return stack;
  }],
  ['stages','stages','twelve-stages.html',x=>x.fields.stages?.fireEarth?natalSummaryTerm(x.fields.stages.fireEarth,'stage'):node('span','–')],
  ['spirits','spirits','twelve-spirits.html',x=>x.fields.branchMarkers.day?natalSummaryTerm(x.fields.branchMarkers.day,'spirit'):node('span','–')],
  ['yearSpirits','yearSpirits','twelve-spirits.html#two-anchors',x=>x.fields.branchMarkers.year?natalSummaryTerm(x.fields.branchMarkers.year,'spirit'):node('span','–')],
  ['markers','markers','theory.html',x=>fortuneMarkerLinks(x.fields,x.cheonbok)],
 ];
 for(const [k,group,href,cellValue] of specs){
  const row=node('tr'),title=node('th'),a=fortuneWords('a',fortuneRowLabels[k]);
  row.dataset.fortuneRow=k;
  if(group){row.dataset.fortuneRowGroup=group;row.hidden=!fortuneSettings[group];}
  title.scope='row';a.href=href;title.append(a);row.append(title);
  for(const x of rows){
   const cell=selected(node('td'),x.id);cell.dataset.fortuneCell=String(x.id);cell.append(cellValue(x));row.append(cell);
  }
  body.append(row);
 }
 head.append(top);table.append(head,body);strip.append(table);
 const scrollTo=top.querySelector('[aria-pressed="true"]')?.parentElement;
 if(scrollTo)requestAnimationFrame(()=>{strip.scrollLeft=Math.max(0,scrollTo.offsetLeft-strip.clientWidth*.45);});
}

function calendarFortuneChoices(snapshot,reading){
 const opts={daeun:[],seun:[],wolun:[]};
 const ageTrack=reading.daeun?.periods??[],bornAt=Date.parse(reading.birthClock?.utc);
 const windowFor=(row,index)=>modeledDaeunCalendarWindow({
  status:'active',order:row.order,startAgeYears:row.startsAtAgeYears,
  endAgeYearsExclusive:ageTrack[index+1]?.startsAtAgeYears??row.startsAtAgeYears+10,
 },bornAt);
 if(Number.isFinite(bornAt))for(const [index,row] of ageTrack.entries()){
  if(!Number.isFinite(row.startsAtAgeYears))continue;
  const window=windowFor(row,index),at=Date.parse(window?.startUtc);
  if(Number.isFinite(at)&&civilDateAt(at,snapshot.zone)<='2099-12-31'){
   opts.daeun.push({id:row.order,at,pillar:row.pillar,fields:row.fields,cheonbok:row.cheonbok,countedAge:daeunStartingAgeView({firstAgeYears:row.startsAtAgeYears}).countedAge});
  }
 }
 const annual=snapshot.seun;
 if(annual.status==='current'){
  const window=snapshot.daeun;
  const a=window.startUtc?solarTimingAtInstant(Date.parse(window.startUtc)).seun?.year:null;
  const b=window.endExclusiveUtc?solarTimingAtInstant(Date.parse(window.endExclusiveUtc)-1).seun?.year:null;
  const [first,last]=a&&b?[a,b]:[Math.max(1901,annual.year-2),Math.min(2099,annual.year+2)];
  for(let year=first;year<=last;year++){
   const solar=solarTimingAtInstant(Date.UTC(year,6,1)).seun;
   if(!solar)continue;
   const at=Math.max(Date.parse(solar.startUtc),window.startUtc?Date.parse(window.startUtc):-Infinity);
   opts.seun.push({id:year,at,pillar:solar.pillar});
  }
  for(const month of solarMonthSequenceFor(annual.year)){
   const at=Date.parse(month.startUtc);
   const date=civilDateAt(at,snapshot.zone);
   if(date<='2099-12-31')opts.wolun.push({id:month.ordinal,at,pillar:month.pillar,civilMonth:Number(date.slice(5,7))});
  }
 }
 return opts;
}
function showCurrentCalendar(periods,birth,reading){
 if(!calendarLayout||!periods)return;
 const {grid,values,groups,drawers,strips,status}=calendarLayout;
 const exact=periods.observationUtc;
 const clockText=(snapshot,l)=>new Intl.DateTimeFormat({ko:'ko-KR',ja:'ja-JP',en:'en-GB'}[l],{
  timeZone:snapshot.zone,dateStyle:'medium',timeStyle:'short',hourCycle:'h23',
 }).format(new Date(snapshot.observationUtc));
 const paint=(snapshot,model)=>{
  const options=calendarFortuneChoices(snapshot,model);
  status.replaceChildren(dateWindowText('span',l=>{
   const zone=snapshot.zone==='Asia/Seoul'?{en:'Seoul',ko:'서울',ja:'ソウル'}[l]:snapshot.zone;
   const kind=snapshot.observationUtc===exact?{en:'At lookup',ko:'조회 기준',ja:'照会時点'}[l]:{en:'Selected time',ko:'선택 시각',ja:'選択日時'}[l];
   return kind+' · '+clockText(snapshot,l)+' · '+zone;
  }));
  if(snapshot.observationUtc!==exact){
   const reset=dateWindowText('button',l=>({en:'Return to lookup time',ko:'처음 조회한 시각으로',ja:'最初の照会時点に戻る'})[l],'theory-link');
   reset.type='button';reset.addEventListener('click',()=>calendarLayout.selectObservation(Date.parse(exact),'lookup'));
   status.append(reset);
  }
  const selection={daeun:snapshot.daeun.order,seun:snapshot.seun.year,wolun:snapshot.wolun.ordinal};
  for(const [key,value] of Object.entries(values)){
   const item=snapshot[key], strip=strips[key];
   value.replaceChildren();strip.replaceChildren();
   value.dataset.currentPeriod=key;value.dataset.status=item.status;
   delete value.dataset.currentPillar;
   drawers[key].hidden=get(key+'-layer').hidden;
   if(item.pillar){
    value.dataset.currentPillar=item.pillar.pillar;
    if(!options[key]?.some(option=>option.id===selection[key])){
     const sign=calendarLabel('strong',(_,l)=>untimedPillarText(item.pillar.pillar,l));
     value.append(sign);
     if(item.pillar.characters){const han=node('span',item.pillar.characters,'calendar-current-hanja');han.lang='ko-Hani';value.append(han);}
    }
    if(key==='daeun'){
     const age=daeunStartingAgeView(model.daeun);
     if(age?.kind==='exact')value.append(dateWindowText('small',l=>{
      const direction=daeunCalendarCopy[l][item.direction];
      return ({en:'First cycle at counted age '+age.countedAge,ko:'대운수 '+age.countedAge+' (한국식 나이)',ja:'大運開始の数え年 '+age.countedAge})[l]+' · '+direction;
     }));
    }
    if(key==='seun')value.append(dateWindowText('small',l=>{
     const fmt=new Intl.DateTimeFormat({en:'en-GB',ko:'ko-KR',ja:'ja-JP'}[l],{timeZone:snapshot.zone,dateStyle:'medium'});
     return fmt.format(new Date(item.startUtc))+' ~ '+fmt.format(new Date(item.endExclusiveUtc));
    }));
    if(key==='wolun'){
     const selected=solarMonthSequenceFor(item.cycleYear).find(row=>row.ordinal===item.ordinal);
     if(selected)value.append(dateWindowText('small',l=>solarTermDisplayName(selected.startTerm,l)+' → '+solarTermDisplayName(selected.endTerm,l)));
    }
    if(key==='ilun'){
     const clock=dateWindowText('time',l=>clockText(snapshot,l));clock.dateTime=snapshot.observationUtc;value.append(clock);
     if(item.pillarDate!==item.date){
      const note=calendarLabel('small',(t,l)=>t.dayRollover(new Intl.DateTimeFormat({en:'en-GB',ko:'ko-KR',ja:'ja-JP'}[l],{
       timeZone:'UTC',dateStyle:'long',
      }).format(new Date(item.pillarDate+'T00:00:00Z'))),'calendar-current-day-basis');
      note.dataset.pillarDate=item.pillarDate;value.append(note);
     }
    }
   }else{
    value.append(calendarLabel('strong',t=>t.unknown,'calendar-current-unknown'));
    if(calendarLayoutCopy.en.reasons[item.status])value.append(calendarLabel('small',t=>t.reasons[item.status]));
   }
   if(key==='daeun'){
    const candidates=currentDaeunDisclosure(snapshot,birth);
    if(candidates)value.append(candidates);
   }
   if(key==='ilun'){
    calendarLayout.syncDayTable=()=>{
     const rows=calendarLayout.dayRows.filter(d=>d.status==='computed').map(d=>({
      id:d.date,at:Date.parse(d.observationUtc),pillar:d.date===item.date?item.pillar??d.pillar:d.pillar,day:d.day,
     }));
     paintFortuneTable(key,strip,rows,item.date,model);
    };
    calendarLayout.syncDayTable();
   }else paintFortuneTable(key,strip,options[key],selection[key],model);
  }
 };
 calendarLayout.selectObservation=(at,which)=>{
  try{
   const candidate=chart({...birth,seunYear:'',wolunYear:'',wolunOrdinal:'',ilunDate:'',ilunTime:'',ilunFold:''},{currentInstant:at});
   const snapshot=currentCalendarPeriods(candidate,at);
   resetSeunResult();resetWolunResult();resetIlunResult();
   renderSeun(candidate.seun,birth.zone,birth,candidate.wolun);
   renderWolun(candidate.wolun,birth.zone);
   renderIlun(candidate.ilun,birth);
   const daeun=get('daeun-layer');
   const choice=daeun.querySelector('[data-daeun-detail-choice]');
   if(choice){choice.value=String(snapshot.daeun.order??'');choice.dispatchEvent(new Event('change'));}
   for(const card of daeun.querySelectorAll('[data-daeun-order]')){
    const active=card.dataset.daeunOrder===String(snapshot.daeun.order);
    card.toggleAttribute('data-current-daeun',active);card.hidden=!active;
   }
   dailyMonth.value=snapshot.clock.date.slice(0,7);dailySelectedDate=snapshot.clock.date;dailyDetailRequested=which==='ilun';
   showDailyCalendar();
   paint(snapshot,candidate);
   // The lookup reset button disappears after a successful return. Keep
   // keyboard focus at the restored reading rather than on the document.
   if(which==='lookup')status.focus({preventScroll:true});
   else strips[which]?.querySelector('[aria-pressed="true"]')?.focus({preventScroll:true});
  }catch{
   status.append(dateWindowText('span',l=>({en:'That date could not be opened.',ko:'해당 날짜를 조회할 수 없습니다.',ja:'選択した日時を照会できません。'})[l]));
  }
 };
 grid.hidden=false;status.hidden=false;for(const group of groups)group.hidden=false;
 syncCalendarTopics();
 const explicit=String(birth.ilunDate??'').trim()?reading.ilun?.observationUtc:
  birth.wolunYear?reading.wolun?.startUtc:birth.seunYear?reading.seun?.startUtc:null;
 const at=Date.parse(explicit);
 if(Number.isFinite(at)&&at!==Date.parse(exact))calendarLayout.selectObservation(at,'');
 else paint(periods,reading);
 calendarLayout.reveal(location.hash);
}
setupCalendarLayout();

const analysisTools=get('analysis-tools');
const analysisTargets=new Map([
 ['#layered-timing-panel',analysisPanel],['#relationship-panel',relationshipPanel],['#date-review-panel',dateReviewPanel],
]);
function selectTimingDaeunReference(direction,order){
 if(analysisPanel.hidden)return;
 const fields=analysisForm.elements;
 fields.direction.value=direction;
 fields.order.value=String(order);
 analysisForm.dispatchEvent(new Event('input',{bubbles:true}));
 resetTimingAnalysis();
 analysisStatus.textContent='Daeun reference '+order+' ('+direction+') selected. Choose the date to compare.';
 const hash='#layered-timing-panel';
 if(location.hash!==hash)history.pushState(null,'',hash);
 expandAnalysisTarget(hash,{focus:true,scroll:true});
}
function expandAnalysisTarget(hash,{focus=false,scroll=false}={}){
 const target=analysisTargets.get(hash);
 if(!target||target.hidden)return;
 target.open=true;
 if(focus)target.querySelector('summary').focus({preventScroll:true});
 if(scroll)target.scrollIntoView({block:'start'});
}
function followAnalysisLink(event){
 const href=event.target.closest('a')?.getAttribute('href');
 if(!analysisTargets.has(href)||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||event.button!==0)return;
 event.preventDefault();
 if(location.hash!==href)history.pushState(null,'',href);
 expandAnalysisTarget(href,{focus:true,scroll:true});
}
analysisTools.addEventListener('click',followAnalysisLink);
const movedCalculatorSections=new Map([
 ['#relationship-panel','relationship.html#relationship-panel'],
 ['#date-review-panel','date-selection.html#date-review-panel'],
 ['#layered-timing-panel','timing.html#layered-timing-panel'],
 ['#ilun-endpoint-study','timing.html#ilun-endpoint-study'],
 ['#ilun-activation','timing.html#ilun-activation'],
]);
function forwardOldCalculatorLink(){
 const moved=toolView==='calendar'&&movedCalculatorSections.get(location.hash);
 if(!moved)return false;
 location.replace(new URL(moved,location.href));
 return true;
}
window.addEventListener('hashchange',()=>{
 if(!forwardOldCalculatorLink())expandAnalysisTarget(location.hash,{scroll:true});
});

function prepareBirthCalculation(){
 const input=Object.fromEntries(new FormData(form));
 Object.assign(input,normalizeBirthFields(get('birth-date').value,get('birth-time').value));
 Object.assign(input,resolveBirthClockConvention({...input,recorded:input.recordedBirthClock==='on'}));
 const conversion=input.calendarInput==='korean-lunar'
  ?koreanLunarToGregorian(input.birthDate,{leap:get('birth-lunar-leap').checked}):null;
 const chartInput={...input,birthDate:conversion?.gregorian??input.birthDate};
 const compareDaeunOnly=input.daeunDirection==='compare';
 if(compareDaeunOnly){chartInput.daeunDirection='';chartInput.daeunSex='';}
 const currentInstant=toolView==='calendar'?Date.now():null;
 const result=chart(chartInput,{currentInstant});
 return {input,conversion,chartInput,compareDaeunOnly,currentInstant,result};
}
function validateDedicatedBirthDraft(){
 const date=get('birth-date'),time=get('birth-time'),lunar=get('birth-calendar').value==='korean-lunar';
 const reject=(field,kind)=>{
  const copy={
   date:{en:'Enter a valid birth date.',ko:'생년월일을 확인해 주세요.',ja:'生年月日を確認してください。'},
   time:{en:'Check the birth time, or leave it blank if unknown.',ko:'출생 시각을 확인해 주세요. 모르면 비워 두세요.',ja:'出生時刻を確認してください。不明な場合は空欄にしてください。'},
   lunar:{en:'Check the lunar birth date and leap-month setting.',ko:'음력 생년월일과 윤달 설정을 확인해 주세요.',ja:'旧暦の生年月日と閏月の設定を確認してください。'},
   clock:{en:'Check the birth time and the selected clock settings.',ko:'출생 시각과 출생 설정을 확인해 주세요.',ja:'出生時刻と時刻設定を確認してください。'},
  };
  const alert=dateWindowText('span',l=>copy[kind][l]);alert.setAttribute('role','alert');
  get('calc-status').replaceChildren(alert);field.focus({preventScroll:true});return null;
 };
 try{
  const entered=normalizeBirthFields(date.value,'').birthDate;
  if(lunar)koreanLunarToGregorian(entered,{leap:get('birth-lunar-leap').checked});else readCivil(entered);
 }catch{return reject(date,lunar?'lunar':'date');}
 try{
  const parsed=normalizeBirthFields(date.value,time.value).birthTime;
  if(parsed&&!/^(?:[01]\d|2[0-3]):[0-5]\d$/u.test(parsed))return reject(time,'time');
 }catch{return reject(time,'time');}
 try{return prepareBirthCalculation();}catch{return reject(time.disabled?date:time,'clock');}
}
function update({skipBirth=false,prepared=null}={}){
 if(calendarLayout){
  calendarLayout.grid.hidden=true;calendarLayout.status.hidden=true;
  calendarLayout.selectObservation=null;
  for(const value of Object.values(calendarLayout.values))value.replaceChildren();
  for(const strip of Object.values(calendarLayout.strips))strip.replaceChildren();
  for(const group of calendarLayout.groups)group.hidden=true;
  calendarLayout.syncDayTable=null;calendarLayout.dayRows=[];
 }
 analysisTools.hidden=true;
 dateReviewPanel.hidden=true;clearDateReview();
 relationshipPanel.hidden=true;resetRelationship();
 analysisPanel.hidden=true;resetTimingAnalysis();
 const pills=get('pillars'),status=get('calc-status'),distribution=get('distribution');
 const trace=get("calendar-trace"); trace.hidden=true;
 get('birth-clock-trace').hidden=true;get('birth-clock-fields').replaceChildren();
 get('birth-hour-possibilities')?.remove();
 get('korean-untimed-windows')?.remove();
 get('daily-calendar-layer').hidden=true;dailyCalendarContext=null;
 get('natal-basic-panel').hidden=true;get('natal-basic-summary').replaceChildren();
 const lunarTrace=get('lunar-conversion');lunarTrace.hidden=true;lunarTrace.textContent='';
 pills.replaceChildren();if(calendarLayout)pills.hidden=true;distribution.hidden=true;
 get('hidden-layer').hidden=true;get('hidden-pillars').replaceChildren();get('hidden-coverage').hidden=true;
 get('ten-gods-layer').hidden=true;get('ten-gods-pillars').replaceChildren();
 activeSpirits=null;get('spirits-layer').hidden=true;get('spirits-pillars').replaceChildren();get('spirits-coverage').hidden=true;
 activeStages=null;get('stages-layer').hidden=true;get('stages-pillars').replaceChildren();
 get('interactions-layer').hidden=true;get('interaction-results').replaceChildren();
 get('void-layer').hidden=true;get('void-results').replaceChildren();get('void-coverage').hidden=true;
 get('cheonmun-layer').hidden=true;get('cheonmun-results').replaceChildren();
 get('yeokma-layer').hidden=true;get('yeokma-results').replaceChildren();
 get('dohwa-layer').hidden=true;get('dohwa-results').replaceChildren();
 get('day-stem-markers').hidden=true;get('day-stem-marker-results').replaceChildren();get('day-stem-marker-coverage').hidden=true;
 get('pillar-pair-markers').hidden=true;get('pillar-pair-marker-results').replaceChildren();
 get('month-branch-markers').hidden=true;get('month-branch-marker-results').replaceChildren();
 get('daeun-layer').hidden=true;get('daeun-periods').replaceChildren();get('daeun-directions').replaceChildren();
 get('daeun-layer').querySelector(':scope > [data-daeun-starting-age]')?.remove();
 resetSeunResult();resetWolunResult();resetIlunResult();
 if(skipBirth){status.textContent='No birth chart is attached.';return;}
 try{
  const {input,conversion,chartInput,compareDaeunOnly,currentInstant,result}=prepared??prepareBirthCalculation();
  const currentPeriods=currentInstant===null?null:currentCalendarPeriods(result,currentInstant);
  const dates=node('dl',null,'birth-date-pair');
  const lunarLabel=node('dd');
  dates.append(node('dt','Gregorian date'),node('dd',chartInput.birthDate),node('dt','Korean lunar date'),lunarLabel);
  if(calendarLayout){
   dates.append(dateWindowText('dt',l=>({en:'Birth time',ko:'출생 시각',ja:'出生時刻'})[l]),
    dateWindowText('dd',l=>chartInput.birthTime||({en:'Unknown',ko:'모름',ja:'不明'})[l]));
  }
  try{
   const datePair=conversion??gregorianToKoreanLunar(chartInput.birthDate);
   if(datePair.lunar){
    const lunar=datePair.lunar;
    const iso=[String(lunar.year),String(lunar.month).padStart(2,'0'),String(lunar.day).padStart(2,'0')].join('-');
    lunarLabel.textContent=iso+(lunar.leap?' (leap month)':'');
   }else lunarLabel.textContent='Not available outside lunar years 1901–2050.';
  }catch{
   lunarLabel.textContent='Korean lunar conversion unavailable in this browser.';
  }
  lunarTrace.replaceChildren(dates);
  if(calendarLayout){
   const birthMinute=renderBirthSolarMinuteNote(result.birthClock);
   if(birthMinute)lunarTrace.append(birthMinute);
  }
  lunarTrace.hidden=false;
  renderBirthClock(result.birthClock);
  renderBirthHourPossibilities(chartInput);
  if(calendarLayout){get('calendar-compact-relations').replaceChildren();get('calendar-compact-voids').replaceChildren();}
  renderNatalBasics(result);
  const natalDayStem=result.pillars?.day?.stem??result.candidateAgreement?.signs.day.stem.value??null;
  dailyCalendarContext={zone:result.zone,dayRule:result.dayRule,natalDayStem,chartInput,daeun:result.daeun};
  analysisPanel.hidden=toolView!=='timing';
  get('relationship-chart-a').textContent='Chart A: '+chartInput.birthDate+' in '+result.zone+' (last calculated).';
  relationshipPanel.hidden=toolView!=='relationship';
  setInheritedCandidateZone(result.zone);
  dateReviewPanel.hidden=toolView!=='date-selection';
  if(currentPeriods){
   const selected=result.ilun?.date??currentPeriods.clock.date;
   dailyBirthDate=chartInput.birthDate;
   dailyMonth.value=selected.slice(0,7);
   dailySelectedDate=selected;dailyDetailRequested=false;
  }else if(dailyBirthDate!==chartInput.birthDate||!dailyMonth.value){
   dailyBirthDate=chartInput.birthDate;dailyMonth.value=chartInput.birthDate.slice(0,7);dailySelectedDate=null;
  }
  showDailyCalendar();get('daily-calendar-layer').hidden=false;
  get('birth-date').value=input.birthDate;
  get('birth-time').value=input.birthTime;
  if(toolView==='calendar')calendarExample?.applied();
  if(toolView==='date-selection')dateAppliedBirthFields=dedicatedBirthValues();
  if(toolView==='timing'){
   timingAppliedBirthFields=dedicatedBirthValues();timingBirthDraft=false;paintTimingBirthDraft();
  }
  status.textContent=calendarLayout&&result.birthClock.status==='resolved'||toolView==='relationship'?'':result.note;
  if(!result.pillars){
   const day=result.candidateAgreement?.signs.day;
   const dayReference=day?.stem.status==='confirmed'&&day?.branch.status==='confirmed'
    ?dayCycleLink(day.stem.value,day.branch.value):null;
   if(dayReference){
    const confirmed=node('p',null,'pillar-refs');
    const reading=day.stem.value+' '+day.branch.value;
    confirmed.append(dateWindowText('span',l=>{
     const value=untimedPillarText(reading,l);
     return l==='ko'?'확정된 일주: '+value:l==='ja'?'確定した日柱：'+value:'Confirmed Day Pillar: '+value+'.';
    }),dayReference);
    pills.append(confirmed);
   }
   const list=node('ul',null,'alternatives');
   for(const p of result.alternatives)list.append(dateWindowText('li',l=>{
    const [year,month,day]=[p.year,p.month,p.day].map(value=>untimedPillarText(value,l));
    return l==='ko'?'년주 '+year+' · 월주 '+month+' · 일주 '+day:l==='ja'?'年柱 '+year+' · 月柱 '+month+' · 日柱 '+day:'Year '+year+' · Month '+month+' · Day '+day;
   }));
   if(!calendarLayout||list.childElementCount||pills.childElementCount){pills.append(list);pills.hidden=false;}
   if(result.unknownClock?.hasAlternatives)pills.append(unknownClockDetails(result.unknownClock,result.zone));if(result.confirmedNatalInteractions)renderInteractions(result.confirmedNatalInteractions);if(result.confirmedHiddenStems)renderHidden(result.confirmedHiddenStems,result.dayStemRoots,result.hiddenStemVisibility,chartInput);if(result.confirmedTenGods)renderTenGods(result.confirmedTenGods);activeSpirits=result.confirmedBranchMarkers;renderSpirits();activeStages=result.confirmedTwelveStages;renderStages();if(result.confirmedVoidBranches)renderVoids(result.confirmedVoidBranches);if(result.dohwa)renderBranchEvidence('dohwa',result.dohwa);if(result.yeokma)renderBranchEvidence('yeokma',result.yeokma);if(result.confirmedDayStemMarkers)renderDayStemMarkers(result.confirmedDayStemMarkers.markers,result.confirmedDayStemMarkers.positionStatus);if(result.confirmedCheonmun)renderCheonmun(result.confirmedCheonmun);if(result.confirmedPillarPairMarkers)renderPillarPairMarkers(result.confirmedPillarPairMarkers.markers,result.confirmedPillarPairMarkers);if(result.confirmedMonthBranchMarkers)renderMonthBranchMarkers(result.confirmedMonthBranchMarkers.markers,result.confirmedMonthBranchMarkers.positionStatus);renderDaeun(result.daeun,result.zone,chartInput,compareDaeunOnly,result.pillars?.year??result.candidateAgreement?.pillars.year,currentPeriods?.daeun.order);renderSeun(result.seun,result.zone,chartInput,currentPeriods?result.wolun:null);renderWolun(result.wolun,result.zone);renderIlun(result.ilun,chartInput);showCurrentCalendar(currentPeriods,chartInput,result);return;
  }
  if(!calendarLayout)pills.replaceChildren(...['hour','day','month','year'].map(key=>card(key,result.pillars[key])));
  const {solarBoundary}=result;
  if(solarBoundary){
   const fmt=new Intl.DateTimeFormat("en-GB",{timeZone:result.zone,day:"numeric",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit",hourCycle:"h23",second:"2-digit",timeZoneName:"shortOffset"});
   const show=utc=>fmt.format(new Date(utc));
   get("trace-detail").textContent=solarBoundary.previous+" ("+show(solarBoundary.previousUtc)+", inclusive) to "+solarBoundary.next+" ("+show(solarBoundary.nextUtc)+", exclusive), local time in "+result.zone+" (shown to the second)"+".";
   trace.hidden=false;
  }
  const summary=result.summary;
  counts('phases',summary.phases);counts('polarity',summary.polarity);
  distribution.hidden=false;
  renderHidden(result.hiddenStems,result.dayStemRoots,result.hiddenStemVisibility,chartInput);
  renderTenGods(result.tenGods);
  activeSpirits=result.twelveSpirits;renderSpirits();
  activeStages=result.twelveStages;renderStages();
  renderInteractions(result.natalInteractions);
  renderVoids(result.voidBranches);
  renderBranchEvidence('dohwa',result.dohwa);
  renderBranchEvidence('yeokma',result.yeokma);
  renderCheonmun(result.cheonmun);
  renderDayStemMarkers(result.dayStemMarkers);
  renderMonthBranchMarkers(result.monthBranchMarkers);
  renderPillarPairMarkers(result.pillarPairMarkers);
  renderDaeun(result.daeun,result.zone,chartInput,compareDaeunOnly,result.pillars?.year??result.candidateAgreement?.pillars.year,currentPeriods?.daeun.order);
  renderSeun(result.seun,result.zone,chartInput,currentPeriods?result.wolun:null);
  renderWolun(result.wolun,result.zone);
  renderIlun(result.ilun,chartInput);
  showCurrentCalendar(currentPeriods,chartInput,result);
 }catch(e){
  status.textContent=e.message||'Chart could not be calculated.';
  if(toolView==='relationship'){
   get('relationship-chart-a').textContent='Chart A could not be calculated. Check the birth details and try again.';
  }
 }
}
const birthTimeUnknown=get('birth-time-unknown');
function syncBirthTimeUnknown(){
 const time=get('birth-time');
 time.disabled=birthTimeUnknown.checked;
 if(birthTimeUnknown.checked)time.value='';
}
birthTimeUnknown.addEventListener('change',syncBirthTimeUnknown);
// Check the recorded birth clock before replacing the last valid result. The
// occurrence selector is in settings, so bring it to the user when needed.
function recordedBirthClockOptions(){
 try{
  const f=form.elements,{birthDate,birthTime}=normalizeBirthFields(get('birth-date').value,get('birth-time').value);
  if(!birthTime||get('birth-time').disabled)return null;
  const date=f.calendarInput.value==='korean-lunar'?koreanLunarToGregorian(birthDate,{leap:get('birth-lunar-leap').checked}).gregorian:birthDate;
  const options=utcOptions(date,birthTime,f.zone.value);
  return {options,zone:f.zone.value};
 }catch{return null;}
}
function recordedBirthClockIssue(){
 const clock=recordedBirthClockOptions();
 if(!clock)return null;
 return clock.options.length===0?'birthGap':clock.options.length>1&&!form.elements.fold.value?'birthRepeat':null;
}
const recordedClockCopies={
 birthGap:{en:'This birth time did not occur in the selected time zone. Check the time on the birth record.',ko:'선택한 시간대에 이 출생 시각은 없었습니다. 출생 기록의 시각을 확인하세요.',ja:'選択した時間帯にこの出生時刻はありません。出生記録の時刻を確認してください。'},
 birthRepeat:{en:'This birth time occurred twice. Select the earlier or later occurrence from the birth record.',ko:'같은 출생 시각이 두 번 있었습니다. 출생 기록에 해당하는 앞선 시각 또는 뒤의 시각을 선택하세요.',ja:'同じ出生時刻が二度ありました。出生記録に合う方を選んでください。'},
};
const recordedTimeField=get('birth-time');
let recordedClockAlert=null,recordedClockDescription=null;
function clearRecordedClockAlert(){
 if(!recordedClockAlert)return;
 recordedClockAlert.remove();recordedClockAlert=null;
 recordedTimeField.removeAttribute('aria-invalid');
 if(recordedClockDescription===null)recordedTimeField.removeAttribute('aria-describedby');
 else recordedTimeField.setAttribute('aria-describedby',recordedClockDescription);
}
for(const type of ['input','change'])form.addEventListener(type,clearRecordedClockAlert);
for(const id of ['birth-date','birth-time','birth-time-zone','birth-calendar','birth-lunar-leap','birth-time-unknown']){
 const field=get(id);
 field.addEventListener(field.type==='text'?'input':'change',()=>{form.elements.fold.value='';});
}

// The settings use the original controls so calculation rules, validation and
// language switches all keep the same input values and form submission path.
function mountChartSettings(){
 const advanced=form.querySelector('.birth-advanced-fields');
 const dialog=node('dialog',null,'chart-settings');
 if(!advanced||typeof dialog.showModal!=='function')return;
 dialog.id='chart-settings';dialog.setAttribute('aria-labelledby','chart-settings-title');
 const paired=toolView==='relationship';
 const timingBirth=toolView==='timing'||toolView==='date-selection';
 const dateBirth=toolView==='date-selection';
 const timingNames={en:'Birth settings',ko:'출생 설정',ja:'出生設定'};
 const relationshipNames={en:'Chart A settings',ko:'사주 A 설정',ja:'命式 A の設定'};
 const copy={
  en:{open:'Settings',title:'Calculation settings',clock:'Birth clock',period:'Period comparison',cancel:'Cancel',apply:'Apply',count:n=>n+' changed'},
  ko:{open:'설정',title:'계산 설정',clock:'출생 시각',period:'운세 조회',cancel:'취소',apply:'적용',count:n=>n+'개 설정'},
  ja:{open:'設定',title:'計算設定',clock:'出生時刻',period:'運勢の表示',cancel:'キャンセル',apply:'適用',count:n=>n+'件を設定'},
 };
 const groups=[['clock',2],['period',Infinity]],details=[...advanced.children];
 const actions=node('div',null,'chart-settings-entry');
 const trigger=node('button',null,'chart-settings-open');trigger.type='button';
 trigger.setAttribute('aria-haspopup','dialog');trigger.setAttribute('aria-controls',dialog.id);
 trigger.append(dateWindowText('span',l=>paired?relationshipNames[l]:timingBirth?timingNames[l]:copy[l].open));
 const fields=[...advanced.querySelectorAll('input,select')];
 const dayBoundary=form.elements.dayRule.closest('label');
 const extra=paired?[get('birth-calendar').closest('label'),get('birth-lunar-options'),dayBoundary]:timingBirth?[dayBoundary]:[];
 if(paired)fields.push(get('birth-calendar'),get('birth-lunar-leap'),form.elements.dayRule);
 if(timingBirth)fields.push(form.elements.dayRule);
 const fieldValue=e=>e.type==='checkbox'?e.checked:e.value;
 function activeCount(){return fields.filter(e=>!e.disabled&&fieldValue(e)&&!(e.name==='calendarInput'&&e.value==='gregorian')).length;}
 const badge=dateWindowText('span',l=>copy[l].count(activeCount()),'chart-settings-count');
 const badgePaint=()=>{badge.hidden=!activeCount();dateWindowTextBindings.get(badge)?.();};
 badgePaint();if(!paired)trigger.append(badge);actions.append(trigger);
 const calculate=form.querySelector(':scope > button[type=submit]');
 if(calculate)actions.append(calculate);
 const header=node('header',null,'chart-settings-header');
 const title=dateWindowText('h2',l=>paired?relationshipNames[l]:timingBirth?timingNames[l]:copy[l].title);title.id='chart-settings-title';header.append(title);
 const contents=node('div',null,'chart-settings-body');
 if(paired)contents.append(...extra,get('birth-setting-notes'));
 if(timingBirth)contents.append(...extra);
 if(dateBirth)contents.append(get('birth-setting-notes'));
 let i=0;
 for(const [key,n] of paired?groups.slice(0,1):groups){
  const box=node('section',null,'chart-settings-group');box.append(dateWindowText('h3',l=>copy[l][key]));
  for(const section of details.slice(i,Math.min(i+n,details.length)))box.append(section);
  i+=n;contents.append(box);
 }
 if(paired){const unused=node('div');unused.hidden=true;unused.append(...details.slice(2));contents.append(unused);}
 const end=node('div',null,'chart-settings-actions');
 const cancel=dateWindowText('button',l=>copy[l].cancel,'chart-settings-cancel');cancel.type='button';
 const apply=dateWindowText('button',l=>copy[l].apply,'chart-settings-apply');apply.type='button';
 end.append(cancel,apply);dialog.append(header,contents,end);advanced.replaceWith(actions,dialog);
 if(paired){
  form.querySelector('.relationship-card-head')?.append(trigger);
  const field=get('birth-date').closest('label');
  const hint=dateWindowText('span',l=>{
   if(get('birth-calendar').value!=='korean-lunar')return '';
   return get('birth-lunar-leap').checked?({en:'Korean lunar date · Leap month',ko:'음력 날짜 · 윤달',ja:'旧暦の日付・閏月'})[l]:({en:'Korean lunar date',ko:'음력 날짜',ja:'旧暦の日付'})[l];
  },'comparison-calendar-hint');
  field.append(hint);
  const paint=()=>{hint.hidden=get('birth-calendar').value!=='korean-lunar';dateWindowTextBindings.get(hint)?.();};
  form.addEventListener('input',paint);
  form.addEventListener('change',paint);
  dialog.addEventListener('input',paint);
  dialog.addEventListener('close',paint);paint();
 }
 let saved=null,errorField=null,errorNode=null,oldDescription=null;
 const dailyClockKey=()=>JSON.stringify([form.elements.ilunDate.value,form.elements.ilunTime.value,form.elements.zone.value]);
 let dailyClock=dailyClockKey();
 function syncDailyClockChoice(){
  const next=dailyClockKey();
  if(next===dailyClock)return;
  dailyClock=next;
  form.elements.ilunFold.value='';
  repeatOffsetNote(form.elements.ilunFold,null,null);
 }
 const errors={
  longitude:{en:'Enter longitude from −180 to 180, in decimal degrees.',ko:'경도를 -180도부터 180도 사이의 숫자로 입력하세요.',ja:'経度は −180〜180 の十進度で入力してください。'},
  year:{en:'Enter a four-digit year from 1901 through 2099.',ko:'연도를 1901년부터 2099년 사이의 네 자리 숫자로 입력하세요.',ja:'年は1901〜2099の4桁で入力してください。'},
  month:{en:'Choose a solar month for this year, or clear the year.',ko:'절기 월을 선택하거나 입력한 연도를 지우세요.',ja:'節月を選ぶか、入力した年を消してください。'},
  date:{en:'Enter a valid date from 1901 through 2099 (YYYY-MM-DD).',ko:'1901년부터 2099년 사이의 날짜를 YYYY-MM-DD로 입력하세요.',ja:'1901〜2099の有効な日付を YYYY-MM-DD 形式で入力してください。'},
  missingDate:{en:'Choose the day before entering its time.',ko:'시각을 지정하기 전에 날짜부터 입력하세요.',ja:'時刻を指定する前に日付を入力してください。'},
  time:{en:'Use a 24-hour clock (HH:MM).',ko:'시각을 24시간제 HH:MM으로 입력하세요.',ja:'時刻を24時間表記の HH:MM で入力してください。'},
  gap:{en:'This time did not occur in the selected time zone. Choose a different time.',ko:'선택한 시간대에서 실제로 없었던 시각입니다. 다른 시각을 입력하세요.',ja:'選択したタイムゾーンではこの時刻は存在しません。別の時刻を指定してください。'},
  repeat:{en:'This time occurred twice. Choose the first or second occurrence.',ko:'같은 시각이 두 번 있었습니다. 앞 시각과 뒤 시각 중 하나를 선택하세요.',ja:'この時刻は二度ありました。最初と二度目のどちらかを選んでください。'},
 };
 const clearError=()=>{
  if(!errorField)return;
  errorField.removeAttribute('aria-invalid');
  if(oldDescription===null)errorField.removeAttribute('aria-describedby');
  else errorField.setAttribute('aria-describedby',oldDescription);
  errorNode.remove();errorField=errorNode=oldDescription=null;
 };
 const invalid=(field,reason)=>{
  clearError();
  errorField=field;oldDescription=field.getAttribute('aria-describedby');
  errorNode=dateWindowText('span',l=>(errors[reason]??recordedClockCopies[reason])[l],'chart-settings-error');
  errorNode.id='chart-settings-error';errorNode.setAttribute('role','alert');
  field.setAttribute('aria-invalid','true');
  field.setAttribute('aria-describedby',[oldDescription,errorNode.id].filter(Boolean).join(' '));
  field.insertAdjacentElement('afterend',errorNode);
  const section=field.closest('details');if(section)section.open=true;
  field.focus();return false;
 };
 const validateDraft=(today=false)=>{
  clearError();
  const f=form.elements,annual=f.seunYear.value,year=f.wolunYear.value,month=f.wolunOrdinal.value;
  const validYear=value=>/^\d{4}$/u.test(value)&&Number(value)>=1901&&Number(value)<=2099;
  try{parseBirthLongitude(f.birthLongitude.value);}catch{return invalid(f.birthLongitude,'longitude');}
  if(annual&&!validYear(annual))return invalid(f.seunYear,'year');
  if((year||month)&&!validYear(year))return invalid(f.wolunYear,'year');
  if(year&&!month)return invalid(f.wolunOrdinal,'month');
  if(recordedBirthClockIssue()==='birthRepeat')return invalid(f.fold,'birthRepeat');
  if(today)return true;
  const date=f.ilunDate.value,time=f.ilunTime.value;
  if(!date&&(time||f.ilunFold.value))return invalid(f.ilunDate,'missingDate');
  if(date)try{readCivil(date);}catch{return invalid(f.ilunDate,'date');}
  if(time&&!/^(?:[01]\d|2[0-3]):[0-5]\d$/u.test(time))return invalid(f.ilunTime,'time');
  if(date){
   const zone=f.zone.value,dayRule=resolveBirthClockConvention({zone,dayRule:f.dayRule.value,recorded:f.recordedBirthClock?.checked}).dayRule;
   try{ilunFor(date,time,zone,dayRule,f.ilunFold.value);}
   catch(error){
    if(error.code==='clock-gap')return invalid(f.ilunTime,'gap');
    if(error.code==='clock-ambiguous'){
     repeatOffsetNote(f.ilunFold,utcOptions(date,time||'12:00',zone),zone);
     return invalid(f.ilunFold,'repeat');
    }
    return invalid(f.ilunDate,'date');
   }
  }
  return true;
 };
 const settle=accept=>{
  if(!saved)return;
  clearError();
  const before=saved;saved=null;
  if(!accept){
   fields.forEach((e,n)=>{if(e.type==='checkbox')e.checked=before[n];else e.value=before[n];});
   if(paired){compareAfterPrimaryFold=false;syncCalendarInput();}
  }
  dailyClock=dailyClockKey();
  badgePaint();
  if(dialog.open)dialog.close();
  trigger.focus({preventScroll:true});
 };
 const show=()=>{if(!dialog.open){
  syncDailyClockChoice();
  saved=fields.map(fieldValue);
  const clock=recordedBirthClockOptions();
  repeatOffsetNote(form.elements.fold,clock?.options,clock?.zone);
  repeatOffsetNote(form.elements.ilunFold,null,null);
  dialog.showModal();
 }};
 trigger.addEventListener('click',show);
 // Draft changes must not invalidate the currently shown analysis.
 for(const event of ['input','change'])dialog.addEventListener(event,e=>{
  if(e.target===errorField)clearError();
  if(paired&&(e.target===get('birth-calendar')||e.target===get('birth-lunar-leap'))){syncCalendarInput();form.elements.fold.value='';}
  if(['ilunDate','ilunTime'].includes(e.target.name)){
   if(errorField===form.elements.ilunFold)clearError();
   syncDailyClockChoice();
  }
  e.stopPropagation();
 });
 bindSettingsSubmit(dialog,form,apply);
 cancel.addEventListener('click',()=>settle(false));
 apply.addEventListener('click',()=>{
  if(!validateDraft())return;
  const resume=paired&&compareAfterPrimaryFold;
  const changed=saved?.some((value,index)=>value!==fieldValue(fields[index]));
  compareAfterPrimaryFold=false;settle(true);
  if(resume){relationshipForm.requestSubmit();return;}
  if(paired){
   if(changed)paintRelationshipDraft();
   return;
  }
  // Confirming unchanged settings must not erase the dedicated reading.
  if(timingBirth&&!changed)return;
  if(form.reportValidity())form.requestSubmit();
 });
 dialog.addEventListener('click',e=>{
  if(!e.target.closest('#use-today-ilun'))return;
  if(!validateDraft(true)){e.preventDefault();e.stopPropagation();return;}
  settle(true);
 },true);
 // The Escape event precedes the scheduled close event. Restore the draft
 // before hiding the dialog, rather than leaving a stale value for a tick.
 dialog.addEventListener('cancel',e=>{e.preventDefault();settle(false);});
 dialog.addEventListener('close',()=>{if(!dialog.open)settle(false);});
 const syncBadge=()=>{syncDailyClockChoice();badgePaint();};
 form.addEventListener('input',syncBadge);
 form.addEventListener('change',syncBadge);
 form.addEventListener('submit',syncBadge);
 return {
  revealBirthFold(){show();invalid(form.elements.fold,'birthRepeat');},
  guardDailyClock(){
   const {ilunDate,ilunTime,ilunFold,zone}=form.elements;
   if(!ilunDate.value)return true;
   let candidates;try{candidates=utcOptions(ilunDate.value,ilunTime.value||'12:00',zone.value);}catch{return true;}
   if(!candidates.length){show();return invalid(ilunTime,'gap');}
   if(candidates.length>1&&!ilunFold.value){
    show();repeatOffsetNote(ilunFold,candidates,zone.value);return invalid(ilunFold,'repeat');
   }
   return true;
  },
 };
}

function syncCalendarInput(){
 const lunar=get('birth-calendar').value==='korean-lunar';
 get('birth-lunar-options').hidden=!lunar;
 get('birth-lunar-leap').disabled=!lunar;
}
function loadWorkedCalendarExample(){
 const example=workedCalendarExample(location.search);
 if(!example)return;
 get('birth-calendar').value=example.calendar;
 get('birth-date').value=example.date;
 get('birth-time').value=example.time;
 if(example.lesson==='month-root-clock-alternatives')birthTimeUnknown.checked=true;
 get('birth-lunar-leap').checked=false;
 form.elements.zone.value='Asia/Seoul';
 form.elements.dayRule.value=example.dayRule??'midnight';
 form.elements.fold.value='';
 form.elements.birthLongitude.value='';
 primaryBirthClock.pick.checked=true;
 const branchStudy=example.lesson==='day-pillar-branch-study';
 const dayStudy=branchStudy||example.lesson==='day-pillar-studies';
 const rootStudy=example.lesson==='month-root-clock-alternatives';
 const cue=node('p',rootStudy?'A March 2024 solar-term date is loaded with birth time left unknown. Open Day-stem roots to compare possible chart evidence.':dayStudy?'Day Pillar study example loaded. You can edit these sample inputs.':'Worked 2027 calendar example loaded. You can edit these sample inputs.','marker-lens');
 cue.id='worked-calendar-example';
 const link=node('a','Return to the comparison','theory-link');
 link.href=rootStudy?'hidden-stems.html#month-root-clock-alternatives':branchStudy?'day-pillar-studies.html#same-stem-different-branch':dayStudy?'day-pillar-studies.html#gap-in-two-months':'seun.html#korean-new-year-2027';
 cue.append(' ',link);
 form.prepend(cue);
 form.addEventListener('input',()=>{cue.hidden=true;},{once:true});
}
get('birth-calendar').addEventListener('change',syncCalendarInput);
function fillSyntheticBirth(date,time,{zone,dayRule}){
 get('birth-date').value=date;
 get('birth-time').value=time;
 form.elements.zone.value=zone;
 form.elements.dayRule.value=dayRule;
 primaryBirthClock.pick.checked=zone==='Asia/Seoul';
}
if(toolView==='calendar')loadWorkedCalendarExample();
const calendarExample=toolView==='calendar'?mountCalendarExampleEntry():null;
function mountCalendarExampleEntry(){
 const birth=get('birth-date'),clock=get('birth-time'),calendar=get('birth-calendar');
 const identity=()=>[birth.value,clock.value,calendar.value].join('|');
 const seed=identity();
 let discarded=false;
 const localized={
  en:{sample:'Example birth chart',entry:'An example is filled in. Use your own birth details to calculate your chart.',start:'Enter my details',ready:'Enter your birth date to start. Leave the time blank if you don’t know it.'},
  ko:{sample:'예시 명식',entry:'예시 출생 정보입니다. 내 사주를 보려면 생년월일을 바꿔 주세요.',start:'내 정보 입력',ready:'생년월일을 입력하세요. 태어난 시각을 모르면 비워 두세요.'},
  ja:{sample:'例の命式',entry:'例の出生情報が入っています。ご自身の命式を見るには、生年月日を変更してください。',start:'自分の情報を入力',ready:'生年月日を入力してください。出生時刻が分からなければ空欄にしてください。'}
 };
 const t=(tag,key,cls)=>dateWindowText(tag,l=>localized[l][key],cls);
 const label=t('span','sample','calendar-example-label');label.id='calendar-example-label';label.hidden=true;
 const title=get('calendar-natal-heading'),head=node('div',null,'calendar-natal-title-row');
 title.replaceWith(head);head.append(title,label);
 const note=node('div',null,'calendar-example-entry');note.id='calendar-example-entry';
 const button=t('button','start');button.type='button';
 note.append(t('p','entry'),button);form.querySelector('.birth-core-fields').before(note);
 const refresh=()=>{note.hidden=discarded||identity()!==seed;};
 form.addEventListener('input',refresh);
 form.addEventListener('change',refresh);
 button.addEventListener('click',()=>{
  if(discarded||identity()!==seed)return;
  // Clear only the example date and time, not the user's chosen location or settings.
  discarded=true;birth.value='';clock.value='';birthTimeUnknown.checked=false;
  syncBirthTimeUnknown();label.hidden=true;refresh();update({skipBirth:true});
  get('calc-status').replaceChildren(t('span','ready'));birth.focus({preventScroll:true});
 });
 return {
  applied(){label.hidden=!dailyCalendarContext?.chartInput||discarded||identity()!==seed;refresh();},
 };
}
if(toolView==='date-selection'){
 const example=workedDateExample(location.search);
 if(example){
  const uncertainBirthDay=example.lesson==='date-comparison-uncertain-birth-day';
  const fixedNatalBranch=example.lesson==='date-fixed-natal-branch';
  const uncertainWindow=example.lesson==='possible-birth-day-window';
  const seoulMinimum=example.lesson==='seoul-clock-minimum';
  const repeatedBoth=seoulMinimum||example.lesson==='repeated-window-choices';
  const scheduleOnly=repeatedBoth||example.lesson==='repeated-start-preview';
  if(example.birthDate)fillSyntheticBirth(example.birthDate,example.birthTime,example);
  if(example.explicitUnknownTime){
   birthTimeUnknown.checked=true;syncBirthTimeUnknown();
  }
  const plan=dateReviewForm.elements;
  const params=new URLSearchParams(location.search);
  dateReviewUsesCurrentRange=params.get('example')==='date-selection-natal-cues'&&params.get('lesson')!=='fixed';
  plan.time.value=example.time;plan.zone.value=example.observationZone??example.zone;
  if(dateReviewUsesCurrentRange)fillCurrentCandidateRange();
  else{plan.start.value=example.start;plan.end.value=example.end;}
  const ruleFamilyExample=example.lesson==='occupied-rule-across-signs';
  const partialWindowExample=example.lesson==='one-unresolved-booking-window';
  const exactShareExample=example.lesson==='exact-time-and-window-share';
  const dualEvidenceShareExample=example.lesson==='same-overlap-different-share';
  const dualEvidenceOffsetsExample=example.lesson==='same-overlap-different-offsets';
  const dualEvidenceTailExample=example.lesson==='dual-evidence-extra-hour';
  const pairedShareExample=example.observationZone&&(example.position==='hour'||example.lesson==='possible-day-window-shares'||partialWindowExample||ruleFamilyExample||exactShareExample||dualEvidenceShareExample||dualEvidenceTailExample);
  if(pairedShareExample){
   plan.windowEnd.value=example.windowEnd;plan.endDayOffset.value=String(example.endDayOffset);
   plan.position.value=example.position;get('date-position-options').open=true;
   dateReviewZoneIsSeparate=true;
  }
  if(scheduleOnly){
   dateScheduleOnlyMode=true;
   plan.windowEnd.value=example.windowEnd;plan.fold.value=example.fold;plan.endFold.value=example.endFold;
   previousCandidateRange=candidateRangeInputs();
   dateReviewZoneIsSeparate=true;
  }
  if(fixedNatalBranch){plan.position.value=example.position;get('date-position-options').open=true;}
  if(uncertainWindow)plan.windowEnd.value=example.windowEnd;
  if(seoulMinimum)plan.minimumMinutes.value=String(example.minimumMinutes);
  const timeOptions=get('date-time-options');if(timeOptions)timeOptions.open=true;
  const cue=node('p',pairedShareExample||fixedNatalBranch?null:uncertainWindow?'Practice birth and evening windows are filled in. Add the birth chart with time unknown, then review the dates and compare the checked rules. ':
   uncertainBirthDay?'Practice birth and dates are filled in, with the birth time explicitly unknown. Add the birth chart, then review the dates and compare the checked rules. ':
   seoulMinimum?'Seoul practice window loaded without a birth chart. Review candidate dates to see which possible interval meets 30 minutes. Neither clock is selected. ':
   repeatedBoth?'Practice clock window loaded without a birth chart. Both clock occurrences are unresolved. Review candidate dates to compare their pairings. ':
   scheduleOnly?'Practice clock window loaded without a birth chart. Select Review candidate dates to compare the two starts. ':
   dateReviewUsesCurrentRange?null:'Practice range and chart loaded. Select Review candidate dates to compare them. ','marker-lens');
  cue.id='worked-date-example';
  if(fixedNatalBranch)cue.append(dateResultText('span',
   'The practice birth chart has no recorded hour. Review the two dates, then compare them using the same possible Hour branch. ',
   '예시 명식에는 출생 시각이 없습니다. 후보일을 조회한 뒤 같은 시지 후보로 두 날짜를 비교해 보세요. ',
   '例の命式には出生時刻がありません。候補日を確認してから、同じ時支の候補で二つの日付を比べてください。 '));
  if(dateReviewUsesCurrentRange)cue.append(dateWindowText('span',l=>({
   en:'Example birth chart loaded. The candidate dates start today in the selected time zone. ',
   ko:'예시 명식을 불러왔습니다. 후보일은 선택한 시간대의 오늘부터 시작합니다. ',
   ja:'例の命式を読み込みました。候補日は指定したタイムゾーンの今日からです。 ',
  })[l]));
  if(dualEvidenceTailExample)cue.append(dateResultText('span',
   'The fictional birth and two New York bookings are loaded. Apply the chart, review the dates and compare the common booking span with the extra hour. ',
   '가상 명식과 뉴욕의 두 일정을 불러왔습니다. 명식을 적용하고 후보일을 조회한 뒤, 두 일정 모두 이어지는 구간과 한 일정에만 있는 추가 한 시간을 비교하세요. ',
   '架空の命式とニューヨークの二つの予定を読み込みました。命式を適用して候補日を確認し、どちらも続く時間帯と片方だけが続く一時間を比べてください。 '));
  else if(dualEvidenceOffsetsExample)cue.append(dateResultText('span',
   'The fictional chart and both Seoul bookings are loaded. Apply the chart, review candidate dates, and compare when both kinds of evidence appear after each booking starts. ',
   '가상 명식과 서울의 두 일정을 불러왔습니다. 명식을 적용하고 후보일을 조회한 뒤, 두 관계가 각 일정의 시작 후 어느 구간에서 겹치는지 비교해 보세요. ',
   '架空の命式とソウルの二つの予定を読み込みました。命式を適用し、候補日を確認して、各予定の開始から数えて二つの関係が重なる時間帯を比べてください。 '));
  else if(dualEvidenceShareExample)cue.append(dateResultText('span',
   'The fictional birth and two overnight New York bookings are loaded. Apply the chart, review the dates and compare how much of each booking contains both kinds of evidence. ',
   '가상 명식과 뉴욕의 두 밤샘 일정을 불러왔습니다. 명식을 적용하고 후보일을 조회한 뒤, 두 관계가 겹치는 시간과 일정에서 차지하는 비율을 비교해 보세요. ',
   '架空の命式とニューヨークの翌日までの予定を二つ読み込みました。命式を適用し、候補日を確認して、二つの関係が重なる時間とその割合を比べます。 '));
  else if(exactShareExample)cue.append(dateResultText('span',
   'The two New York windows are loaded. Add the birth chart, review the dates, and compare elapsed time and window share. ',
   '뉴욕의 두 일정을 불러왔습니다. 명식을 추가하고 후보일을 조회한 뒤 성립 시간과 일정에서 차지하는 비율을 비교하세요. ',
   'ニューヨークの二つの予定を読み込みました。命式を追加して候補日を確認し、成立時間とその割合を比べてください。 '));
  else if(pairedShareExample)cue.append(dateWindowText('span',l=>(ruleFamilyExample?dateRuleFamilyCopy[l].ready:
   pairedDateWindowShareCopy[l][partialWindowExample?'partialReady':'ready'])+' '));
  const lesson=node('a','Return to the date example','theory-link');lesson.href='date-review-guide.html#'+(example.lesson??'natal-comparison');
  cue.append(lesson);dateReviewForm.prepend(cue);
  for(const element of [form,dateReviewForm])element.addEventListener('input',()=>{cue.hidden=true;},{once:true});
 }
}
if(toolView==='relationship'){
 const example=workedRelationshipExample(location.search);
 if(example){
  fillSyntheticBirth(example.aDate,example.aTime??example.time,example);
  const samePositionRules=example.lesson==='joint-cue-same-positions';
  const otherRulePairs=example.lesson==='joint-cue-other-rule-pairs';
  const sameRuleSigns=example.lesson==='joint-cue-same-rule-signs';
  if(samePositionRules||otherRulePairs||sameRuleSigns){birthTimeUnknown.checked=true;syncBirthTimeUnknown();}

  relationFields.date.value=example.bDate;
  relationFields.time.value=example.bTime??example.time;
  relationFields.zone.value=example.zone;
  relationFields.dayRule.value=example.bDayRule??example.dayRule;
  secondaryBirthClock.pick.checked=example.zone==='Asia/Seoul';
  if(example.lens)relationFields.lens.value=example.lens;
  relationshipPractice=example.observation?example:null;
  const hasLongCopy=example.staggeredShort||example.staggeredLong||example.oneDecadeLong;
  const longCopy=l=>example.staggeredShort?{...relationshipStaggeredDecadeSolarCopy[l],...relationshipStaggeredDecadeDailyCopy[l]}:
   example.staggeredLong?relationshipStaggeredDecadeSolarCopy[l]:relationshipOneDecadeSolarCopy[l];
  const englishCue=relationshipPractice?
   (example.lesson==='short-relationship-question'?
    'Two fictional births and two dates loaded. Choose Compare relationship, then compare the two observations to follow the daily and monthly evidence. ':
    example.lesson==='occupied-solar-cues'?
    'Two fictional births loaded. Choose Compare relationship to try the year and month comparison. ':
    'Two practice births loaded. Choose Compare relationship to open the long Daeun comparison. '):
   sameRuleSigns?'Both birth times are blank. Compare the charts, then open the row with four warmth checks and three adjustment checks. ':
   otherRulePairs?'Both birth times are blank. Compare the charts and open the row with five warmth checks and four adjustment checks. ' :
   samePositionRules?'Chart A has no recorded birth time. Compare the charts, then open the possible cue counts to compare the rules at the same positions. ':
   example.lesson==='joint-clock-cues'?
   'Practice charts loaded with both birth times blank. Compare the charts, then open the question about possible cue counts. ':
   example.lesson==='natal-precedent'?
   'Practice charts loaded. Compare the charts, then open What is already present in either birth chart? ':
   example.lesson==='conditional-day-anchor'?
   'Chart A uses Late Rat and has no birth time. Compare the charts, then choose Chart B Day viewed from Chart A in the possible-role trace. ':
   example.lesson==='conditional-pairs'?
   'Practice charts loaded with Chart A’s birth time blank. Compare the charts, then use the shortcut beside A’s Hour Branch and B’s Day Branch. ':
   'Practice charts loaded. Choose Compare relationship to see both cues. ';
  const cue=node('p',null,'marker-lens');
  if(!hasLongCopy)cue.append(dateWindowText('span',l=>({
   en:englishCue,
   ko:example.lesson==='short-relationship-question'?'두 명식과 날짜 두 개를 불러왔습니다. 궁합을 계산한 뒤 두 관측 시점을 대조하면 일운과 월운의 근거를 볼 수 있습니다. ':
    sameRuleSigns?'두 명식 모두 생시를 비워 뒀습니다. 궁합을 계산한 뒤 협력 4건, 조율 3건인 줄을 보세요. ':
    otherRulePairs?'두 명식 모두 생시를 비워 뒀습니다. 궁합을 계산한 뒤 협력 5건, 조율 4건인 줄을 보세요. ':
    samePositionRules?'사주 A는 출생 시각을 비워 둔 예시입니다. 궁합을 계산한 뒤 같은 자리에서 성립하는 규칙을 비교하세요. ':
    example.lesson==='joint-clock-cues'?'두 명식 모두 출생 시각을 비워 둔 예시입니다. 궁합을 계산한 뒤 가능한 관계의 개수를 확인해 보세요. ':
    example.lesson==='conditional-pairs'?'사주 A의 생시를 비운 예제입니다. 궁합을 계산한 뒤 A의 시지와 B의 일지 옆에서 가능한 관계를 확인하세요. ':
    '연습용 명식을 불러왔습니다. 궁합을 계산한 다음 아래 결과에서 자세한 근거를 확인하세요. ',
   ja:example.lesson==='short-relationship-question'?'二つの命式と日付を読み込みました。相性を計算してから二つの観測時点を照合すると、日運と月運の根拠を確認できます。 ':
    sameRuleSigns?'二つの命式の出生時刻は空欄です。相性を計算し、協力4件・調整3件の行を開いてください。 ':
    otherRulePairs?'二つの命式の出生時刻は空欄です。相性を計算し、協力5件・調整4件の行を開いてください。 ':
    samePositionRules?'命式 A は出生時刻を空欄にした例です。相性を計算してから、同じ位置で成立する規則を比べてください。 ':
    example.lesson==='joint-clock-cues'?'両方の出生時刻が不明の例です。相性を計算してから、考えられる関係の数を確認してください。 ':
    example.lesson==='conditional-pairs'?'命式 A の出生時刻が不明な例です。相性を計算し、Aの時支とBの日支の行から考えられる関係を確認してください。 ':
    '練習用の命式を読み込みました。相性を計算してから、結果の詳しい根拠を確認してください。 ',
  })[l]));

  cue.id='worked-relationship-example';
  if(hasLongCopy)cue.append(dateWindowText('span',l=>longCopy(l).ready+' '));
  const lesson=hasLongCopy?dateWindowText('a',l=>longCopy(l).returnToLesson,'theory-link'):
   resultNative('a',{en:'Return to the relationship example',ko:'궁합 예시로 돌아가기',ja:'相性の例に戻る'},'theory-link');lesson.href='relationship-temperature.html#'+(example.lesson??'worked');
  cue.append(lesson);relationshipForm.prepend(cue);
  for(const element of [form,relationshipForm])element.addEventListener('input',()=>{cue.hidden=true;relationshipPractice=null;},{once:true});
 }
}
if(toolView==='timing'){
 const example=workedTimingExample(location.search);
 if(example){
  fillSyntheticBirth(example.birthDate,example.birthTime,example);
  if(example.explicitUnknownTime)birthTimeUnknown.checked=true;
  const practiceEntry=get('timing-practice-entry');if(practiceEntry)practiceEntry.hidden=true;
  analysisForm.elements.date.value=example.observationDate;
  analysisForm.elements.time.value=example.observationTime;
  if(example.observationZone)analysisForm.elements.observationZone.value=example.observationZone;
  if(example.direction){
   const fields=analysisForm.elements;
   fields.direction.value=example.direction;
   fields.order.disabled=example.direction==='skip';fields.order.value=example.order==null?'':String(example.order);
  }
  const positionPractice=example.lesson==='withheld-location-outcomes';
  const unknownHour=example.lesson==='ilun-possible-totals';
  const unknownDaeun=example.lesson==='daeun-unknown-clock';
  const pairCutoff=example.lesson==='ilun-pair-cutoff';
  const ipchun=example.lesson==='ipchun-outlook';
  const dailyEcho=example.lesson==='daily-exact-or-similar';
  const dailyContext=example.lesson==='ilun-context-cutoff';
  const conditionalIlun=example.lesson==='conditional-ilun-spans',conditionalLong=example.lesson==='conditional-long-solar';
  const conditionalDayBranch=example.lesson==='conditional-day-branch';
  const conditionalCommonPeriod=example.lesson==='conditional-ilun-common-period',ilunWitness=example.lesson==='conditional-ilun-witness';
  const decadePath=example.lesson==='between-observed-decades';
  const fourPeriods=example.lesson==='four-periods-together';
  const decadeEdge=example.lesson==='modeled-decade-edges';
  const paired=!!example.comparisonDate;
  const englishCue=unknownHour?'Practice chart loaded with birth time blank. Compare timing layers, then open the Ilun examples for possible counts. ':
   unknownDaeun?'Practice chart loaded with birth time blank and Forward period 2 as a reference. Compare timing layers, then check which Daeun could apply. ':
   pairCutoff?'Practice chart and Seoul observation loaded. Compare timing layers, then open How the day changes under Ilun. ':
   ipchun?'Practice chart and UTC observation loaded. Compare timing layers, then open the next boundary or the one just entered. ':
   dailyContext?'Practice chart loaded with Forward direction and no reference period. Compare timing layers, then open the next cutoff under How the day changes. ':
   conditionalLong?'Practice birth time is unknown. Calculate the chart, compare both observations, then select the creative-project question. ':
   ilunWitness?'Both Seoul observations are ready. Leave the birth time unknown, compare the two observations, and choose the shared-commitments question. ':
   conditionalCommonPeriod?'The fictional birth and both Seoul clocks are loaded. Compare the observations, then choose the creative-project question. ':
   conditionalDayBranch?'Practice clocks are loaded. Calculate the chart, compare both clocks, then choose the shared-commitment question. ':
   conditionalIlun?'Practice observations cross the Late Rat boundary. Calculate the timing chart, compare both clocks, then open Day-pillar changes inside the comparison. ':
   decadeEdge?'Practice birth and two clocks are ready. Calculate the timing chart and compare the clocks, then choose the creative-project question. ':
   fourPeriods?'Practice birth and two observations loaded. Calculate the chart, compare both clocks, then open How do the four periods fit together? ':
   decadePath?'Practice birth and two observations loaded. Calculate the chart, compare both clocks, then open Which modeled decades were active between these dates? ':
   example.explicitUnknownTime?'Practice chart loaded with the birth time unknown. Compare timing layers, then compare the two dates to see whether one birth chart supports both. ':
   paired?'Practice chart and first observation loaded. Compare timing layers, then open the later-date comparison. ':
   dailyEcho?'Practice chart loaded. Compare timing layers, then open Which daily cues repeat in a longer period? ':
   'Practice inputs loaded. Select Compare timing layers to see what each rule contributes. ';
  const cue=node('p',null,'marker-lens');
  cue.append(dateWindowText('span',l=>({
   en:englishCue,
   ko:ilunWitness?'서울의 두 관측 시각을 불러왔습니다. 출생 시각은 미상으로 둔 채 두 시각을 비교하고, 함께 맡은 일에 관한 질문을 고르세요. ':
    conditionalCommonPeriod?'가상 명식과 서울의 두 관측 시각을 불러왔습니다. 두 시각을 비교한 뒤 창작 활동 항목을 고르세요. ':
    unknownDaeun?'출생 시각을 비워 두고 순행 두 번째 대운을 비교 기준으로 삼은 예시입니다. 조회한 뒤 가능한 대운을 확인하세요. ':
    paired?'연습용 명식과 첫 관측을 불러왔습니다. 조회한 뒤 두 번째 날짜와 비교할 수 있습니다. ':
    '연습용 명식과 관측 시각을 불러왔습니다. 운세를 조회한 뒤 각 운의 근거를 확인하세요. ',
   ja:ilunWitness?'ソウルの二つの観測時刻を読み込みました。出生時刻は不明のままで比較し、一緒に引き受けたことに関する問いを選んでください。 ':
    conditionalCommonPeriod?'架空の命式とソウルの二つの観測時刻を読み込みました。二つの時刻を比べ、制作に関する項目を選んでください。 ':
    unknownDaeun?'出生時刻を空欄とし、順行二番目の大運を比較の基準にした例です。照合した後、該当し得る大運を確認してください。 ':
    paired?'練習用の命式と最初の観測を読み込みました。照合した後、後の日付と比較できます。 ':
    '練習用の命式と観測時刻を読み込みました。運を照合した後、それぞれの運の根拠を確認してください。 ',
  })[l]));

  cue.id='worked-timing-example';
  const trio=example.lesson==='retained-solar-trio',clock=example.lesson==='ilun-clock-duration';
  const lesson=resultNative('a',{en:paired?'Return to the two-date example':trio?'Return to the solar group example':clock?'Return to the clock-change example':
   unknownHour?'Return to the possible-count example':unknownDaeun?'Return to the possible-period example':
   dailyContext?'Return to the context comparison':pairCutoff?'Return to the Midnight pairing example':ipchun?'Return to the Ipchun outlook example':dailyEcho?'Return to the daily rule comparison':example.direction?'Return to the annual example':'Return to the daily example',ko:'운세 예시로 돌아가기',ja:'運の例に戻る'},'theory-link');
  lesson.href=ilunWitness?'ilun.html#conditional-ilun-witness':conditionalCommonPeriod?'ilun.html#conditional-ilun-agreement':positionPractice?'ilun.html#withheld-location-outcomes':decadeEdge?'daeun.html#modeled-decade-edges':conditionalLong?'ilun.html#conditional-long-solar':conditionalIlun?'ilun.html#conditional-ilun-spans':conditionalDayBranch?'ilun.html#conditional-day-branch':decadePath?'daeun.html#between-observed-decades':fourPeriods?'ilun.html#four-periods-together':paired?'wolun.html#'+example.lesson:trio?'wolun.html#retained-solar-trio':clock?'ilun.html#civil-clock-duration':
   unknownHour?'ilun.html#same-total-unknown-hour':unknownDaeun?'daeun.html#unknown-clock-observation':
   dailyContext?'ilun.html#structural-context-contrast':pairCutoff?'ilun.html#midnight-pair-cutoff':ipchun?'seun.html#ipchun-outlook':dailyEcho?'ilun.html#daily-exact-or-similar':example.direction?'seun.html#role-patterns':'ilun.html#same-pair-cues';
  cue.append(lesson);analysisForm.prepend(cue);
  for(const element of [form,analysisForm])element.addEventListener('input',()=>{cue.hidden=true;},{once:true});
 }
}
syncBirthTimeUnknown();
syncCalendarInput();
const chartSettings=mountChartSettings();
const comparisonBirthSettings=mountComparisonBirthSettings();
const timingObservationSettings=mountTimingObservationSettings();
dateReviewSettings=mountDateReviewSettings();
form.addEventListener('submit',event=>{
 event.preventDefault();clearRecordedClockAlert();
 const clockIssue=recordedBirthClockIssue();
 if(clockIssue){
  if(clockIssue==='birthRepeat'&&chartSettings){chartSettings.revealBirthFold();return;}
  const focus=clockIssue==='birthGap'?recordedTimeField:form.elements.fold;
  const alert=dateWindowText('span',l=>recordedClockCopies[clockIssue][l],'chart-settings-error');
  alert.id='recorded-birth-clock-error';alert.setAttribute('role','alert');
  recordedClockAlert=alert;
  recordedClockDescription=recordedTimeField.getAttribute('aria-describedby');
  recordedTimeField.setAttribute('aria-invalid','true');
  recordedTimeField.setAttribute('aria-describedby',[recordedClockDescription,alert.id].filter(Boolean).join(' '));
  recordedTimeField.insertAdjacentElement('afterend',alert);
  if(clockIssue==='birthRepeat'&&focus.closest('details'))focus.closest('details').open=true;
  focus.focus();return;
 }
 if(chartSettings&&!chartSettings.guardDailyClock())return;
 const dedicatedBirth=toolView==='date-selection'||toolView==='timing';
 const prepared=dedicatedBirth?validateDedicatedBirthDraft():null;
 if(dedicatedBirth&&!prepared){
  if(toolView==='date-selection')describeDateChartMode();else paintTimingBirthDraft();
  return;
 }
 update({prepared});
 if(toolView==='date-selection'){
  dateChartNeedsUpdate=!dailyCalendarContext?.chartInput&&!!get('birth-date').value.trim();
  if(dailyCalendarContext?.chartInput){
   dateScheduleOnlyMode=false;
   if(!dateBirthStepApplied){
    dateBirthStepApplied=true;
    const option=get('date-birth-options');
    if(option)option.open=false;
    dateReviewForm.elements.start.focus({preventScroll:true});
   }
  }
  dateReviewPanel.hidden=false;dateReviewPanel.open=true;describeDateChartMode();
 }
 if(toolView==='timing'){
  analysisPanel.hidden=false;analysisPanel.open=true;
  if(dailyCalendarContext?.chartInput&&!analysisForm.elements.date.value){
   analysisForm.elements.date.value=civilDateAt(Date.now(),timingObservationZone());
  }
 }
 if(toolView==='relationship'){relationshipPanel.hidden=false;relationshipPanel.open=true;}
});
if(toolView==='relationship'){
 form.addEventListener('keydown',event=>{
  if(event.key!=='Enter'||event.target.closest('dialog')||!event.target.matches('input[type=text]'))return;
  event.preventDefault();relationshipForm.requestSubmit();
 });
 const swap=get('relationship-swap');
 if(swap){
  const first={calendar:get('birth-calendar'),date:get('birth-date'),time:get('birth-time'),
   leap:get('birth-lunar-leap'),zone:form.elements.zone,fold:form.elements.fold,
   dayRule:form.elements.dayRule,birthLongitude:form.elements.birthLongitude};
  const updateSwap=()=>{swap.disabled=relationshipEditPending()||!(first.date.value.trim()&&relationFields.date.value.trim());};
  for(const input of [form,relationshipForm])input.addEventListener('input',updateSwap);
  updateSwap();
  swap.addEventListener('click',()=>{
   if(swap.disabled)return;
   const current=relationshipResults.querySelector('#relationship-timing-context');
   const timing=relationshipObservationSnapshots.get(current)?.()??null;
   for(const [key,a] of Object.entries(first)){
    const b=relationFields[key],field=key==='leap'?'checked':'value';
    [a[field],b[field]]=[b[field],a[field]];
   }
   [primaryBirthClock.pick.checked,secondaryBirthClock.pick.checked]=[secondaryBirthClock.pick.checked,primaryBirthClock.pick.checked];
   birthTimeUnknown.checked=false;
   syncBirthTimeUnknown();
   syncCalendarInput();
   form.dispatchEvent(new Event('input',{bubbles:true}));
   relationshipForm.dispatchEvent(new Event('input',{bubbles:true}));
   switchingRelationshipObservation=timing;
   try{relationshipForm.requestSubmit();}finally{switchingRelationshipObservation=null;}
  });
 }
}
if(toolView==='relationship'){
 form.addEventListener('input',()=>{get('calc-status').textContent='';paintRelationshipDraft();});
}
if(toolView==='timing'){
 timingBirthDraftPanel=node('div',null,'timing-birth-draft');
 timingBirthDraftPanel.id='timing-birth-draft';timingBirthDraftPanel.hidden=true;
 const note=dateWindowText('p',l=>timingBirthDraftCopy[l].edit);note.setAttribute('role','status');
 const previous=dateWindowText('p',l=>timingBirthDraftCopy[l].previous,'timing-previous-note');
 const discard=dateWindowText('button',l=>timingBirthDraftCopy[l].discard);discard.type='button';
 timingBirthDraftPanel.append(note,previous,discard);analysisStatus.before(timingBirthDraftPanel);
 discard.addEventListener('click',()=>{
  if(!timingAppliedBirthFields)return;
  restoreDedicatedBirthFields(timingAppliedBirthFields);
  timingBirthDraft=false;paintTimingBirthDraft();get('birth-date').focus({preventScroll:true});
 });
 const onTimingBirthEdit=()=>{
  timingBirthDraft=!!timingAppliedBirthFields&&dedicatedBirthValues().some((v,i)=>v!==timingAppliedBirthFields[i]);
  get('calc-status').textContent='';paintTimingBirthDraft();
 };
 for(const type of ['input','change'])form.addEventListener(type,onTimingBirthEdit);
}
if(toolView==='date-selection'){
 dateBirthDiscard=dateWindowText('button',l=>({en:'Discard birth edits',ko:'출생 정보 수정 취소',ja:'出生情報の編集を取り消す'})[l],'date-birth-discard');
 dateBirthDiscard.type='button';dateBirthDiscard.hidden=true;dateBirthDiscard.id='date-birth-discard';
 dateBirthDiscard.addEventListener('click',restoreAppliedDateBirth);dateChartMode.after(dateBirthDiscard);
 const onDateBirthEdit=()=>{
  const snapshot=dedicatedBirthValues();
  dateChartNeedsUpdate=dateAppliedBirthFields?
   snapshot.some((v,i)=>v!==dateAppliedBirthFields[i]):!!get('birth-date').value.trim();
  get('calc-status').textContent='';describeDateChartMode();
 };
 for(const event of ['input','change'])form.addEventListener(event,onDateBirthEdit);
 const dateBirthOptions=get('date-birth-options');
 const resetRange=dateWindowText('button',l=>({en:'Use this month',ko:'이번 달로',ja:'今月に戻す'})[l],'date-use-current-range');
 resetRange.id='date-use-current-range';resetRange.type='button';
 resetRange.addEventListener('click',()=>{
  dateReviewUsesCurrentRange=true;
  fillCurrentCandidateRange();
 });
 dateReviewForm.querySelector('.date-field-grid').after(resetRange);
 const schedule=get('date-schedule-only');
 schedule?.addEventListener('click',()=>{
  dateScheduleOnlyMode=true;
  if(dateBirthOptions)dateBirthOptions.open=false;
  describeDateChartMode();
  if(dateReviewForm.reportValidity())dateReviewForm.requestSubmit();
 });
 if(dateBirthOptions)dateBirthOptions.open=!dateScheduleOnlyMode;
 const clear=get('clear-date-birth');
 clear.disabled=false;
 clear.addEventListener('click',()=>{
  dateBirthStepApplied=false;dateScheduleOnlyMode=false;dateAppliedBirthFields=null;
  form.reset();
  syncBirthTimeUnknown();
  syncCalendarInput();
  update({skipBirth:true});
  dateChartNeedsUpdate=false;
  describeDateChartMode();
  dateReviewPanel.hidden=false;
  dateReviewPanel.open=true;
  if(dateBirthOptions)dateBirthOptions.open=true;
  get('birth-date').focus({preventScroll:true});
 });
}
form.querySelector('button[type="submit"]').disabled=false;
if(forwardOldCalculatorLink()){
 // Canonical route opens with blank inputs; private birth details are never transferred.
}else if(toolView==='relationship'&&!get('birth-date').value){
 relationshipPanel.hidden=false;relationshipPanel.open=true;
 get('relationship-chart-a').textContent='Enter and calculate Chart A to begin.';
}else if(toolView==='date-selection'&&!get('birth-date').value){
 dateReviewPanel.hidden=false;dateReviewPanel.open=true;
 setInheritedCandidateZone(form.elements.zone.value);
 describeDateChartMode();
}else if(toolView==='timing'&&!get('birth-date').value){
 analysisPanel.hidden=false;analysisPanel.open=true;
}else{
 update();
 if(toolView==='timing')analysisPanel.open=true;
 if(toolView==='relationship')relationshipPanel.open=true;
 if(toolView==='date-selection'){dateReviewPanel.hidden=false;dateReviewPanel.open=true;describeDateChartMode();}
 expandAnalysisTarget(location.hash,{scroll:true});
}
