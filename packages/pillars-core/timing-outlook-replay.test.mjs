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

test('Synthetic replay identifies a similar rule and shared stem position without falsely repeating the signs',()=>{
 const {birth,reference}=data.dailyRepeatContrast;
 const {observation,exactRepeats,changedPairs,partialSupport}=data.similarDailyEvidence;
 const replay=input=>analyzeTimingLayers(input,observation,reference).outlook;
 for(const birthTime of [birth.birthTime,'']){
  const out=replay({...birth,birthTime});
  assert.deepEqual(out.dailyStructuralEchoes.matches,exactRepeats);
  assert.deepEqual(out.dailyStructuralEchoes.differentPairs.map(({position,axis,natal,observed,id:rule,alternatives})=>
   ({position,axis,natal,observed,rule,alternatives})),changedPairs);
  const {theme,relation,shared,firstOnly,secondOnly}=partialSupport;
  const row=out.partialSlotThemes[relation].find(x=>x.id===theme);
  const one=x=>[x.slot,x.observedStem];
  assert.deepEqual(row.shared.map(({slot,first,second})=>[slot,first.observedStem,second.observedStem]),shared);
  assert.deepEqual(row.firstOnly.map(one),firstOnly);
  assert.deepEqual(row.secondOnly.map(one),secondOnly);
  assert.equal(out.dailyStructuralEchoes.dailyWithheld,!birthTime);
 }
});

test('Synthetic daily cutoff replays distinguish a lost cue, a flipped reading and changed basis',()=>{
 const {birth,reference,pairedCutoff,readingFlip,sameReadingDifferentEvidence}=data.dailyCutoffContextContrast;
 const observe=([date,time,side],overrides={})=>analyzeTimingLayers({...birth,...overrides},{date,time},reference)
  .ilunTransitions[side].structuralContextTransition;
 const [next,entered]=pairedCutoff.views.map(x=>observe(x));
 assert.deepEqual(next,entered);
 assert.equal(entered.after.utc,pairedCutoff.cutoffUtc);
 assert.deepEqual(entered.coverage.unchanged,pairedCutoff.longerUnchanged);
 assert.deepEqual(entered.changes.map(x=>[x.position,x.axis,x.natal,x.status]),pairedCutoff.changedPositions);
 const incomplete=observe(pairedCutoff.views[1],{birthTime:''});
 assert.deepEqual(incomplete.coverage.unchanged,pairedCutoff.longerWithoutHour);
 assert.deepEqual(incomplete.coverage.withheld,pairedCutoff.withheldWithoutHour);
 const at=(test,status)=>observe(test.view).changes.find(row=>row.position===test.position&&row.natal===test.natal&&row.status===status);
 const flipped=at(readingFlip,'changes-reading');
 assert.deepEqual([flipped.before,flipped.after],readingFlip.transition);
 const carried=at(sameReadingDifferentEvidence,'same-reading-new-evidence');
 assert.equal(carried.before,sameReadingDifferentEvidence.reading);
 assert.equal(carried.after,carried.before);
});
