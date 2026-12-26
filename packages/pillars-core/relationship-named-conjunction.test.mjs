import {test} from 'node:test';import assert from 'node:assert/strict';
import {natalClockCoverageFor} from './index.mjs';
import {analyzeRelationship} from './relationship-analysis.mjs';
import {prepareRelationshipNamedRoleCandidates,queryRelationshipNamedRoleCandidates,queryRelationshipNamedRoleConjunction} from './relationship-named-role-routes.mjs';
const birth=birthDate=>({birthDate,birthTime:'',zone:'Asia/Seoul',dayRule:'late-rat'}),a=birth('1994-01-01'),b=birth('1994-01-07');
const root=analyzeRelationship(a,b).rootExposure,cs={a:natalClockCoverageFor(a).charts,b:natalClockCoverageFor(b).charts},idx=prepareRelationshipNamedRoleCandidates(root,cs);
const x={reference:'b',mechanism:'hurting-officer-generates-wealth',from:{id:'a/month/stem',stem:'Gap',branch:null},to:{id:'b/hour/stem',stem:'Jeong',branch:null}};
const y={reference:'a',mechanism:'hurting-officer-resource',from:{id:'a/month/stem',stem:'Gap',branch:null},to:{id:'b/hour/stem',stem:'Mu',branch:null}};
const has=(m,i)=>!!(m[i<32?0:1]&(2**(i%32)>>>0));
const match=(rows,i,j)=>rows.some(p=>has(p.a,i)&&has(p.b,j));
test('multiple exact conditions preserve the old two-condition result and do not select an hour',()=>{
 const old=queryRelationshipNamedRoleCandidates(idx,{first:x,second:y}),now=queryRelationshipNamedRoleConjunction(idx,[x,y]);assert.equal(now.status,old.status);assert.deepEqual(now.minimalConflicts,[[0,1]]);assert.equal(now.temperatureAltered,false);assert.equal(now.countsAreProbabilities,false);
 const same=queryRelationshipNamedRoleConjunction(idx,[x,x,x]);assert.equal(same.status,'jointly-observed-on-same-chart-pair');assert.equal(same.allPairsPossible,true);assert.deepEqual(same.minimalConflicts,[]);
 for(let i=0;i<idx.people.a.charts.length;i++)for(let j=0;j<idx.people.b.charts.length;j++)assert.equal(match(same.jointProducts,i,j),match(queryRelationshipNamedRoleCandidates(idx,{first:x,second:x}).jointProducts,i,j));
});
test('an absent individual condition is a singleton conflict, not a separate-pair claim',()=>{
 const absent={...x,from:{...x.from,stem:'Eul'}},v=queryRelationshipNamedRoleConjunction(idx,[x,y,absent]);assert.equal(v.status,'one-or-more-conditions-not-observed');assert.deepEqual(v.individuallyObserved,[true,true,false]);assert.deepEqual(v.minimalConflicts,[[0,1],[2]]);
});
test('malformed candidate arrays and malformed or sparse exact queries fail closed',()=>{
 for(const malformed of [null,undefined,[],{},[null]]){const c={...cs,a:malformed};assert.equal(prepareRelationshipNamedRoleCandidates(root,c).reason,'inconsistent-or-unavailable-whole-candidate-domain');}
 for(const row of [null,undefined,[]]){const c=structuredClone(cs);c.a[0]=row;assert.equal(prepareRelationshipNamedRoleCandidates(root,c).reason,'inconsistent-or-unavailable-whole-candidate-domain');}
 const c=structuredClone(cs);delete c.a[0];assert.equal(prepareRelationshipNamedRoleCandidates(root,c).reason,'inconsistent-or-unavailable-whole-candidate-domain');
 assert.equal(queryRelationshipNamedRoleConjunction(idx,[x,,y]).reason,'invalid-exact-role-query');assert.equal(queryRelationshipNamedRoleConjunction(idx,[x]).reason,'invalid-condition-domain');assert.equal(queryRelationshipNamedRoleConjunction(idx,Array(7).fill(x)).reason,'invalid-condition-domain');
});

test('cross-chart options retain feasible exact endpoints and a pairwise-but-not-joint real triple',async()=>{
 const {prepareRelationshipNamedRoleBirthDomain,relationshipNamedRoleConditionOptions}=await import('./relationship-analysis.mjs');
 const domain=prepareRelationshipNamedRoleBirthDomain(root,a,b);assert.deepEqual(domain,idx);
 const triple=[{reference:'a',mechanism:'hurting-officer-controls-seven-killings',from:{id:'a/day/hidden/carryover',stem:'Mu',branch:'Hae'},to:{id:'b/day/stem',stem:'Gye',branch:null}},{reference:'a',mechanism:'hurting-officer-controls-seven-killings',from:{id:'a/day/hidden/carryover',stem:'Mu',branch:'Hae'},to:{id:'b/hour/hidden/principal',stem:'Gye',branch:'Ja'}},{reference:'a',mechanism:'hurting-officer-resource',from:{id:'b/hour/stem',stem:'Gap',branch:null},to:{id:'a/day/hidden/carryover',stem:'Mu',branch:'Hae'}}];
 for(const q of triple){const options=relationshipNamedRoleConditionOptions(domain,q);assert.ok(options.sources.some(x=>JSON.stringify(x)===JSON.stringify(q.from)));assert.ok(options.targets.some(x=>JSON.stringify(x)===JSON.stringify(q.to)));for(const to of options.targets)assert.equal(queryRelationshipNamedRoleConjunction(domain,[q,{...q,to}]).individuallyObserved[1],true);}
 const v=queryRelationshipNamedRoleConjunction(domain,triple);assert.equal(v.allPairsPossible,true);assert.equal(v.status,'separate-chart-pairs-only');assert.equal(v.distinctJointPairs,0);assert.deepEqual(v.minimalConflicts,[[0,1,2]]);
 const fixed={...a,birthTime:'10:10'};const d=prepareRelationshipNamedRoleBirthDomain(analyzeRelationship(fixed,b).rootExposure,fixed,b);assert.equal(d.people.a.charts.length,1);assert.ok(d.people.b.charts.length>=12);
});
