import test from 'node:test';import assert from 'node:assert/strict';
import {namingNatalContext,namingComparisonToNatal,jointNameGroupCondition as publicQuery} from './naming-natal-context.mjs';
import {reviewNamingParts} from './naming-review.mjs';
import {jointNameGroupCondition as query} from './naming-joint-group.mjs';
const birth=(birthDate,birthTime,dayRule='midnight')=>({birthDate,birthTime,dayRule,zone:'Asia/Seoul'});
const n=namingNatalContext(birth('1994-01-07','00:10'));
const make=(sounds,meaning={label:'river',phase:'Water'})=>reviewNamingParts([{kind:'given',onsets:sounds,meaning}]);
const get=(sounds)=>namingComparisonToNatal(n,make(sounds)).groupContext;
const first='three-harmony/Metal',second='seasonal-meeting/Water';
const request={first,second,firstRelation:'forward-restraint',secondRelation:'forward-generation',channel:'sound'};
test('one affricate cannot be Fire and Metal in the same declared sound hypothesis',()=>{
 const x=query(get(['tʃ']),request);
 assert.equal(x.status,'separate-only');assert.equal(x.firstPossible,true);assert.equal(x.secondPossible,true);assert.equal(x.togetherPossible,false);
 assert.equal(x.firstContext.completeness,'observed');assert.equal(x.secondContext.completeness,'checked-absent');assert.equal(x.distinctPhasePresenceStates,2);assert.deepEqual(x.supportingPhaseSets,[]);
});
test('two separate conditional sound occurrences may supply both symbolic phases without selecting either',()=>{
 const x=query(get(['tʃ','tʃ']),request);
 assert.equal(x.status,'some-declared-hypotheses');assert.deepEqual(x.supportingPhaseSets,[['Fire','Metal']]);assert.equal(x.distinctPhasePresenceStates,3);
});
test('one Metal alternative can simultaneously equal the Metal trio and generate the Water meeting, but meaning remains separate',()=>{
 const ctx=get(['tʃ']),x=query(ctx,{...request,firstRelation:'same-phase'});
 assert.equal(x.status,'some-declared-hypotheses');assert.deepEqual(x.supportingPhaseSets,[['Metal']]);
 const meaning=query(ctx,{...request,channel:'meaning',firstRelation:'reverse-generation',secondRelation:'same-phase'});
 assert.equal(meaning.status,'declared');assert.deepEqual(meaning.supportingPhaseSets,[['Water']]);
 assert.equal(x.nameAddsPhysicalBranch,false);assert.equal(x.nameAddsPhysicalRoot,false);
});
test('unmapped sound prevents an exclusive incompatibility verdict and keeps separate channel data',()=>{
 const x=query(get(['tʃ',null]),request);
 assert.equal(x.status,'unconfirmed');assert.deepEqual(x.unresolvedOccurrences,[1]);assert.equal(x.togetherPossible,false);
});
test('unknown birth chart requires both anchored contexts on the selected whole candidate',()=>{
 const natal=namingNatalContext(birth('1994-01-07',''));
 const ctx=namingComparisonToNatal(natal,make(['tʃ'])).groupContext;
 const has=ctx.candidates.find(x=>[first,second].every(id=>x.basis.groups.some(g=>g.id+'/'+g.phase===id)));
 const lacks=ctx.candidates.find(x=>![first,second].every(id=>x.basis.groups.some(g=>g.id+'/'+g.phase===id)));
 assert.ok(has&&lacks);
 assert.equal(query(ctx,{...request,chart:has.chart}).status,'separate-only');
 assert.equal(query(ctx,{...request,chart:lacks.chart}).reason,'two-physically-anchored-group-contexts-required');
 assert.equal(query(ctx,{...request,chart:{...has.chart,hour:'invalid'}}).reason,'whole-chart-unavailable');
});
test('a conflicting phase-option roster or relation never creates a joint assignment',()=>{
 const ctx=structuredClone(get(['tʃ']));ctx.symbolicByPhase.Water.sound[0].options[0].phase='Wood';
 assert.equal(query(ctx,request).reason,'incompatible-symbolic-occurrences');
});

test('conflicting physical participant slot cannot make two partial contexts simultaneous',()=>{
 const ctx=structuredClone(get(['tʃ'])),water=ctx.confirmed.groups.find(g=>g.id+'/'+g.phase===second);
 water.participants.center=['year']; // actual year is Yu, not Ja
 assert.equal(query(ctx,request).reason,'conflicting-natal-group-contexts');
});

test('naming context package entry exposes the same joint query without changing existing results',()=>{assert.equal(publicQuery,query);const context=get(['tʃ']);const before=JSON.stringify(context);assert.equal(publicQuery(context,request).status,'separate-only');assert.equal(JSON.stringify(context),before);});
