import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {buildClashContext} from './build-clash-context.mjs';
test('The published Clash Context Lab references its tracked, reproducible bundle',async()=>{
 const html=await readFile(new URL('../../docs/clash-context.html',import.meta.url),'utf8');
 const script=await readFile(new URL('../../docs/clash-context.bundle.js',import.meta.url),'utf8');
 assert.match(html,/src="clash-context\.bundle\.js\?v=3"/);
 assert.equal(script.replace(/\r\n/g,'\n'),await buildClashContext());
});
