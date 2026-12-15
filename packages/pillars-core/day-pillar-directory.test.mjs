import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {updateDayPillarDirectory} from './build-day-pillar-directory.mjs';
import {dayPillarReferenceAt,dayPillarReferenceFor} from './index.mjs';

const html=readFileSync(new URL('../../docs/day-pillar-directory.html',import.meta.url),'utf8').replaceAll('\r\n','\n');
test('The tracked static directory is complete and reproducible from the checked Day Pillar core',()=>{
 assert.equal(updateDayPillarDirectory(html),html);
 const rows=[...html.matchAll(/<tr id="([^"]+)">([\s\S]*?)<\/tr>/g)];
 assert.equal(rows.length,60);
 for(const [i,[,id,row]] of rows.entries()){
  const p=dayPillarReferenceAt(i+1);
  assert.deepEqual(p,dayPillarReferenceFor(p.stem,p.branch));
  assert.equal(id,p.id);
  assert.ok(row.includes(p.pillar)&&row.includes(p.characters));
  assert.ok(row.includes('stems.html#stem-'+p.stem.toLowerCase()));
  assert.ok(row.includes('branches.html#branch-'+p.branch.toLowerCase()));
 }
 for(const ordinal of [-1,0,61,1.5,'1',null,undefined])assert.equal(dayPillarReferenceAt(ordinal),null);
 assert.throws(()=>updateDayPillarDirectory(html+html),/repeated/);
});
