import {SITE_LANGUAGES,SITE_LANGUAGE_KEY,normalizeSiteLocale,createSiteTextTranslator} from './site-locale-core.mjs';
import {glossary} from './timing-locale-catalog.mjs';

const root=document.documentElement;
const header=document.querySelector('header.site');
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
 function translateText(node){
  if(ignore(node.parentElement)||!node.data.trim())return;
  let entry=originals.get(node);
  if(!entry||entry.rendered!==node.data)entry={source:node.data};
  const next=trans(entry.source,active);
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
   entry.rendered=trans(entry.source,active);dict.set(attr,entry);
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
