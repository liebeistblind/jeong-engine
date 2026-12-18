import test from 'node:test';
import assert from 'node:assert/strict';
import {periodEvidenceDisplay as label} from '../../docs/site-locale.mjs';
test('period detail translates signs only with their declared axis and restores English source',()=>{
 assert.equal(label('Sin · Yang Metal','ko','fields',{field:'Visible stem quality'}),'신 · 양금');
 assert.equal(label('Sin · Yang Metal','ja','fields',{field:'Branch quality'}),'申 · 陽金');
 assert.equal(label('Sin · Yang Metal','ja','fields',{field:'Visible stem quality'}),'辛 · 陽金');
 assert.equal(label('Sin · Yang Metal','ja','fields'),null);
 assert.equal(label('Sin · annual Sul','ja','rows',{axis:'branch'}),'申 · 年運 戌');
 assert.equal(label('Sin · annual Sul','ja','rows',{axis:'stem'}),null);
 assert.equal(label('Sin · annual Sul','en','rows',{axis:'branch'}),null);
});
test('traces keep role, anchor, and unknown status separate',()=>{
 assert.equal(label('Sin 辛 · Indirect Resource','ko','fields'),'신(辛) · 편인');
 assert.equal(label('Myo → Cheonsal','ja','fields'),'卯 → 天殺');
 assert.equal(label('Withheld: natal day stem unsettled','ko','fields'),'원국 일간 미확정');
 assert.match(label(': natal Gye → period principal Mu · Direct Officer · No match','ja','fields'),/癸.*戊.*正官.*該当なし/);
 assert.match(label(' · Natal Gye targets Sa; period Sul · No match','ko','marker'),/계.*사.*술.*해당 없음/);
 assert.match(label('Jeong Myo · Awakening of Insects → Clear and Bright','ja','aligned'),/丁卯.*啓蟄.*清明/);
});


test('Daeun evidence keeps the stage Yang distinct from Yang polarity',()=>{
 assert.equal(label('Yang','ja','fields',{field:'Twelve Stages · Earth follows Fire'}),'養');
 assert.equal(label('Yang','ja','fields'),null);
 assert.match(label('Daeun pillar fields: Ten Gods, hidden stems, stages and markers','ko','fields'),/대운 상세/);
 assert.equal(label('Period 3 (2018–2027)','ko','daeun'),'3번째 대운 (2018–2027)');
});