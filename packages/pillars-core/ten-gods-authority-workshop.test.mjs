import {test} from 'node:test';
import assert from 'node:assert/strict';
import {chart} from './index.mjs';

const read=birthTime=>chart({birthDate:'1994-03-18',birthTime,zone:'Asia/Seoul',dayRule:'midnight'});
const hour=x=>x.tenGods.byPillar.hour;
const at=(r,stem)=>r.hidden.find(x=>x.target.stem===stem);

test('Authority workshop holds the other three pillars fixed while the hour changes the visible role',()=>{
 const versions=['10:10','12:10','14:10','16:10'].map(read);
 assert.deepEqual(versions.map(x=>hour(x).visible.id),['indirect-wealth','direct-officer','seven-killings','direct-resource']);
 for(const x of versions){
  for(const pos of ['year','month','day'])assert.deepEqual(x.pillars[pos],versions[0].pillars[pos]);
  assert.equal(x.tenGods.byPillar.year.visible.id,'hurting-officer');
  assert.equal(x.tenGods.byPillar.month.visible.target.stem,'Jeong');
  assert.equal(x.tenGods.byPillar.year.principal.role.target.stem,'Mu');
 }
 assert.equal(at(hour(versions[0]),'Mu').slot,'carryover');
 assert.equal(at(hour(versions[1]),'Mu'),undefined);
 assert.equal(hour(versions[2]).principal.role.target.stem,'Gi');
 assert.equal(hour(versions[3]).principal.role.target.stem,'Gyeong');
 assert.equal(at(hour(versions[3]),'Mu').slot,'carryover');
});
test('Unknown time withholds the visible authority comparison without dropping the known supporting roles',()=>{
 const r=read('');
 assert.equal(hour(r),null);
 assert.equal(r.tenGods.byPillar.year.principal.role.id,'direct-officer');
 assert.equal(r.tenGods.byPillar.year.visible.id,'hurting-officer');
});
