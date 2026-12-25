import test from 'node:test';import assert from 'node:assert/strict';import {namingNatalContext} from './naming-natal-context.mjs';import {reviewNamingParts} from './naming-review.mjs';import {natalGroupedInteractionsFromPhysical} from './natal-group-context.mjs';import {namingGroupBasisFor,compareNameToGroupBasis} from './naming-group-context.mjs';
const natal=(birthDate,birthTime,dayRule='midnight')=>namingNatalContext({birthDate,birthTime,dayRule,zone:'Asia/Seoul'});
const name=reviewNamingParts([{kind:'given',onsets:['b','tʃ','h'],meaning:{label:'river',phase:'Water'}}]);
const group=(v,id,phase)=>v.groups.find(g=>g.id===id&&g.phase===phase);
test('same name and Metal phase remain different actual natal group structures; symbolic name is never a branch',()=>{
 const a=compareNameToGroupBasis(namingGroupBasisFor(natal('1994-01-07','00:10')),name).confirmed,b=compareNameToGroupBasis(namingGroupBasisFor(natal('1994-01-10','20:10')),name).confirmed;
 const h=group(a,'three-harmony','Metal'),m=group(b,'seasonal-meeting','Metal');assert.equal(h.completeness,'observed');assert.equal(m.completeness,'observed');assert.equal(group(b,'three-harmony','Metal').completeness,'checked-absent');assert.deepEqual(h.symbolicRelation,m.symbolicRelation);assert.notDeepEqual(h.participants,m.participants);
 for(const x of [h,m,group(b,'three-harmony','Metal')]){assert.equal(x.nameAddsPhysicalBranch,false);assert.equal(x.nameAddsPhysicalRoot,false);assert.equal(x.transformation,'not-determined');}
});
test('affricate hypotheses remain independently symbolic and meaning is separate',()=>{
 const g=group(compareNameToGroupBasis(namingGroupBasisFor(natal('1994-01-07','00:10')),name).confirmed,'three-harmony','Metal');
 assert.equal(g.symbolicRelation.sound[1].primaryPhase,null);assert.deepEqual(g.symbolicRelation.sound[1].options,[{phase:'Fire',status:'experimental-alternative',relationToGroup:'forward-restraint'},{phase:'Metal',status:'experimental-alternative',relationToGroup:'same-phase'}]);assert.deepEqual(g.symbolicRelation.meaning[0].options,[{phase:'Water',status:'declared-symbolic-meaning',relationToGroup:'reverse-generation'}]);
});
test('unknown clock compares each exact feasible chart independently without guessing a group or probability',()=>{
 const n=natal('1994-03-18','','late-rat'),v=compareNameToGroupBasis(namingGroupBasisFor(n),name),keys=new Set(v.candidates.map(c=>JSON.stringify(c.chart)));assert.equal(keys.size,13);assert.deepEqual(v.confirmed.unknownPositions,['day','hour']);assert.equal(v.confirmed.groups.length,0);
 for(const c of v.candidates){const raw=n.groundingBasis.candidates.find(x=>JSON.stringify(x.chart)===JSON.stringify(c.chart)),physical=natalGroupedInteractionsFromPhysical(raw.physical);const expected=[...physical.harmony,...physical.meeting].map(g=>[g.id,g.phase,g.full??g.complete]);assert.deepEqual(c.groups.map(g=>[g.id,g.phase,g.completeness]),expected);assert.ok(c.groups.every(g=>g.nameAddsPhysicalBranch===false&&g.nameAddsPhysicalRoot===false));}
 assert.ok(v.candidates.some(c=>c.groups.length));assert.ok(!Object.hasOwn(v,'probability'));
});
test('partial or duplicate candidate basis is rejected while confirmed physical facts remain available',()=>{
 const n=natal('1994-03-18','','late-rat');for(const bad of [{...n,balanceBasis:{...n.balanceBasis,candidates:n.balanceBasis.candidates.slice(1)}},{...n,balanceBasis:{...n.balanceBasis,candidates:[...n.balanceBasis.candidates,n.balanceBasis.candidates[0]]}}]){const v=compareNameToGroupBasis(namingGroupBasisFor(bad),name);assert.equal(v.status,'incompatible-natal-basis');assert.equal(v.candidates,null);assert.deepEqual(v.confirmed.unknownPositions,['day','hour']);}
});
test('saved physical basis stays identical across names and an unconfirmed sound does not receive a phase',()=>{
 const n=natal('1994-01-07','00:10'),basis=namingGroupBasisFor(n),before=JSON.stringify(basis),other=reviewNamingParts([{kind:'given',onsets:['s',null,'m'],meaning:{label:'tree',phase:'Wood'}}]);const a=compareNameToGroupBasis(basis,name),z=compareNameToGroupBasis(basis,other);assert.equal(JSON.stringify(basis),before);const x=group(a.confirmed,'three-harmony','Metal'),y=group(z.confirmed,'three-harmony','Metal');assert.deepEqual(x.physicalExposure,y.physicalExposure);assert.deepEqual(y.symbolicRelation.sound[1].options,[]);assert.notDeepEqual(x.symbolicRelation.meaning,y.symbolicRelation.meaning);
});
