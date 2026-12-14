import { build } from 'esbuild';
import {readFile,writeFile} from 'node:fs/promises';
import {BRANCH_LABELS,hiddenStemsFor} from './index.mjs';
import {fileURLToPath} from 'node:url';
import {buildClashContext} from './build-clash-context.mjs';
const out = await build({
  entryPoints: [fileURLToPath(new URL('./calculator-entry.mjs', import.meta.url))],
  bundle: true, format: 'iife', minify: true, legalComments: 'eof', write: false,
});
const bundle = out.outputFiles[0].text.replace(/[\t ]+$/gm,'');
await writeFile(new URL('../../docs/calculator.bundle.js',import.meta.url), bundle);
await writeFile(new URL('../../docs/clash-context.bundle.js',import.meta.url),await buildClashContext());

// Keep the public reference table synchronized with the same lookup as the calculator.
const page = new URL('../../docs/hidden-stems.html', import.meta.url);
const original = await readFile(page,'utf8');
const rows = Object.entries(BRANCH_LABELS).map(([branch,character]) => {
  const stems = hiddenStemsFor(branch);
  const cells = ['carryover','intermediate','principal'].map(role => {
    const stem = stems.find(s=>s.role===role);
    return stem ? '<td><a href="stems.html#stem-'+stem.stem.toLowerCase()+'">'+stem.stem+' <small lang="ko-Hani">'+stem.character+'</small></a></td>' : '<td><span aria-label="None">—</span></td>';
  }).join('');
  return '<tr id="hidden-'+branch.toLowerCase()+'"><th scope="row"><a href="branches.html#branch-'+branch.toLowerCase()+'">'+branch+' <small lang="ko-Hani">'+character+'</small></a></th>'+cells+'</tr>';
}).join('\n');
const markers=/<!-- roster:start -->[\s\S]*?<!-- roster:end -->/;
if(!markers.test(original)) throw Error('Missing hidden stems roster markers');
await writeFile(page,original.replace(markers,'<!-- roster:start -->\n<tbody>\n'+rows+'\n</tbody>\n<!-- roster:end -->'));
