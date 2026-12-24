import assert from 'node:assert/strict';
import {test} from 'node:test';
import {comparePersonalTimingObservations} from './timing-analysis.mjs';
import {compareContextualRolePairs} from './timing-natal-role-context.mjs';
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

test('a daily natal role-and-rule conjunction can join two exact continuing levels',()=>{
 const record={birthDate:'1997-01-18',birthTime:'10:10',zone:'Asia/Seoul',dayRule:'midnight'};
 const obs=date=>({date,time:'19:00',zone:record.zone});
 const compare=(a,b,options)=>comparePersonalTimingObservations(record,obs(a),obs(b),options);
 const v=compare('2024-06-18','2024-06-21',{direction:'forward'}).contextualRoleChanges;
 const row=v.ilun.delta.find(x=>x.position==='month'&&x.slot==='principal');
 assert.equal(row.status,'new-paired-evidence');
 assert.deepEqual(row.retainedOtherLevels,['daeun','seun']);
 assert.equal(row.after.role.observed,'indirect-resource');
 assert.deepEqual([row.after.signs.natal,row.after.signs.observed],['Chuk','Jin']);
 assert.deepEqual(row.after.structural.map(x=>x.id),['six-break']);
 const omitted=compare('2024-06-18','2024-06-21',{}).contextualRoleChanges;
 assert.deepEqual(omitted.ilun.delta.find(x=>x.position==='month'&&x.slot==='principal').retainedOtherLevels,['seun']);
 const first={contextualRolePairs:Object.fromEntries(Object.entries(v).map(([k,x])=>[k,x.before]))};
 const second={contextualRolePairs:Object.fromEntries(Object.entries(v).map(([k,x])=>[k,x.after]))};
 const reversed=compareContextualRolePairs(second,first);
 assert.equal(reversed.ilun.delta[0].status,'paired-evidence-no-longer-shared');
 assert.deepEqual(reversed.ilun.delta[0].retainedOtherLevels,['daeun','seun']);
 const damaged=structuredClone(second);damaged.contextualRolePairs.seun[0].role.observedStem='Gi';
 assert.deepEqual(compareContextualRolePairs(first,damaged).ilun.delta[0].retainedOtherLevels,['daeun']);
});

test('the same natal-role and complete structural conjunction can appear in another period at the second endpoint',()=>{
 const record={...birth,dayRule:'midnight'};
 const obs=date=>({date,time:'19:00',zone:record.zone});
 const v=comparePersonalTimingObservations(record,obs('2024-08-01'),obs('2024-08-11'),{direction:'forward'}).contextualRoleChanges;
 const lost=v.wolun.delta.find(x=>x.position==='year'&&x.slot==='principal');
 const gained=v.ilun.delta.find(x=>x.position==='year'&&x.slot==='principal');
 assert.equal(lost.status,'paired-evidence-no-longer-shared');
 assert.equal(gained.status,'new-paired-evidence');
 assert.deepEqual(gained.after,lost.before);
 assert.deepEqual(gained.earlierOtherLevels,['wolun']);
 assert.equal(gained.retainedOtherLevels,undefined);
 assert.equal(gained.after.role.observed,'seven-killings');
 assert.deepEqual(gained.after.structural.map(x=>x.id).sort(),['punishment-pair','six-break']);
 const first={contextualRolePairs:Object.fromEntries(Object.entries(v).map(([k,x])=>[k,x.before]))};
 const second={contextualRolePairs:Object.fromEntries(Object.entries(v).map(([k,x])=>[k,x.after]))};
 const reversed=compareContextualRolePairs(second,first);
 assert.deepEqual(reversed.wolun.delta.find(x=>x.position==='year').earlierOtherLevels,['ilun']);
 const damaged=structuredClone(first);damaged.contextualRolePairs.wolun[0].structural.pop();
 assert.equal(compareContextualRolePairs(damaged,second).ilun.delta[0].earlierOtherLevels,undefined);
 const missing=structuredClone(first);missing.contextualRolePairs.wolun=null;
 assert.equal(compareContextualRolePairs(missing,second).ilun.delta[0].earlierOtherLevels,undefined);
});

test('a replaced daily conjunction can have both outgoing and incoming evidence retained by different longer levels',()=>{
 const record={...birth,dayRule:'midnight'};
 const obs=date=>({date,time:'19:00',zone:record.zone});
 const v=comparePersonalTimingObservations(record,obs('2024-07-18'),obs('2024-07-27'),{direction:'forward'}).contextualRoleChanges;
 const row=v.ilun.delta.find(x=>x.position==='year'&&x.slot==='principal');
 assert.equal(row.status,'paired-basis-changed');
 assert.equal(row.roleChanged,true);assert.equal(row.structuralChanged,true);
 assert.deepEqual(row.replacementRetained,{before:['wolun'],after:['seun']});
 assert.deepEqual([row.before.role.observed,row.after.role.observed],['seven-killings','direct-officer']);
 assert.deepEqual([row.before.signs.observed,row.after.signs.observed],['Mi','Jin']);
 const first={contextualRolePairs:Object.fromEntries(Object.entries(v).map(([k,x])=>[k,x.before]))};
 const second={contextualRolePairs:Object.fromEntries(Object.entries(v).map(([k,x])=>[k,x.after]))};
 assert.deepEqual(compareContextualRolePairs(second,first).ilun.delta[0].replacementRetained,{before:['seun'],after:['wolun']});
 const damaged=structuredClone(first);damaged.contextualRolePairs.wolun[0].structural.pop();
 assert.deepEqual(compareContextualRolePairs(damaged,second).ilun.delta[0].replacementRetained,{before:[],after:['seun']});
 const missing=structuredClone(second);missing.contextualRolePairs.seun=null;
 assert.deepEqual(compareContextualRolePairs(first,missing).ilun.delta[0].replacementRetained,{before:['wolun'],after:[]});
});

test('Checked conjunctions can appear and end at different scales without guessing an unavailable decade',()=>{
 const r=compare('2024-07-07','2024-08-08',{...birth,birthTime:''}).contextualRoleChanges;
 assert.equal(r.daeun.status,'withheld');
 assert.equal(r.daeun.delta,null);
 assert.equal(r.wolun.delta.find(x=>x.position==='year').status,'paired-evidence-no-longer-shared');
 assert.equal(r.ilun.delta.find(x=>x.position==='year').status,'new-paired-evidence');
 assert.equal(r.seun.delta.find(x=>x.position==='year').status,'same-paired-evidence');
});
