import { build } from 'esbuild';
import {readFile,writeFile} from 'node:fs/promises';
import {BRANCH_LABELS,hiddenStemsFor} from './index.mjs';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
import {buildClashContext} from './build-clash-context.mjs';
const out = await build({
  entryPoints: [fileURLToPath(new URL('./calculator-entry.mjs', import.meta.url))],
  bundle: true, format: 'iife', minify: true, legalComments: 'eof', write: false,
});
const bundle = out.outputFiles[0].text.replace(/[\t ]+$/gm,'');
await writeFile(new URL('../../docs/calculator.bundle.js',import.meta.url), bundle);
// The snapshot HTML must request the bundle it was built for rather than a
// previous version still cached under a fixed query string at the Pages edge.
const calculatorPage=new URL('../../docs/calculator.html',import.meta.url);
const calculatorHtml=await readFile(calculatorPage,'utf8');
const calculatorAsset=/src="calculator\.bundle\.js\?v=[a-z0-9]+"/g;
const assetTags=Array.from(calculatorHtml.matchAll(calculatorAsset));
if(assetTags.length!==1)throw Error('Calculator page needs exactly one versioned bundle link');
const calculatorFingerprint=createHash('sha256').update(bundle).digest('hex').slice(0,12);
await writeFile(calculatorPage,calculatorHtml.replace(calculatorAsset,'src="calculator.bundle.js?v='+calculatorFingerprint+'"'));
const labBundle=await buildClashContext();
await writeFile(new URL('../../docs/clash-context.bundle.js',import.meta.url),labBundle);
const labPage=new URL('../../docs/clash-context.html',import.meta.url);
const labHtml=await readFile(labPage,'utf8');
const labAsset=/src="clash-context\.bundle\.js\?v=[a-z0-9]+"/g;
if(Array.from(labHtml.matchAll(labAsset)).length!==1)throw Error('Lab page needs exactly one versioned bundle link');
const labFingerprint=createHash('sha256').update(labBundle).digest('hex').slice(0,12);
await writeFile(labPage,labHtml.replace(labAsset,'src="clash-context.bundle.js?v='+labFingerprint+'"'));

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
