import assert from 'node:assert/strict';
import {test} from 'node:test';
import {dailyCalendarFor} from './index.mjs';
import {calendarTermLabel,solarTermDisplayName} from '../../docs/solar-term-display.mjs';

test('the calculator and DOM localizer share all 24 calendar term names',()=>{
 const names=[...new Set(Array.from({length:12},(_,i)=>dailyCalendarFor({year:2024,month:i+1,zone:'Asia/Seoul'}).days).flat(1).flatMap(day=>day.terms.map(t=>t.name)))];
 assert.equal(names.length,24);
 assert.equal(calendarTermLabel.size,24);
 for(const name of names){
  assert.match(solarTermDisplayName(name,'ko'),/^[가-힣]+$/u);
  assert.match(solarTermDisplayName(name,'ja'),/^\p{Script=Han}+$/u);
  assert.equal(solarTermDisplayName(name,'en'),name);
 }
 assert.equal(solarTermDisplayName('Awakening of Insects','ko'),'경칩');
 assert.equal(solarTermDisplayName('Awakening of Insects','ja'),'啓蟄');
});
