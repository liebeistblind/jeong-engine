import test from 'node:test';import assert from 'node:assert/strict';
import {prepareTemporalBranchAllocation as prepare} from './temporal-branch-allocation.mjs';
import {branchPriorityModel} from './branch-priority-model.mjs';
const pos=['year','month','day','hour','daeun','seun','wolun','ilun'],signs='Ja Chuk In Myo Jin Sa O Mi Sin Yu Sul Hae'.split(' '),roster=(...xs)=>Object.fromEntries(pos.map((p,i)=>[p,xs[i]]));
const pairs=[
 [0,'six-clash','Ja O|Chuk Mi|In Sin|Myo Yu|Jin Sul|Sa Hae'],
 [2,'mutual-punishment','Ja Myo'],[2,'self-punishment','Jin Jin|O O|Yu Yu|Hae Hae'],
 [2,'punishment-pair','In Sa|Sa Sin|In Sin|Chuk Sul|Sul Mi|Chuk Mi'],
 [3,'six-harmony','Ja Chuk|In Hae|Myo Sul|Jin Yu|Sa Sin|O Mi'],
 [4,'six-harm','Ja Mi|Chuk O|In Sa|Myo Jin|Sin Hae|Yu Sul'],
 [4,'six-break','Ja Yu|Chuk Jin|In Hae|Myo O|Sa Sin|Mi Sul']
];
const trios=[[1,'three-harmony','Sin Ja Jin|Hae Myo Mi|In O Sul|Sa Yu Chuk'],[1,'seasonal-meeting','In Myo Jin|Sa O Mi|Sin Yu Sul|Hae Ja Chuk'],[2,'punishment-trio','In Sa Sin|Chuk Sul Mi']];
const sorted=s=>s.split(' ').sort().join(' '),tables=Object.fromEntries([2,3].map(n=>[n,(n===2?pairs:trios).flatMap(([tier,rule,list])=>list.split('|').map(s=>({tier,rule,key:sorted(s)})))]));
function oracle(xs,scope){
 const events=[],emit=slots=>{
  const key=slots.map(i=>xs[i]).sort().join(' '),mask=slots.reduce((m,i)=>m|(1<<i),0),s=(mask&15)&&(mask&240)?'cross':(mask&15)?'natal':'period';
  if(scope!=='all'&&scope!==s)return;
  for(const e of tables[slots.length])if(e.key===key)events.push({id:e.rule+'/'+slots.map(i=>pos[i]+':'+xs[i]).join('/'),tier:e.tier,mask});
 };
 for(let i=0;i<8;i++)for(let j=i+1;j<8;j++){emit([i,j]);for(let k=j+1;k<8;k++)emit([i,j,k]);}
 // Independent enumeration of all disjoint event subsets in catalog order,
 // not the engine's slot-based DP. Base five encodes max four per tier.
 let best=-1,optimal=[],leaves=0;
 const vector=()=>[0,0,0,0,0],score=v=>v.reduce((n,x)=>n*5+x,0);
 function walk(start,used,v,ids){leaves++;const n=score(v);if(n>best){best=n;optimal=[];}if(n===best)optimal.push({vector:[...v],ids:[...ids].sort()});
  for(let i=start;i<events.length;i++){const e=events[i];if(e.mask&used)continue;v[e.tier]++;ids.push(e.id);walk(i+1,used|e.mask,v,ids);ids.pop();v[e.tier]--;}
 }
 walk(0,0,vector(),[]);
 return {events,optimal,leaves};
}
test('eight-slot allocation preserves all optimum counts without enumeration and matches independent roster oracle',()=>{
 const fixtures=[['Ja','O','Chuk','Mi','Ja','O','Chuk','Mi'],['Sin','Ja','Jin','O','In','Sa','Sin','Hae'],['Jin','Jin','O','O','Yu','Yu','Hae','Hae'],['Ja','Ja','Ja','Ja','Ja','Ja','Ja','Ja']];
 let state=1234567;for(let i=0;i<40;i++){const xs=[];for(let k=0;k<8;k++){state=(Math.imul(state,1664525)+1013904223)>>>0;xs.push(signs[state%12]);}fixtures.push(xs);}
 let cases=0,leaves=0,queryChecks=0,conflicts=0;
 for(const xs of fixtures)for(const scope of ['all','natal','period','cross']){
  const d=prepare(roster(...xs),scope),o=d.overview(),want=oracle(xs,scope);
  assert.equal(o.optimalAllocationCount,String(want.optimal.length));assert.deepEqual(o.priorityVector,want.optimal[0].vector);
  assert.ok(want.optimal.some(x=>JSON.stringify(x.ids)===JSON.stringify(o.example)));
  const es=o.events.filter(e=>e.tier!==null&&(scope==='all'||e.scope===scope));assert.deepEqual(es.map(e=>e.id).sort(),want.events.map(e=>e.id).sort());
  for(const e of es){const count=want.optimal.filter(x=>x.ids.includes(e.id)).length;assert.equal(e.optimalAllocationCount,String(count));assert.equal(e.state,count===want.optimal.length?'in-every-optimum':count?'in-some-optima':'in-no-optimum');queryChecks++;}
  for(let i=0;i<Math.min(6,es.length);i++)for(let j=i+1;j<Math.min(10,es.length);j++){
   const ids=[es[i].id,es[j].id],q=d.query(ids),n=want.optimal.filter(x=>ids.every(id=>x.ids.includes(id))).length;
   assert.equal(q.jointCount,String(n));if(n===0&&q.individual.every(x=>x.count!=='0')){assert.deepEqual(q.minimalConflict,ids);conflicts++;}
   if(n)assert.ok(want.optimal.some(x=>JSON.stringify(x.ids)===JSON.stringify(q.jointExample)));queryChecks++;
  }
  cases++;leaves+=want.leaves;
 }
 assert.equal(cases,176);assert.ok(conflicts&&queryChecks>1000);console.log(JSON.stringify({syntheticEightSlotFixtures:44,scopeCases:cases,independentEnumerationLeaves:leaves,queryChecks,conflicts}));
});
test('natal-only evidence agrees with the previous four-physical-slot model and unknown period is not guessed',()=>{
 const b=roster('Ja','O','Chuk','Mi',undefined,'Ja','O','Mi');const n=prepare(b,'natal').overview(),old=branchPriorityModel(b);
 assert.deepEqual(n.priorityVector,old.all.priorityVector);assert.equal(n.optimalAllocationCount,String(old.all.assignments.length));
 for(const s of ['all','cross','period']){const x=prepare(b,s);assert.equal(x.status,'withheld');assert.deepEqual(x.missing,['daeun']);}
 assert.throws(()=>prepare({...b,daeun:'bad'}));assert.equal(prepare(b,'unrecognized').status,'withheld');
});
test('keeps exact different physical witnesses, scope limits and detached results',()=>{
 const b=roster('Ja','Ja','O','O','Ja','Ja','O','O'),d=prepare(b,'cross'),o=d.overview();
 // Each of the two natal Ja slots has two period O choices; each of the
 // two natal O slots has two period Ja choices. Exactly 2! * 2! optima.
 assert.equal(o.optimalAllocationCount,'4');assert.deepEqual(o.priorityVector,[4,0,0,0,0]);assert.equal(oracle(Object.values(b),'cross').optimal.length,4);
 const possible=o.events.filter(e=>e.state==='in-some-optima');assert.ok(possible.length>1);
 const found=possible.flatMap(a=>possible.filter(b=>a.id!==b.id&&(a.mask&b.mask)).map(b=>[a.id,b.id]))[0];assert.ok(found);
 const q=d.query(found);assert.equal(q.jointCount,'0');assert.deepEqual(q.minimalConflict,found);
 const outside=o.events.find(x=>x.tier!==null&&x.scope!=='cross');assert.ok(outside);assert.equal(d.query([outside.id]).status,'withheld');
 const saved=d.overview();o.events[0].signs[0]='bad';assert.deepEqual(d.overview(),saved);assert.equal(d.query([found[0],found[0]]).status,'withheld');
});
test('explicit inactive Daeun is absent from the physical roster, unlike an unavailable active slot',()=>{
 let queries=0,cases=0;
 const fixtures=[['Ja','O','Chuk','Mi',undefined,'Ja','O','Mi'],['Sin','Ja','Jin','O',undefined,'Sa','Sin','Hae'],['Jin','Jin','O','O',undefined,'Yu','Hae','Hae']];
 let state=1779;for(let i=0;i<30;i++){const xs=[];for(let k=0;k<8;k++){state=(Math.imul(state,1664525)+1013904223)>>>0;xs.push(k===4?undefined:signs[state%12]);}fixtures.push(xs);}
 for(const xs of fixtures)for(const s of ['all','natal','period','cross']){
  const data=roster(...xs),model=prepare(data,s,{inactive:['daeun']}),actual=model.overview(),want=oracle(xs,s);
  if(s!=='natal')assert.deepEqual(actual.inactive,['daeun']);else assert.equal(actual.inactive,undefined);
  assert.deepEqual(actual.priorityVector,want.optimal[0].vector);assert.equal(actual.optimalAllocationCount,String(want.optimal.length));assert.ok(actual.events.every(e=>!e.positions.includes('daeun')));
  const eligible=actual.events.filter(e=>e.tier!==null&&(s==='all'||e.scope===s));
  for(const e of eligible){const count=want.optimal.filter(a=>a.ids.includes(e.id)).length;assert.equal(e.optimalAllocationCount,String(count));queries++;}
  for(let i=0;i<Math.min(5,eligible.length);i++)for(let j=i+1;j<Math.min(8,eligible.length);j++){
   const ids=[eligible[i].id,eligible[j].id],q=model.query(ids);assert.equal(q.jointCount,String(want.optimal.filter(x=>ids.every(id=>x.ids.includes(id))).length));queries++;
  }
  if(s!=='natal')assert.equal(prepare(data,s).reason,'incomplete-physical-roster');cases++;
 }
 const data=roster('Ja','O','Chuk','Mi',undefined,'Ja','O','Mi');
 for(const bad of [['seun'],['daeun','daeun'],'daeun',['year']])assert.equal(prepare(data,'all',{inactive:bad}).reason,'invalid-inactive-period-partition');
 assert.equal(prepare({...data,daeun:'Ja'},'all',{inactive:['daeun']}).reason,'invalid-inactive-period-partition');
 assert.equal(prepare({...data,wolun:undefined},'all',{inactive:['daeun']}).reason,'incomplete-physical-roster');
 assert.equal(cases,132);assert.ok(queries>1000);console.log({sevenSlotCases:cases,independentQueries:queries});
});
