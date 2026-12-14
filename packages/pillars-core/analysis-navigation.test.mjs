import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';

const html=readFileSync(new URL('../../docs/calculator.html',import.meta.url),'utf8');
test('All three optional analysis links point to distinct, keyboard-expandable panels',()=>{
 const nav=html.match(/<nav[^>]+id="analysis-tools"[^>]*>([\s\S]*?)<\/nav>/)?.[1]??'';
 const links=[...nav.matchAll(/href="#([^"]+)"/g)].map(m=>m[1]);
 assert.deepEqual(links,['layered-timing-panel','relationship-panel','date-review-panel']);
 for(const id of links){
  assert.equal((html.match(new RegExp('id="'+id+'"','g'))??[]).length,1);
  assert.match(html,new RegExp('<details id="'+id+'"[^>]*>\\s*<summary>'));
 }
 assert.ok(html.indexOf('id="analysis-tools"')>html.indexOf('id="natal-basic-panel"'));
});
