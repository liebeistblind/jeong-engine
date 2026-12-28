import test from 'node:test';import assert from 'node:assert/strict';
import {prepareDateSampledVoidContacts as prepare} from './date-sampled-haegong.mjs';
import {dateSampledContactReadout as read} from './date-sampled-contact-readout.mjs';
const b={birthDate:'1905-03-18',birthTime:'',zone:'Asia/Seoul',dayRule:'midnight',daeunDirection:'forward'};const o={start:'2025-07-06',end:'2025-07-06',time:'12:00',windowEnd:'13:00',zone:'Asia/Seoul'};
const q={anchor:'day',target:'daeun',scope:'timing',family:'harmony'};
test('unmodeled Daeun warning follows chart and path choices without changing evidence bounds',()=>{
 const data=prepare(b,o).query(0,[q]),all=read(data);assert.equal(all.status,'compared');assert.equal(all.afterCoveragePathGroups,all.pathGroupCount);assert.deepEqual(all.joint.possibleUpperMs,{min:3600000,max:3600000});
 for(const chart of all.charts){const group=read(data,{signature:chart.signature});assert.equal(group.afterCoveragePathGroups,chart.pathGroups);for(const opt of group.paths){const path=read(data,{signature:chart.signature,pathIndex:opt.index});assert.ok(path.selectedPhysicalPath.periods.every(s=>s.daeun.status==='after-coverage'&&s.joint==='withheld'));assert.equal(path.selectedPhysicalPath.joint.observedLowerMs,0);}}
 for(const [birthDate,date] of [['2024-07-05','2024-07-06'],['1994-03-18','2010-07-06']]){const v=read(prepare({...b,birthDate},{...o,start:date,end:date}).query(0,[q]));assert.equal(v.status,'compared');assert.equal(v.afterCoveragePathGroups,0);}
});
