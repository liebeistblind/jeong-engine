import {test} from 'node:test';
import assert from 'node:assert/strict';
import {namingChartContrast} from './naming-chart-contrast.mjs';
test('One declared name, two fictional birth charts, and two different anchor checks',()=>{
 const {name,examples:[a,b]}=namingChartContrast();
 assert.equal(name,'Mina');
 assert.equal(a.birth.birthTime,b.birth.birthTime);
 assert.equal(a.birth.zone,b.birth.zone);
 assert.deepEqual(a.view.sounds.map(x=>x.phase),['Earth','Fire']);
 assert.deepEqual(b.view.sounds.map(x=>x.phase),['Earth','Fire']);
 assert.deepEqual([a.view.dayStem.phase,b.view.dayStem.phase],['Water','Fire']);
 assert.deepEqual([a.view.monthBranch.phase,b.view.monthBranch.phase],['Wood','Fire']);
 assert.deepEqual([a.view.sounds[0].dayStemRelation,b.view.sounds[0].dayStemRelation],['forward-restraint','reverse-generation']);
});
