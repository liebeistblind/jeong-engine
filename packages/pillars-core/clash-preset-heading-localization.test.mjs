import test from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';
import {CLASH_PRESETS} from './clash-context-presets.mjs';
test('every full preset title has both native A and B headings without leaking English',async()=>{
 const d=JSON.parse(await readFile(new URL('../../docs/site-locale-data.json',import.meta.url),'utf8')).vettedOverrides.both;let count=0;
 for(const preset of Object.values(CLASH_PRESETS)){const pair=d[preset.name];assert.equal(pair.length,2);
  for(const role of ['A','B']){assert.deepEqual(d[role+' · '+preset.name],[role+' · '+pair[0],role+'・'+pair[1]]);count++;}}
 assert.equal(count,16);
});
