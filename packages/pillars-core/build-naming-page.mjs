import {build} from 'esbuild';
import {createHash} from 'node:crypto';
import {readFile,writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';

const fingerprint=value=>createHash('sha256').update(value.replace(/\r\n/g,'\n')).digest('hex').slice(0,12);
export async function buildNamingPage(docs,{write=true}={}){
 const result=await build({entryPoints:[fileURLToPath(new URL('./naming-entry.mjs',import.meta.url))],
  bundle:true,format:'iife',minify:true,legalComments:'eof',write:false});
 const bundle=result.outputFiles[0].text.replace(/[\t ]+$/gm,'');
 const css=await readFile(new URL('calculator.css',docs),'utf8');
 const formCss=await readFile(new URL('naming.css',docs),'utf8');
 const path=new URL('naming.html',docs);
 const source=await readFile(path,'utf8');
 const app=/src="naming\.bundle\.js\?v=[a-z0-9]+"/g,style=/href="calculator\.css\?v=[a-z0-9]+"/g,formStyle=/href="naming\.css\?v=[a-z0-9]+"/g;
 if([...source.matchAll(app)].length!==1||[...source.matchAll(style)].length!==1||[...source.matchAll(formStyle)].length!==1)throw Error('Naming assets must be pinned once');
 const html=source.replace(app,'src="naming.bundle.js?v='+fingerprint(bundle)+'"')
  .replace(style,'href="calculator.css?v='+fingerprint(css)+'"')
  .replace(formStyle,'href="naming.css?v='+fingerprint(formCss)+'"');
 if(write){await writeFile(path,html);await writeFile(new URL('naming.bundle.js',docs),bundle);}
 return {html,bundle};
}
