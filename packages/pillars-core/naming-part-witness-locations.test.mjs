import test from 'node:test';
import assert from 'node:assert/strict';
import {hiddenStemsFor} from './index.mjs';
import {namingNatalContext,namingComparisonToNatal,namingPartClockContrast} from './naming-natal-context.mjs';
import {reviewNamingParts} from './naming-review.mjs';

test('every visible or hidden location is evidence from the same representative chart',()=>{
 const natal=namingNatalContext({birthDate:'1990-01-04',zone:'Asia/Seoul'});
 const name=reviewNamingParts([{kind:'given',onsets:['k'],meaning:{label:'silver association',phase:'Metal'}}]);
 const [primary]=namingPartClockContrast(namingComparisonToNatal(natal,name));
 const exampleWithWood=primary.records.find(row=>row.example.hour==='Gap Ja');
 const exampleWithMetal=primary.records.find(row=>row.example.hour==='Gyeong O');
 assert.ok(exampleWithWood.soundLocations.some(row=>row.position==='hour'&&row.axis==='stem'&&row.sign==='Gap'));
 assert.deepEqual(exampleWithWood.meaningLocations.map(r=>[r.position,r.axis,r.branch,r.sign]),[['year','hidden','Sa','Gyeong'],['day','hidden','Sa','Gyeong']]);
 assert.ok(exampleWithMetal.meaningLocations.some(row=>row.position==='hour'&&row.axis==='stem'&&row.sign==='Gyeong'));
 for(const record of primary.records)for(const [phase,state,slots] of [
  ['Wood',record.sound,record.soundLocations],['Metal',record.meaning,record.meaningLocations],
 ]){
  assert.equal(slots.length===0,state==='not-found');
  for(const {position,axis,sign,branch} of slots){
   const [visibleStem,visibleBranch]=record.example[position].split(' ');
   if(axis==='hidden'){
    assert.equal(state,'hidden-only');
    assert.equal(branch,visibleBranch);
    assert.ok(hiddenStemsFor(branch).some(stem=>stem.stem===sign&&stem.element===phase));
   }else{
    assert.equal(state,'visible');
    assert.equal(sign,axis==='stem'?visibleStem:visibleBranch);
   }
  }
 }
 assert.ok(primary.records.some(row=>row.sound==='hidden-only'||row.meaning==='hidden-only'));
});
