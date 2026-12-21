import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {SITE_LANGUAGES,SITE_LANGUAGE_KEY,sharedTimingLocale} from './site-locale-core.mjs';
const localeAssets=['site-locale.mjs','site-locale-core.mjs','solar-term-display.mjs','site-locale.css','site-locale-data.json'];
const bootMark=/<style data-site-locale-critical>[^<]*<\/style><script data-site-locale-boot="[a-f\d]+">[^<]*<\/script>/gu;
const mark=/<link rel="stylesheet" href="site-locale\.css\?v=[a-f\d]+" data-site-locale-style><script type="module" src="site-locale\.mjs\?v=[a-f\d]+" data-site-locale-runtime><\/script>/gu;
// Run while the head is still parsing, before the English HTML can paint.
const bootStyle='html[data-site-locale-pending] body{visibility:hidden}'+
 'html[data-site-locale-pending]::before{content:attr(data-site-locale-pending);position:fixed;inset:0;display:grid;place-items:center;visibility:visible;pointer-events:none;font:1rem system-ui,sans-serif;opacity:0;animation:siteLocaleLoading .18s step-end forwards}'+
 'html[data-site-locale-pending] [data-locale-retry]{visibility:visible;position:fixed;z-index:100;top:calc(50% + 2.75rem);left:50%;transform:translateX(-50%)}'+
 'html:not([data-site-locale-pending]) [data-locale-retry]{display:none}'+
 '@keyframes siteLocaleLoading{to{opacity:1}}';
const bootScript="(()=>{let l=typeof location==='object'?("+sharedTimingLocale.toString()+")(location.href):null;"+
 "if(l===null)try{l=localStorage.getItem("+JSON.stringify(SITE_LANGUAGE_KEY)+")??localStorage.getItem('jeong.timing.locale')}catch{}"+
 "const note={ko:'한국어 화면을 불러오는 중…',ja:'日本語のページを読み込み中…'}[l];if(!Object.prototype.hasOwnProperty.call({ko:1,ja:1},l))return;"+
 "const r=document.documentElement;r.setAttribute('data-site-locale-pending',note);"+
 "const failed={ko:'한국어 화면을 불러오지 못했습니다.',ja:'日本語の画面を読み込めませんでした。'}[l],retry={ko:'다시 시도',ja:'再試行'}[l];"+
 "const recover=()=>{if(!r.hasAttribute('data-site-locale-pending'))return;r.setAttribute('data-site-locale-pending',failed);"+
 "const show=()=>{if(!r.hasAttribute('data-site-locale-pending')||document.querySelector('[data-locale-retry]'))return;"+
 "const b=document.createElement('button');b.type='button';b.lang=l;b.textContent=retry;b.setAttribute('data-locale-retry','');b.addEventListener('click',()=>location.reload());document.body.append(b)};"+
 "if(document.body)show();else document.addEventListener('DOMContentLoaded',show,{once:true})};"+
 "const t=setTimeout(recover,8000);document.addEventListener('jeong:site-locale-failed',recover,{once:true});"+
 "document.addEventListener('jeong:site-locale-settled',()=>{clearTimeout(t);r.removeAttribute('data-site-locale-pending');document.querySelector('[data-locale-retry]')?.remove()},{once:true});"+
 "const pre=document.createElement('link');pre.rel='preload';pre.as='fetch';pre.crossOrigin='anonymous';"+
 "pre.href='site-locale-data.json?v='+document.currentScript.dataset.siteLocaleBoot;document.head.append(pre)})();";
const read=(docs,file)=>readFile(new URL(file,docs),'utf8');
// Git stores text with LF even when a workstation checks it out as CRLF.
export function localeShardFingerprint(content){
 return createHash('sha256').update(content.replace(/\r\n/g,'\n')).digest('hex').slice(0,12);
}
/** Do not show a site-wide control from an unfinished catalog. The checked
 * manifest must name every documented route and every supported language. */
export async function localePublicationTags(docs,pages){
 let data;
 try{data=await read(docs,'site-locale-data.json');}
 catch(error){if(error?.code==='ENOENT')return '';throw error;}
 const catalog=JSON.parse(data),coverage=catalog.publication;
 if(coverage?.status!=='verified')return '';
 const expected=[...pages].sort(),covered=[...(coverage.routes??[])].sort();
 if(JSON.stringify(coverage.languages)!==JSON.stringify(SITE_LANGUAGES)||
    JSON.stringify(expected)!==JSON.stringify(covered)||
    coverage.staticMissing!==0||coverage.browserMatrix!=='verified')
  throw Error('Site localization publication coverage does not match the current routes');
 if(catalog.groups){
  for(const route of expected){
   const group=catalog.pages?.[route];
   if(typeof group!=='string'||!Object.hasOwn(catalog.groups,group))
    throw Error('No checked locale shard for '+route);
  }
  const hrefs=[...new Set([...Object.values(catalog.groups),catalog.dynamic].filter(Boolean))];
  for(const href of hrefs){
   const match=/^(site-locale-[a-z-]+\.json)\?v=([a-f0-9]{12})$/u.exec(href);
   if(!match)throw Error('Expected a pinned local locale shard');
   const content=await read(docs,match[1]);
   if(localeShardFingerprint(content)!==match[2])
    throw Error('Locale shard does not match its version: '+match[1]);
  }
 }
 const contents=await Promise.all(localeAssets.map(file=>read(docs,file)));
 const version=createHash('sha256').update(contents.map(s=>s.replace(/\r\n/g,'\n')).join('\0')).digest('hex').slice(0,12);
 return '<style data-site-locale-critical>'+bootStyle+'</style><script data-site-locale-boot="'+version+'">'+bootScript+'</script>'+
  '<link rel="stylesheet" href="site-locale.css?v='+version+'" data-site-locale-style>'+
  '<script type="module" src="site-locale.mjs?v='+version+'" data-site-locale-runtime></script>';
}
export function pinSiteLocaleTags(html,tags){
 const unpinned=html.replace(bootMark,'').replace(mark,'');
 if(!tags)return unpinned;
 if((unpinned.match(/<\/head>/gu)??[]).length!==1)throw Error('Site localization needs one head closing tag');
 return unpinned.replace('</head>',tags+'</head>');
}