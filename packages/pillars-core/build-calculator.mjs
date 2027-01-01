import {createHash} from 'node:crypto';
import {buildRelationshipEvidenceWorker} from './build-relationship-evidence-worker.mjs';
import {build} from 'esbuild';
import {fileURLToPath} from 'node:url';

/** Compile the calculator without writing into the tracked Pages snapshot. */
export async function buildCalculator(workerProgram=null) {
 const program=workerProgram??await buildRelationshipEvidenceWorker(),workerHash=createHash('sha256').update(program).digest('hex').slice(0,12);
 const result = await build({
  define:{__JEONG_RELATIONSHIP_EVIDENCE_WORKER_HASH__:JSON.stringify(workerHash)},
  entryPoints: [fileURLToPath(new URL('./calculator-entry.mjs', import.meta.url))],
  bundle: true, format: 'iife', minify: true, legalComments: 'eof', write: false,
 });
 return result.outputFiles[0].text.replace(/[\t ]+$/gm, '');
}
