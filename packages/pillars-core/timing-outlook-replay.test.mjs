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
  const {crossSlotThemes,returningThemes}=outputs[i].outlook;
  const cross=Object.fromEntries(Object.entries(crossSlotThemes).filter(([,rows])=>rows.length).map(([key,rows])=>
   [key,rows.map(x=>x.id)]));
  const basis=rows=>rows.map(x=>x.roleId+'/'+x.slot);
  const returning=returningThemes.map(x=>({id:x.id,from:x.firstLevel,to:x.secondLevel,checkedGap:x.between,
   fromEvidence:basis(x.first),toEvidence:basis(x.second)}));
  assert.deepEqual(cross,f.expectedCrossSlot,f.id+' changed slot support');
  assert.deepEqual(returning,f.expectedReturning,f.id+' separated horizons');
 }
 const [before,after,unknown]=outputs;
 const shape=({onlyBefore,onlyAfter,retained})=>({
  beforeOnly:onlyBefore.map(x=>x.id),afterOnly:onlyAfter.map(x=>x.id),
  retained:retained.map(x=>({id:x.id,beforeSlots:x.before.map(v=>v.slot),afterSlots:x.after.map(v=>v.slot)})),
 });
 for(const [level,expected] of Object.entries(data.ipchunOutlookChange)){
  const a=before.nextSolarTransitions[level].outlookTransition;
  const b=after.enteredSolarTransitions[level].outlookTransition;
  assert.deepEqual(shape(a),expected,level+' future boundary');
  assert.deepEqual(shape(b),expected,level+' entered boundary');
  const unset=unknown.enteredSolarTransitions[level].outlookTransition;
  assert.equal(unset.status,'ambiguous-day-stem');
  assert.equal(unset.onlyAfter,null);
 }
 const cutover=after.outlook.at.seun.bounds.startUtc;
 assert.equal(before.outlook.at.seun.bounds.endExclusiveUtc,cutover);
 assert.equal(after.outlook.at.wolun.bounds.startUtc,cutover);
 assert.ok(before.observation.utc<cutover&&cutover<=after.observation.utc);
 assert.equal(unknown.outlook.at.wolun.emphases.length,0);
 assert.equal(before.outlook.at.ilun.pillar.pillar,after.outlook.at.ilun.pillar.pillar);
});

test('The daily co-occurrence fixture separates exact repeats from similar longer-term rules',()=>{
 const {birth,reference,samePairAt,otherDate,matches}=data.dailyRepeatContrast;
 const replay=(input,when)=>analyzeTimingLayers(input,when,reference).outlook.dailyStructuralEchoes;
 const actual=replay(birth,samePairAt);
 assert.deepEqual(actual.matches.map(({position,axis,natal,observed,id:rule,levels})=>({position,axis,natal,observed,rule,levels})),matches);
 assert.deepEqual(replay(birth,otherDate).matches,[]);
 const uncertain=replay({...birth,birthTime:''},samePairAt);
 assert.equal(uncertain.dailyWithheld,true);
 assert.ok(uncertain.withheldLevels.includes('daeun'));
});
