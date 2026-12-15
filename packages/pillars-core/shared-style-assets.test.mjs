import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {buildSiteNavigation} from './site-navigation.mjs';
import {pinSharedStyles,sharedStylePins} from './shared-style-assets.mjs';

test('Every shared stylesheet URL changes when its content does, and all public pages use current pins',async()=>{
 const docs=new URL('../../docs/',import.meta.url);
 const pins=await sharedStylePins(docs);
 for(const page of await buildSiteNavigation(docs,{write:false})){
  const html=await readFile(new URL(page,docs),'utf8');
  assert.equal(pinSharedStyles(html,pins),html,page);
  assert.match(html,/href="styles[.]css[?]v=[a-f0-9]{12}"/);
 }
 assert.throws(()=>pinSharedStyles('<link href="styles.css"><link href="styles.css?v=1">',pins),/Duplicate stylesheet/);
});
