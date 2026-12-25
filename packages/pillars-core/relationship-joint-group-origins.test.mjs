import {test} from 'node:test';import assert from 'node:assert/strict';
import {analyzeRelationship} from './relationship-analysis.mjs';
import {jointRelationshipGroupOrigins as joint} from './relationship-joint-group-origins.mjs';
const birth=(birthDate,birthTime='')=>({birthDate,birthTime,dayRule:'midnight',zone:'Asia/Seoul'});
const a=birth('1994-05-10'),b=birth('1994-01-10'),first='seasonal-meeting/Sin/Yu/Sul',second='three-harmony/Sa/Yu/Chuk';
const testPair=(a,b,lens='communication')=>analyzeRelationship(a,b,lens).jointGroupOrigins;
import {natalClockCoverageFor} from './index.mjs';
const cmp=v=>v.comparisons.find(c=>c.first===first&&c.second===second);
test('two individually possible natal groups need separate feasible birth hours, while partner completion can coexist',()=>{
 const actual=cmp(testPair(a,b));assert.ok(actual);
 assert.equal(actual.explanations.b.alreadyNatal,'separate-candidates-only');
 assert.equal(actual.explanations.b.partnerCompletes,'jointly-supported');
 assert.deepEqual([...new Set(actual.states.map(x=>x.b.join('/')))].sort(),['already-natal/partner-completes','partner-completes/already-natal','partner-completes/partner-completes']);
 const known=cmp(testPair({...a,birthTime:'08:10'},b));assert.ok(known);assert.equal(known.explanations.b.alreadyNatal,'separate-candidates-only');
});
test('swapping people changes sides and not the whole-pair state basis; lens cannot modify the structural result',()=>{
 const x=cmp(testPair(a,b)),y=cmp(testPair(b,a,'partners-dating'));
 assert.deepEqual(y.explanations.a,x.explanations.b);assert.deepEqual(y.explanations.b,x.explanations.a);
 assert.deepEqual(y.states.map(JSON.stringify).sort(),x.states.map(s=>JSON.stringify({a:s.b,b:s.a})).sort());
 assert.deepEqual(testPair(a,b,'friends'),testPair(a,b,'communication'));
});
test('recorded-minute solar boundary and fully known charts do not enter conditional coverage',()=>{
 assert.equal(testPair(birth('1994-04-05','09:31'),b).reason,'recorded-minute-whole-chart-candidates-not-enumerated');
 assert.equal(testPair({...a,birthTime:'08:10'},{...b,birthTime:'08:10'}).reason,'no-unconfirmed-positions');
});
test('impossible origin group or inconsistent candidate anchor is withheld, never completed by guessed time',()=>{
 const r=analyzeRelationship(a,b);r.branchGroups.origins[0].signs=['Ja','Chuk','In'];
 assert.equal(joint(r,p=>natalClockCoverageFor({a,b}[p])).reason,'invalid-observed-group-basis');
 const q=analyzeRelationship(a,b);q.rootExposure.bWitnesses['year/branch'].branch='Ja';
 assert.equal(joint(q,p=>natalClockCoverageFor({a,b}[p])).reason,'whole-chart-coverage-unavailable');
});

test('whole chart supplier reused once on each side, and no supplier for missing comparison',()=>{
 const r=analyzeRelationship(a,b),calls=[];
 const actual=joint(r,p=>{calls.push(p);return natalClockCoverageFor({a,b}[p]);});
 assert.deepEqual(calls,['a','b']);assert.deepEqual(actual,r.jointGroupOrigins);
 const single={...r,branchGroups:{...r.branchGroups,origins:r.branchGroups.origins.slice(0,1)}};
 assert.equal(joint(single,()=>assert.fail('unnecessary whole-chart calculation')).reason,'fewer-than-two-observed-groups');
});
test('unavailable whole birth chart does not create joint evidence',()=>{
 const result=analyzeRelationship(a,b);const v=joint(result,p=>p==='b'?null:natalClockCoverageFor(a));
 assert.equal(v.reason,'whole-chart-coverage-unavailable');assert.deepEqual(v.comparisons,[]);
});
