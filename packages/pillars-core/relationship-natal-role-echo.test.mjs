import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeRelationship} from './relationship-analysis.mjs';
import {relationshipNatalRoleEcho,relationshipNatalRoleRoster} from './relationship-natal-role-echo.mjs';
import {chart,natalBasicsFor,tenGodFor} from './index.mjs';
const zone='Asia/Seoul',birth=(birthDate,birthTime='10:10',dayRule='midnight')=>({birthDate,birthTime,dayRule,zone});
const a=birth('1994-03-09'),b=birth('1997-06-01'),older=birth('1967-06-01');
const family=r=>r.questionEvidence.blocks[0].evidence[0];
const incoming=(r,reference,stem)=>family(r).roleContext.find(x=>x.reference===reference).natalEcho?.find(x=>x.targetStem===stem);
test('the same confirmed incoming family role has a natal root, checked absence, or unconfirmed birth positions',()=>{
 const early=analyzeRelationship({...a,birthTime:'02:10'},b,'family'),later=analyzeRelationship({...a,birthTime:'04:10'},b,'family'),unknown=analyzeRelationship({...a,birthTime:''},b,'family');
 const three=[early,later,unknown].map(r=>incoming(r,'A','Gye'));
 assert.deepEqual(three.map(x=>[x.targetSlot,x.targetRoleId,x.status]),[
  ['carryover','direct-resource','exact'],['carryover','direct-resource','not-in-checked-natal'],['carryover','direct-resource','reference-unconfirmed']]);
 assert.deepEqual(three[0].exact,[{position:'hour',slot:'carryover',stem:'Gye',roleId:'direct-resource',branch:'Chuk'}]);
 assert.deepEqual(three[1].exact,[]);assert.deepEqual(three[2].unchecked,[{position:'hour',axis:'stem'},{position:'hour',axis:'branch'}]);
 assert.deepEqual(three[2].exact,[]);assert.equal(family(early).roleContext[0].anchor,family(later).roleContext[0].anchor);
 assert.deepEqual(family(early).roleContext[0].entries,family(later).roleContext[0].entries);
 assert.equal(incoming(unknown,'A','Sin').status,'exact');assert.ok(incoming(unknown,'A','Sin').exact.every(x=>x.position!=='hour'));
});
test('the same phase but opposite polarity is not an exact echo and remains directional',()=>{
 const r=analyzeRelationship({...a,birthTime:'04:10'},older,'family'),role=incoming(r,'B','Sin');
 assert.equal(role.status,'phase-counterpart');assert.equal(role.targetRoleId,'direct-wealth');assert.deepEqual(role.exact,[]);
 assert.deepEqual(role.counterparts.map(x=>[x.position,x.slot,x.stem,x.roleId]),[['month','intermediate','Gyeong','indirect-wealth'],['day','principal','Gyeong','indirect-wealth'],['hour','intermediate','Gyeong','indirect-wealth']]);
 const swapped=analyzeRelationship(older,{...a,birthTime:'04:10'},'family');
 assert.deepEqual(incoming(swapped,'A','Sin'),role);
 assert.deepEqual(r.temperature,analyzeRelationship({...a,birthTime:'04:10'},older,'partners').temperature);
});
test('the reference Day Stem is not counted as another visible witness; unresolved anchor cannot be derived',()=>{
 const own=relationshipNatalRoleRoster(natalBasicsFor(chart(a)));
 const peer=relationshipNatalRoleEcho('Gap',{stem:'Gap',roleId:tenGodFor('Gap','Gap').id},own);
 assert.ok(peer.exact.some(x=>x.position==='year'&&x.slot==='visible'));
 assert.equal(peer.exact.some(x=>x.position==='day'&&x.slot==='visible'),false);
 assert.equal(relationshipNatalRoleEcho(null,{stem:'Gap',roleId:'peer'},own).status,'anchor-unconfirmed');
 const unknown=analyzeRelationship(birth('1994-03-18','','late-rat'),b,'family');
 assert.equal(family(unknown).roleContext[0].status,'anchor-unconfirmed');
 assert.equal('natalEcho' in family(unknown).roleContext[0],false);
 assert.ok(family(unknown).roleContext[1].natalEcho.length);
});

test('a confirmed opposite-polarity witness does not exclude an exact witness in unresolved birth positions',()=>{
 const first={...a,birthTime:'04:10'};
 const unknown=incoming(analyzeRelationship(first,{...older,birthTime:''},'family'),'B','Sin');
 const withExact=incoming(analyzeRelationship(first,{...older,birthTime:'02:10'},'family'),'B','Sin');
 const withoutExact=incoming(analyzeRelationship(first,older,'family'),'B','Sin');
 assert.equal(unknown.status,'phase-counterpart-reference-unconfirmed');
 assert.deepEqual(unknown.exact,[]);
 assert.deepEqual(unknown.unchecked,[{position:'hour',axis:'stem'},{position:'hour',axis:'branch'}]);
 assert.deepEqual(unknown.counterparts,withExact.counterparts);
 assert.deepEqual(withExact.exact,[{position:'hour',slot:'intermediate',stem:'Sin',roleId:'direct-wealth',branch:'Chuk'}]);
 assert.equal(withExact.status,'exact-and-counterpart');
 assert.equal(withoutExact.status,'phase-counterpart');
});
