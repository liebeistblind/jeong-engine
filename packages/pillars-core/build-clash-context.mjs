import {build} from 'esbuild';
import {fileURLToPath} from 'node:url';

export async function buildClashContext(){
 const out=await build({
  entryPoints:[fileURLToPath(new URL('./clash-context-entry.mjs',import.meta.url))],
  bundle:true,format:'iife',minify:true,legalComments:'eof',write:false,
 });
 return out.outputFiles[0].text.replace(/[\t ]+$/gm,'');
}
