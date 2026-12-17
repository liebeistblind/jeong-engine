import assert from 'node:assert/strict';
import test from 'node:test';
import {comparePersonalTimingObservations as compare} from './timing-analysis.mjs';
const zone='Asia/Seoul';
const birth={birthDate:'1994-03-18',birthTime:'22:59',dayRule:'late-rat',zone};
const at=(date,time)=>({date,time,zone});
const q=r=>r.occupiedLifeQuestions.find(x=>x.id==='creative-project');
const factor=(report,id,role)=>report.factors.find(x=>x.id===id&&x.role.id===role);
const ilunFrom=at('2027-02-07','21:00');
const ilunTo=at('2027-02-08','02:00');
const cases=[
 ['Ilun',ilunFrom,ilunTo,[7200000,10800000],'2027-02-07T14:00:00.000Z',['ilun']],
 ['solar',at('2027-02-04','10:40'),at('2027-02-04','10:52'),[384431,335569],'2027-02-04T01:46:24.431Z',['seun','wolun']],
];
for(const [name,from,to,durations,utc,levels] of cases){
 test('a confirmed '+name+'-only cutover keeps the checked horizons with or without Daeun',()=>{
  const known=compare(birth,from,to,{direction:'forward'}),shorter=compare(birth,from,to,{});
  const exact=q(known),partial=q(shorter);
  assert.deepEqual(known.jointPersonalPath.events,[{utc,levels,terminal:false}]);
  assert.deepEqual(exact.spans.map(x=>x.elapsedMs),durations);
  assert.equal(exact.status,'checked');
  assert.equal(exact.spans.every(x=>x.unknown.length===0),true);
  assert.equal(shorter.jointPersonalPath,null);
  assert.equal(partial.scope,'without-daeun');
  assert.equal(partial.status,'partial');
  assert.deepEqual(partial.spans.map(x=>x.elapsedMs),durations);
  assert.equal(partial.spans.every(x=>x.unknown.length===2&&x.unknown.every(m=>m.level==='daeun')),true);
  assert.deepEqual(factor(exact,'tools-and-learning','direct-resource').origins,['daeun']);
  assert.equal(factor(exact,'tools-and-learning','direct-resource').elapsedMs,durations.reduce((a,b)=>a+b));
  assert.equal(factor(partial,'tools-and-learning','direct-resource'),undefined);
  if(name==='Ilun'){
   assert.deepEqual(known.jointPersonalPath.spans.map(x=>x.roles.ilun.visible.id),['indirect-wealth','direct-officer']);
   assert.equal(factor(exact,'schedule-obligations','direct-officer').elapsedMs,10800000);
  }else{
   assert.deepEqual(known.jointPersonalPath.spans.map(x=>x.roles.ilun.visible.id),['hurting-officer','hurting-officer']);
  }
 });
}
test('a Daeun-only change does not imply a new solar or daily sign',()=>{
 const b={birthDate:'1994-03-09',birthTime:'10:10',zone};
 const v=compare(b,at('2005-04-06','03:00'),at('2005-04-06','06:00'),{direction:'reverse'});
 assert.deepEqual(v.jointPersonalPath.events,[{utc:'2005-04-05T19:42:41.317Z',levels:['daeun'],terminal:false}]);
 assert.deepEqual(v.jointPersonalPath.spans.map(x=>x.daeun.order),[1,2]);
 for(const level of ['seun','wolun','ilun'])assert.equal(new Set(v.jointPersonalPath.spans.map(x=>x[level])).size,1);
 assert.equal(q(v).status,'checked');
 assert.deepEqual(q(v).spans.map(x=>x.elapsedMs),[6161317,4638683]);
 const skipped=compare(b,at('2005-04-06','03:00'),at('2005-04-06','06:00'),{});
 assert.equal(q(skipped).held,true);
 assert.equal(q(skipped).scope,'without-daeun');
});
test('a cutover at the second observation does not contribute an elapsed new interval',()=>{
 const v=compare(birth,ilunFrom,at('2027-02-07','23:00'),{direction:'forward'});
 assert.deepEqual(v.jointPersonalPath.events,[{utc:'2027-02-07T14:00:00.000Z',levels:['ilun'],terminal:true}]);
 assert.deepEqual(q(v).spans.map(x=>x.elapsedMs),[7200000]);
 assert.equal(factor(q(v),'schedule-obligations','direct-officer'),undefined);
 const blank=compare(birth,ilunFrom,at('2027-02-08',''),{direction:'forward'});
 assert.equal(blank.jointPersonalPath,null);
 assert.equal(q(blank).status,'path-unavailable');
});
