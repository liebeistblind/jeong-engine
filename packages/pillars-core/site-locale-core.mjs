export const SITE_LANGUAGES=Object.freeze(['en','ko','ja']);
export const SITE_LANGUAGE_KEY='jeong.site.locale';
export const normalizeSiteLocale=value=>SITE_LANGUAGES.includes(value)?value:'en';
// Only a known fictional example accepts a URL locale. Keep the
// function self-contained so the site can also use it before first paint.
export function sharedTimingLocale(href){
 let url;
 try{url=new URL(href);}catch{return null;}
 if(url.pathname.split('/').at(-1)!=='timing.html')return null;
 const query=url.searchParams;
 if([...query.keys()].some(key=>key!=='example'&&key!=='lang'))return null;
 const examples=query.getAll('example'),languages=query.getAll('lang');
 if(examples.length!==1||examples[0]!=='timing-question-two-dates'||languages.length!==1)return null;
 return ['en','ko','ja'].includes(languages[0])?languages[0]:null;
}
export const normalizeSiteText=value=>String(value).trim().replace(/\s+/gu,' ');
const escapeRegExp=value=>value.replace(/[.*+?^$\{\}()|[\]\\]/g,'\\$&');
function compilePattern(row){
 if(!row||typeof row.source!=='string'||typeof row.ko!=='string'||typeof row.ja!=='string')return null;
 const keys=[];
 const pieces=normalizeSiteText(row.source).split(/(\{\d+\})/u);
 const numericDate=/^\{0\} (?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) \{1\}$/u.test(row.source)&&
  row.captureTypes?.['0']==='day'&&row.captureTypes?.['1']==='year';
 const literal=pieces.filter((_,i)=>i%2===0).join('').trim();
 if(pieces[0].length<3&&!(row.anchored===true&&(literal.length>=8||numericDate)))return null;
 if(pieces.some((piece,i)=>i%2===0&&i>0&&i<pieces.length-1&&!piece.trim()))return null;
 const typed={day:'[0-9]{1,2}',year:'[0-9]{4}'};
 const source=pieces.map(item=>{
  if(!/^\{\d+\}$/u.test(item))return escapeRegExp(item);
  const key=item.slice(1,-1);keys.push(key);
  const kind=row.captureTypes?.[key];
  return '('+(Object.hasOwn(typed,kind)?typed[kind]:'.{1,800}?')+')';
 }).join('');
 if(!keys.length||keys.length>6)return null;
 if([row.ko,row.ja].some(target=>[...target.matchAll(/\{(\d+)\}/gu)].some(match=>!keys.includes(match[1]))||
  keys.some(key=>!target.includes('{'+key+'}'))))return null;
 const translateCaptures=new Set(Array.isArray(row.translateCaptures)?row.translateCaptures.filter(key=>keys.includes(key)):[]);
 return {regex:new RegExp('^'+source+'$','u'),keys,translateCaptures,captureTypes:row.captureTypes??{},ko:row.ko,ja:row.ja,specificity:pieces.filter(p=>!p.startsWith('{')).join('').length};
}
/** The visitor's inputs and the scientific/model inputs never enter the catalog. */
export function createSiteTextTranslator(catalogs=[],baseGlossary={}){
 const pairs=new Map(Object.entries(baseGlossary).filter(([,row])=>row?.ko&&row?.ja)
  .map(([key,row])=>[normalizeSiteText(key),[row.ko,row.ja]]));
 const patterns=[];
 for(const catalog of catalogs){
  for(const [key,values] of Object.entries(catalog?.both??{})){
   if(Array.isArray(values)&&values.length===2&&values.every(value=>typeof value==='string'&&value.trim()))
    pairs.set(normalizeSiteText(key),values);
  }
  for(const raw of catalog?.patterns??[]){const row=compilePattern(raw);if(row)patterns.push(row);}
 }
 patterns.sort((a,b)=>b.specificity-a.specificity);
 const translate=(source,language)=>{
  const locale=normalizeSiteLocale(language),text=normalizeSiteText(source);
  if(locale==='en'||!text)return source;
  let result=pairs.get(text)?.[locale==='ko'?0:1];
  if(!result)for(const pattern of patterns){
   const hit=pattern.regex.exec(text);if(!hit)continue;
   const values=Object.fromEntries(pattern.keys.map((key,i)=>[key,hit[i+1]]));
   if(pattern.keys.some((key,i)=>values[key]!==hit[i+1]))continue;
   if(pattern.keys.some(key=>pattern.captureTypes[key]==='day'&&(!Number(values[key])||Number(values[key])>31)))continue;
   const exact=value=>pairs.get(normalizeSiteText(value))?.[locale==='ko'?0:1];
   const capture=(key)=>{
    const value=values[key];
    if(!pattern.translateCaptures.has(key))return value;
    return exact(value)??value.split(' / ').map(piece=>exact(piece)??piece).join(' / ');
   };
   result=pattern[locale].replace(/\{(\d+)\}/gu,(_,key)=>capture(key));
   break;
  }
  if(!result)return source;
  return source.match(/^\s*/u)[0]+result+source.match(/\s*$/u)[0];
 };
 return {translate,hasExact:key=>pairs.has(normalizeSiteText(key)),patterns:patterns.length};
}