import {test} from 'node:test';import assert from 'node:assert/strict';
import {namingNatalContext,namingStructuralPathAt} from './naming-natal-context.mjs';
import {reviewNamingParts} from './naming-review.mjs';
import {natalNamedRoleMechanisms} from './natal-named-role-mechanisms.mjs';
import {namePhaseEvidence,prepareNamingStructuralPaths} from './naming-structural-paths.mjs';
import {tenGodFor} from './index.mjs';
const nat=(birthDate,birthTime='',dayRule='late-rat')=>namingNatalContext({birthDate,birthTime,zone:'Asia/Seoul',dayRule});
const name=onsets=>reviewNamingParts([{kind:'given',onsets,meaning:{label:'river',phase:'Water'}}]);
const n=nat('1994-03-18','');
test('all exact physical named role endpoints retain actual stem, polarity and location; symbolic name adds no root',()=>{
 const n=nat('1994-03-18','12:10'),actual=n.structuralBasis.confirmed;
 const out=namingStructuralPathAt(n.structuralBasis,name(['b','tʃ','h']));assert.equal(out.status,'compared');assert.equal(out.natalStrengthAltered,false);assert.equal(out.preferredElement,null);assert.equal(out.witnesses,actual.witnesses);
 let count=0;for(const m of out.mechanisms)for(const p of m.paths){const a=out.witnesses[p.from],b=out.witnesses[p.to];assert.equal(p.fromRole,tenGodFor(out.dayStem,a.stem).id);assert.equal(p.toRole,tenGodFor(out.dayStem,b.stem).id);assert.equal(p.fromPhase,a.phase);assert.equal(p.toPhase,b.phase);count++;}
 assert.ok(count>0);assert.ok(!Object.hasOwn(out.witnesses,'day/stem'));for(const x of out.occurrences)assert.ok(!Object.hasOwn(x,'stem')&&!Object.hasOwn(x,'role')&&!Object.hasOwn(x,'polarity'));
});
test('one conditional sound cannot jointly refer to two distinct phases',()=>{
 const r=name(['tʃ']);const ev=namePhaseEvidence(r,'sound');assert.equal(ev.occurrences.length,1);assert.equal(ev.masks.length,2);assert.ok(ev.masks.every(m=>m&&(m&(m-1))===0));
 for(const c of n.structuralBasis.candidates){const basis={confirmed:c.natal};const view=namingStructuralPathAt(basis,r);for(const m of view.mechanisms)for(const p of m.paths)if(p.fromPhase!==p.toPhase)assert.equal(p.jointReference,'checked-absent');}
});
test('a missing syllable stays a gap and cannot create observed joint evidence',()=>{
 const r=name(['b',,'s']);assert.deepEqual(r,name(['b',null,'s']));const ev=namePhaseEvidence(r,'sound');assert.equal(ev.occurrences.length,3);assert.equal(ev.unresolved,true);assert.equal(ev.occurrences[1].status,'unresolved');
 assert.throws(()=>reviewNamingParts([{kind:'given'},,{kind:'family'}]),TypeError);
});
test('name review retains one immutable whole-chart basis and confirmed view never borrows an unresolved hour',()=>{
 assert.ok(n.structuralBasis.candidates.length>=12);assert.ok(Object.isFrozen(n.structuralBasis));assert.ok(Object.isFrozen(n.structuralBasis.candidates[0].natal));
 const v=namingStructuralPathAt(n.structuralBasis,name(['b','tʃ','h']));assert.equal(v.status,'withheld');assert.equal(v.reason,'day-stem-unconfirmed');
 const knownDay=nat('1994-03-18','','midnight'),k=namingStructuralPathAt(knownDay.structuralBasis,name(['b','tʃ','h']));assert.ok(k.missing.includes('hour/visible'));assert.ok(k.missing.includes('hour/hidden'));assert.ok(Object.keys(k.witnesses).every(id=>!id.startsWith('hour/')));
 for(let i=0;i<n.structuralBasis.candidates.length;i++){const a=namingStructuralPathAt(n.structuralBasis,name(['b','tʃ','h']),i),b=namingStructuralPathAt(n.structuralBasis,name(['h','s']),i);assert.deepEqual(a.chart,b.chart);assert.equal(a.witnesses,b.witnesses);assert.equal(a.missing.length,0);}
});
test('a contradictory, missing, duplicated or malformed candidate cannot silently replace one whole chart',()=>{
 const bad=structuredClone(n.groundingBasis);bad.candidates[0].chart.day='Gap Ja';assert.equal(prepareNamingStructuralPaths(bad).candidateStatus,'invalid-candidate-domain');
 const d=structuredClone(n.groundingBasis);d.candidates.push(d.candidates[0]);assert.equal(prepareNamingStructuralPaths(d).candidateStatus,'invalid-candidate-domain');
 const e=structuredClone(n.groundingBasis);delete e.candidates[0];assert.equal(prepareNamingStructuralPaths(e).candidateStatus,'invalid-candidate-domain');
 const p=structuredClone(n.groundingBasis.candidates[0].physical);p.witnesses['year/stem'].polarity='Yin';assert.equal(natalNamedRoleMechanisms(p).status,'withheld');
});
test('sound and meaning never combine into one claimed name hypothesis',()=>{
 const r=name(['b','tʃ']);const s=namePhaseEvidence(r,'sound'),m=namePhaseEvidence(r,'meaning');assert.deepEqual(m.occurrences.map(x=>x.phaseOptions),[['Water']]);assert.notDeepEqual(s.masks,m.masks);assert.ok(m.masks.every(x=>x===16));
});
