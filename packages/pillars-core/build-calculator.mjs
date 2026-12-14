import {build} from 'esbuild';
import {fileURLToPath} from 'node:url';

/** Compile the calculator without writing into the tracked Pages snapshot. */
export async function buildCalculator() {
 const result = await build({
  entryPoints: [fileURLToPath(new URL('./calculator-entry.mjs', import.meta.url))],
  bundle: true, format: 'iife', minify: true, legalComments: 'eof', write: false,
 });
 return result.outputFiles[0].text.replace(/[\t ]+$/gm, '');
}
