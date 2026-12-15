import {readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {test} from 'node:test';
import {buildNamingPage} from './build-naming-page.mjs';
test('Naming uses exact pinned local bundle and stylesheet without any external runtime',async()=>{
 const docs=new URL('../../docs/',import.meta.url),norm=x=>x.replace(/\r\n/g,'\n');
 const {html,bundle}=await buildNamingPage(docs,{write:false});
 assert.equal(norm(html),norm(await readFile(new URL('naming.html',docs),'utf8')));
 assert.equal(norm(bundle),norm(await readFile(new URL('naming.bundle.js',docs),'utf8')));
 assert.doesNotMatch(html,/<script[^>]+src="https?:/);
});
