import test from 'node:test';import assert from 'node:assert/strict';
import {prepareTimingConditionalMonthStudy,prepareTimingKnownMinuteMonthStudy,prepareTimingMonthPicker} from './index.mjs';
const zone='Asia/Seoul',birth={birthDate:'1994-03-18',birthTime:'',zone,dayRule:'late-rat'},a={date:'2024-02-01',time:'12:00',zone},b={date:'2024-03-01',time:'12:00',zone};
test('progressive path selection keeps every exact key, and does not accept forged or cloned prepared studies',()=>{
 for(const study of [prepareTimingConditionalMonthStudy(birth,a,b),prepareTimingKnownMinuteMonthStudy({...birth,birthTime:'10:10'},a,b,{direction:'reverse'})]){
  const picker=prepareTimingMonthPicker(study);assert.equal(picker.status,'prepared-timing-month-picker');assert.equal(prepareTimingMonthPicker(Object.freeze({...study})).status,'withheld');
  const all=new Set(Object.values(study.mechanisms).flat().map(x=>x.key)),seen=new Set();
  for(const mechanism of picker.mechanisms){const m=picker.choose({mechanism});assert.equal(m.sources.length,0);assert.equal(m.targets.length,0);assert.equal(picker.choose({mechanism,day:'bogus'}).status,'withheld');
   for(const day of m.referenceDays){const d=picker.choose({mechanism,day});for(const source of d.sources){const r=picker.choose({mechanism,day,source});assert.equal(r.status,'checked');for(const t of r.targets){assert.ok(!seen.has(t.key));seen.add(t.key);assert.equal(JSON.parse(t.key)[0],day);}}}
  }
  assert.deepEqual(seen,all);
  const m=picker.choose({mechanism:picker.mechanisms[0],source:{position:'fake'}});assert.equal(m.status,'withheld');
 }
});
