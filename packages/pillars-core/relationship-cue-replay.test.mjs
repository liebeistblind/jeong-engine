import assert from 'node:assert/strict';
import {test} from 'node:test';
import {readFileSync} from 'node:fs';
import {analyzeRelationship,relationshipCueExampleLocations,relationshipCuePossibilities,relationshipPairPossibilities} from './relationship-analysis.mjs';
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

test('The equal-count case replays both whole location footprints',()=>{
 const {a,b,counts,changedLocations}=data.jointLocationContrast;
 const r=relationshipCuePossibilities(a,b,{includeExamples:true,includeAlternateLocations:true});
 const index=r.outcomes.findIndex(x=>Object.keys(counts).every(k=>x[k]===counts[k]));
 assert.ok(index>=0&&r.alternateLocations[index]);
 const footprint=x=>new Map(relationshipCueExampleLocations(x).map(row=>[[row.aPosition,row.bPosition,row.axis].join('/'),row.track]));
 const first=footprint(r.examples[index]),alternate=footprint(r.alternateLocations[index]);
 const changes=[...new Set([...first.keys(),...alternate.keys()])].flatMap(key=>{
  const [positionA,positionB,axis]=key.split('/');
  const one=first.get(key)??'none',two=alternate.get(key)??'none';
  return one===two?[]:[{positionA,positionB,axis,first:one,alternate:two}];
 });
 assert.deepEqual(changes,changedLocations);
});

test('The equal-count relationship replays distinct signs and rule IDs at the moved adjustment locations',()=>{
 const {a,b,counts}=data.jointLocationContrast;
 const result=relationshipCuePossibilities(a,b,{includeExamples:true,includeAlternateLocations:true});
 const i=result.outcomes.findIndex(row=>Object.keys(counts).every(k=>row[k]===counts[k]));
 const cause=(example,position)=>relationshipCueExampleLocations(example)
  .filter(row=>row.aPosition===position&&row.bPosition==='hour'&&row.axis==='branch')
  .map(row=>[row.leftSign,row.rightSign,...row.adjustment.map(rule=>rule.id)]);
 assert.deepEqual(cause(result.examples[i],'hour'),[['In','Sin','six-clash','punishment-pair']]);
 assert.deepEqual(cause(result.alternateLocations[i],'month'),[['Myo','O','six-break']]);
 assert.deepEqual(cause(result.examples[i],'month'),[]);
 assert.deepEqual(cause(result.alternateLocations[i],'hour'),[]);
});

test('A relationship replay preserves possible rules, impossible co-occurrence, and distinct no-match witnesses',()=>{
 const q=data.conditionalPairContrast;
 const baseline=analyzeRelationship(q.a,q.b);
 const replay=relationshipPairPossibilities(q.a,q.b,q.positions);
 const found=(pattern,axis,id)=>pattern[axis].some(rule=>rule.id===id);
 const jointly=selection=>replay.outcomes.filter(row=>Object.entries(selection).every(([axis,id])=>found(row,axis,id)));
 assert.equal(replay.outcomes.length,q.supportedPatterns);
 assert.equal(jointly(q.combinationWithHarm).length,1);
 assert.ok(replay.outcomes.some(row=>found(row,'branch',q.combinationWithHarmony.branch)));
 assert.equal(jointly(q.combinationWithHarmony).length,0);
 const empty=replay.outcomes.findIndex(row=>!row.stem.length&&!row.branch.length);
 assert.ok(empty>=0);
 const names=({a,b})=>[a.stem+' '+a.branch,b.stem+' '+b.branch];
 assert.deepEqual([names(replay.examples[empty]),names(replay.otherExamples[empty])],q.noMatchWitnesses);
 assert.deepEqual(analyzeRelationship(q.a,q.b),baseline);
});
