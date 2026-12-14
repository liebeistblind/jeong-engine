import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import {buildClashContext} from './build-clash-context.mjs';
test('The published Clash Context Lab references its tracked, reproducible bundle',async()=>{
 const html=await readFile(new URL('../../docs/clash-context.html',import.meta.url),'utf8');
 const script=await readFile(new URL('../../docs/clash-context.bundle.js',import.meta.url),'utf8');
 const normalized=script.replace(/\r\n/g,'\n');
 assert.equal(normalized,await buildClashContext());
 const hash=createHash('sha256').update(normalized).digest('hex').slice(0,12);
 const tags=Array.from(html.matchAll(/src="clash-context\.bundle\.js\?v=([a-f0-9]{12})"/g));
 assert.deepEqual(tags.map(x=>x[1]),[hash]);
});
