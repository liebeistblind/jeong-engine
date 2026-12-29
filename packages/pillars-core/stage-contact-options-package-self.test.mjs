import test from 'node:test';import assert from 'node:assert/strict';import {prepareStageContactOptions} from '@jeong-engine/pillars-core/stage-contact-options';
test('packaged option API uses checked actual contacts and preserves an explicit omission choice',()=>{
 const m=prepareStageContactOptions({birthDate:'1994-03-23',birthTime:'02:10',zone:'Asia/Seoul'});assert.equal(m.status,'prepared-stage-contact-options');const x=m.overview().find(x=>x.rule==='stem-clash');assert.ok(x&&x.detectedChartCount===1);assert.ok(x.omissions.every(y=>!y.includes('day')));
 assert.equal(m.query({key:'wrong',omitted:['hour']}).status,'withheld');
});
