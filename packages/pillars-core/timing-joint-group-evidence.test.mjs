import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeTimingLayers,queryJointGroupEvidence as query} from './timing-analysis.mjs';
import {prepareJointGroupEvidence as prepare} from './timing-joint-group-evidence.mjs';
import {natalClockCoverageFor} from './index.mjs';
const zone='Asia/Seoul',birth=(birthDate,birthTime='',birthLongitude)=>({birthDate,birthTime,zone,dayRule:'midnight',...(birthLongitude!=null?{birthLongitude}:{})});
const at=(date,time='12:00')=>({date,time,zone});
const build=(b,o)=>analyzeTimingLayers(b,o,{direction:'forward'});
const natal='three-harmony/Sa/Yu/Chuk',summer='seasonal-meeting/Sa/O/Mi',autumn='seasonal-meeting/Sin/Yu/Sul';
const tiger='three-harmony/In/O/Sul',spring='seasonal-meeting/In/Myo/Jin';
test('Timing preserves actual whole candidate coexistence and includes a fully natal group absent from the old period list',()=>{
 const t=build(birth('1994-01-07'),at('2024-07-07')),m=t.longFlow.jointGroupEvidence;
 assert.equal(m.status,'prepared-joint-group-evidence');assert.equal(m.candidateCount,12);
 assert.ok(!t.longFlow.observedBranchRoutes.groups.some(g=>g.id+'/'+g.signs.join('/')===natal));assert.ok(m.groups.some(g=>g.key===natal));
 const separate=query(m,[summer,autumn]);assert.equal(separate.status,'separate-candidates-only');assert.equal(separate.qualifiedCandidates,0);assert.deepEqual(separate.individual.map(r=>r.candidates),[1,1]);assert.deepEqual(separate.uncheckedLevels,['daeun']);
 const pair=query(m,[natal,summer]);assert.equal(pair.qualifiedCandidates,1);assert.deepEqual(pair.individual.map(r=>r.candidates),[12,1]);assert.deepEqual(pair.origins,[{groups:['natal','timing'],candidates:1}]);assert.deepEqual(pair.minimumRange,[1,1]);
 const triple=query(m,[natal,summer,autumn]);assert.equal(triple.status,'separate-candidates-only');assert.equal(triple.qualifiedCandidates,0);assert.equal(triple.requiredWhenJoint,null);assert.equal(triple.selectedChart,null);assert.equal(triple.countsAreProbabilities,false);assert.equal(triple.transformation,'not-determined');
});
test('Timing counts shared sources once, distinguishes substitutions, and does not add a chosen reference decade',()=>{
 const m=build(birth('1994-03-18','10:10'),at('2024-06-07')).longFlow.jointGroupEvidence;
 const r=query(m,[tiger,spring]);assert.equal(r.status,'every-candidate-joint');assert.deepEqual(r.minimumRange,[3,3]);assert.deepEqual(r.sharedSavingsRange,[1,1]);assert.deepEqual(r.requiredWhenJoint,['seun','ilun']);assert.equal(r.sourceSets.length,2);assert.ok(r.sourceSets.some(x=>x.levels.includes('daeun'))&&r.sourceSets.some(x=>x.levels.includes('wolun')));
 const ref=analyzeTimingLayers(birth('1994-03-18','10:10'),at('2024-06-07'),{direction:'forward',order:9});assert.deepEqual(query(ref.longFlow.jointGroupEvidence,[tiger,spring]),r);
});
test('Timing finds extra jointly required levels on the same whole unknown-hour candidate',()=>{
 const m=build(birth('1995-01-01'),at('2024-06-07')).longFlow.jointGroupEvidence,r=query(m,[tiger,spring]);assert.equal(r.status,'some-candidates-joint');assert.equal(r.qualifiedCandidates,1);assert.deepEqual(r.requiredWhenJoint,['wolun','ilun']);assert.deepEqual(r.additionalRequiredWhenJoint,['wolun']);
});
test('Timing withholds invalid or unconfirmed sources, and date-only remains a noon observation',()=>{
 const b=birth('1994-01-07'),t=build(b,at('2024-07-07','')),m=t.longFlow.jointGroupEvidence,c=natalClockCoverageFor(b).charts;assert.equal(t.observation.timeMode,'local-noon');assert.equal(query(m,[natal,summer]).qualifiedCandidates,1);
 const forged=structuredClone(t);forged.longFlow.observedBranchRoutes.available.wolun='Ja';assert.equal(prepare(forged,c).reason,'conflicting-physical-period');assert.equal(prepare(t,[...c,c[0]]).reason,'duplicate-whole-candidate');
 const bad=structuredClone(t);bad.longFlow.observedBranchRoutes.groups.find(g=>g.id==='seasonal-meeting').anchors=[];assert.equal(prepare(bad,c).reason,'unverified-group-anchor');
 assert.equal(query(m,[summer,summer]).reason,'invalid-group-query');assert.equal(query(structuredClone(m),[natal,summer]).reason,'invalid-group-query');
 assert.equal(build(birth('1994-04-05','09:31'),at('2024-07-01')).longFlow.jointGroupEvidence.reason,'recorded-minute-chart-unverified');
 assert.equal(build(birth('1994-01-07','',127.5),at('2024-07-07')).longFlow.jointGroupEvidence.status,'withheld');
});
test('a nominal active decade is excluded across an unresolved recorded-minute transition, with shorter periods preserved',()=>{
 const b=birth('1994-03-09','10:10'),views=['14:53','14:55','17:00'].map(time=>analyzeTimingLayers(b,at('2015-04-06',time),{direction:'reverse'}));
 const [before,edge,after]=views.map(t=>t.longFlow.jointGroupEvidence);
 assert.deepEqual(before.checkedLevels,['daeun','seun','wolun','ilun']);assert.deepEqual(edge.checkedLevels,['seun','wolun','ilun']);assert.deepEqual(edge.unavailableLevels,['daeun']);assert.equal(edge.unavailableDaeunReason,'recorded-minute-decade-unconfirmed');assert.deepEqual(after.checkedLevels,['daeun','seun','wolun','ilun']);
 assert.equal(views[1].longFlow.observedBranchRoutes.available.daeun,'Ja');assert.deepEqual(views[0].layers.seun.pillar,views[1].layers.seun.pillar);assert.deepEqual(views[1].layers.wolun.pillar,views[2].layers.wolun.pillar);assert.deepEqual(views[1].layers.ilun.pillar,views[2].layers.ilun.pillar);
});
