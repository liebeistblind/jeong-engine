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

test('Same count and positions can retain different structural rule evidence',()=>{
 const a={birthDate:'1998-03-18',zone:'Asia/Seoul'};
 const b={birthDate:'1994-05-10',birthTime:'10:10',zone:'Asia/Seoul'};
 const options={includeExamples:true,includeAlternateLocations:true};
 const baseline=relationshipCuePossibilities(a,b,options);
 const {alternateRules,...unchanged}=relationshipCuePossibilities(a,b,{...options,includeAlternateRules:true});
 assert.deepEqual(unchanged,baseline);
 assert.deepEqual(relationshipCuePossibilities(a,b,{includeAlternateRules:true}),relationshipCuePossibilities(a,b));
 const index=baseline.outcomes.findIndex(({warmth,adjustment,both})=>warmth===4&&adjustment===6&&both===0);
 assert.ok(index>=0&&alternateRules[index]);
 assert.equal(baseline.alternateLocations[index],null);
 const first=relationshipCueExampleLocations(baseline.examples[index]),other=relationshipCueExampleLocations(alternateRules[index]);
 const positions=rows=>rows.map(({aPosition,bPosition,axis,track})=>[aPosition,bPosition,axis,track]);
 assert.deepEqual(positions(first),positions(other));
 const ids=rows=>rows.find(row=>row.aPosition==='hour'&&row.bPosition==='month'&&row.axis==='branch')
  .adjustment.map(({id})=>id);
 assert.deepEqual(ids(first),['six-harm','punishment-pair']);
 assert.deepEqual(ids(other),['six-clash']);
 assert.deepEqual(relationshipCuePossibilities(a,b,{...options,includeAlternateRules:true}).alternateRules,alternateRules);
 const reverse=relationshipCuePossibilities(b,a,{...options,includeAlternateRules:true});
 assert.deepEqual(reverse.outcomes,baseline.outcomes);
 assert.deepEqual(reverse.alternateRules[index],{a:alternateRules[index].b,b:alternateRules[index].a});
});

test('The same-position practice loads fixed A and B examples while leaving only A’s hour unknown',async()=>{
 const {workedRelationshipExample}=await import('./worked-calendar-examples.mjs');
 const key='relationship-same-positions-different-rules';
 const config=workedRelationshipExample('?example='+key+'&aTime=10%3A10');
 assert.deepEqual([config.aDate,config.aTime,config.bDate,config.bTime],['1998-03-18','','1994-05-10','10:10']);
 assert.equal(workedRelationshipExample('?example='+key+'&example='+key),null);
 const a={birthDate:config.aDate,birthTime:config.aTime,zone:config.zone,dayRule:config.dayRule};
 const b={birthDate:config.bDate,birthTime:config.bTime,zone:config.zone,dayRule:config.bDayRule};
 const {outcomes,alternateRules,alternateLocations}=relationshipCuePossibilities(a,b,
  {includeExamples:true,includeAlternateLocations:true,includeAlternateRules:true});
 const i=outcomes.findIndex(r=>r.warmth===4&&r.adjustment===6&&r.both===0);
 assert.ok(i>=0&&alternateRules[i]);
 assert.equal(alternateLocations[i],null);
});

test('A same-position rule contrast may require two non-default relationship examples',()=>{
 const zone='Asia/Seoul',a={birthDate:'1998-03-18',zone},b={birthDate:'1994-05-10',zone};
 const opts={includeExamples:true,includeAlternateLocations:true,includeAlternateRules:true};
 const baseline=relationshipCuePossibilities(a,b,opts);
 const {otherRulePairs,...unchanged}=relationshipCuePossibilities(a,b,{...opts,includeOtherRulePairs:true});
 assert.deepEqual(unchanged,baseline);
 const i=baseline.outcomes.findIndex(({warmth,adjustment,both})=>warmth===5&&adjustment===4&&both===0);
 assert.ok(i>=0);
 assert.equal(baseline.alternateRules[i],null);
 const [one,two]=otherRulePairs[i];
 const hours=p=>[p.a.at(-1).branch,p.b.at(-1).branch];
 assert.deepEqual([hours(one),hours(two)],[['In','Chuk'],['Hae','Chuk']]);
 const trace=p=>relationshipCueExampleLocations(p);
 const footprint=p=>trace(p).map(r=>[r.aPosition,r.bPosition,r.axis,r.track]);
 assert.notDeepEqual(footprint(baseline.examples[i]),footprint(one));
 assert.deepEqual(footprint(one),footprint(two));
 const rules=p=>trace(p).find(r=>r.aPosition==='hour'&&r.bPosition==='month'&&r.axis==='branch').adjustment.map(x=>x.id);
 assert.deepEqual(rules(one),['six-harm','punishment-pair']);
 assert.deepEqual(rules(two),['six-clash']);
 const reverse=relationshipCuePossibilities(b,a,{...opts,includeOtherRulePairs:true});
 assert.deepEqual(reverse.outcomes,baseline.outcomes);
 assert.deepEqual(reverse.otherRulePairs[i],[one,two].map(p=>({a:p.b,b:p.a})));
 assert.deepEqual(relationshipCuePossibilities(a,b,{includeOtherRulePairs:true}),relationshipCuePossibilities(a,b));
});

test('The other-pair lesson opens two fixed dates without setting a birth time',async()=>{
 const {workedRelationshipExample}=await import('./worked-calendar-examples.mjs');
 const key='relationship-other-rule-pairs';
 const sample=workedRelationshipExample('?example='+key+'&bTime=06%3A10');
 assert.deepEqual(sample,{aDate:'1998-03-18',aTime:'',bDate:'1994-05-10',bTime:'',
  zone:'Asia/Seoul',dayRule:'midnight',bDayRule:'midnight',lesson:'joint-cue-other-rule-pairs'});
 assert.equal(workedRelationshipExample('?example='+key+'&example='+key),null);
 const a={birthDate:sample.aDate,birthTime:sample.aTime,zone:sample.zone,dayRule:sample.dayRule};
 const b={birthDate:sample.bDate,birthTime:sample.bTime,zone:sample.zone,dayRule:sample.bDayRule};
 const r=relationshipCuePossibilities(a,b,{includeExamples:true,includeOtherRulePairs:true});
 assert.ok(r.otherRulePairs[r.outcomes.findIndex(x=>x.warmth===5&&x.adjustment===4&&!x.both)]);
});

test('Same relationship rules and locations can come from different contributing signs',()=>{
 const zone='Asia/Seoul';
 const options={includeExamples:true,includeAlternateLocations:true,includeAlternateRules:true,includeOtherRulePairs:true};
 const locate=({outcomes})=>outcomes.findIndex(({warmth,adjustment,both})=>warmth===4&&adjustment===3&&both===0);
 const trace=pair=>relationshipCueExampleLocations(pair).map(row=>({
  positionA:row.aPosition,positionB:row.bPosition,axis:row.axis,track:row.track,
  rules:{warmth:row.warmth.map(x=>x.id),adjustment:row.adjustment.map(x=>x.id)},
  signs:[row.leftSign,row.rightSign],
 }));
 for(const dayRule of ['midnight','late-rat']){
  const a={birthDate:'1998-03-18',zone,dayRule},b={birthDate:'1998-01-08',zone,dayRule};
  const prior=relationshipCuePossibilities(a,b,options);
  const {sameRuleSignPairs,...unchanged}=relationshipCuePossibilities(a,b,{...options,includeSameRuleSignPairs:true});
  assert.deepEqual(unchanged,prior);
  const i=locate(prior),pair=sameRuleSignPairs[i];
  assert.ok(pair);
  assert.equal(pair.usesPrimary,dayRule==='midnight');
  const first=trace(pair.first),second=trace(pair.second);
  const columns=rows=>rows.map(({signs,...row})=>row);
  assert.deepEqual(columns(first),columns(second));
  const changed=first.flatMap((row,j)=>row.signs.join('/')===second[j].signs.join('/')?[]:
   [[row.positionA,row.positionB,row.axis,row.rules,row.signs,second[j].signs]]);
  assert.deepEqual(changed,[['hour','hour','branch',{warmth:['half-combination'],adjustment:[]},['Chuk','Yu'],['Sa','Yu']]]);
  const reversed=relationshipCuePossibilities(b,a,{...options,includeSameRuleSignPairs:true});
  const swap=({a,b})=>({a:b,b:a});
  assert.deepEqual(reversed.sameRuleSignPairs[locate(reversed)],{usesPrimary:pair.usesPrimary,first:swap(pair.first),second:swap(pair.second)});
 }
 assert.deepEqual(relationshipCuePossibilities({birthDate:'1998-03-18',zone},{birthDate:'1998-01-08',zone},{includeSameRuleSignPairs:true}),
  relationshipCuePossibilities({birthDate:'1998-03-18',zone},{birthDate:'1998-01-08',zone}));
});

test('The same-rule sign lesson opens two unknown-hour births and preserves the half combination',async()=>{
 const {workedRelationshipExample}=await import('./worked-calendar-examples.mjs');
 const key='relationship-same-rule-signs';
 const {aDate,bDate,aTime,bTime,zone,dayRule,bDayRule,lesson}=workedRelationshipExample('?example='+key+'&aTime=04%3A00');
 assert.deepEqual([aDate,aTime,bDate,bTime,lesson],['1998-03-18','','1998-01-08','','joint-cue-same-rule-signs']);
 assert.equal(workedRelationshipExample('?example='+key+'&example='+key),null);
 const r=relationshipCuePossibilities({birthDate:aDate,birthTime:aTime,zone,dayRule},
  {birthDate:bDate,birthTime:bTime,zone,dayRule:bDayRule},{includeExamples:true,includeSameRuleSignPairs:true});
 const i=r.outcomes.findIndex(({warmth,adjustment,both})=>warmth===4&&adjustment===3&&both===0);
 assert.ok(r.sameRuleSignPairs[i]?.usesPrimary);
});
