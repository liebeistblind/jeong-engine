import assert from 'node:assert/strict';
import {test} from 'node:test';
import {analyzeRelationship} from './relationship-analysis.mjs';
import {relationshipPerspectiveRoles,relationshipReading,visibleDayPhaseBridge} from './relationship-reading.mjs';

const a={birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul'};
const review=(b,lens='communication')=>relationshipReading(analyzeRelationship(a,b,lens));
test('Two cues on the same checked branch remain together and keep the discussion prompt separate',()=>{
 const r=review({...a,birthDate:'1994-05-10'},'collaboration');
 assert.equal(r.connection,'same-axis');
 assert.deepEqual([r.examples.warmth.id,r.examples.adjustment.id],['six-harmony','six-break']);
 for(const item of Object.values(r.examples))assert.deepEqual([item.aPosition,item.bPosition,item.axis],['hour','day','branch']);
 assert.equal(r.context.id,'collaboration');
 assert.equal(r.scope.withheld,0);
 assert.deepEqual(review({...a,birthDate:'1994-05-10'},'family').examples,r.examples);
});

test('Different axes do not become a single stem or branch cue',()=>{
 const r=review({...a,birthDate:'1994-01-01'});
 assert.equal(r.connection,'same-position-pair');
 assert.notEqual(r.examples.warmth.axis,r.examples.adjustment.axis);
 assert.deepEqual([r.examples.warmth.aPosition,r.examples.warmth.bPosition],['day','day']);
});

test('Unknown clocks remain withheld and no matching pattern generates no fictional headline',()=>{
 const b={...a,birthDate:'1994-05-10',birthTime:''};
 const r=review(b);
 assert.deepEqual(r.scope.unresolvedClocks,['b']);
 assert.ok(r.scope.withheld>0);
 const quiet=relationshipReading({temperature:{cues:{warmth:[],adjustment:[]},mixedLocations:{atSameAxis:[],acrossAxes:[]},cueCoverage:r.scope},birthClocks:{a:{status:'resolved'},b:{status:'unknown-time'}},reflection:r.context});
 assert.deepEqual(quiet.examples,{warmth:null,adjustment:null});
});

test('Reciprocal Day roles share one directional operation across a chart swap',()=>{
 const b={...a,birthDate:'1994-05-10'};
 const first=visibleDayPhaseBridge(analyzeRelationship(a,b).roles);
 assert.deepEqual(first,{kind:'restraint',from:{chart:'A',stem:'Gye',phase:'Water'},to:{chart:'B',stem:'Byeong',phase:'Fire'}});
 assert.deepEqual(visibleDayPhaseBridge(analyzeRelationship(b,a).roles),
  {kind:'restraint',from:{...first.from,chart:'B'},to:{...first.to,chart:'A'}});
 assert.equal(visibleDayPhaseBridge(analyzeRelationship(a,a).roles).kind,'same-phase');
 const missing={...b,birthTime:'',dayRule:'late-rat'};
 assert.equal(visibleDayPhaseBridge(analyzeRelationship(a,missing).roles),null);
});

test('A relationship illustration keeps other rules from that same exact pair, not unrelated cues',()=>{
 const b={...a,birthDate:'1994-05-10'};
 const first=review(b),swapped=relationshipReading(analyzeRelationship(b,a));
 const expected={warmth:[],adjustment:[{id:'punishment-pair',label:'Pair within a punishment trio'}]};
 assert.deepEqual(first.companionRules,expected);
 assert.deepEqual(swapped.companionRules,expected);
 assert.equal(first.examples.adjustment.id,'six-break');
 assert.equal(swapped.examples.adjustment.bPosition,first.examples.adjustment.aPosition);
 assert.deepEqual(review({...a,birthDate:'1994-02-10'}).companionRules,{warmth:[],adjustment:[]});
});
test('Companion rules stay local for a cross-axis illustration and separate illustrations',()=>{
 for(const [date,connection,main,companion] of [
  ['1994-01-16','same-position-pair','six-harm','punishment-pair'],
  ['1994-02-05','separate-or-single','punishment-pair','six-harm'],
 ]){
  const b={...a,birthDate:date};
  const profiles=[analyzeRelationship(a,b),analyzeRelationship(b,a)];
  for(const reading of profiles){
   const view=relationshipReading(reading);
   assert.equal(view.connection,connection);
   assert.equal(view.examples.adjustment.id,main);
   assert.equal(view.examples.adjustment.axis,'branch');
   assert.deepEqual(view.companionRules.adjustment.map(rule=>rule.id),[companion]);
   assert.deepEqual(view.companionRules.warmth,[]);
  }
 }
});

test('A same-sign overlap gives a context-specific question without altering cues or temperature',()=>{
 const b={...a,birthDate:'1994-05-10'};
 const collab=review(b,'collaboration'),family=review(b,'family');
 assert.equal(collab.contextPrompt.basis,'same-sign-pair');
 assert.match(collab.contextPrompt.question,/handoff/);
 assert.match(family.contextPrompt.question,/family routine/);
 assert.deepEqual(collab.examples,family.examples);
 assert.deepEqual(collab.companionRules,family.companionRules);
 assert.deepEqual(analyzeRelationship(a,b,'collaboration').temperature,analyzeRelationship(a,b,'family').temperature);
 const separate=review({...a,birthDate:'1994-02-12'},'collaboration');
 assert.equal(separate.contextPrompt.basis,'chosen-context');
 assert.equal(separate.contextPrompt.question,separate.context.prompt);
});


test('A stem and branch at the same positions give two separate conversation checks',()=>{
 const b={...a,birthDate:'1994-01-01'};
 const collab=review(b,'collaboration'),family=review(b,'family');
 assert.equal(collab.contextPrompt.basis,'same-positions-different-axes');
 assert.match(collab.contextPrompt.question,/settle separately about availability/);
 assert.match(family.contextPrompt.question,/unspoken limit/);
 assert.deepEqual(collab.examples,family.examples);
 assert.notEqual(collab.examples.warmth.axis,collab.examples.adjustment.axis);
 for(const lane of ['warmth','adjustment'])assert.deepEqual(
  [collab.examples[lane].aPosition,collab.examples[lane].bPosition],['day','day']);
 assert.equal(relationshipReading(analyzeRelationship(b,a,'family')).contextPrompt.question,family.contextPrompt.question);
 assert.deepEqual(analyzeRelationship(a,b,'collaboration').temperature,analyzeRelationship(a,b,'family').temperature);
});

test('Day-role sources swap direction without inventing missing roles',()=>{
 const b={...a,birthDate:'1994-03-19'};
 const roles=(x,y)=>relationshipPerspectiveRoles(analyzeRelationship(x,y).roles);
 const facts=rows=>rows.map(r=>[r.anchor,r.visible?.id,r.hidden?.id,r.comparison]);
 const original=facts(roles(a,b));
 assert.deepEqual(original,[
  ['Gye','hurting-officer','direct-officer','different-role'],
  ['Gap','direct-resource','rival','different-role'],
 ]);
 assert.deepEqual(facts(roles(b,a)),[...original].reverse());
 const signSources=rows=>rows.map(r=>[r.visibleStem,r.hiddenBranch,r.hiddenStem]);
 assert.deepEqual(signSources(roles(a,b)),[['Gap','Jin','Mu'],['Gye','Myo','Eul']]);
 assert.deepEqual(signSources(roles(b,a)),[['Gye','Myo','Eul'],['Gap','Jin','Mu']]);
 const incomplete=roles(a,{...b,birthTime:'',dayRule:'late-rat'});
 assert.deepEqual(signSources(incomplete),[[null,null,null],['Gye','Myo','Eul']]);
 assert.deepEqual(incomplete.map(r=>[r.visible,r.hidden,r.comparison]),[[null,null,'withheld'],[null,null,'withheld']]);
});
