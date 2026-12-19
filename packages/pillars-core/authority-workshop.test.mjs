import assert from 'node:assert/strict';
import test from 'node:test';
import {chart,hiddenStemsFor,tenGodFor} from './index.mjs';

test('Authority workshop: changing only the hour separates a visible role from hidden stems',()=>{
 const shared={birthDate:'1994-03-18',zone:'Asia/Seoul',dayRule:'midnight'};
 const cases=[
  ['10:10','Jeong Sa','indirect-wealth','Byeong','Mu',true],
  ['12:10','Mu O','direct-officer','Jeong','Gi',false],
  ['14:10','Gi Mi','seven-killings','Gi','Mu',false],
  ['16:10','Gyeong Sin','direct-resource','Gyeong','Mu',true],
 ];
 for(const [birthTime,hour,role,principal,extra,containsMu] of cases){
  const {pillars:p}=chart({...shared,birthTime});
  assert.deepEqual([p.year.pillar,p.month.pillar,p.day.pillar],['Gap Sul','Jeong Myo','Gye Myo']);
  assert.equal(p.hour.pillar,hour);
  assert.equal(tenGodFor(p.day.stem,p.hour.stem).id,role);
  const year=hiddenStemsFor(p.year.branch),hours=hiddenStemsFor(p.hour.branch);
  assert.equal(year.find(x=>x.role==='principal').stem,'Mu');
  assert.equal(hours.find(x=>x.role==='principal').stem,principal);
  assert.equal(hours.some(x=>x.stem==='Mu'),containsMu);
  if(birthTime==='12:10')assert.ok(hours.some(x=>x.stem===extra));
 }
});
