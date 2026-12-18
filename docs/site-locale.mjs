import {SITE_LANGUAGES,SITE_LANGUAGE_KEY,normalizeSiteLocale,normalizeSiteText,createSiteTextTranslator} from './site-locale-core.mjs';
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
/** Presentation only. Call this on engine-owned calculated output, not user text. */
export function koreanChartText(value,{group=false,stage=false}={}){
 const text=normalizeSiteText(value);
 const unit=s=>{
  const tagged=/^(year|month|day|hour) (stem|branch) ([A-Z][a-z]+)$/u.exec(s);
  if(tagged){
   const one=(tagged[2]==='stem'?stemNames:branchNames).get(tagged[3]);
   return one?positions.get(tagged[1])+(tagged[2]==='stem'?'간 ':'지 ')+one:null;
  }
  return pillarNames.get(s)??stemNames.get(s)??branchNames.get(s)??null;
 };
 let out=(group?tenGodGroups.get(text):undefined)??chartHeadings.get(text)??(stage?stages.get(text):undefined)
  ??markerNames.get(text)??unit(text);
 if(!out){
  const parts=text.split(/( +(?:·|\/|→) +)/u);
  if(parts.length>1){
   const converted=parts.map((chunk,i)=>i%2?chunk:unit(chunk));
   if(converted.every(Boolean))out=converted.join('');
   else if(parts.length===3&&parts[1].trim()==='·')out=markerNames.get(parts[0]);
  }
 }
 return out?value.match(/^\s*/u)[0]+out+value.match(/\s*$/u)[0]:null;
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
 try{requested=normalizeSiteLocale(localStorage.getItem(SITE_LANGUAGE_KEY)??localStorage.getItem('jeong.timing.locale'));}catch{}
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
   return createSiteTextTranslator([dynamic,raw.common,local,raw.vettedOverrides],glossary).translate;
  }).catch(error=>{catalogPromise=null;throw error;});
  return catalogPromise;
 }
 const originals=new WeakMap(),attributes=new WeakMap();
 const knownAttrs=['aria-label','aria-description','title','placeholder','alt','label','content'];
 const attributeSelector='[aria-label],[aria-description],[title],[placeholder],[alt],optgroup[label],meta[name="description"]';
 const ignored='script,style,template,textarea,code,pre,kbd,samp,[translate="no"],[data-site-locale-picker],#timing-locale-control,.timing-locale';
 const ignore=el=>{
  if(!el||el.closest(ignored))return true;
  const lang=el.closest('[lang]:not(html)');
  return !!lang&&lang.getAttribute('lang').toLowerCase()!=='en';
 };
 function displayTranslation(value,element){
  if(active==='ko'&&element?.closest('.calc-results,#layered-timing-results')){
   const group=Boolean(element.closest('#ten-gods-visible-counts,#ten-gods-principal-counts'));
   const row=element.closest('tr');
   const stage=Boolean(element.closest('#stages-layer,[data-stage]')||
     row?.querySelector('th')?.textContent?.trim().match(/^(?:Twelve Stages|12운성)$/u));
   const ko=koreanChartText(value,{group,stage});
   if(ko!==null)return ko;
  }
  return trans(value,active);
 }
 function translateText(node){
  if(ignore(node.parentElement)||!node.data.trim())return;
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
  try{
   localStorage.setItem('jeong.timing.locale',locale);
  }catch{}
  for(const old of document.querySelectorAll('#timing-locale,#timing-guide-locale')){
   if(old.value!==locale){old.value=locale;old.dispatchEvent(new Event('change',{bubbles:true}));}
  }
  controlChange=false;
 }
 async function changeLanguage(language,persist){
  const wanted=normalizeSiteLocale(language),current=++request;
  select.value=wanted;status.textContent='';
  try{
   const next=wanted==='en'?glossaryOnly.translate:await loadCatalogs();
   if(current!==request)return;
   observer.disconnect();
   trans=next;active=wanted;root.lang=wanted;
   name.textContent=copy[wanted].name;select.setAttribute('aria-label',copy[wanted].name);
   synchronizeOldSelectors(wanted);
   localize(document.head);localize(document.body);
   document.dispatchEvent(new CustomEvent('jeong:site-language',{detail:{language:wanted}}));
   if(persist)try{localStorage.setItem(SITE_LANGUAGE_KEY,wanted);}catch{}
  }catch(error){
   if(current!==request)return;
   select.value=active;status.textContent=copy[wanted].error;status.lang=wanted;
  }finally{
   if(current===request)observer.observe(document.documentElement,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:knownAttrs});
  }
 }
 select.addEventListener('change',()=>{void changeLanguage(select.value,true);});
 for(const old of document.querySelectorAll('#timing-locale,#timing-guide-locale')){
  old.addEventListener('change',()=>{if(!controlChange)void changeLanguage(old.value,true);});
 }
 window.addEventListener('storage',event=>{if(event.key===SITE_LANGUAGE_KEY)void changeLanguage(event.newValue,false);});
 void changeLanguage(requested,false);
}
