import test from 'node:test';import assert from 'node:assert/strict';
import {conditionalGroupPatternCoverage as coverage} from './timing-conditional-group-coverage.mjs';
import {analyzeTimingLayers} from './timing-analysis.mjs';
const birth=(birthDate,birthTime='',dayRule='midnight')=>({birthDate,birthTime,dayRule,zone:'Asia/Seoul'});
const get=(b,date)=>analyzeTimingLayers(b,{date,time:'12:00'},{direction:'forward'});
const group=(v,id,signs)=>v.groups.find(g=>g.id===id&&g.signs.join('/')===signs);
test('all possible route patterns covered without a common necessary level, source identity is kept separate',()=>{
 const b=birth('1994-03-18','','late-rat'),t=get(b,'2024-06-07'),v=coverage(t);
 assert.equal(v.status,'checked-candidate-pattern-coverage');assert.deepEqual(v.unknownNatalPositions,['day','hour']);
 const g=group(v,'three-harmony','In/O/Sul');assert.equal(g.status,'all-patterns-covered');
 assert.deepEqual(g.minimumRangeAcrossCoveredPatterns,[1,2]);assert.equal(g.alreadyNatalPossible,false);
 assert.equal(g.allPatternsRequireTiming,true);assert.deepEqual(g.universallyRequiredAmongChecked,[]);
 assert.deepEqual(g.patterns.map(p=>p.minimumCheckedLevels).sort(),[1,1,2]);assert.deepEqual(v.uncheckedLevels,['daeun']);
});
test('mixed candidate routes do not turn a conditional Seun into universal necessity',()=>{
 const v=coverage(get(birth('1994-03-18','','late-rat'),'2024-06-01')),g=group(v,'seasonal-meeting','In/Myo/Jin');
 assert.equal(g.status,'some-patterns-covered');assert.deepEqual(g.requiredWhenCoveredAmongChecked,['seun']);
 assert.equal(g.universallyRequiredAmongChecked,null);assert.equal(g.alreadyNatalPossible,false);
});
test('already natal branch group remains different from completing it through a calendar route',()=>{
 const g=group(coverage(get(birth('1994-02-04'),'2024-08-14')),'seasonal-meeting','Sin/Yu/Sul');
 assert.equal(g.status,'all-patterns-covered');assert.equal(g.alreadyNatalPossible,true);assert.equal(g.allPatternsRequireTiming,false);
 assert.deepEqual(g.minimumRangeAcrossCoveredPatterns,[0,2]);assert.deepEqual(g.universallyRequiredAmongChecked,[]);
 const m=group(coverage(get(birth('1994-02-04'),'2024-06-01')),'three-harmony','Sa/Yu/Chuk');
 assert.equal(m.status,'some-patterns-covered');assert.equal(m.alreadyNatalPossible,true);assert.equal(m.universallyRequiredAmongChecked,null);
});
test('recorded minute and confirmed chart do not enter unknown-birth candidate coverage',()=>{
 assert.equal(coverage(get(birth('1994-04-05','09:31'),'2024-07-01')).reason,'recorded-minute-candidates-not-enumerated');
 assert.equal(coverage(get(birth('1994-01-07','00:10'),'2024-07-07')).reason,'no-unconfirmed-natal-position');
});
test('wrong supplier sign, conflicting physical period, or anchor disagreement withholds the certificate',()=>{
 const t=get(birth('1994-03-18','','late-rat'),'2024-06-07');
 const one=structuredClone(t);let g=one.longFlow.observedBranchRoutes.groups.find(g=>g.id==='three-harmony');
 g.patterns[0].routes[0][0].sign='Sul';
 assert.equal(coverage(one).reason,'invalid-pattern-certificate');
 const two=structuredClone(t);const key=Object.keys(two.rootExposure.witnesses).find(k=>k.startsWith('wolun/branch/'));two.rootExposure.witnesses[key].branch='Ja';
 assert.ok(['conflicting-period-witness','conflicting-observed-period'].includes(coverage(two).reason));
 const three=structuredClone(t);g=three.longFlow.observedBranchRoutes.groups.find(g=>g.id==='three-harmony');g.anchors[0].sign='Ja';
 assert.equal(coverage(three).reason,'candidate-basis-not-physically-anchored');
});
