import test from 'node:test';import assert from 'node:assert/strict';
import {prepareRelationshipReadingEnvelope as revised} from './relationship-reading-envelope.mjs';
import {prepareRelationshipAutomaticReading as automatic} from './relationship-automatic-reading.mjs';
import {prepareRelationshipGroundedExplanation as grounded} from './relationship-grounded-explanation.mjs';
const A={birthDate:'1991-10-13',birthTime:'00:10',zone:'Asia/Seoul',dayRule:'midnight'},B={...A,birthDate:'1994-04-05',birthTime:'09:31'},C={...A,birthDate:'1994-02-14',birthTime:'10:10'};
test('direct read on one prepared automatic relationship session is exact for all canonical condition IDs and locales',()=>{
 let reads=0;
 for(const [a,b,options] of [[A,B,{positions:['month'],slots:['visible'],axes:['structure']}],[{...A,birthTime:''},B,{positions:['month','hour'],slots:['visible'],axes:['thermal','structure']}],[C,A,{positions:['month'],slots:['visible'],axes:['structure']}]]){
  const p=automatic(a,b,options),q=grounded(a,b,options);assert.deepEqual(p.catalog(),q.catalog());
  for(const c of p.catalog().conditions)for(const locale of ['en','ko','ja']){const r=p.readCondition({conditionId:c.id,locale,detail:'witnesses'}),s=q.read({conditionIds:[c.id],locale,detail:'witnesses'});assert.deepEqual(r,s);reads++;}
  assert.equal(p.readCondition({conditionId:'forged'}).status,'withheld');assert.equal(p.readCondition({conditionId:p.catalog().conditions[0]?.id,locale:'zh'}).status,'withheld');
 }
 console.log(JSON.stringify({directReads:reads}));
});
test('repeated issues retain exact canonical contents; insufficient budget and mutations cannot alter them',()=>{
 const p=revised(A,B,{positions:['month'],slots:['visible'],axes:['structure']});assert.equal(p.issue({maxConditions:1}).status,'budget-required');const first=p.issue({maxConditions:2048}),e=first.envelope();assert.equal(first.status,'issued-relationship-reading-envelope');const old=structuredClone(e);e.conditions[0].rows[0][0]=9;e.conditionIds[0]='forged';const second=p.issue({maxConditions:256});assert.deepEqual(second.envelope(),old);assert.equal(p.issue({maxConditions:1}).status,'budget-required');for(const l of ['en','ko','ja'])assert.deepEqual(first.readCondition({conditionId:old.conditionIds[0],locale:l}),second.readCondition({conditionId:old.conditionIds[0],locale:l}));assert.equal(second.readCondition({conditionId:'forged'}).status,'withheld');console.log(JSON.stringify({immutableRepeatedIssues:true}));
});
