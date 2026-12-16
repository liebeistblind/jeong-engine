import test from 'node:test';
import assert from 'node:assert/strict';
import {keptNamePhaseContrast} from './naming-natal-context.mjs';
const option=(sounds,meanings=[],otherRows=[])=>({view:{sounds:sounds.map(phase=>({phase})),meanings:meanings.map(phase=>({phase}))},otherRows});
test('kept names distinguish subset overlap from universal and unique phases',()=>{
 const [sound,meaning]=keptNamePhaseContrast([
  option(['Water','Earth','Fire'],['Earth']),
  option(['Earth','Water','Metal'],['Metal']),
  option(['Water','Metal'],['Earth']),
  option([null],[],[{phase:'Earth'}]),
 ]);
 assert.deepEqual(sound,{channel:'sounds',comparable:[0,1,2],skipped:[3],shared:['Water'],
  only:[{index:0,phases:['Fire']}],
  partlyShared:[{options:[0,1],phases:['Earth']},{options:[1,2],phases:['Metal']}]});
 assert.deepEqual(meaning.partlyShared,[{options:[0,2],phases:['Earth']}]);
});
test('a single comparable name gives no cross-name inference',()=>{
 assert.deepEqual(keptNamePhaseContrast([option(['Earth']),option([])])[0],
  {channel:'sounds',comparable:[0],skipped:[1],shared:[],only:[]});
});
