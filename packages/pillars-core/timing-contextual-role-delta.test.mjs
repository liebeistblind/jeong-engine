import assert from 'node:assert/strict';
import {test} from 'node:test';
import {comparePersonalTimingObservations} from './timing-analysis.mjs';
const birth={birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul'};
const compare=(first,second,record=birth)=>comparePersonalTimingObservations(record,{date:first},{date:second},{direction:'forward'});

test('Two daily readings can change both the role and the rule at the same position',()=>{
 const checked=compare('2024-06-18','2024-06-21').contextualRoleChanges;
 const row=checked.ilun.delta.find(x=>x.position==='year');
 assert.equal(row.status,'paired-basis-changed');
 assert.ok(row.roleChanged&&row.structuralChanged);
 assert.equal(row.before.role.observed,'seven-killings');
 assert.equal(row.after.role.observed,'direct-officer');
 assert.equal(row.before.structural[0].id,'punishment-pair');
 assert.equal(row.after.structural[0].id,'six-clash');
 assert.equal(checked.seun.delta[0].status,'same-paired-evidence');
});

test('Checked conjunctions can appear and end at different scales without guessing an unavailable decade',()=>{
 const r=compare('2024-07-07','2024-08-08',{...birth,birthTime:''}).contextualRoleChanges;
 assert.equal(r.daeun.status,'withheld');
 assert.equal(r.daeun.delta,null);
 assert.equal(r.wolun.delta.find(x=>x.position==='year').status,'paired-evidence-no-longer-shared');
 assert.equal(r.ilun.delta.find(x=>x.position==='year').status,'new-paired-evidence');
 assert.equal(r.seun.delta.find(x=>x.position==='year').status,'same-paired-evidence');
});
