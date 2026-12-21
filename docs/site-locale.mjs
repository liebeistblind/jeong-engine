import {calendarTermLabel} from './solar-term-display.mjs';
import {SITE_LANGUAGES,SITE_LANGUAGE_KEY,sharedTimingLocale,normalizeSiteLocale,normalizeSiteText,createSiteTextTranslator} from './site-locale-core.mjs';
import {glossary} from './timing-locale-catalog.mjs';

const stemNames=new Map('Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' ').map((s,i)=>[s,'갑을병정무기경신임계'[i]]));
const branchNames=new Map('Ja Chuk In Myo Jin Sa O Mi Sin Yu Sul Hae'.split(' ').map((s,i)=>[s,'자축인묘진사오미신유술해'[i]]));
const pillarNames=new Map([...stemNames].flatMap(([stem,ko],i)=>[...branchNames].flatMap(([branch,b],j)=>i%2===j%2?[[stem+' '+branch,ko+b]]:[])));
const stages=new Map('Jangsaeng Mogyok Gwandae Geollok Jewang Soe Byeong Sa Myo Jeol Tae Yang'.split(' ').map((x,i)=>[x,'장생 목욕 관대 건록 제왕 쇠 병 사 묘 절 태 양'.split(' ')[i]]));
const markerNames=new Map(Object.entries({
 Geopsal:'겁살',Jaesal:'재살',Cheonsal:'천살',Jisal:'지살',Nyeonsal:'년살',Wolsal:'월살',Mangshinsal:'망신살',Jangseongsal:'장성살',
 Banansal:'반안살',Yeokmasal:'역마살',Yukhaesal:'육해살',Hwagaesal:'화개살',
 Cheoneul:'천을귀인',Munchang:'문창귀인',Hakdang:'학당귀인',Mungok:'문곡귀인',Taeguk:'태극귀인',Geollok:'건록',Geumyeo:'금여록',Hongyeom:'홍염살',
 Cheonju:'천주귀인',Amrok:'암록',Hyeoprok:'협록',Bin:'비인살',Gugin:'국인귀인',Bokseong:'복성귀인',Cheongwan:'천관귀인',
 'Gwan-gwi Hakgwan':'관귀학관',Nakjeonggwan:'낙정관살',Cheondeok:'천덕귀인',Woldeok:'월덕귀인',Cheonui:'천의성',Gochosal:'고초살',
 Baekho:'백호대살',Yangcha:'양차살',Eumchak:'음착살',Goran:'고란살',Myeongye:'명예살',Hyeonchim:'현침살',Hyosin:'효신살',Gwaegang:'괴강살',
 Cheonmun:'천문성',Dohwa:'도화살',Yeokma:'역마살','Yin Capping':'음간의 관대',
}));
const chartHeadings=new Map(Object.entries({
 'Stem Ten God':'천간 십성','Main hidden Ten God':'지장간 본기의 십성','Day Master':'일간','Hidden stems':'지장간',
 'Branch marker (Day)':'12신살 (일지 기준)','Branch marker (Year)':'12신살 (연지 기준)',
 'Void branch (Day)':'공망 (일주 기준)','Void branch (Year)':'공망 (연주 기준)','Symbolic matches':'기타 신살',
 'Counts are separate. The day stem is the reference and is not counted.':'천간과 지장간 본기의 십성을 따로 셉니다. 기준이 되는 일간은 세지 않습니다.',
 'Responding to outside conditions':'외부 여건에 대한 대응','Taking responsibility':'맡은 역할과 책임','Changing settings':'환경의 변화',
 'Visible stem pairs':'천간의 관계','Branch pairs':'지지의 관계','Complete branch groups':'성립한 지지 조합',
 'Korean symbolic markers':'한국식 신살','Year anchor':'연지 기준','Day anchor':'일지 기준','No match in this profile.':'이 기준에서 해당하는 신살이 없습니다.',
 'Year branch group':'연지의 삼합 그룹','Day branch group':'일지의 삼합 그룹','Own stem roster':'각 기둥 천간의 기준표',
 'Fixed cardinal branch':'자·오·묘·유 기준','Fixed opening branch':'인·신·사·해 기준',
 'Reference: Chuk · Yin Capping comparison':'비교 기준: 음간의 관대인 축(丑)',
}));
const tenGodGroups=new Map([['Peer','비겁'],['Output','식상'],['Wealth','재성'],['Authority','관성'],['Resource','인성']]);
const positions=new Map([['year','연'],['month','월'],['day','일'],['hour','시']]);
const kanjiStems=new Map([...stemNames.keys()].map((s,i)=>[s,'甲乙丙丁戊己庚辛壬癸'[i]]));
const kanjiBranches=new Map([...branchNames.keys()].map((s,i)=>[s,'子丑寅卯辰巳午未申酉戌亥'[i]]));
const kanjiPillars=new Map([...kanjiStems].flatMap(([stem,kanji],i)=>[...kanjiBranches].flatMap(([branch,b],j)=>i%2===j%2?[[stem+' '+branch,kanji+b]]:[])));
const jaStages=new Map([...stages.keys()].map((s,i)=>[s,'長生 沐浴 冠帯 建禄 帝旺 衰 病 死 墓 絶 胎 養'.split(' ')[i]]));
const stageLabelNames=new Map('Growth|Exposure|Assuming a Role|Establishment|Peak|Easing|Strain|Closure|Storage|Discontinuity|Formation|Nurture'.split('|').map((label,i)=>[label,[...stages.keys()][i]]));
const jaGroups=new Map([['Peer','比劫'],['Output','食傷'],['Wealth','財星'],['Authority','官星'],['Resource','印星']]);
const jaHeadings=new Map(Object.entries({
 'Stem Ten God':'天干の通変星','Main hidden Ten God':'蔵干の通変星（本気）','Day Master':'日干','Hidden stems':'蔵干',
 'Branch marker (Day)':'十二神殺（日支基準）','Branch marker (Year)':'十二神殺（年支基準）',
 'Void branch (Day)':'空亡（日柱基準）','Void branch (Year)':'空亡（年柱基準）','Symbolic matches':'該当する神殺',
 'Counts are separate. The day stem is the reference and is not counted.':'天干と蔵干の本気は別々に数えます。基準となる日干は数に含めません。',
 'Responding to outside conditions':'外部の状況への対応','Taking responsibility':'役割と責任','Changing settings':'環境の変化',
 'Visible stem pairs':'天干の関係','Branch pairs':'地支の関係','Complete branch groups':'成立する地支の組み合わせ',
 'Korean symbolic markers':'韓国式の神殺','Year anchor':'年支基準','Day anchor':'日支基準','No match in this profile.':'この規則では該当しません。',
 'Year branch group':'年支の三合グループ','Day branch group':'日支の三合グループ','Own stem roster':'各柱の天干を基準とする表',
 'Fixed cardinal branch':'子・午・卯・酉を基準','Fixed opening branch':'寅・申・巳・亥を基準',
 'Reference: Chuk · Yin Capping comparison':'比較の基準：陰干の冠帯に当たる丑',
}));
const jaMarkers=new Map(Object.entries({
 Geopsal:'劫殺',Jaesal:'災殺',Cheonsal:'天殺',Jisal:'地殺',Nyeonsal:'年殺',Wolsal:'月殺',Mangshinsal:'亡身殺',Jangseongsal:'将星殺',
 Banansal:'攀鞍殺',Yeokmasal:'駅馬殺',Yukhaesal:'六害殺',Hwagaesal:'華蓋殺',
 Cheoneul:'天乙貴人',Munchang:'文昌貴人',Hakdang:'学堂貴人',Mungok:'文曲貴人',Taeguk:'太極貴人',Geollok:'建禄',Geumyeo:'金輿',Hongyeom:'紅艶殺',
 Cheonju:'天厨貴人',Amrok:'暗禄',Hyeoprok:'挟禄',Bin:'飛刃',Gugin:'国印貴人',Bokseong:'福星貴人',Cheongwan:'天官貴人',
 'Gwan-gwi Hakgwan':'官貴学館',Nakjeonggwan:'落井関',Cheondeok:'天徳貴人',Woldeok:'月徳貴人',Cheonui:'天医',Gochosal:'枯焦殺',
 Baekho:'白虎',Yangcha:'陽差',Eumchak:'陰錯',Goran:'孤鸞',Myeongye:'名誉殺',Hyeonchim:'懸針',Hyosin:'梟神',Gwaegang:'魁罡',
 Cheonmun:'天門',Dohwa:'桃花',Yeokma:'駅馬','Yin Capping':'陰干の冠帯',
}));
/** Presentation only. Call this on engine-owned calculated output, not user text. */
export const koreanChartText=(value,options)=>chartDisplayText(value,'ko',options);
export function chartDisplayText(value,language,{group=false,stage=false}={}){
 if(language!=='ko'&&language!=='ja')return null;
 const ja=language==='ja',stems=ja?kanjiStems:stemNames,branches=ja?kanjiBranches:branchNames;
 const pillars=ja?kanjiPillars:pillarNames,markers=ja?jaMarkers:markerNames;
 const text=normalizeSiteText(value);
 const unit=s=>{
  const tagged=/^(year|month|day|hour) (stem|branch) ([A-Z][a-z]+)$/u.exec(s);
  if(tagged){
   const one=(tagged[2]==='stem'?stems:branches).get(tagged[3]);
   return one?(ja?({year:'年',month:'月',day:'日',hour:'時'})[tagged[1]]+(tagged[2]==='stem'?'干 ':'支 '):positions.get(tagged[1])+(tagged[2]==='stem'?'간 ':'지 '))+one:null;
  }
  return pillars.get(s)??stems.get(s)??branches.get(s)??null;
 };
 let out=(group?(ja?jaGroups:tenGodGroups).get(text):undefined)??(ja?jaHeadings:chartHeadings).get(text)??(stage?(ja?jaStages:stages).get(stageLabelNames.get(text)??text):undefined)
  ??markers.get(text)??unit(text);
 if(!out){
  const parts=text.split(/( +(?:·|\/|→) +)/u);
  if(parts.length>1){
   const converted=parts.map((chunk,i)=>i%2?chunk:unit(chunk));
   if(converted.every(Boolean))out=converted.join('');
   else if(parts.length===3&&parts[1].trim()==='·')out=markers.get(parts[0]);
  }
 }
 return out?value.match(/^\s*/u)[0]+out+value.match(/\s*$/u)[0]:null;
}

// Reference tables contain fixed calendrical notation, not user input.
export function koreanReferenceSigns(source){
 const text=normalizeSiteText(source);
 const single=value=>pillarNames.get(value)??stemNames.get(value)??branchNames.get(value);
 const one=single(text);
 const chunks=text.split(/(\s*(?:,|·|\/|→|\+|–)\s*)/u);
 const translated=one??(chunks.length>1&&chunks.every((c,i)=>i%2===1||single(c))
  ? chunks.map((c,i)=>i%2===0?single(c):c).join(''):null);
 return translated?source.match(/^\s*/u)[0]+translated+source.match(/\s*$/u)[0]:null;
}


export function dailyCalendarAriaLabel(value,language){
 if(language!=='ko'&&language!=='ja')return null;
 const code=language==='ja'?1:0;
 const m=/^(\d{4})-(\d{2})-(\d{2}); Korean lunar (Unavailable|\d{4}-\d{2}-\d{2}(?: \(leap month\))?); ([A-Z][a-z]* [A-Z][a-z]*|Day pillar unavailable)(?:; (.+))?$/u.exec(String(value));
 if(!m)return null;
 const label=(y,month,day)=>code?y+'年'+Number(month)+'月'+Number(day)+'日':y+'년 '+Number(month)+'월 '+Number(day)+'일';
 const lunar=/^(\d{4})-(\d{2})-(\d{2})( \(leap month\))?$/u.exec(m[4]);
 const year=label(m[1],m[2],m[3]);
 const moon=lunar?(code?'韓国の旧暦':'한국 음력 ')+(lunar[4]?(code?'の閏':'윤달 '):'')+label(lunar[1],lunar[2],lunar[3]):(code?'韓国の旧暦は算出できません':'한국 음력을 확인할 수 없습니다');
 const pair=(code?kanjiPillars:pillarNames).get(m[5]);
 const pillar=pair?pair+(code?'の日':'일'):(code?'日柱は確認できません':'일주는 확인할 수 없습니다');
 const terms=m[6]?.split(', ').map(x=>calendarTermLabel.get(x)?.[code])??[];
 if(terms.some(x=>!x))return null;
 return [year,moon,pillar,...terms].join(code?'、':', ');
}
const phaseLabel=new Map('Wood Fire Earth Metal Water'.split(' ').map((x,i)=>[x,['목화토금수'[i],'木火土金水'[i]]]));
export function nativeCalculatedPhrase(source,language,chartMode){
 if(language!=='ko'&&language!=='ja')return null;
 const ja=language==='ja',i=ja?1:0;
 const text=normalizeSiteText(source),phase=x=>phaseLabel.get(x)?.[i];
 if(chartMode){
  const stem=s=>(ja?kanjiStems:stemNames).get(s);
  const branch=s=>(ja?kanjiBranches:branchNames).get(s);
  const phaseLong={Wood:['목','木'],Fire:['화','火'],Earth:['토','土'],Metal:['금','金'],Water:['수','水']};
  let r=/^Day stem: ([A-Z][a-z]*) · (Yin|Yang) (Wood|Fire|Earth|Metal|Water)$/u.exec(text);
  if(r&&stem(r[1]))return ja?'日干：'+stem(r[1])+'（'+(r[2]==='Yin'?'陰':'陽')+phaseLong[r[3]][i]+'）':'일간: '+stem(r[1])+'('+(r[2]==='Yin'?'음':'양')+phaseLong[r[3]][i]+')';
  r=/^(Day|Year) branch: ([A-Z][a-z]*) · group ([A-Z][a-z]* \/ [A-Z][a-z]* \/ [A-Z][a-z]*) · starts at ([A-Z][a-z]*)$/u.exec(text);
  if(r&&branch(r[2])&&branch(r[4])){
   const signs=r[3].split(' / ').map(branch);
   if(signs.every(Boolean))return ja?(r[1]==='Day'?'日支':'年支')+'：'+branch(r[2])+'／三合：'+signs.join('・')+'／起点：'+branch(r[4]):(r[1]==='Day'?'일지':'연지')+': '+branch(r[2])+' · 삼합: '+signs.join('·')+' · 시작 지지: '+branch(r[4]);
  }
  r=/^Day stem: ([A-Z][a-z]*)(?: · starts at ([A-Z][a-z]*) · (forward|reverse))?( · Only branches shared by every candidate are compared\.)?$/ui.exec(text);
  if(r&&stem(r[1])&&(!r[2]||branch(r[2]))){
   const head=(ja?'日干：':'일간: ')+stem(r[1]);
   const more=r[2]?(ja?'／起点：'+branch(r[2])+'／'+(r[3].toLowerCase()==='forward'?'順行':'逆行'):' · 시작 지지: '+branch(r[2])+' · '+(r[3].toLowerCase()==='forward'?'순행':'역행')):'';
   return head+more+(r[4]?(ja?'。すべての候補に共通する地支だけを照合します。':'. 모든 명식 후보에서 같은 지지만 비교합니다.'):'');
  }
  r=/^Day branch group: ([A-Z][a-z]*) · Year branch group: ([A-Z][a-z]*) · Day stem: ([A-Z][a-z]*) · (.+)$/u.exec(text);
  if(r){
   const unknown=ja?'未確定':'미확정';
   const day=r[1]==='Withheld'?unknown:branch(r[1]),year=r[2]==='Withheld'?unknown:branch(r[2]),base=r[3]==='Unsettled'?unknown:stem(r[3]);
   const vals=r[4].split(' / ').map(branch);
   const auxiliary=r[4]==='Auxiliary check withheld'?(ja?'補助規則は判定できません。':'보조 규칙은 아직 확인할 수 없습니다.'):r[4]==='No auxiliary target'?(ja?'補助規則の対象となる地支はありません。':'보조 규칙에 해당하는 지지가 없습니다.'):vals.every(Boolean)?(ja?'補助規則の対象：'+vals.join('・'):'보조 규칙의 대상 지지: '+vals.join('·')):null;
   if(day&&year&&base&&auxiliary)return ja?'日支基準：'+day+'／年支基準：'+year+'／日干：'+base+'。'+auxiliary:'일지 기준: '+day+' · 연지 기준: '+year+' · 일간: '+base+'. '+auxiliary;
  }
 }

 const zodiac=x=>(ja?kanjiBranches:branchNames).get(x)??(ja?kanjiStems:stemNames).get(x);
 const stem=x=>(ja?kanjiStems:stemNames).get(x);
 const polarity=x=>x==='Yang'?(ja?'陽':'양'):(ja?'陰':'음');
 const restore=value=>source.match(/^\s*/u)[0]+value+source.match(/\s*$/u)[0];
 const names='Wood|Fire|Earth|Metal|Water';
 let m;
 if(chartMode){
  const safeSign=t=>stemNames.has(t)&&branchNames.has(t)?null:zodiac(t);
  m=/^([A-Z][a-z]+ [A-Z][a-z]*) · Anchor$/u.exec(text);
  if(m){
   const name=(ja?kanjiPillars:pillarNames).get(m[1]);
   if(name)return restore(name+(ja?'・基準':' · 기준'));
  }
  m=/^(year|month|day|hour) ([A-Z][a-z]*)(?: \/ (year|month|day|hour) ([A-Z][a-z]*)\. (Adjacent|Non-adjacent) chart positions\.)?$/u.exec(text);
  if(m){
   const axisFor=sign=>stemNames.has(sign)&&!branchNames.has(sign)?'stem':branchNames.has(sign)&&!stemNames.has(sign)?'branch':null;
   const axis=axisFor(m[2])??axisFor(m[4]);
   const format=(place,sign)=>{
    const value=axis==='stem'?stem(sign):axis==='branch'?(ja?kanjiBranches:branchNames).get(sign):null;
    if(!value)return null;
    const dash=ja?{year:'年',month:'月',day:'日',hour:'時'}:positions;
    const prefix=ja?dash[place]:dash.get(place);
    return prefix+(axis==='stem'?(ja?'干':'간'):(ja?'支':'지'))+' '+value;
   };
   const first=format(m[1],m[2]),last=m[3]?format(m[3],m[4]):null;
   if(first&&(!m[3]||last)){
    const note=m[5]==='Adjacent'?(ja?'隣り合う柱。':'서로 이웃한 기둥입니다.'):(ja?'隣り合わない柱。':'서로 떨어진 기둥입니다.');
    return restore(first+(last?' / '+last+'. '+note:''));
   }
  }
  m=/^Target: ([A-Z][a-z]*)$/u.exec(text);
  if(m&&safeSign(m[1]))return restore((ja?'対象：':'기준 글자: ')+safeSign(m[1]));
  m=/^([A-Z][a-z]*) for (Wood|Fire|Earth|Metal|Water)$/u.exec(text);
  if(m&&branchNames.has(m[1]))return restore(ja?phase(m[2])+'の基準は'+kanjiBranches.get(m[1]):phase(m[2])+'의 기준 지지: '+branchNames.get(m[1]));
  m=/^Solar Month context only: ([A-Z][a-z]*) has ([A-Z][a-z]+) as its principal hidden stem\. This is not a strength rating\.$/u.exec(text);
  if(m&&branchNames.has(m[1])&&stemNames.has(m[2]))return restore(ja?
   '月支の'+kanjiBranches.get(m[1])+'の本気は'+kanjiStems.get(m[2])+'です。強弱を評価したものではありません。':
   '월지 '+branchNames.get(m[1])+'의 지장간 본기는 '+stemNames.get(m[2])+'입니다. 명식의 강약을 평가한 결과는 아닙니다.');
  m=/^([0-9]+(?:\.[0-9]+)?)° \(east positive\)$/u.exec(text);
  if(m)return restore(ja?'東経'+m[1]+'度':'동경 '+m[1]+'도');
  m=/^([−+-][0-9]{2}:[0-9]{2}:[0-9]{2}) from recorded civil time to local mean solar time\.$/u.exec(text);
  if(m)return restore(ja?'記録時刻から地方平均太陽時への補正：'+m[1]:'기록된 시각을 지방평균태양시로 환산한 보정값: '+m[1]);
  m=/^([A-Z][a-z]+) ([甲乙丙丁戊己庚辛壬癸])$/u.exec(text);
  if(m&&stem(m[1]))return restore(ja?m[2]:stem(m[1])+'('+m[2]+')');
  m=/^Compare ([A-Z][a-z]+) \((Yang|Yin) (Wood|Fire|Earth|Metal|Water)\) with the hidden stems in each branch\.$/u.exec(text);
  if(m&&stem(m[1]))return restore(ja?
   '日干の'+stem(m[1])+'（'+polarity(m[2])+phase(m[3])+'）を、各地支の蔵干と照合します。':
   '일간 '+stem(m[1])+'('+polarity(m[2])+phase(m[3])+')을 각 지지의 지장간과 대조합니다.');
  m=new RegExp('^('+names+') \\(target\\) (restrains|generates) ('+names+') \\(day\\); (same|opposite) polarity \\((Yang|Yin) and (Yang|Yin)\\)\\.$','u').exec(text);
  if(m)return restore(ja?'対象の'+phase(m[1])+'は日干の'+phase(m[3])+'を'+(m[2]==='generates'?'生じ':'剋し')+'ます。陰陽は'+polarity(m[5])+'と'+polarity(m[6])+'です。':'대상의 '+phase(m[1])+' 기운이 일간의 '+phase(m[3])+' 기운을 '+(m[2]==='generates'?'생합니다.':'극합니다.')+' 음양은 '+polarity(m[5])+'과 '+polarity(m[6])+'입니다.');
  m=new RegExp('^('+names+') \\(day\\) (restrains|generates) ('+names+') \\(target\\); (same|opposite) polarity \\((Yang|Yin) and (Yang|Yin)\\)\\.$','u').exec(text);
  if(m)return restore(ja?'日干の'+phase(m[1])+'は対象の'+phase(m[3])+'を'+(m[2]==='generates'?'生じ':'剋し')+'ます。陰陽は'+polarity(m[5])+'と'+polarity(m[6])+'です。':'일간의 '+phase(m[1])+' 기운이 대상의 '+phase(m[3])+' 기운을 '+(m[2]==='generates'?'생합니다.':'극합니다.')+' 음양은 '+polarity(m[5])+'과 '+polarity(m[6])+'입니다.');
  m=new RegExp('^('+names+') and ('+names+') share a phase; (same|opposite) polarity \\((Yang|Yin) and (Yang|Yin)\\)\\.$','u').exec(text);
  if(m&&m[1]===m[2])return restore(ja?'どちらも'+phase(m[1])+'です。陰陽は'+polarity(m[4])+'と'+polarity(m[5])+'です。':'둘 다 '+phase(m[1])+' 기운입니다. 음양은 '+polarity(m[4])+'과 '+polarity(m[5])+'입니다.');
  m=/^The only branches not used by these ten pairings are ([A-Z][a-z]*) and ([A-Z][a-z]*)\.$/u.exec(text);
  if(m&&branchNames.has(m[1])&&branchNames.has(m[2]))return restore(ja?'この十組に含まれない地支は'+kanjiBranches.get(m[1])+'と'+kanjiBranches.get(m[2])+'です。':'이 순의 간지 열 쌍에 들어가지 않는 지지는 '+branchNames.get(m[1])+'·'+branchNames.get(m[2])+'입니다.');
  m=/^(\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}) \(mean solar time\)$/u.exec(text);
  if(m)return restore(m[1]+(ja?'（地方平均太陽時）':' (지방평균태양시)'));
 }
 m=new RegExp('^(?:(Day Stem|Month Branch|First pronunciation|Other pronunciation): )?('+names+') (generates|restrains) ('+names+') in (this order|the opposite direction)\\.$','u').exec(text);
 if(m){
  const topics={'Day Stem':['일간','日干'],'Month Branch':['월지','月支'],'First pronunciation':['첫 번째 발음','第一の発音'],'Other pronunciation':['다른 발음','別の発音']};
  const lead=m[1]?topics[m[1]][i]+(ja?'：':': '):'';
  const from=phase(m[2]),to=phase(m[4]),making=m[3]==='generates',forward=m[5]==='this order';
  return restore(ja?lead+(forward?'並び順では':'並びと逆向きに')+from+'が'+to+'を'+(making?'生じ':'剋し')+'ます。':
   lead+(forward?'표시된 순서로 ':'표시된 순서와 반대로 ')+from+' 기운이 '+to+' 기운을 '+(making?'생합니다.':'극합니다.'));
 }
 m=new RegExp('^('+names+'): (visible|in hidden stems only|not found)(?:; ('+names+'): (visible|in hidden stems only|not found))?\\.?$','u').exec(text);
 if(m){
  const labels={'visible':['천간이나 지지에 있음','天干か地支にあり'],'in hidden stems only':['지장간에만 있음','蔵干のみにあり'],'not found':['확인한 범위에 없음','確認範囲になし']};
  const bit=(key,val)=>phase(key)+(ja?'：':': ')+labels[val][i];
  return restore(bit(m[1],m[2])+(m[3]?' · '+bit(m[3],m[4]):''));
 }
 return null;
}


const timingVocabulary={
 'Stem combination':['천간합','天干合'],'Six harmony':['육합','六合'],'Six clash':['육충','六冲'],'Six harm':['육해','六害'],
 'Year':['연주','年柱'],'Month':['월주','月柱'],'Day':['일주','日柱'],'Hour':['시주','時柱'],
 'Daeun':['대운','大運'],'Seun':['세운','年運'],'Wolun':['월운','月運'],'Ilun':['일운','日運'],
 'Visible stem':['천간','天干'],'Principal hidden stem':['지장간 본기','蔵干の本気'],
 'visible stem':['천간','天干'],'principal hidden stem':['지장간 본기','蔵干の本気'],
 'Stem clash':['천간충','天干の冲'],'Half combination':['반합','半会'],'Six break':['육파','六破'],
 'Pair within a punishment trio':['삼형에 속하는 두 지지','三刑を構成する二支'],
 'Direct Wealth':['정재','正財'],'Indirect Wealth':['편재','偏財'],'Direct Officer':['정관','正官'],
 'Seven Killings':['편관(칠살)','偏官（七殺）'],'Direct Resource':['정인','印綬'],'Indirect Resource':['편인','偏印'],
 'Eating God':['식신','食神'],'Hurting Officer':['상관','傷官'],'Rival':['겁재','劫財'],'Peer':['비견','比肩'],
};
const displayMonths='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
const positionCodes={Year:['연','年'],Month:['월','月'],Day:['일','日'],Hour:['시','時']};

// Period records emit fixed rule text; keep this translator on those result
// nodes and use the declared stem/branch axis rather than guessing for Sin.
const periodEvidenceLabels={
 'Observed pillar':['운의 간지','運の干支'],'Visible stem quality':['천간의 음양·오행','天干の陰陽・五行'],'Branch quality':['지지의 음양·오행','地支の陰陽・五行'],
 'Natal day stem':['원국 일간','命式の日干'],'Visible stem Ten God':['천간 십성','天干の通変星'],'Principal hidden stem Ten God':['본기 십성','本気の通変星'],
 'Hidden stem · carryover':['지장간 여기','蔵干の余気'],'Hidden stem · intermediate':['지장간 중기','蔵干の中気'],'Hidden stem · principal':['지장간 본기','蔵干の本気'],
 'Twelve Stages · Earth follows Fire':['12운성 · 토를 화와 같이 봄','十二運 · 土は火に従う'],
 'Twelve Stages · Earth follows Water':['12운성 · 토를 수와 같이 봄','十二運 · 土は水に従う'],
 'Twelve Branch Markers · natal Day':['12신살 · 원국 일지 기준','十二神殺 · 命式の日支基準'],
 'Twelve Branch Markers · natal Year':['12신살 · 원국 연지 기준','十二神殺 · 命式の年支基準'],
 'Day-stem symbolic checks':['일간 기준 신살','日干を基準とする神殺'],
 'Month-branch symbolic checks':['월지 기준 신살','月支を基準とする神殺'],
 'Fixed period checks':['운의 간지에서 보는 신살','運の干支から見る神殺'],
 'Hyosin from natal day stem':['원국 일간 기준 효신살','命式の日干を基準とする梟神'],
 'Dohwa evidence':['도화살 확인 근거','桃花の根拠'],'Yeokma evidence':['역마살 확인 근거','駅馬の根拠'],
 'No match in these checks':['이 기준에 해당 없음','この基準では該当なし'],
 'No match among available checks':['확인한 조건에 해당 없음','確認した条件では該当なし'],
 'Withheld':['미확정','未確定'], 'Ten God withheld':['십성 미확정','通変星は未確定'],
 'Unsettled':['미확정','未確定'],'Match':['해당','該当'],'No match':['해당 없음','該当なし'],
 'No supported pair match.':['해당하는 간지 관계가 없습니다.','当てはまる干支の関係はありません。'],
 'Candidates disagree. Comparison withheld.':['명식 후보에 따라 달라 비교할 수 없습니다.','候補の命式によって異なるため比較できません。'],
 'Birth hour unknown.':['출생 시각을 알 수 없습니다.','出生時刻が不明です。'],
 'Only positions shared by every candidate are compared.':['모든 후보에서 같은 글자만 비교합니다.','すべての候補に共通する干支だけを比較します。'],
 'natal Day branch group':['원국 일지의 삼합','命式の日支の三合'],
 'natal Year branch group':['원국 연지의 삼합','命式の年支の三合'],
 'natal day stem':['원국 일간','命式の日干'],'period stem':['운의 천간','運の天干'],
 'fixed cardinal branch':['자·오·묘·유 기준','子・午・卯・酉の基準'],
 'fixed opening branch':['인·신·사·해 기준','寅・申・巳・亥の基準'],
};
const periodLevelLabels={Daeun:['대운','大運'],Annual:['세운','年運'],'Solar-month':['월운','月運'],Daily:['일운','日運'],period:['대운','大運']};
export function periodEvidenceDisplay(source,lang,scope,{axis=null,field=null}={}){
 if(lang!=='ko'&&lang!=='ja')return null;
 const value=normalizeSiteText(source),ja=lang==='ja',i=ja?1:0;
 const stem=x=>(ja?kanjiStems:stemNames).get(x);
 const branch=x=>(ja?kanjiBranches:branchNames).get(x);
 const pillar=x=>(ja?kanjiPillars:pillarNames).get(x);
 const label=x=>periodEvidenceLabels[x]?.[i];
 const role=x=>timingVocabulary[x]?.[i]??glossary[x]?.[lang]??(x==='withheld'?label('Withheld'):label(x));
 const pack=(name,...items)=>name+(ja?'：':': ')+items.join(ja?'・':' · ');
 const wrap=x=>source.match(/^\s*/u)[0]+x+source.match(/\s*$/u)[0];
 const mark=x=>(ja?jaMarkers:markerNames).get(x)??role(x);
 let m;
 if(scope==='sequence'){
  m=/^Solar months of (\d{4}) in ([^ ]+)\. Each starts at its term; the next boundary is excluded\.$/u.exec(value);
  if(m)return wrap(ja?m[1]+'年の節月（'+m[2]+'）。各月は節入りから次の節入りの直前までです。':m[1]+'년 절기 기준 월운('+m[2]+'). 각 월운은 해당 절입 시각부터 다음 절입 직전까지입니다.');
 }
 if(scope==='aligned'){
  m=/^([A-Z][a-z]* [A-Z][a-z]*) · (.+) → (.+)$/u.exec(value);
  if(m&&pillar(m[1])&&calendarTermLabel.has(m[2])&&calendarTermLabel.has(m[3]))
   return wrap(pillar(m[1])+' · '+calendarTermLabel.get(m[2])[i]+' → '+calendarTermLabel.get(m[3])[i]);
 }
 if(scope==='rows'&&axis){
  m=/^([A-Z][a-z]*) · (annual|monthly|daily|period) ([A-Z][a-z]*)$/u.exec(value);
  const sign=axis==='stem'?stem:axis==='branch'?branch:null;
  if(m&&sign?.(m[1])&&sign(m[3])){
   const scale={annual:'Annual',monthly:'Solar-month',daily:'Daily',period:'period'}[m[2]];
   return wrap(sign(m[1])+' · '+periodLevelLabels[scale][i]+' '+sign(m[3]));
  }
 }
 if(scope==='daeun'){
  const plain={Period:['회차','回'],Pillar:['간지','干支'],'Counted age':['세는나이','数え年'],'Gregorian years':['해당 연도','西暦年'],
   'Forward boundary':['순행 기준 절입','順行の基準となる節入り'],'Reverse boundary':['역행 기준 절입','逆行の基準となる節入り'],
   'Manual selection:':['직접 선택:','手動選択：'],
   '. This overrides the traditional direction rule.':['. 전통적인 방향 계산 대신 적용합니다.','。伝統的な方向の規則に代えて適用します。'],
   'The sequence advances from the birth month; the distance is measured to the next solar-month boundary.':['태어난 달에서 앞으로 순서를 잡고, 출생 시각부터 다음 절입까지의 시간을 씁니다.','生まれ月から順に進み、出生時刻から次の節入りまでの間隔を使います。'],
   'The sequence steps back from the birth month; the distance is measured from the previous solar-month boundary.':['태어난 달에서 거꾸로 순서를 잡고, 앞선 절입부터 출생 시각까지의 시간을 씁니다.','生まれ月から逆に進み、前の節入りから出生時刻までの間隔を使います。'],
  };
  if(plain[value])return wrap(plain[value][i]);
  m=/^Traditional direction: ([A-Z][a-z]*) \((Yang|Yin) birth-year stem\) \+ (Male|Female) gives$/u.exec(value);
  if(m&&stem(m[1])){
   const polarity=m[2]==='Yang'?(ja?'陽':'양'):(ja?'陰':'음');
   const sex=m[3]==='Male'?(ja?'男性':'남성'):(ja?'女性':'여성');
   return wrap(ja?'伝統的な規則：年干'+stem(m[1])+'（'+polarity+'）・'+sex+'なら':'전통 규칙: 연간 '+stem(m[1])+'('+polarity+')과 '+sex+'을 기준으로');
  }
  m=/^Both directions begin beside the same month pillar: ([A-Z][a-z]* [A-Z][a-z]*)\.$/u.exec(value);
  if(m&&pillar(m[1]))return wrap(ja?'順行も逆行も月柱'+pillar(m[1])+'を起点とします。':'순행과 역행 모두 '+pillar(m[1])+' 월주에서 시작합니다.');
  m=/^Period (\d+) \((\d{4}–\d{4})\)$/u.exec(value);
  if(m)return wrap((ja?'第'+m[1]+'大運':m[1]+'번째 대운')+' ('+m[2]+')');
  m=/^Estimated start age: (\d+(?:\.\d+)?)$/u.exec(value);
  if(m)return wrap(ja?'推定開始年齢：満'+m[1]+'歳':'시작 나이: 약 만 '+m[1]+'세');
  m=/^(.+?) · (.+)$/u.exec(value);
  if(m&&calendarTermLabel.has(m[1])){
   const clock=dateWindowBoundaryDisplay(m[2],lang,'clock')??m[2];
   return wrap(calendarTermLabel.get(m[1])[i]+' · '+clock);
  }
 }
 if(scope==='marker'){
  if(value==='Cheonbok')return wrap(ja?'天福':'천복귀인');
  m=/^· Natal ([A-Z][a-z]*) targets ([A-Z][a-z]*); period ([A-Z][a-z]*) · (Match|No match)$/u.exec(value);
  if(m&&stem(m[1])&&branch(m[2])&&branch(m[3]))
   return wrap('· '+(ja?'命式の日干 ':'원국 일간 ')+stem(m[1])+' → '+(ja?'対象 ':'대상 ')+branch(m[2])+' · '+(ja?'運の地支 ':'운의 지지 ')+branch(m[3])+' · '+label(m[4]));
 }
 if(scope==='fields'){
  m=/^(Daeun|Annual|Solar-month|Daily) pillar fields: Ten Gods, hidden stems, stages and markers$/u.exec(value);
  if(m)return wrap(periodLevelLabels[m[1]][i]+(ja?'の詳細：通変星・蔵干・十二運・神殺':' 상세: 십성·지장간·12운성·신살'));
  m=/^([A-Z][a-z]* [A-Z][a-z]*) \(([甲乙丙丁戊己庚辛壬癸][子丑寅卯辰巳午未申酉戌亥])\)$/u.exec(value);
  if(m&&pillar(m[1]))return wrap(ja?m[2]:pillar(m[1])+'('+m[2]+')');
  m=/^([A-Z][a-z]*) · (Yang|Yin) (Wood|Fire|Earth|Metal|Water)$/u.exec(value);
  if(m&&(field==='Visible stem quality'||field==='Branch quality')){
   const sign=field==='Visible stem quality'?stem(m[1]):branch(m[1]);
   if(sign)return wrap(sign+' · '+(m[2]==='Yang'?(ja?'陽':'양'):(ja?'陰':'음'))+glossary[m[3]][lang]);
  }
  if(field==='Natal day stem'&&stem(value))return wrap(stem(value));
  if(field==='Visible stem Ten God'&&role(value))return wrap(role(value));
  if(field?.startsWith('Twelve Stages · ')&&stages.has(value))
   return wrap((ja?jaStages:stages).get(value));
  if(field==='Principal hidden stem Ten God'){
   m=/^([A-Z][a-z]*) · (.+)$/u.exec(value);
   if(m&&stem(m[1])&&role(m[2]))return wrap(stem(m[1])+' · '+role(m[2]));
  }
  m=/^([A-Z][a-z]*) ([甲乙丙丁戊己庚辛壬癸]) · (.+)$/u.exec(value);
  if(m&&stem(m[1])&&role(m[3]))return wrap((ja?m[2]:stem(m[1])+'('+m[2]+')')+' · '+role(m[3]));
  m=/^([A-Z][a-z]*) → ([A-Z][a-z]*)$/u.exec(value);
  if(m&&branch(m[1])&&mark(m[2]))return wrap(branch(m[1])+' → '+mark(m[2]));
  m=/^: natal ([A-Z][a-z]*) → period principal ([A-Z][a-z]*) · (.+) · (Match|No match)$/u.exec(value);
  if(m&&stem(m[1])&&stem(m[2])&&role(m[3]))return wrap((ja?'：命式の日干 ':': 원국 일간 ')+stem(m[1])+' → '+(ja?'運の本気 ':'운의 지장간 본기 ')+stem(m[2])+' · '+role(m[3])+' · '+label(m[4]));
  m=/^Withheld: (natal day stem|natal month branch) unsettled$/u.exec(value);
  if(m)return wrap((m[1]==='natal day stem'?(ja?'命式の日干':'원국 일간'):(ja?'命式の月支':'원국 월지'))+(ja?'が未確定':' 미확정'));
  m=/^Period (stem|branch): ([A-Z][a-z]*)$/u.exec(value);
  if(m){const sign=m[1]==='stem'?stem(m[2]):branch(m[2]);if(sign)return wrap(pack(m[1]==='stem'?(ja?'運の天干':'운의 천간'):(ja?'運の地支':'운의 지지'),sign));}
  if(value==='(unsettled natal anchors withheld)')return wrap(ja?'（確定していない命式の基準は除外）':'(확정되지 않은 원국 기준은 제외)');
  const reasons=value.split(' · ').map(label);
  if(reasons.length&&reasons.every(Boolean))return wrap(reasons.join(ja?'・':' · '));
 }
 if(label(value))return wrap(label(value));
 return null;
}

function pairedLocalClockText(value,ja){
 const m=/^(\d{1,2}) ([A-Za-z]{3}), ((?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d{1,3})?) (GMT(?:[+-]\d{1,2}(?::[0-5]\d)?)?)$/u.exec(value);
 if(!m)return null;
 const month=displayMonths.indexOf(m[2])+1,day=Number(m[1]);
 if(!month||day<1||day>31)return null;
 return (ja?month+'月'+day+'日 ':month+'월 '+day+'일 ')+m[3]+' '+m[4];
}

export function dateWindowBoundaryDisplay(value,language,scope){
 if(language!=='ko'&&language!=='ja')return null;
 const ja=language==='ja',i=ja?1:0,txt=normalizeSiteText(value);
 if(scope==='clock'){
  const date=pairedLocalClockText(txt,ja);
  if(date)return date;
  const dated=/^(\d{1,2}) ([A-Za-z]{3}) (\d{4}), (.+)$/u.exec(txt);
  if(!dated)return null;
  const short=pairedLocalClockText(dated[1]+' '+dated[2]+', '+dated[4],ja);
  return short?dated[3]+(ja?'年':'년 ')+short:null;
 }
 if(scope==='sample'){
  const labels={'Start:':['시작 시각: ','開始時：'],
   'Last included instant:':['비교 구간의 마지막 시각: ','比較区間に含まれる最後の時刻：'],
   'Finish (not included):':['종료 시각(구간에 포함되지 않음): ','終了時刻（区間外）：']};
  return labels[txt]?.[i]??null;
 }
 if(scope!=='cutover')return null;
 if(txt==='(at the end, not during the scheduled window)')return ja?'（終了と同時。比較区間には含まれません）':' (종료 시각과 같아 비교 구간에 포함되지 않습니다)';
 const m=/^(.+) \((Seun|Wolun|Ilun)(?: and (Wolun|Ilun))?\):$/u.exec(txt);
 if(!m)return null;
 const [,name,first,second]=m;
 if(first==='Ilun'&&!second){
  const civil={'Local midnight':['자정에 일운이 바뀌는 시각: ','日運が切り替わる午前0時：'],
   Midnight:['자정에 일운이 바뀌는 시각: ','日運が切り替わる午前0時：'],
   'Late Rat':['야자시 기준으로 일운이 바뀌는 시각: ','日運が切り替わる夜子時の始まり：']};
  return civil[name]?.[i]??null;
 }
 const terms=new Map([
  ['Minor Cold','소한|小寒'],['Start of Spring','입춘|立春'],['Awakening of Insects','경칩|啓蟄'],
  ['Clear and Bright','청명|清明'],['Start of Summer','입하|立夏'],['Grain in Ear','망종|芒種'],
  ['Minor Heat','소서|小暑'],['Start of Autumn','입추|立秋'],['White Dew','백로|白露'],
  ['Cold Dew','한로|寒露'],['Start of Winter','입동|立冬'],['Major Snow','대설|大雪'],
 ]);
 if(!terms.has(name)||first==='Ilun'||second==='Ilun'||first===second)return null;
 const levels={Seun:['세운','年運'],Wolun:['월운','月運']};
 return terms.get(name).split('|')[i]+(ja?'（':' (')+[first,second].filter(Boolean).map(x=>levels[x][i]).join(ja?'・':'·')+(ja?'）：':'): ');
}

const calculatorScopes=[
 ['basics','#natal-basic-summary'],['candidate','#pillars'],['solar','#calendar-trace'],
 ['ten','#ten-gods-pillars'],['spirits','#spirits-pillars'],['stages','#stages-pillars'],
 ['hidden','#hidden-stem-visibility'],['roots','#day-stem-roots'],['hour-candidates','#birth-hour-possibilities'],['void','#void-results'],['cheonmun','#cheonmun-results'],
 ['day-marker','#day-stem-marker-results'],['month-marker','#month-branch-marker-results'],['pair-marker','#pillar-pair-marker-results'],
 ];
const calculatorScopeSelector=calculatorScopes.map(([,selector])=>selector).join(',');
const calculatorScopeById=new Map(calculatorScopes.map(([scope,selector])=>[selector.slice(1),scope]));
export function calculatorResultDisplay(source,language,scope,monthAxis){
 if(language!=='ko'&&language!=='ja')return null;
 const text=normalizeSiteText(source),ja=language==='ja',i=ja?1:0;
 const stem=v=>(ja?kanjiStems:stemNames).get(v);
 const branch=v=>(ja?kanjiBranches:branchNames).get(v);
 const pillar=v=>(ja?kanjiPillars:pillarNames).get(v);
 const place=v=>{const label=positionCodes[v[0].toUpperCase()+v.slice(1).toLowerCase()]?.[i];return label?label+(ja?'柱':'주'):null;};
 const sep=ja?'：':': ',join=ja?'・':' · ';
 const wrap=s=>source.match(/^\s*/u)[0]+s+source.match(/\s*$/u)[0];
 const status={
  Match:['해당','該当'],'No match':['해당 없음','該当なし'],
  'Comparison withheld':['판정 보류','判定保留'],
  'Candidates disagree. Comparison withheld.':['명식 후보마다 달라 판정할 수 없습니다.','命式の候補によって異なるため判定できません。'],
  Ambiguous:['후보가 여럿','候補が複数'],Unknown:['미상','不明'],
  'Birth hour unknown':['생시 미상','出生時刻不明'],
  'Not seen in known positions':['확인된 기둥에는 없음','確認できた柱にはなし'],
 };
 const verdict=v=>status[v]?.[i];
 const role=v=>timingVocabulary[v]?.[i];
 let m;
 if(scope==='candidate'){
  m=/^Year ([A-Z][a-z]* [A-Z][a-z]*) · Month ([A-Z][a-z]* [A-Z][a-z]*) · Day ([A-Z][a-z]* [A-Z][a-z]*)$/u.exec(text);
  if(m&&m.slice(1).every(pillar))return wrap(['Year','Month','Day'].map((p,j)=>place(p)+sep+pillar(m[j+1])).join(join));
  m=/^(.+) · (.+) \(([A-Za-z0-9_+\-]+(?:\/[A-Za-z0-9_+\-]+)*)\) · ((?:year|month|day)(?: and (?:year|month|day))*) can change$/u.exec(text);
  if(m){
   const boundary=m[1]==='Late Rat boundary'?(ja?'夜子時の始まり':'야자시가 시작되는 시각'):calendarTermLabel.get(m[1])?.[i];
   const clock=dateWindowBoundaryDisplay(m[2],language,'clock');
   const fields=m[4].split(' and ').map(place);
   if(boundary&&clock&&fields.every(Boolean))return wrap(boundary+join+clock+' ('+m[3]+')'+join+fields.join(ja?'・':'·')+(ja?'が変わる場合があります。':'가 바뀔 수 있습니다.'));
  }
 }
 if(scope==='solar'){
  m=/^(.+?) \((.+?), inclusive\) to (.+?) \((.+?), exclusive\), local time in ([A-Za-z0-9_+\-]+(?:\/[A-Za-z0-9_+\-]+)*) \(shown to the second\)\.$/u.exec(text);
  if(m){
   const prior=calendarTermLabel.get(m[1])?.[i],next=calendarTermLabel.get(m[3])?.[i];
   const a=dateWindowBoundaryDisplay(m[2],language,'clock'),b=dateWindowBoundaryDisplay(m[4],language,'clock');
   if(prior&&next&&a&&b)return wrap(ja?m[5]+'の現地時刻で、'+prior+'（'+a+'）から'+next+'（'+b+'）の直前までです。':m[5]+' 현지 시각으로 '+prior+'('+a+')부터 '+next+'('+b+') 직전까지입니다.');
  }
 }
 if(scope==='hour-candidates'){
  m=/^([A-Z][a-z]* [A-Z][a-z]*) · (\d{1,2}) clock windows?$/u.exec(text);
  if(m&&pillar(m[1])&&+m[2]>0)return wrap(pillar(m[1])+join+(ja?'時間帯'+m[2]+'件':'시간대 '+m[2]+'곳'));
 }
 if(scope==='roots'){
  m=/^([A-Z][a-z]*) Day Stem \/ ([A-Z][a-z]*) Month$/u.exec(text);
  if(m&&stem(m[1])&&branch(m[2]))return wrap((ja?'日干 ':'일간 ')+stem(m[1])+join+(ja?'月支 ':'월지 ')+branch(m[2]));
  m=/^Principal Hidden Stem ([A-Z][a-z]*):$/u.exec(text);
  if(m&&stem(m[1]))return wrap((ja?'月支の本気 ':'월지 본기 ')+stem(m[1])+(ja?'：':':'));
  m=/^Root evidence: (.+)\.$/u.exec(text);
  if(m){
   const slots={carryover:['여기','余気'],intermediate:['중기','中気'],principal:['본기','本気']};
   const hits=m[1].split(', ').map(row=>{
    const x=/^([A-Z][a-z]*) \((carryover|intermediate|principal)\)$/u.exec(row);
    return x&&stem(x[1])?stem(x[1])+'('+slots[x[2]][i]+')':null;
   });
   if(hits.length<=3&&hits.every(Boolean))return wrap((ja?'通根を支える蔵干：':'통근을 보는 지장간: ')+hits.join(ja?'・':', ')+(ja?'。':'.'));
  }
 }
 if(scope==='basics'&&['Ambiguous','Unknown'].includes(text))return wrap(verdict(text));
 if(scope==='hidden'){
  if(text==='No confirmed visible match; unresolved positions remain.')return wrap(ja?'確定した天干には現れていません。まだ確定していない柱があります。':'확인된 천간에는 드러나지 않았습니다. 아직 확정되지 않은 기둥이 있습니다.');
  m=/^Visible in ((?:Year|Month|Day|Hour)(?:, (?:Year|Month|Day|Hour))*)$/u.exec(text);
  if(m){const cols=m[1].split(', ').map(place);return wrap(cols.join(ja?'・':'·')+(ja?'の天干に現れます':' 천간에 드러남'));}
 }
 if(scope==='ten'){
  m=/^(visible|carryover|intermediate|principal) · ([A-Z][a-z]*)$/u.exec(text);
  if(m&&stem(m[2])){
   const slot={visible:['천간','天干'],carryover:['여기','余気'],intermediate:['중기','中気'],principal:['본기','本気']}[m[1]][i];
   return wrap(slot+join+stem(m[2]));
  }
  m=/^Principal branch role: ([A-Z][a-z]*) → ([A-Z][a-z]*) →$/u.exec(text);
  if(m&&branch(m[1])&&stem(m[2]))return wrap((ja?'地支の本気から見る通変星：':'본기의 십성: ')+branch(m[1])+' → '+stem(m[2])+' →');
 }
 if(scope==='spirits'){
  if(text==='Being seen')return wrap(ja?'人目を引く':'눈에 띄는 모습');
  m=/^Target: ([A-Z][a-z]*) · cycle position (\d{1,2})$/u.exec(text);
  if(m&&branch(m[1])&&+m[2]>=1&&+m[2]<=12)return wrap((ja?'地支：':'지지: ')+branch(m[1])+join+(ja?'巡りの'+m[2]+'番目':'순서 '+m[2]+'번째'));
 }
 if(scope==='stages'){
  m=/^Target: ([A-Z][a-z]*) · (\d{1,2}) steps from ([A-Z][a-z]*)$/u.exec(text);
  if(m&&branch(m[1])&&branch(m[3])&&+m[2]<=11)return wrap((ja?'地支：':'지지: ')+branch(m[1])+join+branch(m[3])+(ja?'から'+m[2]+'つ目':'에서 '+m[2]+'칸'));
 }
 if(['void','cheonmun','day-marker','month-marker','pair-marker'].includes(scope)){
  if(['Comparison withheld','Unknown','Birth hour unknown','Candidates disagree. Comparison withheld.'].includes(text))return wrap(verdict(text));
  m=/^(Year|Month|Day|Hour): (Comparison withheld|Birth hour unknown|Unknown)$/u.exec(text);
  if(m)return wrap(place(m[1])+sep+verdict(m[2]));
  m=/^(?:(Year|Month|Day|Hour): )?([A-Z][a-z]*) · (Match|No match)$/u.exec(text);
  if(m){
   const sign=scope==='month-marker'?(monthAxis==='stem'?stem(m[2]):monthAxis==='branch'?branch(m[2]):null):scope==='pair-marker'?null:branch(m[2]);
   if(sign)return wrap((m[1]?place(m[1])+sep:'')+sign+join+verdict(m[3]));
  }
 }
 if(scope==='day-marker'){
  m=/^Day stem: ([A-Z][a-z]*) · Targets: ([A-Z][a-z]*(?: \/ [A-Z][a-z]*)*)$/u.exec(text);
  if(m&&stem(m[1])){
   const targets=m[2].split(' / ').map(branch);
   if(targets.every(Boolean))return wrap((ja?'日干：':'일간: ')+stem(m[1])+join+(ja?'対象の地支：':'대상 지지: ')+targets.join(ja?'・':'·'));
  }
  m=/^(Previous|Following) branch ([A-Z][a-z]*): (.*)$/u.exec(text);
  if(m&&branch(m[2])){
   const found=m[3].split(', ').map(place);
   const info=verdict(m[3])??(found.every(Boolean)?found.join(ja?'・':'·'):null);
   if(info)return wrap((m[1]==='Previous'?(ja?'一つ前の地支 ':'앞 지지 '):(ja?'一つ後の地支 ':'뒤 지지 '))+branch(m[2])+sep+info);
  }
  m=/^Geollok: ([A-Z][a-z]*) · (Four branches back|Checks its Six Harmony partner)$/u.exec(text);
  if(m&&branch(m[1]))return wrap((ja?'建禄の地支：':'건록 지지: ')+branch(m[1])+join+(m[2]==='Four branches back'?(ja?'この地支から四つ前':'여기서 네 칸 앞'):(ja?'この地支と六合する地支を確認':'이 지지와 육합하는 지지를 확인')));
  m=/^Eating God stem: ([A-Z][a-z]*) · Uses that stem’s fixed Geollok$/u.exec(text);
  if(m&&stem(m[1]))return wrap((ja?'食神の天干：':'식신에 해당하는 천간: ')+stem(m[1])+join+(ja?'この天干の建禄を確認':'이 천간의 건록을 확인'));
  m=/^Target: ([A-Z][a-z]*)$/u.exec(text);
  if(m&&branch(m[1]))return wrap((ja?'対象の地支：':'대상 지지: ')+branch(m[1]));
 }
 if(scope==='month-marker'){
  m=/^Month branch: ([A-Z][a-z]*) · Target: (Stem|Branch) ([A-Z][a-z]*)$/u.exec(text);
  if(m&&branch(m[1])){
   const target=m[2]==='Stem'?stem(m[3]):branch(m[3]);
   if(target)return wrap((ja?'月支：':'월지: ')+branch(m[1])+join+(m[2]==='Stem'?(ja?'対象の天干：':'대상 천간: '):(ja?'対象の地支：':'대상 지지: '))+target);
  }
 }
 if(scope==='pair-marker'){
  m=/^Uses the ([A-Z][a-z]*) day stem for every branch\. Only Indirect Resource matches\.$/u.exec(text);
  if(m&&stem(m[1]))return wrap(ja?'各地支の本気を日干'+stem(m[1])+'と照合し、偏印に当たる位置を示します。':'각 지지의 본기와 일간 '+stem(m[1])+'을 비교해 편인이 나오는 자리를 표시합니다.');
  m=/^(Year|Month|Day|Hour): ([A-Z][a-z]*) · ([A-Za-z ]+) · (Match|No match)$/u.exec(text);
  if(m&&stem(m[2])&&role(m[3]))return wrap(place(m[1])+sep+stem(m[2])+join+role(m[3])+join+verdict(m[4]));
 }
 return null;
}

export function nativeTraceText(source,language,route,natalAxis){
 if(language!=='ko'&&language!=='ja')return null;
 if(!['timing.html','relationship.html','calculator.html','date-selection.html'].includes(route))return null;
 const ja=language==='ja',i=ja?1:0,txt=normalizeSiteText(source);
 const fmt=(sign,axis)=>((axis==='stem'?(ja?kanjiStems:stemNames):axis==='branch'?(ja?kanjiBranches:branchNames):null)?.get(sign))
  ??(stemNames.has(sign)&&branchNames.has(sign)?null:koreanOrKanji(sign));
 function koreanOrKanji(sign){return (ja?kanjiPillars:pillarNames).get(sign)??(ja?kanjiStems:stemNames).get(sign)??(ja?kanjiBranches:branchNames).get(sign)??null;}
 const token=x=>timingVocabulary[x]?.[i]??x;
 const wrap=x=>source.match(/^\s*/u)[0]+x+source.match(/\s*$/u)[0];
 const position=(p,axis)=>positionCodes[p][i]+(axis==='stem'?(ja?'干':'간'):(ja?'支':'지'));
 if(route==='calculator.html'){
  const sign=(value,axis)=>axis==='branch'?fmt(value,'branch'):(ja?kanjiPillars:pillarNames).get(value);
  const labels={Year:['연주','年柱'],Month:['월주','月柱'],Day:['일주','日柱'],Hour:['시주','時柱']};
  const sep=ja?'：':': ', join=ja?'・':' · ';
  let z=/^(Year|Month|Day|Hour): ([A-Z][a-z]* [A-Z][a-z]*) · (Match|No match)$/u.exec(txt);
  if(z&&sign(z[2]))return labels[z[1]][i]+sep+sign(z[2])+join+(z[3]==='Match'?['해당','該当']:['해당 없음','該当なし'])[i];
  z=/^([A-Z][a-z]* [A-Z][a-z]*) · (block starts at|Own stem target:|Anchor)(?: ([A-Z][a-z]*(?: [A-Z][a-z]*)?))?$/u.exec(txt);
  if(z&&sign(z[1])){
   if(z[2]==='Anchor'&&!z[3])return sign(z[1])+join+(ja?'判定の基準':'판정 기준');
   const target=sign(z[3],z[2]==='Own stem target:'?'branch':'pillar');
   if(target)return sign(z[1])+join+(z[2]==='block starts at'?['이 순의 첫 간지: ','同じ旬の最初の干支：']:['판정 기준 천간에 대응하는 지지: ','判定の基準にした天干に対応する地支：'])[i]+target;
  }
  z=/^Six-pair day comparison: ([A-Z][a-z]* [A-Z][a-z]*) · (Match|No match)$/u.exec(txt);
  if(z&&sign(z[1]))return (ja?'六つの対象日柱と照合：':'대상 일주 여섯 쌍과 비교: ')+sign(z[1])+join+(z[2]==='Match'?['해당','該当']:['해당 없음','該当なし'])[i];
  z=/^([A-Z][a-z]* [A-Z][a-z]*), pair (\d{1,2}) of 60: open its directory entry$/u.exec(txt);
  if(z&&sign(z[1])&&+z[2]>=1&&+z[2]<=60)return ja?sign(z[1])+'（六十干支の第'+z[2]+'番）の解説を開く':sign(z[1])+' (육십갑자 '+z[2]+'번째) 해설 열기';
  if(/^(?:year|month|day|hour) [A-Z][a-z]*(?: · (?:year|month|day|hour) [A-Z][a-z]*)+$/u.test(txt)){
   const parts=txt.split(' · ').map(part=>{
    const [p,b]=part.split(' '),v=sign(b,'branch');
    return v?position(p[0].toUpperCase()+p.slice(1),'branch')+' '+v:null;
   });
   if(parts.every(Boolean))return parts.join(join);
  }
 }

 let m=/^(\d{1,2}) ([A-Za-z]{3}) (\d{4}), ((?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d{1,3})?)?)( GMT[+-]\d{1,2}(?::[0-5]\d)?)?$/u.exec(txt);
 if(m){
  const month=displayMonths.indexOf(m[2])+1,day=Number(m[1]),year=Number(m[3]);
  if(month>0&&day>0&&new Date(Date.UTC(year,month-1,day)).getUTCDate()===day){
   return wrap((ja?year+'年'+month+'月'+day+'日 ':year+'년 '+month+'월 '+day+'일 ')+m[4]+(m[5]??''));
  }
 }
 m=/^([A-Za-z]{3}) (\d{1,2}), (\d{4}), ((?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d{1,3})?)?)( GMT[+-]\d{1,2}(?::[0-5]\d)?)?$/u.exec(txt);
 if(m){
  const month=displayMonths.indexOf(m[1])+1,day=Number(m[2]),year=Number(m[3]);
  if(month>0&&day>0&&new Date(Date.UTC(year,month-1,day)).getUTCDate()===day)
   return wrap((ja?year+'年'+month+'月'+day+'日 ':year+'년 '+month+'월 '+day+'일 ')+m[4]+(m[5]??''));
 }

 if(route==='relationship.html'){
  const person=x=>ja?'命式'+x:'명식 '+x;
  m=/^(\d{1,2}) of (\d{1,2}) (comparisons are withheld\. Other cues may appear when birth-time information is available\.|checks could be made\. Unchecked comparisons are not negative evidence\.|checks resolved\. Each range treats unknown checks separately; the two upper bounds need not occur together\.)$/u.exec(txt);
  if(m&&+m[1]<=+m[2]){
   const [,count,total,variant]=m;
   if(variant.startsWith('comparisons'))return wrap(ja?'全'+total+'件のうち'+count+'件は照合できませんでした。出生時刻が分かれば、ほかの関係が見つかることがあります。':'전체 '+total+'건 중 '+count+'건은 비교하지 못했습니다. 생시가 확인되면 다른 관계가 드러날 수 있습니다.');
   const sentence=ja?'全'+total+'件のうち'+count+'件を照合しました。':'전체 '+total+'건 중 '+count+'건을 확인했습니다.';
   return wrap(sentence+(variant.startsWith('checks could')?(ja?'未確認は「該当なし」ではありません。':' 확인하지 못한 항목을 ‘해당 없음’으로 보지 않습니다.'):(ja?'それぞれの範囲に未確認の項目を別々に含めているため、二つの上限が同時に成り立つとは限りません。':' 각 범위는 미확인 항목을 따로 반영하므로, 두 최댓값이 동시에 성립한다는 뜻은 아닙니다.')));
  }
  m=/^Checked (\d{1,2}) of (\d{1,2}) (possible position triples|branch position pairs); (\d{1,2}) could not be checked\.$/u.exec(txt);
  if(m&&+m[1]+ +m[4]===+m[2]){
   const triple=m[3]==='possible position triples';
   return wrap(ja?(triple?'三つの位置の組':'地支の位置の組')+'は全'+m[2]+'組。'+m[1]+'組を確認し、'+m[4]+'組は未確認です。':(triple?'세 자리를 묶은 조합':'지지 자리의 쌍')+' '+m[2]+'개 중 '+m[1]+'개를 확인했습니다. '+m[4]+'개는 미확인입니다.');
  }
  m=/^Reference: Chart ([AB]) Day Stem ([A-Z][a-z]*)\.$/u.exec(txt);
  if(m&&fmt(m[2],'stem'))return wrap((ja?'基準：':'기준: ')+person(m[1])+(ja?'の日干 ':'의 일간 ')+fmt(m[2],'stem'));
  m=/^(Unconfirmed natal positions|Additional in this possibility): ((?:Year|Month|Day|Hour)(?:, (?:Year|Month|Day|Hour))*)\.$/u.exec(txt);
  if(m){
   const head=m[1].startsWith('Unconfirmed')?(ja?'確定していない命式の位置：':'원국에서 확정하지 못한 자리: '):(ja?'この候補で新たに該当する位置：':'이 후보에서 새로 해당하는 자리: ');
   return wrap(head+m[2].split(', ').map(token).join(ja?'・':'·'));
  }
  m=/^Unsettled branches not used: ((?:[AB] (?:Year|Month|Day|Hour))(?:, [AB] (?:Year|Month|Day|Hour))*)\.$/u.exec(txt);
  if(m)return wrap((ja?'地支が確定せず比較に含めなかった位置：':'지지를 확정하지 못해 비교에서 뺀 자리: ')+m[1].split(', ').map(x=>{const [a,p]=x.split(' ');return person(a)+(ja?'の':' ')+position(p,'branch');}).join(ja?'、':', '));
  m=/^(Yang|Yin) (Wood|Fire|Earth|Metal|Water) ([A-Z][a-z]*) is the reference for (Yang|Yin) (Wood|Fire|Earth|Metal|Water) ([A-Z][a-z]*)\.$/u.exec(txt);
  if(m&&fmt(m[3],'stem')&&fmt(m[6],'stem')){
   const p=(pol,ph,sign)=>(pol==='Yang'?(ja?'陽':'양'):(ja?'陰':'음'))+phaseLabel.get(ph)[i]+(ja?'（':' (')+fmt(sign,'stem')+(ja?'）':')');
   return wrap(ja?p(m[1],m[2],m[3])+'を基準に、'+p(m[4],m[5],m[6])+'を読みます。':'기준: '+p(m[1],m[2],m[3])+' · 비교 대상: '+p(m[4],m[5],m[6]));
  }



  m=/^Chart ([AB]) (?:as the base; Chart ([AB]) as the other chart|(Year|Month|Day|Hour) appears in both kinds of cue\.|(Daeun direction|historical symbol))$/u.exec(txt);
  if(m){
   if(m[2])return wrap(ja?person(m[1])+'を基準に'+person(m[2])+'を照合':person(m[1])+'를 기준으로 '+person(m[2])+'와 대조');
   if(m[3])return wrap(ja?person(m[1])+'の'+token(m[3])+'には両方の関係が見られます。':person(m[1])+'의 '+token(m[3])+'에 두 유형의 관계가 함께 나타납니다.');
   const label=m[4]==='Daeun direction'?(ja?'の大運の向き':' 대운 방향'):(ja?'の伝統的な配偶者星':'의 전통 배우자 별');
   return wrap(person(m[1])+label);
  }
  m=/^Chart ([AB]) (Year|Month|Day|Hour) viewed from Chart ([AB])$/u.exec(txt);
  if(m)return wrap(ja?person(m[3])+'を基準に'+person(m[1])+'の'+token(m[2])+'を読む':person(m[3])+'를 기준으로 '+person(m[1])+'의 '+token(m[2])+' 보기');
  m=/^Chart A (Year|Month|Day|Hour) (stem|branch) (\(unknown\)|[A-Z][a-z]*) with Chart B (Year|Month|Day|Hour) (stem|branch) (\(unknown\)|[A-Z][a-z]*)\. (A birth sign is not confirmed\.|Both coordination and adjustment rules appear here\.|A coordination rule appears\.|An adjustment rule appears\.|A different structural rule appears\.|No checked structural rule matches here\.)$/u.exec(txt);
  if(m){
   const label={'A birth sign is not confirmed.':['원국 글자 중 미확인 항목이 있습니다.','命式の干支に未確認のものがあります。'],'Both coordination and adjustment rules appear here.':['맞물리는 관계와 조율이 필요한 관계가 함께 나타납니다.','かみ合う関係と調整を要する関係がともに見られます。'],'A coordination rule appears.':['맞물리는 관계가 확인됩니다.','かみ合う関係が確認できます。'],'An adjustment rule appears.':['조율이 필요한 관계가 확인됩니다.','調整を要する関係が確認できます。'],'A different structural rule appears.':['다른 구조적 관계가 확인됩니다.','別の構造上の関係が確認できます。'],'No checked structural rule matches here.':['확인한 규칙에는 해당하지 않습니다.','照合した規則には該当しません。']}[m[7]][i];
   const sign=(x,axis)=>x==='(unknown)'?(ja?'未確認':'미확인'):fmt(x,axis);
   const a=sign(m[3],m[2]),b=sign(m[6],m[5]);
   if(a&&b)return wrap(person('A')+' '+position(m[1],m[2])+' '+a+(ja?'／':' / ')+person('B')+' '+position(m[4],m[5])+' '+b+(ja?'。':'. ')+label);
  }
  m=/^Chart ([AB]): (No confirmed occurrence; some birth positions remain unchecked\.|Not found among the confirmed birth signs\.)$/u.exec(txt);
  if(m)return wrap(person(m[1])+(ja?'：':': ')+(m[2].startsWith('No confirmed')?(ja?'一致はまだ確認できず、未確認の位置が残っています。':'확인된 일치는 없고, 원국에 아직 확인하지 못한 자리가 있습니다.'):(ja?'命式の確認済みの干支には見られません。':'원국에서 확인한 글자 중에는 해당하는 것이 없습니다.')));
  m=/^(Warmth|Adjustment):$/u.exec(txt);
  if(m)return wrap((m[1]==='Warmth'?(ja?'かみ合う関係':'맞물리는 관계'):(ja?'調整を要する関係':'조율이 필요한 관계'))+(ja?'：':':'));

  m=/^Chart ([AB]) not checked at both observations\.$/u.exec(txt);
  if(m)return wrap(person(m[1])+(ja?'：両時点を照合できませんでした。':': 두 시점의 근거를 모두 확인하지 못했습니다.'));
  m=/^Chart ([AB]) (exact repeat no longer appears|exact repeat now appears|exact repeat at both observations|no exact repeat at either check|no exact repeat at either checked observation) \(([A-Z][a-z]*) to ([A-Z][a-z]*)\)\.$/u.exec(txt);
  if(m&&(natalAxis==='stem'||natalAxis==='branch')&&fmt(m[3],natalAxis)&&fmt(m[4],natalAxis)){
   const states={
    'exact repeat no longer appears':['앞 시점에는 같은 글자와 규칙이 일치했지만, 뒤 시점에는 일치하지 않습니다.','前の時点の一致は、後の時点では見られません。'],
    'exact repeat now appears':['뒤 시점에 같은 글자와 규칙이 새로 일치합니다.','後の時点で同じ干支と規則が新たに一致します。'],
    'exact repeat at both observations':['두 시점 모두 같은 글자와 규칙이 일치합니다.','両時点で同じ干支と規則が一致します。'],
    'no exact repeat at either check':['두 시점 모두 상대 글자와 같은 규칙이 함께 일치하지는 않습니다.','どちらの時点にも、相手の干支と規則の両方が一致する例はありません。'],
    'no exact repeat at either checked observation':['확인한 두 시점 모두 같은 글자와 규칙이 일치하지 않습니다.','確認した両時点で、干支と規則は一致しません。'],
   };
   return wrap(person(m[1])+(ja?'：':': ')+states[m[2]][i]+' '+fmt(m[3],natalAxis)+' → '+fmt(m[4],natalAxis));
  }

  m=/^Chart ([AB]) \/ (Year|Month|Day|Hour) ([A-Z][a-z]*)$/u.exec(txt);
  if(m){
   const sign=fmt(m[3]);
   if(sign)return wrap(person(m[1])+' / '+token(m[2])+' '+sign);
  }
  m=/^Chart A (Year|Month|Day|Hour) ([A-Z][a-z]*) (\/|with) Chart B (Year|Month|Day|Hour) ([A-Z][a-z]*)(:)?$/u.exec(txt);
  if(m&&fmt(m[2])&&fmt(m[5]))return wrap(person('A')+' '+token(m[1])+' '+fmt(m[2])+' / '+person('B')+' '+token(m[4])+' '+fmt(m[5])+(m[6]?(ja?'：':':'):''));
  m=/^([A-Z][a-z]*) in (Year|Month|Day|Hour) branch ([A-Z][a-z]*) \/$/u.exec(txt);
  if(m&&fmt(m[1],'stem')&&fmt(m[3],'branch'))return wrap(position(m[2],'branch')+' '+fmt(m[3],'branch')+(ja?'の本気 ':'의 본기 ')+fmt(m[1],'stem')+' /');
  m=/^Chart ([AB]) only(?:: (\d+(?:\.\d{1,3})?) (hr|h|min|sec|s)|(\.))?$/u.exec(txt);
  if(m){
   const suffix=m[2]?(ja?'：':': ')+m[2]+({hr:['시간','時間'],h:['시간','時間'],min:['분','分'],sec:['초','秒'],s:['초','秒']}[m[3]][i]):m[4]?(ja?'。':'.'):'';
   return wrap(person(m[1])+(ja?'のみ':'에서만')+suffix);
  }
  m=/^Chart ([AB]): (Daeun|Seun|Wolun|Ilun)\.$/u.exec(txt);
  if(m)return wrap(person(m[1])+(ja?'：':': ')+token(m[2])+(ja?'。':'.'));
  m=/^Chart ([AB]): decade (\d{1,2}) \((forward|reverse)\), ([A-Z][a-z]* [A-Z][a-z]*)\.$/u.exec(txt);
  if(m&&fmt(m[4])){
   const flow=m[3]==='forward'?(ja?'順行':'순행'):(ja?'逆行':'역행');
   return wrap(person(m[1])+(ja?'：第'+m[2]+'運（'+flow+'）':': '+m[2]+'번째 대운 ('+flow+')')+' '+fmt(m[4])+(ja?'。':'.'));
  }
  m=/^Chart ([AB]): (Exact repeat in (Daeun|Seun|Wolun|Ilun)|No exact repeat in the checked periods) · (Daeun checked|Daeun not verified)$/u.exec(txt);
  if(m){
   const first=m[3]?(ja?token(m[3])+'で同じ干支と規則が一致':token(m[3])+'에서 같은 글자와 규칙이 일치'):(ja?'照合した運では、同じ干支と規則の一致なし':'확인한 운에서는 같은 글자와 규칙의 일치 없음');
   const last=m[4]==='Daeun checked'?(ja?'大運は確認済み':'대운 확인'):(ja?'大運は未確認':'대운 미확인');
   return wrap(person(m[1])+(ja?'：':': ')+first+(ja?'／':' · ')+last);
  }

  m=/^Chart A (Year|Month|Day|Hour) (stem|branch) (\(unknown\)|[A-Z][a-z]*) with Chart B (Year|Month|Day|Hour) (stem|branch) (\(unknown\)|[A-Z][a-z]*): (checked both birth signs\. No supported structural rule for this pair\.|not checked\. The birth sign marked unknown is needed for this comparison\.)$/u.exec(txt);
  if(m){
   const sign=(x,axis)=>x==='(unknown)'?(ja?'未確認':'미확인'):fmt(x,axis);
   const a=sign(m[3],m[2]),b=sign(m[6],m[5]);
   const confirmed=m[7].startsWith('checked');
   if(a&&b)return wrap(person('A')+' '+position(m[1],m[2])+' '+a+(ja?'／':' / ')+person('B')+' '+position(m[4],m[5])+' '+b+(ja?'：':': ')+(confirmed?(ja?'両方を照合しましたが、該当する規則はありません。':'두 글자를 확인했으나 해당하는 규칙은 없습니다.'):(ja?'未確認の干支があるため、照合を保留しています。':'미확인 글자가 있어 비교하지 않았습니다.')));
  }
  m=/^(Wood|Fire|Earth|Metal|Water) \(([A-Z][a-z]*), Chart ([AB])\) (generates|restrains) (Wood|Fire|Earth|Metal|Water) \(([A-Z][a-z]*), Chart ([AB])\)\.$/u.exec(txt);
  if(m&&fmt(m[2],'stem')&&fmt(m[6],'stem')){
   const phase=(x,stem,chart)=>person(chart)+(ja?'の':'의 ')+phaseLabel.get(x)[i]+(ja?'（':' (')+fmt(stem,'stem')+(ja?'）':')');
   const a=phase(m[1],m[2],m[3]),b=phase(m[5],m[6],m[7]);
   return wrap(ja?a+'は'+b+(m[4]==='generates'?'を生じます。':'を剋します。'):a+'에서 '+b+'로 '+(m[4]==='generates'?'상생 관계가 이어집니다.':'극하는 관계가 성립합니다.'));
  }
  m=/^Some modeled birth charts contain this pair; others do not\. Example compatible Hour Pillars: ([A-Z][a-z]* [A-Z][a-z]*(?:, [A-Z][a-z]* [A-Z][a-z]*)*)\. No birth hour is selected\.$/u.exec(txt);
  if(m){
   const alternatives=m[1].split(', ').map(x=>fmt(x));
   if(alternatives.every(Boolean))return wrap((ja?'命式の候補によって、この組が該当する場合としない場合があります。該当する時柱の例：':'출생 명식 후보에 따라 이 글자 쌍이 해당하는 경우와 그렇지 않은 경우가 있습니다. 해당하는 시주의 예: ')+alternatives.join(ja?'・':'·')+(ja?'。出生時刻は一つに絞っていません。':'. 출생 시각을 하나로 정하지 않았습니다.'));
  }

  m=/^Chart ([AB]) (Year|Month|Day|Hour) ([A-Z][a-z]*)(?: \/ period ([A-Z][a-z]*))?\. (The period repeats the other person’s sign and the selected rule\.|The selected rule recurs with a different sign\.|A different traditional rule matches here\.|No supported match at this position\.|This period is not available for the observation\.)$/u.exec(txt);
  if(m&&(natalAxis==='stem'||natalAxis==='branch')&&fmt(m[3],natalAxis)&&(!m[4]||fmt(m[4],natalAxis))){
   const label={
    'The period repeats the other person’s sign and the selected rule.':['상대 명식과 같은 글자가 나타나며, 선택한 규칙도 일치합니다.','相手の命式と同じ干支が現れ、選んだ規則も成立します。'],
    'The selected rule recurs with a different sign.':['글자는 다르지만 선택한 규칙은 다시 나타납니다.','干支は異なりますが、選んだ規則は再び成立します。'],
    'A different traditional rule matches here.':['이 자리에서는 다른 전통 규칙이 해당합니다.','この位置では別の伝統規則が成立します。'],
    'No supported match at this position.':['확인한 규칙 중 이 자리에 해당하는 것은 없습니다.','この位置に該当する規則は確認できませんでした。'],
    'This period is not available for the observation.':['입력한 시점에서는 이 운을 확인할 수 없습니다.','指定時点のこの運は確認できません。']
   }[m[5]][i];
   return wrap(person(m[1])+' '+position(m[2],natalAxis)+' '+fmt(m[3],natalAxis)+(m[4]?(ja?'／運の干支 ':' / 운의 글자 ')+fmt(m[4],natalAxis):'')+(ja?'。':'. ')+label);
  }
  m=/^Period sign: (not checked|[A-Z][a-z]*) \/ (not checked|[A-Z][a-z]*)\.$/u.exec(txt);
  if(m&&(natalAxis==='stem'||natalAxis==='branch')){
   const sign=x=>x==='not checked'?(ja?'未確認':'미확인'):fmt(x,natalAxis);
   if(sign(m[1])&&sign(m[2]))return wrap((ja?'運の干支：':'운의 글자: ')+sign(m[1])+' / '+sign(m[2])+(ja?'。':'.'));
  }
  m=/^Chart ([AB]): (Same checked evidence|Exact other-chart sign match no longer appears|Exact other-chart sign match now appears|Observed evidence changes|Period not available at one or both observations)\.$/u.exec(txt);
  if(m){
   const status={'Same checked evidence':['확인한 근거가 같습니다.','確認できた根拠は同じです。'],'Exact other-chart sign match no longer appears':['상대 글자와 일치하던 관계가 뒤 시점에는 나타나지 않습니다.','相手の干支との一致は後の時点には見られません。'],'Exact other-chart sign match now appears':['상대 글자와 같은 관계가 뒤 시점에 새로 나타납니다.','相手の干支との一致が後の時点で新たに見られます。'],'Observed evidence changes':['두 시점에서 확인된 근거가 달라집니다.','両時点で確認できた根拠が異なります。'],'Period not available at one or both observations':['한 시점 또는 두 시점 모두 해당 운을 확인할 수 없습니다.','一方または両方の時点で、この運は確認できません。']}[m[2]][i];
   return wrap(person(m[1])+(ja?'：':': ')+status);
  }

  m=/^Chart ([AB]) \/ ([A-Z][a-z]*) with ([A-Z][a-z]*): (The same signs and rule recur\.|The selected rule recurs with a different sign\.|No checked structural rule matches\.)$/u.exec(txt);
  if(m&&(natalAxis==='stem'||natalAxis==='branch')&&fmt(m[2],natalAxis)&&fmt(m[3],natalAxis)){
   const label={'The same signs and rule recur.':['같은 글자와 규칙이 다시 나타납니다.','同じ干支と規則が再び現れます。'],'The selected rule recurs with a different sign.':['글자는 다르지만 선택한 규칙은 다시 나타납니다.','干支は異なりますが、選んだ規則は再び成立します。'],'No checked structural rule matches.':['확인한 규칙에는 해당하지 않습니다.','照合した規則には該当しません。']}[m[4]][i];
   return wrap(person(m[1])+' / '+fmt(m[2],natalAxis)+'·'+fmt(m[3],natalAxis)+(ja?'：':': ')+label);
  }
  m=/^First: (.+); Later: (.+)\.$/u.exec(txt);
  if(m){
   const caption=x=>{
    const decade=/^decade (\d{1,2}), ([A-Z][a-z]* [A-Z][a-z]*)$/u.exec(x);
    if(decade&&fmt(decade[2]))return ja?'第'+decade[1]+'運 '+fmt(decade[2]):decade[1]+'번째 대운 '+fmt(decade[2]);
    const state={'before the first modeled decade':['첫 대운 시작 전','最初の大運が始まる前'],'not included in this comparison':['비교에 넣지 않음','今回の比較に含めない'],'could not be verified':['미확인','未確認']}[x];
    return state?.[i]??null;
   };
   const a=caption(m[1]),b=caption(m[2]);
   if(a&&b)return wrap((ja?'前の時点：':'앞 시각: ')+a+(ja?'／後の時点：':' / 뒤 시각: ')+b+(ja?'。':'.'));
  }

  m=/^: ([A-Z][a-z]*) \/ ([A-Z][a-z]*) \($/u.exec(txt);
  if(m&&(natalAxis==='stem'||natalAxis==='branch')&&fmt(m[1],natalAxis)&&fmt(m[2],natalAxis))
   return wrap((ja?'：':': ')+fmt(m[1],natalAxis)+' / '+fmt(m[2],natalAxis)+' (');

  m=/^Chart A (Year|Month|Day|Hour) (stem|branch) ([A-Z][a-z]*) with Chart B (Year|Month|Day|Hour) (stem|branch) ([A-Z][a-z]*):$/u.exec(txt);
  if(m&&fmt(m[3],m[2])&&fmt(m[6],m[5]))return wrap(person('A')+' '+position(m[1],m[2])+' '+fmt(m[3],m[2])+(ja?'／':' / ')+person('B')+' '+position(m[4],m[5])+' '+fmt(m[6],m[5])+(ja?'：':':'));
  const slots={carryover:['여기','余気'],intermediate:['중기','中気'],principal:['본기','本気']};
  m=/^A ([A-Z][a-z]*) \((carryover|intermediate|principal)\) with B ([A-Z][a-z]*) \((carryover|intermediate|principal)\)(?:; associated phase (Wood|Fire|Earth|Metal|Water))?\.$/u.exec(txt);
  if(m&&fmt(m[1],'stem')&&fmt(m[3],'stem')){
   const note=(x,stem,slot)=>person(x)+' '+fmt(stem,'stem')+(ja?'（':' (')+slots[slot][i]+(ja?'）':')');
   const phase=m[5]?phaseLabel.get(m[5])[i]:null;
   return wrap(note('A',m[1],m[2])+(ja?'／':' / ')+note('B',m[3],m[4])+(phase?(ja?'。対応する五行：':' · 대응 오행: ')+phase:'')+(ja?'。':'.'));
  }
  m=/^Reference Day Stem ([A-Z][a-z]*) \/ target ([A-Z][a-z]* [A-Z][a-z]*)$/u.exec(txt);
  if(m&&fmt(m[1],'stem')&&fmt(m[2]))return wrap((ja?'基準の日干：':'기준 일간: ')+fmt(m[1],'stem')+(ja?'／対象の干支：':' / 대상 간지: ')+fmt(m[2]));
  m=/^(Visible stem|Principal hidden stem): ([A-Z][a-z]*)(?: in ([A-Z][a-z]*))?(?: \/)??$/u.exec(txt);
  if(m&&fmt(m[2],'stem')&&(!m[3]||fmt(m[3],'branch'))){
   const label=m[3]?(ja?fmt(m[3],'branch')+'の蔵干の本気':fmt(m[3],'branch')+'의 지장간 본기'):token(m[1]);
   return wrap(label+(ja?'：':': ')+fmt(m[2],'stem')+(txt.endsWith(' /')?' /':''));
  }
  m=/^([A-Z][a-z]*)(?: in ([A-Z][a-z]*))? \/$/u.exec(txt);
  if(m&&fmt(m[1],'stem')&&(!m[2]||fmt(m[2],'branch')))return wrap((m[2]?fmt(m[2],'branch')+(ja?'の本気 ':'의 본기 '):'')+fmt(m[1],'stem')+' /');
  m=/^: ([A-Z][a-z]*) \/ ([A-Z][a-z]*)$/u.exec(txt);
  if(m&&fmt(m[1],'branch')&&fmt(m[2],'branch'))return wrap((ja?'：':': ')+fmt(m[1],'branch')+' / '+fmt(m[2],'branch'));
  const labels={
   'Both checks made; at least one match':['천간·지지 모두 확인했고, 하나 이상 해당함','天干と地支を確認し、少なくとも一方が該当'],
   'Both checks made; no supported match':['천간·지지 모두 확인했으나 해당 없음','天干と地支を確認したが該当なし'],
   'Only one check could be made':['천간·지지 중 한 쪽만 확인함','天干と地支のうち片方のみ確認'],
   'Neither check could be made':['천간·지지 모두 확인하지 못함','天干と地支のどちらも確認できず'],
  };
  m=/^(.+) \((\d{1,2})\)$/u.exec(txt);
  if(m&&Object.hasOwn(labels,m[1]))return wrap(labels[m[1]][i]+(ja?'（'+m[2]+'組）':' ('+m[2]+'쌍)'));
  m=/^(\d{1,2}) of (\d{1,2}) sign checks resolved\. Unchecked is not a negative result\.$/u.exec(txt);
  if(m&&+m[1]<=+m[2])return wrap(ja?'全'+m[2]+'件のうち'+m[1]+'件を確認しました。未確認は「該当なし」ではありません。':'전체 '+m[2]+'건 중 '+m[1]+'건을 확인했습니다. 확인하지 못한 건을 ‘해당 없음’으로 세지 않습니다.');
  m=/^Stem: (match|no supported match|withheld); branch: (match|no supported match|withheld)\.$/u.exec(txt);
  if(m){
   const state={match:['해당','該当'],'no supported match':['해당 없음','該当なし'],withheld:['미확인','未確認']};
   return wrap((ja?'天干：':'천간: ')+state[m[1]][i]+(ja?'／地支：':' · 지지: ')+state[m[2]][i]);
  }
  const rules={
   'Stem combination':['천간합','天干合','stem'],'Stem clash':['천간충','天干の冲','stem'],
   'Six harmony':['육합','六合','branch'],'Six clash':['육충','六冲','branch'],'Six harm':['육해','六害','branch'],'Six break':['육파','六破','branch'],
   'Half combination':['반합','半会','branch'],'Two-branch punishment':['자묘형','子卯の刑','branch'],
   'Repeated-branch punishment':['자형','自刑','branch'],'Pair within a punishment trio':['삼형에 속하는 두 지지','三刑に含まれる二支','branch'],
   Wonjin:['원진','怨嗔','branch'],Gwimun:['귀문','鬼門関殺','branch'],
   'Hidden combination':['암합','暗合','branch'],'Heavenly Net':['천라','天羅','branch'],'Earthly Net':['지망','地網','branch'],
  };

  m=/^(.+) · ([A-Z][a-z]*) \/ ([A-Z][a-z]*) · A (Year|Month|Day|Hour) with B (Year|Month|Day|Hour)$/u.exec(txt);
  if(m&&Object.hasOwn(rules,m[1])){
   const rule=rules[m[1]],a=fmt(m[2],rule[2]),b=fmt(m[3],rule[2]);
   if(a&&b)return wrap(rule[i]+' · '+a+' / '+b+' · '+person('A')+' '+token(m[4])+' / '+person('B')+' '+token(m[5]));
  }
  m=/^(Year|Month|Day|Hour) ([A-Z][a-z]*) \/ (Year|Month|Day|Hour) ([A-Z][a-z]*): (.+)$/u.exec(txt);
  if(m&&Object.hasOwn(rules,m[5])){
   const rule=rules[m[5]],a=fmt(m[2],rule[2]),b=fmt(m[4],rule[2]);
   if(a&&b)return wrap(position(m[1],rule[2])+' '+a+' / '+position(m[3],rule[2])+' '+b+(ja?'：':': ')+rule[i]);
  }
  m=/^(.+): ([A-Z][a-z]*) \/ ([A-Z][a-z]*) \(A (Year|Month|Day|Hour) with B (Year|Month|Day|Hour)\)$/u.exec(txt);
  if(m&&Object.hasOwn(rules,m[1])){
   const rule=rules[m[1]],a=fmt(m[2],rule[2]),b=fmt(m[3],rule[2]);
   if(a&&b)return wrap(rule[i]+(ja?'：':': ')+a+' / '+b+(ja?'（':' (')+person('A')+' '+token(m[4])+' / '+person('B')+' '+token(m[5])+(ja?'）':')'));
  }
  m=/^(Daeun|Seun|Wolun|Ilun): ([A-Z][a-z]* [A-Z][a-z]*|Same role and same stem basis|Same role, different stem bases|Same Five-Phase relation, different Ten Gods|Different Five-Phase relations|One or both roles are not available)$/u.exec(txt);
  if(m){
   const label={'Same role and same stem basis':['십성과 근거 천간이 같음','通変星も根拠の天干も同じ'],'Same role, different stem bases':['십성은 같고 근거 천간은 다름','通変星は同じで、根拠の天干は異なる'],'Same Five-Phase relation, different Ten Gods':['오행 관계는 같고 십성은 다름','五行の関係は同じで、通変星は異なる'],'Different Five-Phase relations':['오행 관계가 다름','五行の関係が異なる'],'One or both roles are not available':['한쪽 또는 두 쪽의 십성이 미확인','片方または両方の通変星が未確認']}[m[2]]?.[i]??fmt(m[2]);
   if(label)return wrap(token(m[1])+(ja?'：':': ')+label);
  }
  m=/^Chart ([AB]): (?:first modeled decade begins: ([A-Z][a-z]* [A-Z][a-z]*)|Observation is before the first modeled decade)\.$/u.exec(txt);
  if(m&&(!m[2]||fmt(m[2])))return wrap(person(m[1])+(ja?'：':': ')+(m[2]?(ja?'最初の大運は':'첫 대운은 ')+fmt(m[2])+(ja?'から始まります。':'부터 시작합니다.'):(ja?'最初の大運が始まる前です。':'첫 대운이 시작되기 전입니다.')));
  m=/^Chart ([AB]): decade (\d{1,2}) \(([A-Z][a-z]* [A-Z][a-z]*)\); Chart ([AB]): decade (\d{1,2}) \(([A-Z][a-z]* [A-Z][a-z]*)\)\.$/u.exec(txt);
  if(m&&fmt(m[3])&&fmt(m[6]))return wrap([m.slice(1,4),m.slice(4,7)].map(([who,n,sign])=>person(who)+(ja?'：第'+n+'運':': '+n+'번째 대운')+' '+fmt(sign)).join(ja?'／':' · '));

  m=/^(.+) · ([A-Z][a-z]*) \/ ([A-Z][a-z]*) ·$/u.exec(txt);
  if(m&&Object.hasOwn(rules,m[1])){
   const rule=rules[m[1]],a=fmt(m[2],rule[2]),b=fmt(m[3],rule[2]);
   if(a&&b)return wrap(rule[i]+' · '+a+' / '+b+' ·');
  }
  m=/^(Year|Month|Day|Hour) ([A-Z][a-z]*) \/ (Year|Month|Day|Hour) ([A-Z][a-z]*):$/u.exec(txt);
  if(m&&(natalAxis==='stem'||natalAxis==='branch')&&fmt(m[2],natalAxis)&&fmt(m[4],natalAxis)){
   return wrap(position(m[1],natalAxis)+' '+fmt(m[2],natalAxis)+' / '+position(m[3],natalAxis)+' '+fmt(m[4],natalAxis)+(ja?'：':':'));
  }
  m=/^(.+): ([A-Z][a-z]*) \/ ([A-Z][a-z]*) \($/u.exec(txt);
  if(m&&Object.hasOwn(rules,m[1])){
   const rule=rules[m[1]],a=fmt(m[2],rule[2]),b=fmt(m[3],rule[2]);
   if(a&&b)return wrap(rule[i]+(ja?'：':': ')+a+' / '+b+(ja?' （':' ('));
  }
  m=/^Chart ([AB]): Some modeled birth charts contain this pair; others do not\.$/u.exec(txt);
  if(m)return wrap(person(m[1])+(ja?'：命式の候補によって、この組が該当する場合としない場合があります。':': 출생 명식 후보에 따라 이 글자 쌍이 해당하는 경우와 그렇지 않은 경우가 있습니다.'));
  m=/^Example compatible Hour Pillars: ([A-Z][a-z]* [A-Z][a-z]*(?:, [A-Z][a-z]* [A-Z][a-z]*)*)( and others)?\. No birth hour is selected\.$/u.exec(txt);
  if(m){
   const alternatives=m[1].split(', ').map(x=>fmt(x));
   if(alternatives.every(Boolean))return wrap((ja?'該当する時柱の例：':'해당하는 시주의 예: ')+alternatives.join(ja?'・':'·')+(m[2]?(ja?' ほか':' 등'):'')+(ja?'。出生時刻は一つに絞っていません。':'. 출생 시각을 하나로 정하지 않았습니다.'));
  }
  m=/^(.+) \| A (Year|Month|Day|Hour) ([A-Z][a-z]*) \/ B (Year|Month|Day|Hour) ([A-Z][a-z]*)$/u.exec(txt);
  if(m){
   const rule=Object.hasOwn(rules,m[1])?rules[m[1]]:null;
   if(rule){
    const axis=rule[2],a=fmt(m[3],axis),b=fmt(m[5],axis);
    if(a&&b)return wrap(rule[i]+' | A '+position(m[2],axis)+' '+a+' / B '+position(m[4],axis)+' '+b);
   }
  }
  m=/^(.+) \| ([A-Z][a-z]*) \/ ([A-Z][a-z]*)$/u.exec(txt);
  if(m&&Object.hasOwn(rules,m[1])){
   const rule=rules[m[1]],a=fmt(m[2],rule[2]),b=fmt(m[3],rule[2]);
   if(a&&b)return wrap(rule[i]+' · '+a+' / '+b);
  }
 }


 if(route==='date-selection.html'){
  const state={
   'Checked inside both windows':['두 구간에 모두 나타남','両方の時間帯に現れる'],
   'Seen only inside the first checked window':['확인한 두 구간 중 첫 구간에만 나타남','確認した二つの時間帯のうち最初だけに現れる'],
   'Seen only inside the second checked window':['확인한 두 구간 중 둘째 구간에만 나타남','確認した二つの時間帯のうち二つ目だけに現れる'],
   'Seen in the second window; first window evidence unavailable':['둘째 구간에서 확인됨. 첫 구간은 미확인','二つ目の時間帯で確認。最初は未確認'],
   'Seen in the first window; second window evidence unavailable':['첫 구간에서 확인됨. 둘째 구간은 미확인','最初の時間帯で確認。二つ目は未確認'],
  };
  const elapsed=x=>{
   if(x==='not occupied')return ja?'該当する時間なし':'해당 시간 없음';
   if(x==='elapsed time not checked')return ja?'経過時間は未確認':'경과 시간 미확인';
   const hit=/^(\d{1,3}(?:,\d{3})*(?:\.\d{1,3})?) (min|sec)$/u.exec(x);
   if(!hit)return null;
   return hit[1]+(hit[2]==='min'?'분':'초').replace(/분|초/u,k=>ja?(k==='분'?'分':'秒'):k);
  };
  m=/^(First|Second) window: (.+)$/u.exec(txt);
  if(m&&elapsed(m[2]))return wrap((m[1]==='First'?(ja?'最初の時間帯':'첫 구간'):(ja?'二つ目の時間帯':'둘째 구간'))+(ja?'：':': ')+elapsed(m[2]));
  m=/^([A-Z][a-z]* [A-Z][a-z]*): (.+)\.$/u.exec(txt);
  if(m&&fmt(m[1])&&Object.hasOwn(state,m[2]))return wrap(fmt(m[1])+(ja?'：':': ')+state[m[2]][i]);
  m=/^First date Ilun: ([A-Z][a-z]*); second date Ilun: ([A-Z][a-z]*)\.$/u.exec(txt);
  if(m&&fmt(m[1],'branch')&&fmt(m[2],'branch'))return wrap((ja?'最初の日の日運の地支：':'첫 날짜 일운의 지지: ')+fmt(m[1],'branch')+(ja?'／二つ目の日の日運の地支：':' · 둘째 날짜 일운의 지지: ')+fmt(m[2],'branch'));
  m=/^At the start: (.+) \/ ([A-Z][a-z]* [A-Z][a-z]*)$/u.exec(txt);
  if(m&&fmt(m[2])){
   const clock=pairedLocalClockText(m[1],ja);
   if(clock)return wrap((ja?'開始時：':'시작 시각: ')+clock+(ja?'／':' / ')+fmt(m[2]));
  }
  m=/^([A-Z][a-z]*): (?:(First|Second) window has (.+) more matched time|Equal on both \((.+) each\)|No match in either window)\.$/u.exec(txt);
  if(m&&fmt(m[1],'branch')){
   const tag=fmt(m[1],'branch')+(ja?'：':': ');
   if(m[2]&&elapsed(m[3]))return wrap(tag+(m[2]==='First'?(ja?'最初の時間帯':'첫 구간'):(ja?'二つ目の時間帯':'둘째 구간'))+(ja?'で該当時間が'+elapsed(m[3])+'長い。':'에서 해당 시간이 '+elapsed(m[3])+' 더 깁니다.'));
   if(m[4]&&elapsed(m[4]))return wrap(tag+(ja?'どちらも'+elapsed(m[4])+'で同じ。':'두 구간 모두 '+elapsed(m[4])+'으로 같습니다.'));
   if(!m[2]&&!m[4])return wrap(tag+(ja?'どちらの時間帯にも該当なし。':'두 구간 모두 해당 없음.'));
  }

  m=/^(First date: )([A-Z][a-z]*(?:, [A-Z][a-z]*)*|none); second date: ([A-Z][a-z]*(?:, [A-Z][a-z]*)*|none)(\.|;)$/u.exec(txt);
  if(m){
   const branches=x=>x==='none'?(ja?'該当なし':'해당 없음'):(x.split(', ').every(a=>fmt(a,'branch'))?x.split(', ').map(a=>fmt(a,'branch')).join(ja?'・':'·'):null);
   const a=branches(m[2]),b=branches(m[3]);
   if(a&&b)return wrap((ja?'最初の日：':'첫 날짜: ')+a+(ja?'／二つ目の日：':' · 둘째 날짜: ')+b+(ja?'。':'.'));
  }
  m=/^(Daeun|Seun|Wolun|Ilun): ([A-Z][a-z]* [A-Z][a-z]*)(?: (\/|to|\u2192) ([A-Z][a-z]* [A-Z][a-z]*))?(\.)?$/u.exec(txt);
  if(m&&fmt(m[2])&&(!m[4]||fmt(m[4])))return wrap(token(m[1])+(ja?'：':': ')+fmt(m[2])+(m[4]?(m[3]==='/'?' / ':' → ')+fmt(m[4]):'')+(m[5]?(ja?'。':'.'):''));
  m=/^(?:Birth chart|Natal(?: chart)?) × ([A-Z][a-z]* [A-Z][a-z]*)(?: day)?$/iu.exec(txt);
  if(m&&fmt(m[1]))return wrap((ja?'命式 × ':'원국 × ')+fmt(m[1])+(ja?'の日':'일'));
  m=/^(Year|Month|Day|Hour) branch ([A-Z][a-z]*) \/ ([A-Z][a-z]*): (Six harmony|Six clash|Six harm|Six break|Half combination|Pair within a punishment trio)$/u.exec(txt);
  if(m&&fmt(m[2],'branch')&&fmt(m[3],'branch'))return wrap(position(m[1],'branch')+' '+fmt(m[2],'branch')+' / '+fmt(m[3],'branch')+(ja?'：':': ')+token(m[4]));
  m=/^(\d{4}-\d{2}-\d{2}) and (\d{4}-\d{2}-\d{2})\. (?:Natal|Birth) (?:location|position): (Year|Month|Day|Hour)\.$/u.exec(txt);
  if(m)return wrap(m[1]+(ja?'と':' 및 ')+m[2]+(ja?'。命式の位置：':'. 원국 자리: ')+token(m[3])+(ja?'。':'.'));

  m=/^(Year|Month|Day|Hour) (stem|branch) ([A-Z][a-z]*) \/ ([A-Z][a-z]*):$/u.exec(txt);
  if(m&&fmt(m[3],m[2])&&fmt(m[4],m[2]))return wrap(position(m[1],m[2])+' '+fmt(m[3],m[2])+' / '+fmt(m[4],m[2])+(ja?'：':':'));
  m=/^(Just before|At the boundary):$/u.exec(txt);
  if(m)return wrap((m[1]==='Just before'?(ja?'切り替え直前':'경계 직전'):(ja?'切り替え時':'경계 시각'))+(ja?'：':':'));
  const intervalOrder={
   'First window is longer in every possible birth case.':['모든 출생 후보에서 첫 구간의 해당 시간이 더 깁니다.','どの出生候補でも最初の時間帯の該当時間が長くなります。'],
   'Second window is longer in every possible birth case.':['모든 출생 후보에서 둘째 구간의 해당 시간이 더 깁니다.','どの出生候補でも二つ目の時間帯の該当時間が長くなります。'],
   'The windows have equal checked time in every possible birth case.':['모든 출생 후보에서 두 구간의 해당 시간이 같습니다.','どの出生候補でも二つの時間帯の該当時間は同じです。'],
   'First window is never shorter; the windows can tie.':['첫 구간의 해당 시간이 더 길거나 같습니다.','最初の時間帯の該当時間は長いか、同じです。'],
   'Second window is never shorter; the windows can tie.':['둘째 구간의 해당 시간이 더 길거나 같습니다.','二つ目の時間帯の該当時間は長いか、同じです。'],
   'Which window is longer depends on the possible birth Day branch.':['일지 후보에 따라 어느 구간이 더 긴지 달라집니다.','日支の候補によって、どちらの該当時間が長いかが変わります。'],
   'Which window is longer depends on the possible birth Hour branch.':['시지 후보에 따라 어느 구간이 더 긴지 달라집니다.','時支の候補によって、どちらの該当時間が長いかが変わります。'],
  };
  m=/^(Six harmony|Six clash|Six harm|Six break|Half combination|Pair within a punishment trio): (.+)$/u.exec(txt);
  if(m&&Object.hasOwn(intervalOrder,m[2]))return wrap(token(m[1])+(ja?'：':': ')+intervalOrder[m[2]][i]);
  return null;
 }
 if(route!=='timing.html'&&route!=='calculator.html')return null;
 m=/^Read about (Eating God|Direct Resource|Direct Wealth|Seven Killings|Hurting Officer|Peer|Rival|Indirect Resource|Indirect Wealth|Direct Officer)$/u.exec(txt);
 if(m)return wrap(ja?token(m[1])+'の解説を読む':token(m[1])+' 해설 보기');
 if(route!=='timing.html')return null;
 m=/^Ten Gods below use the confirmed natal Day Stem ([A-Z][a-z]*)\.$/u.exec(txt);
 if(m&&fmt(m[1],'stem'))return wrap(ja?'以下の通変星は、確定した日干の'+fmt(m[1],'stem')+'を基準に求めています。':'아래 십성은 확정된 일간('+fmt(m[1],'stem')+')을 기준으로 봅니다.');
 m=/^(Year|Month|Day|Hour) (stem|branch) ([A-Z][a-z]*): (Stem combination|Stem clash|Six harmony|Six clash|Six harm|Six break|Half combination|Two-branch punishment|Pair within a punishment trio)$/u.exec(txt);
 if(m&&fmt(m[3],m[2]))return wrap(position(m[1],m[2])+' '+fmt(m[3],m[2])+(ja?'：':': ')+(m[4]==='Two-branch punishment'?(ja?'子卯の刑':'자묘형'):token(m[4])));
 m=/^(Daeun|Seun|Wolun|Ilun) ([A-Z][a-z]* [A-Z][a-z]*)$/u.exec(txt);
 if(m&&fmt(m[2]))return wrap(token(m[1])+' '+fmt(m[2]));
 m=/^(Seun \(solar year\)|Wolun \(solar month\)): ([A-Z][a-z]* [A-Z][a-z]*) to ([A-Z][a-z]* [A-Z][a-z]*)$/u.exec(txt);
 if(m&&fmt(m[2])&&fmt(m[3]))return wrap(token(m[1].split(' ')[0])+(ja?'：':': ')+fmt(m[2])+' → '+fmt(m[3]));
 m=/^(\d{1,2}) matched among (\d{1,2}) of (\d{1,2}) locations checked\. The full count is withheld\.$/u.exec(txt);
 if(m&&+m[1]<=+m[2]&&+m[2]<+m[3])return wrap(ja?'全'+m[3]+'か所のうち'+m[2]+'か所を確認し、'+m[1]+'か所が該当しました。全体の件数は確定していません。':'전체 '+m[3]+'곳 중 '+m[2]+'곳을 확인했고, '+m[1]+'곳이 해당합니다. 전체 건수는 확정할 수 없습니다.');

 const horizons=(raw,delimiter=', ')=>{
  const keys=raw.split(delimiter);
  return keys.every(key=>['Daeun','Seun','Wolun','Ilun'].includes(key))?keys.map(token).join(ja?'・':'·'):null;
 };
 m=/^(Same on both sides|Some evidence is unavailable in|Timing roles not checked on both dates|Not checked here): (.+)\.$/u.exec(txt);
 if(m&&horizons(m[2])){
  const label={'Same on both sides':['두 시점에 같은 운','両時点で変わらない運'],'Some evidence is unavailable in':['일부 근거를 확인하지 못한 운','一部の根拠を確認できなかった運'],'Timing roles not checked on both dates':['두 날짜를 모두 확인하지 못한 십성의 범위','両日で通変星を照合できなかった運'],'Not checked here':['이 비교에서 확인하지 않은 운','ここでは照合していない運']}[m[1]][i];
  return wrap(label+(ja?'：':': ')+horizons(m[2]));
 }
 m=/^Periods not checked: ((?:(?:First|Later): (?:Daeun|Seun|Wolun|Ilun)(?:, (?:Daeun|Seun|Wolun|Ilun))*)(?:; (?:First|Later): (?:Daeun|Seun|Wolun|Ilun)(?:, (?:Daeun|Seun|Wolun|Ilun))*)?)\.$/u.exec(txt);
 if(m){
  const fragments=m[1].split('; ').map(x=>{const [t,list]=x.split(': ');return (t==='First'?(ja?'前の時点の':'앞 시점의 '):(ja?'後の時点の':'뒤 시점의 '))+horizons(list);});
  return wrap((ja?'照合できなかった運：':'비교하지 못한 운: ')+fragments.join(ja?'、':'; '));
 }
 m=/^Daeun \((next from the first observation|last entered by the later observation)\): (could not be verified|no adjacent modeled decade|direction not selected)\.$/u.exec(txt);
 if(m){
  const start=m[1]==='next from the first observation';
  const reason={'could not be verified':['확인할 수 없습니다.','確認できません。'],'no adjacent modeled decade':['계산 범위에 해당 대운이 없습니다.','計算範囲に該当する大運がありません。'],'direction not selected':['순행·역행을 선택하지 않았습니다.','順行・逆行が選ばれていません。']}[m[2]][i];
  return wrap((start?(ja?'最初の時点の次の大運：':'앞 시점의 다음 대운: '):(ja?'後の時点までに始まった最後の大運：':'뒤 시점까지 마지막으로 시작한 대운: '))+reason);
 }
 m=/^(Daeun|Seun|Wolun|Ilun) and (Daeun|Seun|Wolun|Ilun) \/ birth (Year|Month|Day|Hour) branch ([A-Z][a-z]*)$/u.exec(txt);
 if(m&&fmt(m[4],'branch'))return wrap(token(m[1])+(ja?'・':'·')+token(m[2])+(ja?'／命式の':' / 원국 ')+position(m[3],'branch')+' '+fmt(m[4],'branch'));
 m=/^Modeled decade at the observation: (\d{1,2}) \(([A-Z][a-z]* [A-Z][a-z]*)\)\.$/u.exec(txt);
 if(m&&fmt(m[2]))return wrap(ja?'指定時点の大運：第'+m[1]+'運（'+fmt(m[2])+'）':'입력한 시점의 대운: '+m[1]+'번째 ('+fmt(m[2])+')');
 m=/^(Year|Month|Day|Hour) branch ([A-Z][a-z]*): (?:matched (.+) first, (.+) later|no checked structural match at either observation)\.$/u.exec(txt);
 if(m&&fmt(m[2],'branch')){
  const natal=position(m[1],'branch')+' '+fmt(m[2],'branch')+(ja?'：':': ');
  if(!m[3])return wrap(natal+(ja?'照合した範囲では、どちらの時点にも該当なし。':'확인한 범위에서는 두 시점 모두 해당 없음.'));
  const rules=x=>{
   if(x==='none')return ja?'該当なし':'해당 없음';
   const labels=x.split(', ');
   return labels.every(k=>['Six harmony','Six clash','Six harm','Six break','Half combination','Pair within a punishment trio'].includes(k))?labels.map(token).join(ja?'・':'·'):null;
  };
  const first=rules(m[3]),later=rules(m[4]);
  if(first&&later)return wrap(natal+(ja?'前 '+first+'、後 '+later+'。':'앞 시점 '+first+' / 뒤 시점 '+later+'.'));
 }

 m=/^(Previous|Following) branch ([A-Z][a-z]*): (year|month|day|hour)(?:, (year|month|day|hour))*$/u.exec(txt);
 if(m&&fmt(m[2],'branch')){
  const places=txt.split(': ')[1].split(', ').map(x=>token(x[0].toUpperCase()+x.slice(1))).join(ja?'・':'·');
  return wrap((m[1]==='Previous'?(ja?'一つ前の地支':'앞 지지'):(ja?'一つ後の地支':'뒤 지지'))+' '+fmt(m[2],'branch')+(ja?'：':': ')+places);
 }
 m=/^(Eating God|Direct Resource|Direct Wealth|Seven Killings|Hurting Officer|Peer|Rival|Indirect Resource|Indirect Wealth|Direct Officer) ([A-Z][a-z]*)$/u.exec(txt);
 if(m&&fmt(m[2],'stem'))return wrap(token(m[1])+(ja?'（':' (')+fmt(m[2],'stem')+(ja?'）':')'));
 m=/^At this same boundary, Seun also changes from ([A-Z][a-z]* [A-Z][a-z]*) to ([A-Z][a-z]* [A-Z][a-z]*)\.$/u.exec(txt);
 if(m&&fmt(m[1])&&fmt(m[2]))return wrap(ja?'同じ時刻に、年運も'+fmt(m[1])+'から'+fmt(m[2])+'へ切り替わります。':'같은 시각에 세운도 '+fmt(m[1])+'에서 '+fmt(m[2])+'로 바뀝니다.');
 m=/^Modeled active decade: (.+) to (.+) \(end excluded\)\.$/u.exec(txt);
 if(m){
  const a=nativeTraceText(m[1],language,route),b=nativeTraceText(m[2],language,route);
  if(a&&b)return wrap(ja?'この時点の大運：'+a+'から'+b+'まで（終了時刻を含まない）':'이 시점의 대운: '+a+'부터 '+b+' 직전까지');
 }
 m=/^In the selected (forward|reverse) sequence, modeled decade (\d{1,2}) supplies ([A-Z][a-z]*)\.$/u.exec(txt);
 if(m&&fmt(m[3],'branch')){
  const sign=fmt(m[3],'branch'),direct=m[1]==='forward'?(ja?'順行':'순행'):(ja?'逆行':'역행');
  return wrap(ja?direct+'の第'+m[2]+'運では、地支に'+sign+'が現れます。':direct+'으로 계산한 '+m[2]+'번째 대운의 지지는 '+sign+'입니다.');
 }
 m=/^(Not all natal positions were confirmed|Unsettled birth branches not used|Unresolved birth signs|Unsettled birth signs, not checked): ((?:(?:Year|Month|Day|Hour)(?: stem| branch)?)(?:, (?:Year|Month|Day|Hour)(?: stem| branch)?)*)\.$/u.exec(txt);
 if(m){
  const slots=m[2].split(', ').map(x=>{const [p,axis]=x.split(' ');return axis?position(p,axis):token(p);});
  const label={'Not all natal positions were confirmed':['확정하지 못한 기둥','確定していない柱'],'Unsettled birth branches not used':['지지를 확정하지 못해 비교에서 뺀 기둥','地支が確定せず比較に含めなかった柱'],'Unresolved birth signs':['확정하지 못한 원국 글자','確定していない命式の干支'],'Unsettled birth signs, not checked':['원국 글자를 확정하지 못해 비교에서 뺀 자리','干支が確定せず比較に含めなかった箇所']}[m[1]][i];
  return wrap(label+(ja?'：':': ')+slots.join(ja?'・':'·'));
 }
 m=/^Possible totals across the recorded birth-time candidates: (.+) out of (\d{1,2})\. No birth time is selected\.$/u.exec(txt);
 if(m&&/^(?:\d{1,2})(?:(?:, | or |, or )\d{1,2})*$/u.test(m[1])){
  const options=m[1].match(/\d+/gu);
  if(options.every(x=>+x<=+m[2]))return wrap(ja?'出生時刻の候補によって、全'+m[2]+'か所のうち'+options.join('・')+'か所が該当します。出生時刻は一つに絞っていません。':'출생 시각 후보에 따라 전체 '+m[2]+'곳 중 '+options.join('곳, ')+'곳이 해당할 수 있습니다. 출생 시각을 하나로 정하지 않았습니다.');
 }
 m=/^(Daeun \d{1,2} [A-Z][a-z]* [A-Z][a-z]*; Seun [A-Z][a-z]* [A-Z][a-z]*; Wolun [A-Z][a-z]* [A-Z][a-z]*; Ilun [A-Z][a-z]* [A-Z][a-z]*)\.$/u.exec(txt);
 if(m){
  const parts=m[1].split('; ').map(x=>{const [period,...rest]=x.split(' '),no=period==='Daeun'?rest.shift():null;
   const sign=fmt(rest.join(' '));return sign?token(period)+(no?(ja?' 第'+no+'運':' '+no+'번째'):'')+' '+sign:null;});
  if(parts.every(Boolean))return wrap(parts.join(ja?'／':' · '));
 }

 m=/^Confirmed birth anchors?: ((?:Year|Month|Day|Hour) [A-Z][a-z]*(?:; (?:Year|Month|Day|Hour) [A-Z][a-z]*)*)\.$/u.exec(txt);
 if(m){
  const items=m[1].split('; ').map(x=>{const [p,sign]=x.split(' ');return fmt(sign,'branch')?position(p,'branch')+' '+fmt(sign,'branch'):null;});
  if(items.every(Boolean))return wrap((ja?'確認できた命式の地支：':'원국에서 확인한 지지: ')+items.join(ja?'、':', '));
 }
 m=/^((?:year|month|day|hour) (?:stem|branch) [A-Z][a-z]*(?: · (?:year|month|day|hour) (?:stem|branch) [A-Z][a-z]*)+)$/u.exec(txt);
 if(m){
  const parts=m[1].split(' · ').map(x=>{const [p,axis,sign]=x.split(' ');return fmt(sign,axis)?position(p[0].toUpperCase()+p.slice(1),axis)+' '+fmt(sign,axis):null;});
  if(parts.every(Boolean))return wrap(parts.join(' · '));
 }
 m=/^The pair with ([A-Z][a-z]*) still appears, but is (.+)\.$/u.exec(txt);
 if(m&&(natalAxis==='stem'||natalAxis==='branch')&&fmt(m[1],natalAxis)){
  const chunks=m[2].split('; ').map(x=>{
   const line=/^(no longer in|now also in) (.+)$/u.exec(x);
   if(!line||!horizons(line[2],' and '))return null;
   const list=horizons(line[2],' and ');
   return ja?(line[1]==='no longer in'?list+'には見られなくなり':list+'にも現れるようになりました'):(line[1]==='no longer in'?list+'에서는 더 이상 나타나지 않고':list+'에도 새로 나타납니다');
  });
  if(chunks.every(Boolean)){
   const last=chunks.at(-1);
   if(last.endsWith(ja?'なくなり':'않고'))chunks[chunks.length-1]=last.replace(ja?/なくなり$/u:/않고$/u,ja?'なくなりました':'않습니다');
   return wrap((ja?fmt(m[1],natalAxis)+'との組み合わせは引き続き見られますが、':'상대 글자('+fmt(m[1],natalAxis)+')와 맺는 관계는 이어집니다. 다만 ')+chunks.join(ja?'、':', ')+(ja?'。':'.'));
  }
 }
 m=/^These are Day Stems found in (\d{1,3}) feasible birth charts\. The two dates are compared separately for each possible Day Stem, without choosing a birth time or an active Daeun\.$/u.exec(txt);
 if(m&&Number(m[1])>0)return wrap(ja?'計算上あり得る'+m[1]+'通りの命式に現れる日干です。出生時刻と大運を一つには決めず、日干の候補ごとに二つの日時を比べます。':'가능한 명식 '+m[1]+'가지에서 나온 일간입니다. 출생 시각이나 대운을 하나로 정하지 않고, 일간 후보별로 두 시각을 비교합니다。'.replace('。','.'));
 m=/^If the birth Day Stem is ([A-Z][a-z]*)$/u.exec(txt);
 if(m&&fmt(m[1],'stem')){
  const stem=fmt(m[1],'stem');
  return wrap(ja?'日干が'+stem+'の場合':stem+' 일간이라면');
 }
 m=/^These are the occupied intervals between the two entered clocks in ([A-Za-z0-9_+-]+(?:\/[A-Za-z0-9_+-]+){0,3})\. At Ipchun the solar year and month can change together\. This is not a forecast\.$/u.exec(txt);
 if(m){
  try{new Intl.DateTimeFormat('en',{timeZone:m[1]});return wrap(ja?m[1]+'の現地時刻で、指定した二つの時刻の間に年運と月運が切り替わる区間を示します。立春では、年運と月運が同時に切り替わることがあります。':'두 시각 사이 구간을 '+m[1]+' 현지 시각으로 표시합니다. 입춘을 지나면 세운과 월운이 같은 시각에 바뀔 수 있습니다.');}catch{}
 }

 m=/^(Year|Month|Day|Hour) branch: ([A-Z][a-z]*) with ([A-Z][a-z]*);$/u.exec(txt);
 if(m&&fmt(m[2],'branch')&&fmt(m[3],'branch'))return wrap(position(m[1],'branch')+(ja?'：':': ')+fmt(m[2],'branch')+(ja?'と':'·')+fmt(m[3],'branch')+(ja?'；':';'));
 m=/^Both sides are read from the same birth Day Stem: ([A-Z][a-z]*)\. The visible stem and principal hidden stem are checked separately\.$/u.exec(txt);
 if(m&&fmt(m[1],'stem'))return wrap(ja?'どちらも日干の'+fmt(m[1],'stem')+'を基準に読みます。天干と蔵干の本気は別々に確認します。':'두 시점 모두 원국의 일간('+fmt(m[1],'stem')+')을 기준으로 읽습니다. 천간과 지장간의 본기는 따로 확인합니다.');
 m=/^((?:Year|Month|Day|Hour) .+)\. Not found in the checked month roles\.$/u.exec(txt);
 if(m){
  const sets=m[1].split('; ').map(item=>{
   const group=/^(Year|Month|Day|Hour) (.+)$/u.exec(item);
   if(!group)return null;
   const stems=group[2].split(', ').map(value=>{
    const pair=/^([A-Z][a-z]*) \(([A-Za-z ]+)\)$/u.exec(value);
    if(!pair||!fmt(pair[1],'stem')||token(pair[2])===pair[2])return null;
    return fmt(pair[1],'stem')+(ja?'（':' (')+token(pair[2])+(ja?'）':')');
   });
   return stems.every(Boolean)?positionCodes[group[1]][i]+(ja?'：':': ')+stems.join(ja?'、':', '):null;
  });
  if(sets.every(Boolean))return wrap(sets.join(ja?'。':'; ')+(ja?'。確認した月運の通変星には見られません。':'. 확인한 월운의 십성에는 나타나지 않습니다.'));
 }
 const validZone=zone=>{try {new Intl.DateTimeFormat('en',{timeZone:zone});return true;}catch{return false;}};
 const periodList=(raw,delimiter)=>{
  const bits=raw.split(delimiter);
  if(bits.length<1||bits.length>4)return null;
  const rows=bits.map(x=>{
   const b=/^(Daeun|Seun|Wolun|Ilun) ([A-Z][a-z]*(?: [A-Z][a-z]*)?)$/u.exec(x.trim());
   if(!b)return null;
   const sign=b[2].includes(' ')?fmt(b[2]):fmt(b[2],'branch');
   return sign?token(b[1])+' '+sign:null;
  });
  return rows.every(Boolean)?rows.join(' · '):null;
 };
 m=/^([:;]) ([A-Z][a-z]+) with ([A-Z][a-z]+) \(((?:Daeun|Seun|Wolun|Ilun)(?:, (?:Daeun|Seun|Wolun|Ilun)){0,3})\)$/u.exec(txt);
 if(m){
  const axis=(a,b)=>[a,b].some(x=>stemNames.has(x)&&!branchNames.has(x))?'stem':'branch';
  const ax=axis(m[2],m[3]),a=fmt(m[2],ax),b=fmt(m[3],ax);
  if(a&&b)return wrap(m[1]+' '+a+'↔'+b+' ('+m[4].split(', ').map(token).join('·')+')');
 }
 m=/^([:.]) ([A-Z][a-z]*(?: \/ | and )[A-Z][a-z]*(?:(?: \/ | and )[A-Z][a-z]*)?)([.:])$/u.exec(txt);
 if(m){
  const all=m[2].split(/ \/ | and /u).map(x=>fmt(x,'branch'));
  if(all.every(Boolean))return wrap(m[1]+' '+all.join(' / ')+m[3]);
 }
 m=/^(Immediately before: )(.+)\. At the cutover: (.+)\.$/u.exec(txt);
 if(m){const before=periodList(m[2],', '),after=periodList(m[3],', ');
  if(before&&after)return wrap(ja?'切り替え直前：'+before+'。切り替え時：'+after+'。':'바뀌기 직전: '+before+'. 바뀐 시각: '+after+'.');}
 m=/^(At the observation: |Period signs not confirmed at birth: )(.+?)\.( Each check uses these signs and one confirmed birth branch\.)?$/u.exec(txt);
 if(m){const info=periodList(m[2],' and ');if(info){
  const basis=m[1].startsWith('At')?(ja?'観測時刻：':'비교 시각: '):(ja?'出生図で確認されていない運の支：':'원국에는 확인되지 않은 운의 지지: ');
  const rest=m[3]?(ja?' この運の支と確認済みの出生図の地支一つを照合します。':' 이 두 지지와 원국에서 확인한 지지 하나를 대조합니다.'):'';
  return wrap(basis+info+(ja?'。':'.')+rest);
 }}
 m=/^((?:Seun|Wolun) [A-Z][a-z]*); (Ilun [A-Z][a-z]*)\. Checked (\d{1,2}) of (\d{1,2}) birth positions\.$/u.exec(txt);
 if(m&&+m[3]<=+m[4]&&+m[4]<=4){
  const pair=periodList(m[1]+'; '+m[2],'; ');
  if(pair)return wrap(pair+(ja?'。出生図の'+m[4]+'か所のうち'+m[3]+'か所を確認しました。':'. 원국 '+m[4]+'자리 중 '+m[3]+'자리를 확인했습니다.'));
 }
 m=/^Checked (\d{1,2}) of (\d{1,2}) birth positions\.( This compares rule evidence, not a change in the birth chart\.)?$/u.exec(txt);
 if(m&&+m[1]<=+m[2]&&+m[2]<=4)return wrap(ja?'出生図の'+m[2]+'か所のうち'+m[1]+'か所を確認しました。'+(m[3]?'規則の根拠を比較するもので、出生図を変更するものではありません。':''):'원국 '+m[2]+'자리 중 '+m[1]+'자리를 확인했습니다.'+(m[3]?' 규칙의 근거를 비교한 것이며 원국 자체는 바뀌지 않습니다.':''));
 m=/^Confirmed birth anchor(?:s)?: (Year|Month|Day|Hour) ([A-Z][a-z]*)\.$/u.exec(txt);
 if(m&&fmt(m[2],'branch'))return wrap((ja?'出生図で確認できた地支：':'원국에서 확인한 지지: ')+position(m[1],'branch')+' '+fmt(m[2],'branch')+(ja?'。':'.'));
 m=/^At this monthly boundary, Seun stays ([A-Z][a-z]+ [A-Z][a-z]*)\.$/u.exec(txt);
 if(m&&fmt(m[1]))return wrap((ja?'月運が切り替わっても年運は':'월운이 바뀌어도 세운은 ')+fmt(m[1])+(ja?'のままです。':' 그대로입니다.'));
 m=/^([A-Z][a-z]+ [A-Z][a-z]*) to ([A-Z][a-z]+ [A-Z][a-z]*) on$/u.exec(txt);
 if(m&&fmt(m[1])&&fmt(m[2]))return wrap((ja?'切り替え：':'전환: ')+fmt(m[1])+' → '+fmt(m[2])+' ·');
 m=/^([A-Z][a-z]+) \/$/u.exec(txt);
 if(m&&fmt(m[1],'stem'))return wrap(fmt(m[1],'stem')+' /');
 m=/^Boundary in ([A-Za-z_+-]+(?:\/[A-Za-z_+-]+){0,3}):$/u.exec(txt);
 if(m&&validZone(m[1]))return wrap((ja?'切り替え時刻（':'전환 시각(')+m[1]+(ja?'）：':'):'));
 m=/^Elapsed between the two checked cutoffs: (\d{1,4}) hours?\.$/u.exec(txt);
 if(m)return wrap((ja?'確認した二つの切り替え時刻の間隔：':'확인한 두 전환 시각 사이 간격: ')+m[1]+(ja?'時間':'시간'));
 m=/^(\d{1,3}) coordination only; (\d{1,3}) adjustment only; (\d{1,3}) with both\. An overlapping location counts once\.$/u.exec(txt);
 if(m)return wrap(ja?'調和のみ：'+m[1]+'か所、調整のみ：'+m[2]+'か所、両方：'+m[3]+'か所。重複する位置は一度だけ数えます。':'서로 맞물리는 관계만 '+m[1]+'자리, 조율할 관계만 '+m[2]+'자리, 둘 다 '+m[3]+'자리입니다. 같은 자리는 한 번만 셉니다.');
 m=/^Local date (\d{4}-\d{2}-\d{2}) in ([A-Za-z_+-]+(?:\/[A-Za-z_+-]+){0,3})\. With Late Rat, the daily pillar advances at 23:00\.$/u.exec(txt);
 if(m&&validZone(m[2]))return wrap((ja?'現地の日付：':'현지 날짜: ')+m[1]+' ('+m[2]+')'+(ja?'。子の刻から日を切り替えるため、日運は23:00に進みます。':'. 야자시 기준이므로 일운 간지는 23:00에 바뀝니다.'));
 m=/^Using Late Rat \(23:00\) on the observation clock in ([A-Za-z_+-]+(?:\/[A-Za-z_+-]+){0,3})\. Birth longitude correction does not move this cutoff\.$/u.exec(txt);
 if(m&&validZone(m[1]))return wrap(m[1]+(ja?'の比較時刻に23:00の日替わりを適用します。出生地の経度による補正は、この切り替え時刻に影響しません。':'의 비교 시각에 야자시(23:00)를 적용합니다. 출생지 경도 보정은 이 전환 시각에 영향을 주지 않습니다.'));
 m=/^These are calendar and model boundaries in ([A-Za-z_+-]+(?:\/[A-Za-z_+-]+){0,3}), not dates when particular events will happen\. Two periods share a row only if their computed instants match\.$/u.exec(txt);
 if(m&&validZone(m[1]))return wrap(m[1]+(ja?'で計算した運の切り替え時刻です。特定の出来事が起こる日ではありません。同じ時刻に切り替わる運だけを同じ行に示します。':'에서 계산한 운의 전환 시각입니다. 특정 사건이 일어날 날을 뜻하지 않습니다. 전환 시각이 같은 주기만 한 행에 표시합니다.'));

 m=/^(Year|Month|Day|Hour) (stem|branch) ([A-Z][a-z]*): (.*)$/u.exec(txt);
 if(m&&fmt(m[3],m[2])){
  const prefix=position(m[1],m[2])+' '+fmt(m[3],m[2])+': ';
  const daily=/^Ilun ([A-Z][a-z]*) \($/u.exec(m[4]);
  if(daily&&fmt(daily[1],m[2]))return wrap(prefix+token('Ilun')+' '+fmt(daily[1],m[2])+' (');
  const statuses={
   'A contrast appears: daily friction with longer coordination.':['일운에 충돌이 있고 더 긴 운에는 조화를 이루는 관계가 있습니다.','日運では衝突する関係が、より長い運では調和する関係が見られます。'],
   'A contrast appears: daily coordination with longer friction.':['일운에는 조화를 이루는 관계가 있고 더 긴 운에는 충돌이 있습니다.','日運では調和する関係が、より長い運では衝突する関係が見られます。'],
   'The contrast no longer appears among the checked layers.':['확인한 운에서는 이 차이가 더 이상 나타나지 않습니다。','確認した運では、この違いは見られなくなりました。'],
  };
  if(Object.hasOwn(statuses,m[4]))return wrap(prefix+statuses[m[4]][i].replace('。',ja?'。':'.'));
 }
 m=/^\) compared with (.+)\.$/u.exec(txt);
 if(m){
  const rows=m[1].split('; ').map(part=>{
   const v=/^(Daeun|Seun|Wolun|Ilun) ([A-Z][a-z]*) \(([^)]{1,45})\)$/u.exec(part);
   if(!v||!Object.hasOwn(timingVocabulary,v[3]))return null;
   const sign=fmt(v[2],v[3].toLowerCase().includes('stem')?'stem':'branch');
   return sign?token(v[1])+' '+sign+'('+token(v[3])+')':null;
  });
  if(rows.length<=4&&rows.every(Boolean))return wrap((ja?'）と':' ) ↔ ')+rows.join(' · ')+(ja?'を比較。':'.'));
 }

 m=/^Computed instant: (\d{4}-\d{2}-\d{2}T(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d{1,3})?Z)$/u.exec(txt);
 if(m)return wrap((ja?'計算したUTC時刻：':'계산한 UTC 시각: ')+m[1]);
 m=/^(At the cutoff|Just before) · ([A-Z][a-z]+ [A-Z][a-z]*)$/u.exec(txt);
 if(m&&koreanOrKanji(m[2]))return wrap((m[1]==='At the cutoff'?(ja?'切り替え時':'바뀌는 시각'):(ja?'切り替え直前':'바뀌기 직전'))+' · '+koreanOrKanji(m[2]));
 m=/^([A-Z][a-z]+ [A-Z][a-z]*) before; ([A-Z][a-z]+ [A-Z][a-z]*) at the boundary\.$/u.exec(txt);
 if(m&&koreanOrKanji(m[1])&&koreanOrKanji(m[2]))return wrap(ja?'切り替え前：'+koreanOrKanji(m[1])+'。切り替え時：'+koreanOrKanji(m[2])+'。':'바뀌기 전: '+koreanOrKanji(m[1])+'. 바뀌는 시각: '+koreanOrKanji(m[2])+'.');
 m=/^(Year|Month|Day|Hour) (stem|branch)(?:([ :·]+)(.*))?$/u.exec(txt);
 if(m){
  const axis=m[2],label=position(m[1],axis),sep=m[3]?.trim()??'',part=m[4]??'';
  if(!part)return wrap(label+sep);
  const pair=/^([A-Z][a-z]+)( \/ | with )([A-Z][a-z]+)([:;]?)$/u.exec(part);
  if(pair&&fmt(pair[1],axis)&&fmt(pair[3],axis))return wrap(label+(sep?' '+sep+' ':': ')+fmt(pair[1],axis)+(pair[2]===' with '?' ↔ ':' / ')+fmt(pair[3],axis)+pair[4]);
  const d=/^Ilun ([A-Z][a-z]*) \($/u.exec(part);
  if(d&&fmt(d[1],axis))return wrap(label+': '+token('Ilun')+' '+fmt(d[1],axis)+' (');
  const one=/^([A-Z][a-z]+): (A contrast appears: daily friction with longer coordination\.|A contrast appears: daily coordination with longer friction\.|The contrast no longer appears among the checked layers\.)$/u.exec(part);
  if(one&&fmt(one[1],axis)){
   const messages={
    'A contrast appears: daily friction with longer coordination.':['일운에서는 조율이 필요한 관계가, 더 긴 운에서는 서로 맞물리는 관계가 나타납니다.','日運に調整が必要な関係、より長い運にかみ合う関係が現れます。'],
    'A contrast appears: daily coordination with longer friction.':['일운에서는 서로 맞물리는 관계가, 더 긴 운에서는 조율이 필요한 관계가 나타납니다.','日運にかみ合う関係、より長い運に調整が必要な関係が現れます。'],
    'The contrast no longer appears among the checked layers.':['확인한 운의 범위에서는 이 차이가 더 이상 나타나지 않습니다.','確認した運の範囲では、この違いはなくなります。'],
   };
   return wrap(label+' '+fmt(one[1],axis)+': '+messages[one[2]][i]);
  }
 }
 m=/^((?:(?:Seun|Wolun|Ilun|Daeun) \+ )?(?:Seun|Wolun|Ilun|Daeun))( and (?:Seun|Wolun|Ilun|Daeun))?( on| at its start)?$/u.exec(txt);
 if(m){
  const intro=m[1].split(' + ').map(token).join(' + ')+(m[2]?(ja?'と':'·')+token(m[2].slice(5)):'');
  return wrap(intro+(m[3]===' at its start'?(ja?'の開始時':' 시작 시각'):m[3]===' on'?(ja?'：':' ·'):''));
 }
 m=/^(before|; after|Seun|; Wolun) ([A-Z][a-z]+) \($/u.exec(txt);
 if(m&&fmt(m[2],'stem')){
  const title=({before:ja?'切り替え前':'변경 전','; after':ja?'；切り替え後':'; 변경 후',Seun:token('Seun'),'; Wolun':'; '+token('Wolun')})[m[1]];
  return wrap(title+' '+fmt(m[2],'stem')+' (');
 }

 const witness=x=>{
  const d=/^(visible stem|principal hidden stem)(?: ([A-Z][a-z]+))? \(([^)]{1,40})\)$/u.exec(x.trim());
  if(!d||!Object.hasOwn(timingVocabulary,d[3]))return null;
  const sign=d[2]?fmt(d[2],'stem'):null;if(d[2]&&!sign)return null;
  return token(d[1])+(sign?' '+sign:'')+(ja?'（'+token(d[3])+'）':'('+token(d[3])+')');
 };
 const witnessGroup=x=>{
  const rows=x.split(' and ').map(witness);
  return rows.length<=4&&rows.every(Boolean)?rows.join(' · '):null;
 };
 m=/^(Same place, different evidence: )?(.*)\.$/u.exec(txt);
 if(m){
  const sides=m[2].split(' → ').map(witnessGroup);
  if(sides.length<=2&&sides.every(Boolean)){
   const lead=m[1]?(ja?'同じ位置の別の根拠：':'같은 자리에서 근거가 바뀜: '):'';
   return wrap(lead+sides.join(' → ')+(ja?'。':'.'));
  }
 }
 m=/^(Visible stem|Principal hidden stem): ([^;]{1,40}) → ([^;]{1,40}); the shorter period brings a different emphasis\.$/u.exec(txt);
 if(m&&Object.hasOwn(timingVocabulary,m[2])&&Object.hasOwn(timingVocabulary,m[3])){
  return wrap(token(m[1])+': '+token(m[2])+' → '+token(m[3])+(ja?'。短い運では着眼点が異なります。':'. 짧은 운 주기의 풀이 근거가 달라집니다.'));
 }
 m=/^Both roles are read from your birth Day Stem: ([A-Z][a-z]+)\.$/u.exec(txt);
 if(m&&fmt(m[1],'stem'))return wrap(ja?'どちらの通変星も日干の'+fmt(m[1],'stem')+'を基準に求めます。':'두 십성 모두 원국의 일간 '+fmt(m[1],'stem')+'을 기준으로 계산합니다.');
 m=/^Both periods are read from birth Day Stem ([A-Z][a-z]+)\. Compare the same position in both periods; a general relation can stay the same even when a specific role changes\.$/u.exec(txt);
 if(m&&fmt(m[1],'stem'))return wrap(ja?'どちらの運も日干の'+fmt(m[1],'stem')+'を基準に読みます。同じ位置を比べると、五行の関係は同じでも通変星が変わる場合があります。':'두 운 모두 원국의 일간 '+fmt(m[1],'stem')+'을 기준으로 풀이합니다. 같은 자리를 비교하면 오행의 관계는 그대로인데 십성이 달라지는 경우가 있습니다.');
  m=/^(Visible stem|Principal hidden stem) ([A-Z][a-z]+) ·$/u.exec(txt);
 if(m&&fmt(m[2],'stem'))return wrap(token(m[1])+' '+fmt(m[2],'stem')+' ·');
 m=/^(Visible|Principal hidden) ([A-Z][a-z]+) from ([A-Z][a-z]+):$/u.exec(txt);
 if(m&&fmt(m[2],'stem')&&fmt(m[3],'stem'))return wrap((ja?'日干 ':'일간 ')+fmt(m[3],'stem')+(ja?'を基準にした ':' 기준 ')+token(m[1]==='Visible'?'Visible stem':'Principal hidden stem')+' '+fmt(m[2],'stem')+':');
 m=/^(No longer supports this theme|New support for this theme|Same evidence): (visible stem|principal hidden stem) ([A-Z][a-z]+) \(([^)]{1,40})\)\.$/u.exec(txt);
 if(m&&fmt(m[3],'stem')&&timingVocabulary[m[4]]){
  const intro={'No longer supports this theme':['이후에는 근거가 되지 않는 항목','切り替え後は根拠にならない項目'],'New support for this theme':['새로 근거가 되는 항목','新たに根拠となる項目'],'Same evidence':['근거가 그대로인 항목','変わらない根拠']}[m[1]][i];
  return wrap(intro+': '+token(m[2])+' '+fmt(m[3],'stem')+'('+token(m[4])+')');
 }
 return null;
}

const root=globalThis.document?.documentElement;
const header=globalThis.document?.querySelector('header.site');
if(header){
 const copy={
  en:{name:'Language',note:'English',error:'The translation could not be loaded. English is still available.'},
  ko:{name:'언어',note:'한국어',error:'번역을 불러오지 못했습니다. 영어 페이지는 계속 볼 수 있습니다.'},
  ja:{name:'言語',note:'日本語',error:'翻訳を読み込めませんでした。英語のページは引き続き利用できます。'},
 };
 let requested='en',active='en',request=0,catalogPromise,trans=()=>null,controlChange=false;
 let nativeBlocks=[];
 const mountedNative=[];
 const escapeRegExp=value=>value.replace(/[.*+?^$\{\}()|[\]\\]/g,'\\$&');
 let resultRules, resultPatterns=[], resultRoot, activeToolRoute;
 const rootForRoute={
  'calculator.html':'.calc-results',
  'timing.html':'.calc-results,#layered-timing-results',
  'relationship.html':'#relationship-results,#relationship-timing-context',
  'date-selection.html':'#date-review-results',
  'naming.html':'#naming-form,#naming-birth-form,#naming-result,#naming-chart-result,#naming-held-comparisons,#naming-flow-examples,#naming-fit-examples,#naming-chart-contrast,#naming-birth-record',
 };
 const numberRE='(?:0|[1-9][0-9]{0,8})';
 const dmyRE='[0-9]{1,2} (?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) [0-9]{4}, [0-2][0-9]:[0-5][0-9]';
 const fields={
  'nonnegative-count':numberRE,
  'generated-dmy-local-minute':dmyRE,
  'generated-duration-hours-minutes-optional-decimal-seconds':'(?:[0-9]+(?:\\.[0-9]+)? (?:hr|min|sec))(?: [0-9]+(?:\\.[0-9]+)? (?:hr|min|sec)){0,2}',
  'generated-utc-timestamp':'[0-9]{4}-[0-9]{2}-[0-9]{2} [0-2][0-9]:[0-5][0-9]:[0-5][0-9] UTC',
  'ten-stem-enum':'Gap|Eul|Byeong|Jeong|Mu|Gi|Gyeong|Sin|Im|Gye',
  'twelve-branch-enum':'Ja|Chuk|In|Myo|Jin|Sa|O|Mi|Sin|Yu|Sul|Hae',
  'five-phase-enum':'Wood|Fire|Earth|Metal|Water',
  'birth-position-enum':'Year|Month|Day|Hour',
  'natal-position-display':'Year|Month|Day|Hour',
  'validated-iso-local-date':'[0-9]{4}-[0-9]{2}-[0-9]{2}',
  'naming-count4':'[0-4]','naming-count8':'[0-8]','naming-count12':'[0-9]|1[0-2]',
  'naming-one':'1','naming-count-not-one':'0|[2-9]|1[0-2]','naming-positive':'[1-9]|1[0-2]',
  'naming-axis':'stem|branch','naming-axis-sign':'Gap|Eul|Byeong|Jeong|Mu|Gi|Gyeong|Sin|Im|Gye|Ja|Chuk|In|Myo|Jin|Sa|O|Mi|Yu|Sul|Hae',
  'naming-hidden-role':'carryover|intermediate|principal','naming-iana':'(?:UTC|[A-Za-z_+-]+(?:/[A-Za-z_+-]+){1,3})',
  'naming-clock':'(?:[01][0-9]|2[0-3]):[0-5][0-9]',
  'naming-boundary':/00:00 \(midnight\)|23:00 \(Late Rat\)/u.source,'naming-plural':'pair|pairs',

 };
 function loadResultRules(raw,page){
  resultRules=raw.nativeResults?.[page];resultRoot=rootForRoute[page];activeToolRoute=page;
  resultPatterns=[];
  for(const rule of resultRules?.patterns??[]){
   const slots=[];
   const parts=rule.source.split(/(\{\d+\})/u);
   const escaped=parts.map((part,i)=>{
    if(i%2===0)return escapeRegExp(part);
    const id=part.slice(1,-1),type=rule.types[id];slots.push({id,type});
    return Object.hasOwn(fields,type)?'('+fields[type]+')':'(^$)';
   });
   if(!slots.length||slots.some(x=>!Object.hasOwn(fields,x.type)))continue;
   resultPatterns.push({...rule,slots,re:new RegExp('^'+escaped.join('')+'$','u')});
  }
 }
 const months='Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ');
 const goodDate=(y,m,d)=>m>0&&m<=12&&d>0&&d<=31&&new Date(Date.UTC(y,m-1,d)).getUTCDate()===d;
 function chartCapture(value,type,language,raw={}){
  const ja=language==='ja';
  if(type==='naming-axis')return value==='stem'?(ja?'天干':'천간'):(ja?'地支':'지지');
  if(type==='naming-axis-sign')return raw['1']==='stem'?(ja?kanjiStems:stemNames).get(value):raw['1']==='branch'?(ja?kanjiBranches:branchNames).get(value):null;
  if(type==='naming-hidden-role')return ({carryover:ja?'余気':'여기',intermediate:ja?'中気':'중기',principal:ja?'本気':'본기'})[value];
  if(type==='naming-boundary')return value.startsWith('00:00')?(ja?'00:00（午前0時）':'00:00(자정)'):(ja?'23:00（子の刻）':'23:00(야자시)');
  if(type==='naming-plural')return '';
  if(type==='naming-iana'){try{new Intl.DateTimeFormat('en',{timeZone:value});return value;}catch{return null;}}
  if(type==='ten-stem-enum')return (ja?kanjiStems:stemNames).get(value);
  if(type==='twelve-branch-enum')return (ja?kanjiBranches:branchNames).get(value);
  if(type==='birth-position-enum'||type==='natal-position-display')return (ja?'年柱 月柱 日柱 時柱':'연주 월주 일주 시주').split(' ')[['Year','Month','Day','Hour'].indexOf(value)];
  if(type==='five-phase-enum')return (ja?'木火土金水':'목화토금수')[['Wood','Fire','Earth','Metal','Water'].indexOf(value)];
  if(type==='validated-iso-local-date'||type==='generated-utc-timestamp'){
   const [year,month,day]=value.slice(0,10).split('-').map(Number);
   return goodDate(year,month,day)&&(!value.includes('UTC')||Number(value.slice(11,13))<24)?value:null;
  }
  if(type==='generated-dmy-local-minute'){
   const match=/^([0-9]+) ([A-Za-z]+) ([0-9]+), ([0-9]+):([0-9]+)$/u.exec(value);
   if(!match)return null;
   const d=Number(match[1]),m=months.indexOf(match[2])+1,y=Number(match[3]);
   if(!goodDate(y,m,d)||Number(match[4])>23)return null;
   return ja?y+'年'+m+'月'+d+'日 '+match[4]+':'+match[5]:y+'년 '+m+'월 '+d+'일 '+match[4]+':'+match[5];
  }
  if(type==='generated-duration-hours-minutes-optional-decimal-seconds'){
   const labels=ja?{hr:'時間',min:'分',sec:'秒'}:{hr:'시간',min:'분',sec:'초'};
   return value.replace(/ (hr|min|sec)\b/gu,(_,u)=>labels[u]);
  }
  return value;
 }
 function nativeResultText(source,element,language){
  if(language==='en'||!resultRoot||!element?.closest(resultRoot)||element.closest('[data-user-text],input,textarea'))return null;
  const text=normalizeSiteText(source);
  const literal=resultRules?.exact?.[text];
  const restore=s=>source.match(/^\s*/u)[0]+s+source.match(/\s*$/u)[0];
  if(literal?.[language]&&(!literal.selector||element.closest(literal.selector)))return restore(literal[language]);
  for(const row of resultPatterns){
   if(!element.closest(row.selector))continue;
   const hit=row.re.exec(text);if(!hit)continue;
   const raw=Object.fromEntries(row.slots.map(({id},i)=>[id,hit[i+1]]));
   const values=Object.fromEntries(row.slots.map(({id,type},i)=>[id,chartCapture(hit[i+1],type,language,raw)]));
   if(Object.values(values).some(x=>x==null))continue;
   if(row.source.startsWith('Checked ')&&Number(values['0'])>Number(values['1']))continue;
   if(row.source.startsWith('{0} of {1}')&&Number(values['0'])>Number(values['1']))continue;
   return restore(row[language].replace(/\{(\d+)\}/gu,(_,id)=>values[id]));
  }
  return null;
 }

 function parsedBlock(markup){
  const out=document.createElement('template');out.innerHTML=markup;
  return out.content;
 }
 // Only original elements/attributes are retained. A localized paragraph may
 // move text around an existing link or button, but may not replace the node.
 function blockPlan(live,copy){
  const current=[...live.children],target=[...copy.children];
  if(current.length!==target.length)return null;
  const plans=[];
  for(let i=0;i<current.length;i++){
   const a=current[i],b=target[i];
   if(a.tagName!==b.tagName||!['A','B','STRONG','EM','I','SPAN','SMALL','BUTTON','BR','CODE'].includes(a.tagName))return null;
   const names=a.getAttributeNames().sort();
   if(names.join('|')!==b.getAttributeNames().sort().join('|')||names.some(x=>a.getAttribute(x)!==b.getAttribute(x)))return null;
   const plan=blockPlan(a,b);if(!plan)return null;plans.push(plan);
  }
  const rows=[...copy.childNodes];if(rows.some(x=>x.nodeType!==Node.ELEMENT_NODE&&x.nodeType!==Node.TEXT_NODE))return null;
  return ()=>{
   plans.forEach(apply=>apply());
   let i=0;
   live.replaceChildren(...rows.map(row=>row.nodeType===Node.ELEMENT_NODE?current[i++]:document.createTextNode(row.textContent)));
  };
 }
 function paintNativeBlocks(locale){
  if(!mountedNative.length)for(const block of nativeBlocks){
   const matches=document.querySelectorAll(block.selector);
   if(matches.length!==1)continue;
   const host=matches[0],en=parsedBlock(block.source);
   const baseline=document.createElement('p');baseline.append(en.cloneNode(true));
   if(host.innerHTML!==baseline.innerHTML)continue;
   const plans={en:blockPlan(host,en),ko:blockPlan(host,parsedBlock(block.ko)),ja:blockPlan(host,parsedBlock(block.ja))};
   if(!plans.en||!plans.ko||!plans.ja)continue;
   host.dataset.nativeEditorialBlock=block.id;
   mountedNative.push({host,plans});
  }
  for(const {host,plans} of mountedNative){plans[locale]();host.lang=locale;}
 }

 const landingLocale=sharedTimingLocale(location.href);
 let sharedLanding=landingLocale!==null;
 if(sharedLanding)requested=landingLocale;
 else try{requested=normalizeSiteLocale(localStorage.getItem(SITE_LANGUAGE_KEY)??localStorage.getItem('jeong.timing.locale'));}catch{}
 const picker=document.createElement('label');picker.className='site-locale-picker';picker.dataset.siteLocalePicker='';
 const name=document.createElement('span');name.textContent='Language';
 const select=document.createElement('select');select.id='site-locale';select.setAttribute('aria-label','Site language');
 for(const lang of SITE_LANGUAGES){
  const option=document.createElement('option');option.value=lang;option.lang=lang;option.textContent=copy[lang].note;
  select.append(option);
 }
 const status=document.createElement('span');status.className='site-locale-status';status.setAttribute('role','status');
 picker.append(name,select,status);header.insertBefore(picker,header.querySelector('nav'));
 const glossaryOnly=createSiteTextTranslator([],glossary);
 trans=glossaryOnly.translate;
 let nativeText={};
 function loadCatalogs(){
  const version=new URL(import.meta.url).searchParams.get('v');
  const uri=new URL('site-locale-data.json',import.meta.url);
  if(version)uri.searchParams.set('v',version);
  if(!catalogPromise)catalogPromise=fetch(uri).then(r=>{
   if(!r.ok)throw Error('Translation data unavailable');
   return r.json();
  }).then(async raw=>{
   const page=location.pathname.split('/').at(-1)||'index.html';
   const shard=async name=>{
    if(typeof name!=='string'||!/^site-locale-[a-z-]+\.json\?v=[a-f0-9]{12}$/u.test(name))
     throw Error('Translation catalog does not match a local shard');
    const res=await fetch(new URL(name,import.meta.url));
    if(!res.ok)throw Error('Translation catalog is unavailable');
    return res.json();
   };
   const key=raw.pages?.[page];
   const [local,dynamic]=await Promise.all([
    raw.groups?.[key]?shard(raw.groups[key]):raw.pages?.[page],
    raw.tools?.includes(page)?shard(raw.dynamic):null,
   ]);
   nativeBlocks=Array.isArray(raw.nativeBlocks?.[page])?raw.nativeBlocks[page]:[];
   nativeText=raw.nativeText?.[page]??{};
   loadResultRules(raw,page);
   return createSiteTextTranslator([dynamic,raw.common,local,raw.vettedOverrides],glossary).translate;
  }).catch(error=>{catalogPromise=null;throw error;});
  return catalogPromise;
 }
 const originals=new WeakMap(),attributes=new WeakMap();
 const knownAttrs=['aria-label','aria-description','title','placeholder','alt','label','content'];
 const attributeSelector='[aria-label],[aria-description],[title],[placeholder],[alt],optgroup[label],meta[name="description"]';
 const ignored='script,style,template,textarea,code,pre,kbd,samp,[translate="no"],[data-site-locale-picker],[data-native-editorial-block],#timing-locale-control,.timing-locale';
 const ignore=el=>{
  if(!el||el.closest(ignored))return true;
  const lang=el.closest('[lang]:not(html)');
  return !!lang&&lang.getAttribute('lang').toLowerCase()!=='en';
 };
 function displayTranslation(value,element){
  if((active==='ko'||active==='ja')&&element?.id==='core-version'){
   const version=/^CORE (\d+\.\d+\.\d+(?:[-+][\w.-]+)?)$/u.exec(normalizeSiteText(value));
   if(version)return (active==='ko'?'엔진 ':'エンジン ')+version[1];
  }
  if((active==='ko'||active==='ja')&&element?.closest('#ilun-layer,#date-review-results')){
   const ja=active==='ja',text=normalizeSiteText(value);
   const wrap=copy=>value.match(/^\s*/u)[0]+copy+value.match(/\s*$/u)[0];
   let m;
   if(element.closest('#ilun-layer')){
    const exact={
     'No supported structural match':['해당하는 관계 없음','該当する関係なし'],
     'Compare the previous day':['전날과 비교','前日と比較'],
     'Compare the next day':['다음 날과 비교','翌日と比較'],
    }[text];
    if(exact)return wrap(exact[ja?1:0]);
    const signs=(value,map)=>(ja?map[1]:map[0]).get(value);
    const stems=[stemNames,kanjiStems],branches=[branchNames,kanjiBranches];
    m=/^(Seun cycle|Wolun month) (\d+)$/u.exec(text);
    if(m)return wrap(m[1]==='Seun cycle'?(ja?m[2]+'年の年運':m[2]+'년 세운'):(ja?'月運・第'+m[2]+'節月':'월운 · 절기 '+m[2]+'월'));
    m=/^(Annual|Solar month) · ([A-Za-z]+) ([A-Za-z]+)$/u.exec(text);
    if(m){const a=signs(m[2],stems),b=signs(m[3],branches);if(a&&b)return wrap((m[1]==='Annual'?(ja?'年運':'세운'):(ja?'月運':'월운'))+' · '+a+b);}
    m=/^([A-Za-z]+) \/ ([A-Za-z]+);$/u.exec(text);
    if(m){for(const axis of [stems,branches]){const a=signs(m[1],axis),b=signs(m[2],axis);if(a&&b)return wrap(a+' / '+b+';');}}
   }
   if(element.closest('#ilun-activation')){
    m=/^(\d+) \/ (\d+) checks active$/u.exec(text);
    if(m)return wrap(ja?'確認した'+m[2]+'箇所のうち'+m[1]+'箇所で一致':m[2]+'자리 중 '+m[1]+'자리에서 규칙이 성립했습니다.');
    m=/^(\d+) active, (\d+) of (\d+) checked$/u.exec(text);
    if(m)return wrap(ja?m[3]+'箇所中'+m[2]+'箇所を確認し、'+m[1]+'箇所で一致しました。':m[3]+'자리 중 '+m[2]+'자리를 확인했고, '+m[1]+'자리에서 규칙이 성립했습니다.');
    m=/^Bounds: (\d+) to (\d+) of (\d+) possible matched locations\. No missing signs were filled in\.$/u.exec(text);
    if(m)return wrap(ja?'一致しうる範囲は'+m[3]+'箇所中'+m[1]+'〜'+m[2]+'箇所です。不明な干支は補っていません。':'가능한 범위는 '+m[3]+'자리 중 '+m[1]+'~'+m[2]+'자리입니다. 확정되지 않은 간지는 추정하지 않았습니다.');
    m=/^Among the confirmed matched locations: (\d+) coordination only; (\d+) adjustment only; (\d+) with both(?:; (\d+) with other structural matches only)?\. A location with both still counts once\.$/u.exec(text);
    if(m)return wrap(ja?'一致した内訳：協調のみ'+m[1]+'、調整のみ'+m[2]+'、両方'+m[3]+(m[4]?'、その他'+m[4]:'')+'。両方に当てはまる箇所は一度だけ数えます。':'일치한 자리의 내역: 협력만 '+m[1]+'곳, 조율만 '+m[2]+'곳, 둘 다 '+m[3]+'곳'+(m[4]?', 그 밖의 관계 '+m[4]+'곳':'')+'. 두 가지가 겹쳐도 한 자리로 셉니다.');
   }
   if(element.closest('#date-review-results')){
    if(text==='Late Rat:')return wrap(ja?'夜子時：':'야자시:');
    m=/^Solar month: ([A-Za-z]+) ([A-Za-z]+)$/u.exec(text);
    if(m){
     const stem=(ja?kanjiStems:stemNames).get(m[1]),branch=(ja?kanjiBranches:branchNames).get(m[2]);
     if(stem&&branch)return wrap((ja?'月運：':'월운: ')+stem+branch);
    }
   }
   m=/^The clock labels look (\d+) minutes apart\. Check the actual time available\.$/u.exec(text);
   if(m)return wrap(ja?'時計の表示だけで数えると'+m[1]+'分です。予定を立てる際は実際の経過時間を確認してください。':'시계에 표시된 시각끼리 빼면 '+m[1]+'분입니다. 일정을 잡을 때는 실제로 흐른 시간을 확인하세요.');
  }
  if((active==='ko'||active==='ja')&&element?.closest('[data-relationship-context-joint-elapsed]')){
   const ja=active==='ja',i=ja?1:0;

   if(element.dataset.jointAlternateEvidence&&/^Chart [AB]: /u.test(normalizeSiteText(value))){
    try{
     const rows=JSON.parse(element.dataset.jointAlternateEvidence),axis=element.dataset.natalAxis;
     const maps=axis==='stem'?(ja?kanjiStems:stemNames):axis==='branch'?(ja?kanjiBranches:branchNames):null;
     const names={daeun:['대운','大運'],seun:['세운','年運'],wolun:['월운','月運'],ilun:['일운','日運']};
     const labels=rows.map(({level,sign})=>maps?.has(sign)&&Object.hasOwn(names,level)?maps.get(sign)+' / '+names[level][i]:null);
     const side=element.dataset.relationshipAlternateSide?.toUpperCase();
     if((side==='A'||side==='B')&&labels.length&&labels.every(Boolean))
      return (ja?'命式':'명식 ')+side+(ja?'：':': ')+labels.join(ja?'、':'; ');
    }catch{}
   }
   const bucket=element.dataset.relationshipContextElapsedSide,breakdown=element.dataset.relationshipScaleEvidence;
   if((bucket||breakdown)&&element.dataset.elapsedMs){
    const labels={
     aOnly:['명식 A에서만 일치','命式Aだけが一致'],bOnly:['명식 B에서만 일치','命式Bだけが一致'],
     both:['두 명식에서 함께 일치','両方の命式で一致'],neither:['두 명식 모두 같은 관계 없음','両方とも同じ関係なし'],
     shared:['두 명식에서 같은 종류의 운에 일치한 시간','両方が同じ種類の運で該当した時間'],
     disjoint:['두 명식에서 서로 다른 종류의 운에 일치한 시간','二人が異なる種類の運で該当した時間'],
    };
    const ticks=Number(element.dataset.elapsedMs),label=labels[bucket??breakdown]?.[i];
    if(label&&Number.isSafeInteger(ticks)&&ticks>0){
     let rest=ticks;
     const parts=[];
     for(const [unit,ms] of [['day',86400000],['hour',3600000],['minute',60000],['second',1000]]){
      const n=unit==='second'?rest/ms:Math.floor(rest/ms);rest%=ms;
      if(n){
      const formatted=new Intl.NumberFormat(active,{style:'unit',unit,unitDisplay:'short',maximumFractionDigits:3}).format(n);
      parts.push(ja?formatted.replace(/(\d)\s+(?=[\u65e5\u6642\u5206\u79d2])/gu,'$1'):formatted);
     }
     }
     return label+(ja?'：':': ')+parts.join(ja?'':' ');
    }
   }
   if(element.matches('[data-relationship-context-source-labels]')){
    const names={daeun:['대운','大運'],seun:['세운','年運'],wolun:['월운','月運'],ilun:['일운','日運']};
    const known=['a','b'].flatMap(side=>{
     const keys=(element.dataset[side==='a'?'originA':'originB']??'').split(',').filter(Boolean);
     return keys.length&&keys.every(key=>Object.hasOwn(names,key))?[(ja?'命式':'명식 ')+side.toUpperCase()+(ja?'：':': ')+keys.map(key=>names[key][i]).join(ja?'・':'·')]:[];
    });
    if(known.length)return ' · '+known.join(ja?'／':' / ');
   }
  }

  if((active==='ko'||active==='ja')&&activeToolRoute==='relationship.html'&&element?.matches('option')&&element.closest('[data-traditional-partner-symbols]')){
   const values={'':['선택 안 함','指定なし'],wealth:['재성','財星'],authority:['관성','官星']},known=values[element.value];
   if(known&&['Off','Wealth','Authority'].includes(normalizeSiteText(value)))return known[active==='ja'?1:0];
  }

  if((active==='ko'||active==='ja')&&activeToolRoute==='relationship.html'&&element?.closest('#relationship-timing-context')){
   const line=/^No exact repeat on both charts in the checked interval: ((?:\d+(?:\.\d{1,3})? (?:day|days|hr|min|sec))(?: \d+(?:\.\d{1,3})? (?:day|days|hr|min|sec)){0,3})$/u.exec(normalizeSiteText(value));
   if(line){
    const ja=active==='ja',units={day:['일','日'],days:['일','日'],hr:['시간','時間'],min:['분','分'],sec:['초','秒']};
    const shown=line[1].replace(/ (day|days|hr|min|sec)\b/gu,(_,x)=>units[x][ja?1:0]);
    return (ja?'確認した区間で、両方の命式に同時に現れなかった時間：':'확인한 구간에서 두 명식에 동시에 나타나지 않은 시간: ')+shown;
   }
  }

  if(activeToolRoute==='date-selection.html'&&element?.closest('[data-date-occupied-sample],.date-window-boundaries')){
   const scope=element.matches('time')?'clock':element.closest('[data-date-occupied-sample]')?'sample':'cutover';
   const localized=dateWindowBoundaryDisplay(value,active,scope);
   if(localized)return localized;
  }

  if((active==='ko'||active==='ja')&&activeToolRoute==='date-selection.html'&&element?.closest('[data-paired-occupied-sequence]')){
   const ja=active==='ja',txt=normalizeSiteText(value);
   const markers={'At the start:':['시작 시각: ','開始時：'],'At a checked change:':['간지가 바뀐 시각: ','干支の切り替え時：'],'Last included instant:':['마지막으로 포함한 시각: ','区間に含める最後の時点：']};
   if(Object.hasOwn(markers,txt))return markers[txt][ja?1:0];
   const sign=/^\/ ([A-Z][a-z]* [A-Z][a-z]*)$/u.exec(txt);
   if(sign){const label=(ja?kanjiPillars:pillarNames).get(sign[1]);if(label)return ' / '+label;}
   if(element.matches('time')){const localClock=pairedLocalClockText(txt,ja);if(localClock)return localClock;}
  }

  if((active==='ko'||active==='ja')&&element?.id==='naming-status'){
   const validation=/^(Given name|Family name|Additional name): (Choose a phase for this meaning\.|Enter the meaning you associate with this phase\.|Enter the first set of onsets before trying an alternative\.)$/u.exec(normalizeSiteText(value));
   if(validation){
    const ja=active==='ja',i=ja?1:0;
    const names={'Given name':['이름','名'],'Family name':['성','姓'],'Additional name':['추가 이름','その他の名前']};
    const messages={'Choose a phase for this meaning.':['이 뜻에 연결할 오행을 선택하세요.','この意味に対応する五行を選んでください。'],
      'Enter the meaning you associate with this phase.':['이 오행과 연결해 보고 싶은 뜻을 입력하세요.','この五行から連想する意味を入力してください。'],
      'Enter the first set of onsets before trying an alternative.':['다른 발음과 비교하기 전에 첫 번째 발음의 첫소리를 입력하세요.','別の発音を比べる前に、最初の発音の語頭音を入力してください。']};
    return names[validation[1]][i]+(ja?'：':': ')+messages[validation[2]][i];
   }
  }
  if((active==='ko'||active==='ja')&&activeToolRoute==='date-selection.html'&&element?.closest('#date-review-results')){
   const datePeriod=/^(Daeun|Seun|Wolun|Ilun) · ([A-Z][a-z]* [A-Z][a-z]*)$/u.exec(normalizeSiteText(value));
   if(datePeriod){
    const sign=chartDisplayText(datePeriod[2],active);
    const labels=active==='ko'?['대운','세운','월운','일운']:['大運','年運','月運','日運'];
    const level=labels[['Daeun','Seun','Wolun','Ilun'].indexOf(datePeriod[1])];
    if(sign&&level)return level+' · '+sign;
   }
  }
  if(active!=='en'&&element&&!element.closest('[data-user-text],input,textarea')){
   const observed=element.closest('.observed-pillar-fields');
   const periodScope=observed?'fields':element.closest('[data-period-sign-axis]')?'rows':
    element.closest('#seun-month-sequence')?'sequence':element.closest('#ilun-aligned-periods')?'aligned':
    element.closest('[data-period-marker-caption],#seun-marker,#wolun-marker,#ilun-marker')?'marker':
    element.closest('#daeun-layer')?'daeun':null;
   if(periodScope){
    const evidence=periodEvidenceDisplay(value,active,periodScope,{
     axis:element.closest('[data-period-sign-axis]')?.dataset.periodSignAxis,
     field:element.closest('[data-observed-field]')?.dataset.observedField,
    });
    if(evidence!==null)return evidence;
   }
  }
  if(element?.matches('.daily-calendar-cell')){
   const aria=dailyCalendarAriaLabel(value,active);
   if(aria!==null)return aria;
  }
  if(activeToolRoute==='calculator.html'&&active!=='en'&&element&&!element.closest('[data-user-text],input,textarea')){
   const selected=calculatorScopeById.get(element.closest(calculatorScopeSelector)?.id);
   if(selected){
    let monthAxis;
    if(selected==='month-marker'){
     const lead=element.closest('.hidden-card')?.querySelector(':scope > .marker-lens')?.firstChild;
     monthAxis=/ · Target: (Stem|Branch) /u.exec(originals.get(lead)?.source??lead?.data??'')?.[1]?.toLowerCase();
    }
    const text=calculatorResultDisplay(value,active,selected,monthAxis);
    if(text!==null)return text;
   }
  }
  const authored=nativeText[normalizeSiteText(value)]?.[active];
  if(typeof authored==='string')return value.match(/^\s*/u)[0]+authored.trim()+(active==='ja'&&authored.endsWith('：')?'':value.match(/\s*$/u)[0]);
  if((active==='ko'||active==='ja')&&element?.matches('.plate ol b')){
   const notation=chartDisplayText(value,active);
   if(notation!==null)return notation;
  }
  if((active==='ko'||active==='ja')&&(activeToolRoute==='stems.html'||activeToolRoute==='branches.html')){
   const ref=normalizeSiteText(value);
   const isStem=activeToolRoute==='stems.html';
   const name=(isStem?stemNames:branchNames).get(ref);
   const character=(isStem?kanjiStems:kanjiBranches).get(ref);
   if(name&&character){
    if(element?.matches('.sign-card>h3'))return active==='ko'?name:'';
    if(element?.matches('.chapter-jumps>a')&&element.getAttribute('href')==='#'+(isStem?'stem-':'branch-')+ref.toLowerCase())
     return active==='ko'?name:character;
   }
  }
  const japaneseSign=active==='ja'?element?.closest('[data-ja-sign-source]'):null;
  if(japaneseSign&&normalizeSiteText(value)===japaneseSign.dataset.jaSignSource)return japaneseSign.dataset.jaSign;
  if(active==='ja'&&!resultRoot&&element?.closest('main table :is(th,td)')){
   const text=normalizeSiteText(value);
   const anchor=element.closest('a[href]');
   const href=anchor?.getAttribute('href')??'';
   const axis=/^(?:stems\.html)?#stem-/u.test(href)?kanjiStems:
    /^(?:branches\.html)?#branch-/u.test(href)?kanjiBranches:null;
   const referenceCell=element.closest('th,td');
   const page=location.pathname.split('/').at(-1);
   let columnAxis=axis;
   if(!columnAxis&&page==='twelve-stages.html'&&referenceCell.closest('#derive')){
    if(referenceCell.matches('th[scope="row"]'))columnAxis=kanjiStems;
    else if([1,2].includes(referenceCell.cellIndex))columnAxis=kanjiBranches;
   }
   if(!columnAxis&&page==='twelve-stages.html'&&referenceCell.closest('tr[id^="workshop-"]')&&referenceCell.cellIndex===1)columnAxis=kanjiBranches;
   if(!columnAxis&&page==='twelve-spirits.html'&&referenceCell.cellIndex>0)columnAxis=kanjiBranches;
   if(!columnAxis&&page==='yin-yang.html'&&referenceCell.closest('#calendar')&&referenceCell.matches('td')){
    if(referenceCell.cellIndex===1)columnAxis=kanjiStems;
    else if(referenceCell.cellIndex===2)columnAxis=kanjiBranches;
   }
   if(!columnAxis&&page==='void-branches.html'&&referenceCell.cellIndex===2)columnAxis=kanjiBranches;
   let localized=columnAxis?.get(text)??kanjiPillars.get(text);
   if(!localized&&columnAxis===kanjiBranches&&text.includes(' · ')){
    const branchSet=text.split(' · ').map(sign=>kanjiBranches.get(sign));
    if(branchSet.every(Boolean))localized=branchSet.join('・');
   }
   if(localized){
    const existing=element.querySelector(':scope > [lang="ko-Hani"]')?.textContent?.trim();
    return existing===localized?' ':localized;
   }
  }
  if(active==='ko'&&!resultRoot&&element?.closest('main table :is(th,td)')){
   const notation=koreanReferenceSigns(value);
   if(notation!==null)return notation;
  }
  const result=nativeResultText(value,element,active);
  if(result!==null)return result;
  if((active==='ko'||active==='ja')&&element?.closest('#naming-flow-examples [data-naming-flow-example]')){
   const parts=normalizeSiteText(value).split(' → ');
   const converted=parts.map(part=>{
    if(part==='no initial consonant (not mapped)')return active==='ko'?'첫소리 자음 없음(미분류)':'音節頭子音なし（未分類）';
    const match=/^(\/[^\/]{1,16}\/) \((Wood|Fire|Earth|Metal|Water|not mapped)\)$/u.exec(part);
    if(!match)return null;
    const ja=active==='ja',label=match[2]==='not mapped'?(ja?'未分類':'미분류'):phaseLabel.get(match[2])[ja?1:0];
    return match[1]+(ja?'（'+label+'）':' ('+label+')');
   });
   if(parts.length>1&&converted.every(Boolean))return converted.join(' → ');
  }
  if(resultRoot&&element?.closest(resultRoot)){
   const explicit=element.closest('[data-natal-axis]')?.dataset.natalAxis;
   const ruleAnchor=activeToolRoute==='relationship.html'&&element.matches('li,p')?element.querySelector(':scope > a[href^="natal-interactions.html#"]')?.getAttribute('href'):null;
   const structuralAxis=ruleAnchor&&/^(?:natal-interactions\.html#)(?:stem-combination|stem-clash)$/u.test(ruleAnchor)?'stem':
    ruleAnchor&&/^(?:natal-interactions\.html#)(?:six-harmony|six-clash|six-harm|six-break|half-combination|branch-punishment)$/u.test(ruleAnchor)?'branch':null;
   const trace=nativeTraceText(value,active,activeToolRoute,explicit??structuralAxis);
   if(trace!==null)return trace;
   const contextual=nativeCalculatedPhrase(value,active,Boolean(element.closest('.calc-results,#layered-timing-results')));
   if(contextual!==null)return contextual;
  }
  if((active==='ko'||active==='ja')&&element?.closest('.calc-results,#layered-timing-results')){
   if(element.closest('#natal-basic-summary')){
    const suffix=/^· (year|month|day|hour)$/u.exec(normalizeSiteText(value));
    if(suffix){const labels={year:['연주','年柱'],month:['월주','月柱'],day:['일주','日柱'],hour:['시주','時柱']};return ' · '+labels[suffix[1]][active==='ja'?1:0];}
   }
   const group=Boolean(element.closest('#ten-gods-visible-counts,#ten-gods-principal-counts'));
   const row=element.closest('tr');
   const stage=Boolean(element.closest('#stages-layer,[data-stage]')||
     row?.querySelector('th')?.textContent?.trim().match(/^(?:Twelve Stages|12운성|십이운성|十二運星)$/u));
   const localized=chartDisplayText(value,active,{group,stage});
   if(localized!==null)return localized;
  }
  return trans(value,active);
 }
 function translateText(node){
  if(ignore(node.parentElement)||(!node.data.trim()&&!originals.has(node)))return;
  let entry=originals.get(node);
  if(!entry||entry.rendered!==node.data)entry={source:node.data};
  const next=displayTranslation(entry.source,node.parentElement);
  entry.rendered=next;originals.set(node,entry);
  if(next!==node.data){
   const option=node.parentElement.closest('option');
   if(option&&!option.hasAttribute('value'))option.value=option.value;
   node.data=next;
  }
 }
 function updateAttributes(el){
  if(ignore(el))return;
  let dict=attributes.get(el);
  if(!dict){dict=new Map();attributes.set(el,dict);}
  for(const attr of knownAttrs){
   const value=el.getAttribute(attr);if(value==null||!value.trim())continue;
   if(attr==='content'&&!el.matches('meta[name="description"]'))continue;
   let entry=dict.get(attr);
   if(!entry||entry.rendered!==value)entry={source:value};
   entry.rendered=displayTranslation(entry.source,el);dict.set(attr,entry);
   if(entry.rendered!==value)el.setAttribute(attr,entry.rendered);
  }
 }
 function localize(node){
  if(node.nodeType===Node.TEXT_NODE){translateText(node);return;}
  if(node.nodeType!==Node.ELEMENT_NODE||ignore(node))return;
  updateAttributes(node);
  for(const child of node.querySelectorAll(attributeSelector))updateAttributes(child);
  const walk=document.createTreeWalker(node,NodeFilter.SHOW_TEXT);
  for(let item=walk.nextNode();item;item=walk.nextNode())translateText(item);
 }
 const observer=new MutationObserver(records=>{
  for(const rec of records){
   if(rec.type==='characterData'){if(originals.get(rec.target)?.rendered!==rec.target.data)localize(rec.target);}
   else if(rec.type==='attributes')updateAttributes(rec.target);
   else for(const node of rec.addedNodes)localize(node);
  }
 });
 function synchronizeOldSelectors(locale){
  controlChange=true;
  if(!sharedLanding)try{
   localStorage.setItem('jeong.timing.locale',locale);
  }catch{}
  for(const old of document.querySelectorAll('#timing-locale,#timing-guide-locale')){
   if(old.value!==locale){old.value=locale;old.dispatchEvent(new Event('change',{bubbles:true}));}
   const legacyPicker=old.closest('.timing-locale');
   if(legacyPicker)legacyPicker.hidden=true;
  }
  controlChange=false;
 }
 async function changeLanguage(language,persist,initial=false){
  const wanted=normalizeSiteLocale(language),current=++request;
  select.value=wanted;status.textContent='';
  let applied=false;
  try{
   const next=wanted==='en'?glossaryOnly.translate:await loadCatalogs();
   if(current!==request)return;
   observer.disconnect();
   trans=next;active=wanted;root.lang=wanted;
   name.textContent=copy[wanted].name;select.setAttribute('aria-label',copy[wanted].name);
   if(persist)sharedLanding=false;
   synchronizeOldSelectors(wanted);
   paintNativeBlocks(wanted);
   localize(document.head);localize(document.body);
   document.dispatchEvent(new CustomEvent('jeong:site-language',{detail:{language:wanted}}));
   if(persist)try{localStorage.setItem(SITE_LANGUAGE_KEY,wanted);}catch{}
   applied=true;
  }catch(error){
   if(current!==request)return;
   select.value=active;status.textContent=copy[wanted].error;status.lang=wanted;
  }finally{
   if(current===request){
    observer.observe(document.documentElement,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:knownAttrs});
    document.dispatchEvent(new Event(initial&&!applied?'jeong:site-locale-failed':'jeong:site-locale-settled'));
   }
  }
 }
 select.addEventListener('change',()=>{void changeLanguage(select.value,true);});
 for(const old of document.querySelectorAll('#timing-locale,#timing-guide-locale')){
  old.addEventListener('change',()=>{if(!controlChange)void changeLanguage(old.value,true);});
 }
 window.addEventListener('storage',event=>{if(!sharedLanding&&event.key===SITE_LANGUAGE_KEY)void changeLanguage(event.newValue,false);});
 void changeLanguage(requested,false,true);
}
