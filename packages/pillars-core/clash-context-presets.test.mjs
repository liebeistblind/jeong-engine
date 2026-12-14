import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readClashPresetSearch,encodeClashPresetSearch as encode} from './clash-context-presets.mjs';
test('Clash links round trip supported example IDs and the selected focus pair',()=>{
 const q=encode('split-endpoints','unknown-hour','year:day');
 assert.deepEqual(readClashPresetSearch('?'+q),{a:'split-endpoints',b:'unknown-hour',focus:'year:day'});
});
test('Clash links ignore personal values and reject unexpected ids and focus pairs',()=>{
 assert.deepEqual(readClashPresetSearch('?a=__proto__&b=2020-01-01&focus=hour:hour&birthTime=10:11'),
  {a:'same-endpoint',b:'split-endpoints',focus:'month:day'});
 assert.equal(encode('same-endpoint','2020-01-01','month:day'),null);
 assert.equal(encode('same-endpoint','unknown-hour','hour:hour'),null);
 assert.equal(encode('repeat-only','unknown-hour','day:hour'),'a=repeat-only&b=unknown-hour&focus=day%3Ahour');
});
