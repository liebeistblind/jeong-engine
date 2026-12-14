import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {buildCalculator} from './build-calculator.mjs';

test('Calculator markup pins the exact built asset, so a prior Pages snapshot cannot reuse its URL',async()=>{
 const html=await readFile(new URL('../../docs/calculator.html',import.meta.url),'utf8');
 const bundle=await readFile(new URL('../../docs/calculator.bundle.js',import.meta.url),'utf8');
 const expected=createHash('sha256').update(bundle.replace(/\r\n/g,'\n')).digest('hex').slice(0,12);
 const references=Array.from(html.matchAll(/src="calculator\.bundle\.js\?v=([a-f0-9]{12})"/g));
 assert.deepEqual(references.map(x=>x[1]),[expected]);
});

test('Calculator HTML cannot ship a correctly fingerprinted but stale build',async()=>{
 const bundled=await readFile(new URL('../../docs/calculator.bundle.js',import.meta.url),'utf8');
 assert.equal(bundled.replace(/\r\n/g,'\n'),await buildCalculator(),
  'Run npm run build and commit the resulting snapshot');
});
