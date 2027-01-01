import test from 'node:test';import assert from 'node:assert/strict';import {readFile} from 'node:fs/promises';
import {prepareCommonInferenceSession as prepare} from './common-inference-session.mjs';
const rows=(await readFile(new URL('../../verification/fixtures/four-feature-explanation-v2.jsonl',import.meta.url),'utf8')).trim().split('\n').map(JSON.parse);
const inputs=r=>{const x=r.input;return {birth:x.birth,counterpart:x.counterpart,observation:x.observation,bookingOptions:x.bookingOptions,nameParts:x.nameParts,relationshipOwner:x.relationshipOwner,daeunDirection:x.birth.daeunDirection??'forward'};};
const request=r=>{const x=r.input;return {profile:x.profile,timingRequirements:[x.timingCondition],nameRequirements:[x.nameCondition],bookings:x.bookings,relationshipRequirements:[x.relationshipCondition]};};
test('common session reuses one complete explicit input and regenerates all 21 balanced controls from seven chart families',()=>{
 const cases=rows.filter(r=>r.split==='evaluation-balanced'),families=[...new Set(cases.map(r=>r.family))];let count=0;
 for(const family of families){const group=cases.filter(r=>r.family===family),initial=inputs(group[0]),p=prepare(initial);assert.equal(p.status,'prepared-common-inference-session',p.reason);assert.ok(Object.isFrozen(p)&&Object.isFrozen(p.profiles));
  for(const r of group){const q=request(r),x=p.query(q);assert.equal(x.status,'checked-common-inference-session-query',x.reason);assert.deepEqual(x.explanation,r.expected,r.id);assert.equal(x.trainedModel,false);assert.equal(x.selectedBirthSecond,null);count++;}
 }
 assert.equal(count,21);console.log(JSON.stringify({families:families.length,matchedControls:count}));
});
test('immutable source preparation and exact question; no guessed owner, policy, or profile',()=>{
 const r=rows[0],input=structuredClone(inputs(r)),p=prepare(input),q=request(r);assert.equal(p.status,'prepared-common-inference-session');const x=p.query(q);assert.deepEqual(x.explanation,r.expected);
 input.birth.birthDate='1900-01-01';input.counterpart.birthTime='';input.nameParts[0].meaning.phase='Water';assert.deepEqual(p.query(q),x);
 assert.equal(p.query({...q,profile:'forged'}).status,'withheld');assert.equal(p.query({...q,extra:true}).status,'withheld');assert.equal(p.query({...q,bookings:[]}).status,'withheld');
 assert.equal(prepare({...inputs(r),relationshipOwner:'C'}).status,'withheld');assert.equal(prepare({...inputs(r),daeunDirection:'reverse'}).reason,'conflicting-daeun-direction-policy');
 assert.equal(prepare({...inputs(r),birth:{...r.input.birth,daeunDirection:'birth-rule'},daeunDirection:'birth-rule'}).reason,'explicit-consistent-daeun-birth-rule-required');
 const withoutDirection={...r.input.birth,daeunSex:'male'};delete withoutDirection.daeunDirection;
 assert.equal(prepare({...inputs(r),birth:withoutDirection,daeunDirection:''}).reason,'explicit-consistent-daeun-birth-rule-required');
});
test('mirror explicitly selected owner retains same joint result and independent counterpart evidence',()=>{
 const r=rows[0],q=request(r),a=prepare(inputs(r)).query(q),p=prepare({...inputs(r),relationshipOwner:'B'});assert.equal(p.status,'prepared-common-inference-session');const b=p.query({...q,relationshipRequirements:q.relationshipRequirements.map(v=>({...v,recipient:'B'}))});
 assert.equal(b.status,'checked-common-inference-session-query');assert.deepEqual(b.explanation.joint,a.explanation.joint);assert.equal(b.explanation.relationship.owner,'B');assert.ok(b.explanation.segments.every(s=>s.records.find(r=>r.feature==='relationship').detail.counterpartCandidates.every(v=>v.conditions[0].physicalWitness==='A/month/stem')));
});

test('cached exact queries never mix profiles, re-ordered conditions, or a different session',()=>{
 const r=rows[0],p=prepare(inputs(r)),q=request(r),a=p.query(q),v=p.query({...q,profile:'principal-emphasis'}),again=p.query(q);
 assert.equal(v.status,'checked-common-inference-session-query');assert.equal(v.explanation.profile,'principal-emphasis');assert.deepEqual(again,a);
 const changed={...q,nameRequirements:[{...q.nameRequirements[0],axes:['mediation']}]},b=p.query(changed);assert.equal(b.status,'checked-common-inference-session-query');assert.notDeepEqual(b.explanation,a.explanation);
 b.explanation.joint.supported=60000;assert.notEqual(p.query(changed).explanation.joint.supported,60000);
 const other=prepare({...inputs(r),counterpart:{...r.input.counterpart,birthTime:'09:30'}}).query(q);assert.notDeepEqual(other.explanation.joint,a.explanation.joint);
 const sparse={...q,nameRequirements:new Array(1)};assert.equal(p.query(sparse).status,'withheld');assert.deepEqual(p.query(q),a);
});
