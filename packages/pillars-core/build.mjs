import { build } from 'esbuild';
import {writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
const out = await build({
  entryPoints: [fileURLToPath(new URL('./calculator-entry.mjs', import.meta.url))],
  bundle: true, format: 'iife', minify: true, legalComments: 'eof', write: false,
});
const bundle = out.outputFiles[0].text.replace(/[\t ]+$/gm,'');
await writeFile(new URL('../../docs/calculator.bundle.js',import.meta.url), bundle);
