import assert from 'node:assert/strict';
import {test} from 'node:test';
import {comparePersonalTimingObservations} from './timing-analysis.mjs';

const birth={birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul'};
const dates=[{date:'2024-07-05',time:'19:00'},{date:'2024-07-07',time:'19:00'}];
const compare=(record,order=1)=>comparePersonalTimingObservations(record,...dates,{direction:'forward',order});
const at=(row,position,slot)=>row.locations.find(x=>x.position===position&&x.slot===slot);

test('A natal Hour precedent can remain in the decade while ending in month and day',()=>{
 const data=compare(birth),changes=data.natalRoleChanges;
 assert.deepEqual(changes,compare(birth,10).natalRoleChanges);
 assert.equal(at(changes.at.daeun.slots.principal,'hour','visible').status,'retained');
 assert.equal(at(changes.at.seun.slots.visible,'year','visible').status,'retained');
 for(const level of ['wolun','ilun']){
  const row=changes.at[level].slots.principal;
  assert.equal(row.beforeRole,'indirect-wealth');
  assert.deepEqual(at(row,'hour','visible'),{position:'hour',slot:'visible',status:'removed',before:'exact',after:'no-match'});
 }
 assert.deepEqual(at(changes.at.wolun.slots.principal,'year','principal'),
  {position:'year',slot:'principal',status:'added',before:'no-match',after:'sameDirection'});
 const sameBroad=compare({...birth,birthTime:'00:30'});
 assert.equal(sameBroad.themes.find(x=>x.id==='allocation').status,data.themes.find(x=>x.id==='allocation').status);
 assert.equal(at(sameBroad.natalRoleChanges.at.ilun.slots.principal,'hour','visible'),undefined);
});

test('Unavailable natal positions are not reported as a switch or a disappearing match',()=>{
 const result=compare({...birth,birthTime:''}).natalRoleChanges.at;
 assert.equal(result.daeun.slots.principal.status,'withheld');
 assert.equal(result.daeun.slots.principal.locations,null);
 assert.deepEqual(at(result.ilun.slots.principal,'hour','visible'),
  {position:'hour',slot:'visible',status:'withheld',before:'withheld',after:'withheld'});
 assert.equal(at(result.ilun.slots.principal,'month','visible').status,'removed');
});
