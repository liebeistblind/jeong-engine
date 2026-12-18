import test from 'node:test';
import assert from 'node:assert/strict';
import {chart} from './index.mjs';
import {twelveSpiritFor} from './twelve-spirits.mjs';
import {twelveStageFor,TWELVE_STAGES_PROFILES} from './twelve-stages.mjs';
import {voidBranchesFor} from './void-branches.mjs';

test('same visible phases conceal different Month rooting and principal Ten Gods evidence across Gyeongchip',()=>{
 const input={birthDate:'2024-03-05',zone:'Asia/Seoul',dayRule:'midnight',birthLongitude:127.5};
 const [before,after]=['11:20','11:25'].map(birthTime=>chart({...input,birthTime}));
 assert.deepEqual(Object.keys(before.pillars).filter(key=>before.pillars[key].pillar!==after.pillars[key].pillar),['month']);
 assert.deepEqual([before.pillars.month.pillar,after.pillars.month.pillar],['Byeong In','Jeong Myo']);
 const phases=chart=>Object.values(chart.pillars).flatMap(x=>[x.stemElement,x.branchElement]).sort();
 assert.deepEqual(phases(before),phases(after));
 assert.equal(before.dayStemRoots.byPillar.month.matches[0].stem,'Mu');
 assert.deepEqual(after.dayStemRoots.byPillar.month.matches,[]);
 assert.equal(before.dayStemRoots.byPillar.day.matches[0].stem,'Mu');
 assert.equal(after.dayStemRoots.byPillar.day.matches[0].stem,'Mu');
 for(const [view,role,name] of [[before,'seven-killings','Gap'],[after,'direct-officer','Eul']]){
  const principal=view.tenGods.byPillar.month.principal.role;
  assert.equal(principal.id,role);
  assert.equal(principal.target.stem,name);
  assert.equal(principal.relation,'target-restrains-day');
 }
});

test('modern study paths keep stages, branch markers and empty branches separate',()=>{
 assert.deepEqual(['Myo','Sul'].map(anchor=>twelveSpiritFor(anchor,'Sa').id),['yeokmasal','mangshinsal']);
 assert.deepEqual([TWELVE_STAGES_PROFILES.fireEarth,TWELVE_STAGES_PROFILES.waterEarth].map(profile=>twelveStageFor('Mu','In',profile).id),['growth','strain']);
 assert.deepEqual(voidBranchesFor('Gap','Sul').branches.map(x=>x.branch),['Sin','Yu']);
 assert.deepEqual(voidBranchesFor('Gye','Myo').branches.map(x=>x.branch),['Jin','Sa']);
});