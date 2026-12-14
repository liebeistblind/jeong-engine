import {test} from 'node:test';
import assert from 'node:assert/strict';
import {chart} from './index.mjs';
const chartAt=birthTime=>chart({birthDate:'1998-03-18',birthTime,zone:'Asia/Seoul'});
test('Resource workshop keeps three known chart positions stable while placing Resource evidence at different hour slots',()=>{
 const charts=['16:10','18:10','22:10','10:10',''].map(chartAt);
 const [sin,yu,hae,sa,unknown]=charts.map(x=>x.tenGods.byPillar);
 for(const c of charts){
  for(const p of ['year','month','day'])assert.deepEqual(c.pillars[p],charts[0].pillars[p]);
 }
 assert.equal(sin.hour.visible.id,'indirect-resource');
 assert.equal(sin.hour.visible.target.stem,'Im');
 assert.equal(sin.hour.hidden.find(x=>x.slot==='intermediate').target.stem,'Im');
 assert.equal(sin.hour.principal.role.id,'seven-killings');
 assert.equal(yu.hour.visible.id,'direct-resource');
 assert.equal(yu.hour.visible.target.stem,'Gye');
 assert.ok(!yu.hour.hidden.some(x=>x.target.stem==='Gye'));
 assert.equal(yu.hour.principal.role.id,'direct-officer');
 assert.equal(hae.hour.visible.id,'rival');
 assert.equal(hae.hour.principal.role.id,'indirect-resource');
 assert.equal(hae.hour.principal.role.target.stem,'Im');
 assert.equal(sa.hour.visible.id,'direct-wealth');
 assert.equal(sa.hour.principal.role.id,'eating-god');
 assert.equal(unknown.hour,null);
});
