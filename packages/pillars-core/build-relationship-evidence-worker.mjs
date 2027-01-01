import {build} from 'esbuild';
import {fileURLToPath} from 'node:url';
export async function buildRelationshipEvidenceWorker(){
 const result=await build({entryPoints:[fileURLToPath(new URL('./relationship-evidence-worker.mjs',import.meta.url))],bundle:true,format:'iife',minify:true,legalComments:'eof',write:false});
 return result.outputFiles[0].text.replace(/[\t ]+$/gm,'');
}
