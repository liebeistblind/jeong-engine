import {test} from 'node:test';
import assert from 'node:assert/strict';
import {chart} from './index.mjs';
import {studyClashContext} from './clash-context.mjs';
import {reflectionForClash,readClashLens} from './clash-context-lenses.mjs';
import {encodeClashPresetSearch} from './clash-context-presets.mjs';

test('The same structural evidence can be read as a work or relationship question without changing the chart',()=>{
 const origin={birthDate:'1994-03-24',birthTime:'18:10',zone:'Asia/Seoul'};
 const result=studyClashContext(chart(origin).pillars,'month','day');
 const unchanged=structuredClone(result);
 const general=reflectionForClash(result);
 const work=reflectionForClash(result,'work');
 const close=reflectionForClash(result,'close');
 assert.equal(general.text,result.question);
 assert.match(work.text,/project meeting/);
 assert.match(close.text,/act of care/);
 assert.notEqual(work.text,close.text);
 assert.deepEqual(result,unchanged);
});
test('No lens supplies an interpretation when time is unknown, the focus is absent, or input is invalid',()=>{
 const origin={birthDate:'1994-03-24',birthTime:'',zone:'Asia/Seoul'};
 const result=studyClashContext(chart(origin).pillars,'month','day');
 const absent=studyClashContext(chart({...origin,birthTime:'18:10'}).pillars,'year','month');
 for(const lens of ['general','work','close']){
  assert.equal(reflectionForClash(result,lens),null);
  assert.equal(reflectionForClash(absent,lens),null);
  assert.equal(reflectionForClash(null,lens),null);
 }
});
test('Only predefined reflection lenses can appear in public preset links',()=>{
 const q=encodeClashPresetSearch('same-endpoint','unknown-hour','month:day','close');
 assert.equal(readClashLens(q),'close');
 assert.equal(readClashLens('?lens=some-persons-name'),'general');
 assert.equal(encodeClashPresetSearch('same-endpoint','unknown-hour','month:day','some-persons-name'),null);
 assert.equal(readClashLens('?a=same-endpoint'),'general');
});
