import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {analyzeTimingLayers} from './timing-analysis.mjs';
const data=JSON.parse(readFileSync(new URL('../../verification/fixtures/timing-outlook.v1.json',import.meta.url),'utf8'));
const compact=at=>Object.fromEntries(Object.entries(at).map(([k,r])=>[k,[r.status,r.pillar?.pillar??null,r.mode,r.structure?.pattern??null,r.emphases.map(x=>x.id)]]));
test('Versioned synthetic timing research rows replay without substituting birth details',()=>{
 assert.equal(data.schema,'jeong-fixtures/timing-outlook@1');
 const outputs=data.cases.map(f=>analyzeTimingLayers({...data.birth,...f.birthOverrides},{date:data.observationDate,time:f.observationTime},data.referenceDaeun));
 for(const [i,f] of data.cases.entries()){
  assert.equal(outputs[i].outlook.profile,data.profile);
  assert.deepEqual(compact(outputs[i].outlook.at),f.expected,f.id);
 }
 const [before,after,unknown]=outputs;
 const cutover=after.outlook.at.seun.bounds.startUtc;
 assert.equal(before.outlook.at.seun.bounds.endExclusiveUtc,cutover);
 assert.equal(after.outlook.at.wolun.bounds.startUtc,cutover);
 assert.ok(before.observation.utc<cutover&&cutover<=after.observation.utc);
 assert.equal(unknown.outlook.at.wolun.emphases.length,0);
 assert.equal(before.outlook.at.ilun.pillar.pillar,after.outlook.at.ilun.pillar.pillar);
});
