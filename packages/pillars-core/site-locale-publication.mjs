import {createHash} from 'node:crypto';
import {readFile} from 'node:fs/promises';
import {SITE_LANGUAGES} from './site-locale-core.mjs';
const localeAssets=['site-locale.mjs','site-locale-core.mjs','site-locale.css','site-locale-data.json'];
const mark=/<link rel="stylesheet" href="site-locale\.css\?v=[a-f\d]+" data-site-locale-style><script type="module" src="site-locale\.mjs\?v=[a-f\d]+" data-site-locale-runtime><\/script>/gu;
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
 return '<link rel="stylesheet" href="site-locale.css?v='+version+'" data-site-locale-style>'+
  '<script type="module" src="site-locale.mjs?v='+version+'" data-site-locale-runtime></script>';
}
export function pinSiteLocaleTags(html,tags){
 const unpinned=html.replace(mark,'');
 if(!tags)return unpinned;
 if((unpinned.match(/<\/head>/gu)??[]).length!==1)throw Error('Site localization needs one head closing tag');
 return unpinned.replace('</head>',tags+'</head>');
}