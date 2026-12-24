import test from 'node:test';
import assert from 'node:assert/strict';
import {chart,natalBalanceRoutesFor,routeEvidenceState,NATAL_BALANCE_ROUTE_PROFILE} from './index.mjs';
const c=(birthDate,birthTime='',dayRule='midnight')=>chart({birthDate,birthTime,dayRule,zone:'Asia/Seoul'});
const r=(...args)=>natalBalanceRoutesFor(c(...args));
const byId=(x,id)=>x.routes.find(v=>v.id===id);
const witnesses=(x,ids)=>ids.map(id=>x.witnesses[id]);
test('conditional evidence derives from all feasible truth completions',()=>{
 const states=['confirmed','checked-absent','withheld'];
 for(let n of [2,3])for(let i=0;i<3**n;i++){
  const v=i.toString(3).padStart(n,'0').split('').map(x=>states[+x]);let possibilities=[true];
  for(const s of v)possibilities=possibilities.flatMap(p=>(s==='withheld'?[true,false]:[s==='confirmed']).map(x=>p&&x));
  const expect=possibilities.every(Boolean)?'confirmed':possibilities.every(x=>!x)?'checked-absent':'withheld';
  assert.equal(routeEvidenceState(v),expect);
 }
 assert.throws(()=>routeEvidenceState([]),TypeError);assert.throws(()=>routeEvidenceState(['unknown']),TypeError);
});
test('equal visible Five-Phase counts and support bounds preserve genuine Month versus Day roots',()=>{
 const feb=c('1994-02-17','10:10'),may=c('1994-05-28','10:10');
 assert.deepEqual(feb.summary.phases,may.summary.phases);
 const a=natalBalanceRoutesFor(feb),b=natalBalanceRoutesFor(may);
 assert.deepEqual(a.roots.map(w=>[a.witnesses[w.id].position,a.witnesses[w.id].stem]),[['month','Gap']]);
 assert.deepEqual(b.roots.map(w=>[b.witnesses[w.id].position,b.witnesses[w.id].stem]),[['day','Gap']]);
 assert.equal(a.support.bounds.minimum,b.support.bounds.minimum);assert.notDeepEqual(a.routes,b.routes);
});
test('similar support can retain two mechanisms in one chart but only one in another without selecting',()=>{
 const x=r('2000-08-11','00:10'),y=r('2000-09-02','00:10');
 for(const z of [x,y]){assert.equal(z.profile,NATAL_BALANCE_ROUTE_PROFILE);assert.equal(z.support.month.state,'supports');assert.equal(z.support.day.state,'supports');assert.equal(z.support.bounds.minimum,3);assert.ok(z.roots.length>=2);}
 assert.equal(byId(x,'resource-expression').state,'confirmed');assert.equal(byId(x,'wealth-resource').state,'confirmed');
 assert.equal(byId(y,'resource-expression').state,'confirmed');assert.equal(byId(y,'wealth-resource').state,'checked-absent');
 assert.equal(x.roles.output.visible.state,'checked-absent');assert.equal(x.roles.output.hidden.state,'confirmed');
 assert.equal(byId(x,'resource-expression').pairs.length,20);assert.equal(byId(x,'wealth-resource').pairs.length,8);assert.equal(byId(y,'wealth-resource').pairs.length,0);
 assert.ok(byId(x,'resource-expression').pairs.every(([,id])=>x.witnesses[id].axis==='branch'));
 assert.equal('selected' in x,false);assert.equal('score' in x,false);
});
test('day reference not counted as visible Peer; each actual hidden stem appears once in its roster',()=>{
 const x=r('2000-09-02','00:10');assert.equal(x.slots.length,7);
 assert.equal(x.slots.some(s=>s.position==='day'&&s.axis==='stem'),false);
 const ids=x.slots.flatMap(s=>s.witnessIds??[]),all=witnesses(x,ids);
 assert.equal(new Set(ids).size,ids.length);assert.equal(ids.length,Object.keys(x.witnesses).length);
 assert.equal(x.slots.filter(s=>s.axis==='branch').length,4);
 assert.ok(witnesses(x,x.roles.peer.hidden.witnessIds).every(w=>w.axis==='branch'));
 assert.deepEqual(x.roots.map(w=>w.id),x.roles.peer.hidden.witnessIds);
 assert.ok(all.every(w=>w.axis==='stem'?w.slot==='visible':['carryover','intermediate','principal'].includes(w.slot)));
});
test('known absence versus possible and withheld anchor are not confused',()=>{
 const known=r('1994-03-18','10:10'),unknown=r('1994-03-18'),unresolved=r('1994-03-18','','late-rat');
 assert.equal(known.roles.peer.hidden.state,'checked-absent');assert.equal(unknown.roles.peer.hidden.state,'withheld');
 assert.equal(unresolved.anchor,null);assert.ok(unresolved.routes.every(v=>v.state==='withheld'&&v.pairs.length===0));
 assert.ok(unresolved.slots.every(s=>s.state==='withheld'&&s.witnessIds===null));
});
test('minute-conditional calendar origins mask both visible and hidden nominal roles',()=>{
 const x=r('1994-04-05','09:31'),y=r('2024-02-04','17:26');
 assert.ok(x.slots.filter(s=>s.position==='month').every(s=>s.state==='withheld'&&s.witnessIds===null));
 assert.ok(y.slots.filter(s=>['year','month'].includes(s.position)).every(s=>s.state==='withheld'&&s.witnessIds===null));
 for(const z of [x,y])for(const v of z.routes)assert.ok(v.pairs.every(pair=>pair.every(id=>{const w=z.witnesses[id];return w&&!z.slots.some(s=>s.state==='withheld'&&w.position===s.position&&w.axis===s.axis)})));
});
test('60 actual birth-date charts cover every day stem and exact directed witnesses independently',()=>{
 const phases=['Wood','Fire','Earth','Metal','Water'],cells=new Set(),g=(a,b)=>(phases.indexOf(b)-phases.indexOf(a)+5)%5;
 for(let i=0;i<60;i++){
  const date=new Date(Date.UTC(2000,7,1+i)).toISOString().slice(0,10),z=r(date,'10:10');cells.add(z.anchor.stem);
  for(const route of z.routes){
   const left=z.roles[route.fromFamily].witnessIds,right=z.roles[route.toFamily].witnessIds;
   assert.deepEqual(route.pairs,left.flatMap(a=>right.map(b=>[a,b])));
   assert.equal(route.state,left.length&&right.length?'confirmed':'checked-absent');
   for(const [aa,bb] of route.pairs){const a=z.witnesses[aa],b=z.witnesses[bb];assert.equal(a.family,route.fromFamily);assert.equal(b.family,route.toFamily);
    if(route.via==='day'){assert.equal(g(a.phase,z.anchor.phase),1);assert.equal(g(z.anchor.phase,b.phase),1);}
    else assert.equal(g(a.phase,b.phase),route.relation==='generates'?1:2);
   }
  }
 }
 assert.equal(cells.size,10);
});
test('canonical physical witness ids retain actual stem, hidden role, and boundary uncertainty without duplicate data',()=>{
 for(const args of [['2000-08-11','00:10'],['1994-04-05','09:31'],['1994-03-18'],['1994-03-18','','late-rat']]){
  const x=r(...args),ids=x.slots.flatMap(s=>s.witnessIds??[]);
  assert.deepEqual(new Set(ids),new Set(Object.keys(x.witnesses)));
  for(const [family,role] of Object.entries(x.roles)){
   assert.deepEqual(role.witnessIds,ids.filter(id=>x.witnesses[id].family===family));
   assert.deepEqual(role.visible.witnessIds,role.witnessIds.filter(id=>x.witnesses[id].axis==='stem'));
   assert.deepEqual(role.hidden.witnessIds,role.witnessIds.filter(id=>x.witnesses[id].axis==='branch'));
  }
  for(const root of x.roots){const w=x.witnesses[root.id];assert.equal(w.family,'peer');assert.equal(w.axis,'branch');assert.equal(root.relation,w.stem===x.anchor.stem?'same-stem':'same-phase');}
  assert.equal(JSON.stringify(x).includes('observedPairs'),false);
 }
});
