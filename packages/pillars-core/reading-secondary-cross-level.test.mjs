import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeTimingLayers,comparePersonalTimingObservations} from './timing-analysis.mjs';
import {compareSecondaryCrossLevelContext} from './reading-timed-secondary-context.mjs';
const zone='Asia/Seoul',birth={birthDate:'1994-03-09',birthTime:'10:10',zone},cfg={direction:'reverse'},obs=date=>({date,time:'12:00',zone});
const read=(d,b=birth,c=cfg)=>analyzeTimingLayers(b,obs(d),c).careerReading;
const role=(r,id)=>r.secondaryTiming.crossLevelRoles.find(x=>x.roleId===id);
test('two primary no-focus days have distinct real cross-level secondary witnesses',()=>{
 const a=read('2025-04-15'),b=read('2025-04-16');
 assert.deepEqual(a.interpretation.nearTerm,b.interpretation.nearTerm);
 assert.equal(a.interpretation.nearTerm.state,'no-focused-evidence');
 const food=role(a,'eating-god');
 assert.deepEqual(food.sources,[{level:'seun',grade:'principal',pillar:'Eul Sa',kind:'primary'},{level:'ilun',grade:'intermediate',pillar:'Gap In',kind:'secondary'}]);
 assert.deepEqual(food.primaryLevels,['seun']);assert.deepEqual(food.secondaryOnlyLevels,['ilun']);
 assert.equal(role(b,'eating-god'),undefined);
 assert.deepEqual(role(a,'indirect-wealth').levels,['daeun','seun','wolun','ilun']);
 assert.deepEqual(role(b,'indirect-wealth').levels,['daeun','seun','wolun']);
 const c=comparePersonalTimingObservations(birth,obs('2025-04-15'),obs('2025-04-16'),cfg).careerReading.changes.secondaryCrossLevelChanges;
 assert.deepEqual(c.map(x=>[x.roleId,x.status,x.removed.map(s=>[s.level,s.grade,s.change])]),[
  ['eating-god','later-no-checked-cross-level',[['ilun','intermediate','not-at-later-observation']]],
  ['indirect-wealth','retained-cross-level',[['ilun','carryover','not-at-later-observation']]]]);
});
test('the same daily exposed and carryover stem is two sources in one level, not two periods',()=>{
 const r=read('2025-04-07'),food=role(r,'eating-god');
 assert.deepEqual(food.levels,['seun','ilun']);assert.deepEqual(food.primaryLevels,['seun','ilun']);
 assert.deepEqual(food.secondaryLevels,['ilun']);assert.deepEqual(food.secondaryOnlyLevels,[]);
 assert.deepEqual(food.sources.map(x=>[x.level,x.grade]),[['seun','principal'],['ilun','visible'],['ilun','carryover']]);
});
test('a withheld year or decade cannot prove an ended cross-level echo',()=>{
 const a=read('2025-04-15'),b=read('2025-04-15',birth,{direction:''});
 const c=compareSecondaryCrossLevelContext(a.secondaryTiming,b.secondaryTiming);
 const resource=c.find(x=>x.roleId==='direct-resource');
 assert.equal(resource.status,'later-cross-level-unconfirmed');
 assert.deepEqual(resource.secondUnchecked,['daeun']);
 assert.deepEqual(resource.removed.map(x=>[x.level,x.grade,x.change]),[['daeun','visible','later-unconfirmed']]);
 const incomplete=read('2025-04-15',{...birth,birthTime:'',dayRule:'late-rat'});
 assert.deepEqual(incomplete.secondaryTiming.crossLevelRoles,[]);
 assert.equal(incomplete.secondaryTiming.complete,false);
});
