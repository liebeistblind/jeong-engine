import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {analyzeRelationship} from './relationship-analysis.mjs';
const data=JSON.parse(readFileSync(new URL('../../verification/fixtures/relationship-cues.v1.json',import.meta.url),'utf8'));
const range=({confirmed,min,max})=>[confirmed,min,max];
test('Versioned synthetic relationship replays preserve counts, bounds, and shared-axis evidence',()=>{
 assert.equal(data.schema,'jeong-fixtures/relationship-cue-coverage@1');
 for(const q of data.cases){
  const a={...data.base,...q.a},b={...data.base,...q.b};
  const f=analyzeRelationship(a,b).temperature,r=analyzeRelationship(b,a,'care').temperature;
  const c=f.cueCoverage;
  assert.equal(c.profile,data.profile);
  assert.equal(f.tone,q.tone,q.id);
  assert.deepEqual(c,r.cueCoverage,q.id);
  assert.deepEqual([c.known,c.withheld,c.bothConfirmed],[q.known,q.withheld,q.both],q.id);
  assert.deepEqual(range(c.warmth),q.warmth,q.id);
  assert.deepEqual(range(c.adjustment),q.adjustment,q.id);
  if(q.sharedAxis)assert.ok(f.mixedLocations.atSameAxis.some(row=>row.aPosition===q.sharedAxis.a&&
   row.bPosition===q.sharedAxis.b&&row.axis===q.sharedAxis.axis&&row.signA===q.sharedAxis.signA&&row.signB===q.sharedAxis.signB),q.id);
 }
});
