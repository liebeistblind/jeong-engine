import {test} from 'node:test';
import assert from 'node:assert/strict';
import {analyzeTimingLayers} from './timing-analysis.mjs';

const birth={birthDate:'1994-03-18',zone:'Asia/Seoul'};
const when={date:'2024-07-05',time:'19:00'};
const analyze=(time,options={direction:'forward'},dayRule='midnight')=>
 analyzeTimingLayers({...birth,birthTime:time,dayRule},when,options);

test('Same broad daily themes produce different narrative evidence when natal hour roles differ',()=>{
 const [a,b]=['00:30','10:10'].map(time=>analyze(time));
 assert.deepEqual(a.outlook.at.ilun.emphases,b.outlook.at.ilun.emphases);
 for(const level of ['daeun','wolun','ilun']){
  const x=a.natalRoleContext.at[level].principal,y=b.natalRoleContext.at[level].principal;
  assert.equal(x.roleId,y.roleId);
  assert.equal(x.checked,7);
  assert.deepEqual(x.withheld,[]);
  assert.deepEqual(x.exact.filter(r=>r.position==='hour'),[]);
  assert.deepEqual(y.exact.filter(r=>r.position==='hour'),
   [{position:'hour',slot:'visible',roleId:'indirect-wealth',stem:'Jeong'}]);
  assert.deepEqual(y.sameDirection.filter(r=>r.position==='hour'),
   [{position:'hour',slot:'principal',roleId:'direct-wealth',stem:'Byeong'}]);
  assert.equal(y.exact.some(r=>r.position==='day'&&r.slot==='visible'),false);
 }
});

test('Unknown hour is withheld when Day Stem is stable; competing Day Stems withhold context',()=>{
 const stable=analyze('').natalRoleContext.at;
 assert.deepEqual(stable.seun.visible.withheld,[{position:'hour',slot:'visible'},{position:'hour',slot:'principal'}]);
 assert.equal(stable.seun.visible.checked,5);
 assert.equal(stable.daeun.visible,null);
 const divided=analyze('',{direction:'forward'},'late-rat').natalRoleContext.at;
 assert.deepEqual(divided.ilun,{status:'ambiguous-day-stem',visible:null,principal:null});
});

test('Moving a manual reference number leaves all narration evidence unchanged',()=>{
 const run=order=>analyze('10:10',{direction:'forward',order});
 assert.notDeepEqual(run(1).layers.daeun.pillar,run(8).layers.daeun.pillar);
 assert.deepEqual(run(1).natalRoleContext,run(8).natalRoleContext);
});
