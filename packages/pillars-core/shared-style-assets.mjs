import {createHash} from 'node:crypto';
import {readFile,writeFile} from 'node:fs/promises';

export const sharedStyles=['styles.css','theory.css','foundations.css'];
const normalized=s=>s.replace(/\r\n/g,'\n');
const sha=s=>createHash('sha256').update(normalized(s)).digest('hex').slice(0,12);

export async function sharedStylePins(docs){
 const entries=await Promise.all(sharedStyles.map(async(name)=>[name,sha(await readFile(new URL(name,docs),'utf8'))]));
 return Object.fromEntries(entries);
}

export function pinSharedStyles(html,pins){
 for(const name of sharedStyles){
  const link=new RegExp('href="'+name.replace(/[.]/g,'[.]')+'(?:\\?v=[^"]+)?"','g');
  const unique=[...html.matchAll(link)];
  if(unique.length>1)throw Error('Duplicate stylesheet: '+name);
  if(unique.length)html=html.replace(link,'href="'+name+'?v='+pins[name]+'"');
 }
 return html;
}

export async function buildSharedStyles(docs,pages){
 const pins=await sharedStylePins(docs);
 for(const page of pages){
  const path=new URL(page,docs);
  const html=await readFile(path,'utf8'),next=pinSharedStyles(html,pins);
  if(next!==html)await writeFile(path,next);
 }
}
