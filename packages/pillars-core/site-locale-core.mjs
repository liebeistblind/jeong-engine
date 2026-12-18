export const SITE_LANGUAGES=Object.freeze(['en','ko','ja']);
export const SITE_LANGUAGE_KEY='jeong.site.locale';
export const normalizeSiteLocale=value=>SITE_LANGUAGES.includes(value)?value:'en';
export const normalizeSiteText=value=>String(value).trim().replace(/\s+/gu,' ');
const escapeRegExp=value=>value.replace(/[.*+?^$\{\}()|[\]\\]/g,'\\$&');
function compilePattern(row){
 if(!row||typeof row.source!=='string'||typeof row.ko!=='string'||typeof row.ja!=='string')return null;
 const keys=[];
 const pieces=normalizeSiteText(row.source).split(/(\{\d+\})/u);
 if(!pieces[0]||pieces[0].length<3)return null;
 const source=pieces.map(item=>{
  if(!/^\{\d+\}$/u.test(item))return escapeRegExp(item);
  keys.push(item.slice(1,-1));return '(.+?)';
 }).join('');
 if(!keys.length)return null;
 if([row.ko,row.ja].some(target=>[...target.matchAll(/\{(\d+)\}/gu)].some(match=>!keys.includes(match[1]))||
  keys.some(key=>!target.includes('{'+key+'}'))))return null;
 const translateCaptures=new Set(Array.isArray(row.translateCaptures)?row.translateCaptures.filter(key=>keys.includes(key)):[]);
 return {regex:new RegExp('^'+source+'$','u'),keys,translateCaptures,ko:row.ko,ja:row.ja,specificity:pieces.filter(p=>!p.startsWith('{')).join('').length};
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