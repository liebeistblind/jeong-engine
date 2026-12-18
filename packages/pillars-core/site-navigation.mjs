import {readdir,readFile,writeFile} from 'node:fs/promises';
import {localePublicationTags,pinSiteLocaleTags} from './site-locale-publication.mjs';

export const MAIN_PAGES=Object.freeze([
 ['calculator.html','Calculator'],['timing.html','Timing'],['relationship.html','Relationship'],
 ['date-selection.html','Date selection'],['naming.html','Naming'],
 ['theory.html','Theory'],['library.html','Library'],
]);
export function primaryPageFor(name){
 if(name==='index.html')return '';
 return MAIN_PAGES.some(([path])=>path===name)?name:'theory.html';
}
export function primaryNavigation(name){
 const current=primaryPageFor(name);
 return '<nav aria-label="Main">'+MAIN_PAGES.map(([page,label])=>
  '<a href="'+page+'"'+(page===current?' aria-current="page"':'')+'>'+label+'</a>').join('')+'</nav>';
}
export async function buildSiteNavigation(docs,{write=true}={}){
 const pages=(await readdir(docs)).filter(name=>name.endsWith('.html')).sort();
 const localeTags=await localePublicationTags(docs,pages);
 for(const name of pages){
  const path=new URL(name,docs);
  const source=await readFile(path,'utf8');
  const nav=/<nav aria-label="Main">[\s\S]*?<\/nav>/g;
  if([...source.matchAll(nav)].length!==1)throw Error('Expected one primary navigation on '+name);
  const updated=pinSiteLocaleTags(source.replace(nav,primaryNavigation(name)),localeTags);
  if(write&&updated!==source)await writeFile(path,updated);
 }
 return pages;
}
