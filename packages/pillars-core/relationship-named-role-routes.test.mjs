import test from 'node:test';import assert from 'node:assert/strict';
import {analyzeRelationship} from './relationship-analysis.mjs';
import {natalClockCoverageFor} from './index.mjs';
import {relationshipNamedRoleRoutes,prepareRelationshipNamedRoleCandidates,queryRelationshipNamedRoleCandidates,intersectRolePairMasks} from './relationship-named-role-routes.mjs';
const birth=(birthDate,birthTime='',dayRule='midnight')=>({birthDate,birthTime,dayRule,zone:'Asia/Seoul'});
const A=birth('1994-01-07','10:10'),B=birth('1994-01-13','16:10');
const derive=(a=A,b=B,lens='communication')=>relationshipNamedRoleRoutes(analyzeRelationship(a,b,lens).rootExposure);
const find=(v,person,id)=>v.directions[person].mechanisms.find(m=>m.id===id);
test('exact same physical stem may differ under two Day perspectives, counterpart Day counts only as counterpart',()=>{
 const r=derive(),x=r.directions.a,y=r.directions.b;assert.notEqual(x.dayStem,y.dayStem);
 assert.ok(Object.keys(x.witnesses).some(id=>y.witnesses[id]&&x.witnesses[id].stem===y.witnesses[id].stem&&x.witnesses[id].role!==y.witnesses[id].role));
 assert.equal(x.witnesses['a/day/stem'],undefined);assert.ok(x.witnesses['b/day/stem']);assert.equal(y.witnesses['b/day/stem'],undefined);assert.ok(y.witnesses['a/day/stem']);
 assert.equal(r.temperatureAltered,false);
});
test('counterpart counter-role does not erase checked absence in reference own chart or become its natal roots',()=>{
 const v=derive(),m=find(v,'b','eating-god-controls-seven-killings');
 assert.equal(m.ownAbsenceCriterion,'checked-absent');assert.equal(m.counterpartCounterEvidence,'counter-role-observed');assert.equal(m.ownCounter.length,0);assert.ok(m.otherCounter.every(id=>id.startsWith('a/')));
 assert.ok(m.pairs.every(r=>r.scope!=='own-natal'||r.from.startsWith('b/')&&r.to.startsWith('b/')));
 assert.equal(m.fullPattern,'not-determined');assert.equal(v.directions.b.natalStrengthAltered,false);
});
test('chart swap mirrors directional physical routes, lens does not alter role structure or original temperature',()=>{
 const a=analyzeRelationship(A,B,'communication'),x=relationshipNamedRoleRoutes(a.rootExposure),b=derive(B,A),swap=s=>s.replace(/(^|>)a\//g,'$1@/').replace(/(^|>)b\//g,'$1a/').replace(/(^|>)@\//g,'$1b/');
 for(const p of ['a','b'])for(const m of x.directions[p].mechanisms){const q=find(b,p==='a'?'b':'a',m.id);assert.deepEqual(m.scopes,q.scopes);assert.deepEqual(m.pairs.map(r=>swap(r.key)).sort(),q.pairs.map(r=>r.key).sort());}
 const original=JSON.stringify(a);relationshipNamedRoleRoutes(a.rootExposure);assert.equal(JSON.stringify(a),original);assert.deepEqual(derive(A,B,'partners'),x);assert.deepEqual(derive(A,B,'collaboration'),x);
});
test('unresolved reference Day withholds only its directional result; observed counterpart Day remains usable',()=>{
 const u=derive(birth('1994-03-18','','late-rat'),B);
 assert.equal(u.directions.a.reason,'reference-day-stem-unconfirmed');assert.equal(u.directions.b.status,'observed-directional-named-role-paths');assert.ok(u.directions.b.otherUnknown.includes('a/hour/visible'));
 const r=analyzeRelationship(A,B).rootExposure,bad=structuredClone(r);bad.aWitnesses['year/hidden/principal'].stem='bad';assert.equal(relationshipNamedRoleRoutes(bad).reason,'invalid-physical-chart-basis');
});
test('two valid directional routes can require incompatible whole chart pairs; exact same query is joint',()=>{
 const a=birth('1994-01-01'),b=birth('1994-01-07'),root=analyzeRelationship(a,b).rootExposure,cs={a:natalClockCoverageFor(a).charts,b:natalClockCoverageFor(b).charts},idx=prepareRelationshipNamedRoleCandidates(root,cs);
 const first={reference:'b',mechanism:'hurting-officer-generates-wealth',from:{id:'a/month/stem',stem:'Gap',branch:null},to:{id:'b/hour/stem',stem:'Jeong',branch:null}};
 const second={reference:'a',mechanism:'hurting-officer-resource',from:{id:'a/month/stem',stem:'Gap',branch:null},to:{id:'b/hour/stem',stem:'Mu',branch:null}};
 const v=queryRelationshipNamedRoleCandidates(idx,{first,second});assert.equal(v.status,'separate-chart-pairs-only');assert.ok(v.firstProducts.length&&v.secondProducts.length);assert.equal(v.jointProducts.length,0);
 const same=queryRelationshipNamedRoleCandidates(idx,{first,second:first});assert.equal(same.status,'jointly-observed-on-same-chart-pair');assert.equal(same.countsAreProbabilities,false);assert.equal(same.temperatureAltered,false);const knownAbsent={...first,from:{...first.from,stem:'Eul'}};assert.equal(queryRelationshipNamedRoleCandidates(idx,{first:knownAbsent,second:first}).status,'one-or-both-conditions-not-observed');
});
test('unavailable query, invalid full candidate, and unenumerated term-minute are withheld without modifying originals',()=>{
 const a=birth('1994-01-01'),b=birth('1994-01-07'),root=analyzeRelationship(a,b).rootExposure,cs={a:natalClockCoverageFor(a).charts,b:natalClockCoverageFor(b).charts},before=JSON.stringify({root,cs}),idx=prepareRelationshipNamedRoleCandidates(root,cs);
 assert.equal(JSON.stringify({root,cs}),before);
 assert.equal(prepareRelationshipNamedRoleCandidates(root,cs,{recordedMinute:true}).reason,'recorded-minute-candidates-not-enumerated');
 const bad=structuredClone(cs);bad.a[0].year.stem='invalid';assert.equal(prepareRelationshipNamedRoleCandidates(root,bad).reason,'inconsistent-or-unavailable-whole-candidate-domain');
 assert.equal(queryRelationshipNamedRoleCandidates(idx,{first:{reference:'a'},second:{reference:'b'}}).reason,'invalid-exact-role-query');
});
test('two independent 64-candidate masks retain bits 31, 32 and 63 without joining different chart positions',()=>{
 assert.deepEqual(intersectRolePairMasks([2147483649,2147483649],[2147483648,1073741825]),[2147483648,1]);
 assert.deepEqual(intersectRolePairMasks([0,2147483648],[4294967295,2147483648]),[0,2147483648]);
});
