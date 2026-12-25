import assert from 'node:assert/strict';
import test from 'node:test';
import {analyzeTimingLayers,comparePersonalTimingObservations} from './timing-analysis.mjs';
import {compareTimingBalanceContexts,timingRouteSourceScope,timingRouteGroupChange} from './timing-balance-routes.mjs';
const birth={birthDate:'2000-09-02',birthTime:'00:10',zone:'Asia/Seoul'};
const first={date:'2024-07-05',time:'12:00'},second={date:'2024-07-06',time:'12:00'},options={direction:'forward',order:1};
const route=(x,id)=>x.routes.find(r=>r.id===id);
const group=(r,a,b)=>r.sourcePairs.find(g=>g.fromSource===a&&g.toSource===b);
const change=(r,a,b)=>r.groups.find(g=>g.fromSource===a&&g.toSource===b);
const lookup=(x,id)=>x.natalBasis.witnesses[id]??x.at[id.split('/')[0]]?.witnesses?.[id];
test('observed wealth completes a checked natal absence while resource-expression has added witnesses',()=>{
 const x=analyzeTimingLayers(birth,first,options).balanceContext;
 const wealth=route(x,'wealth-resource'),expression=route(x,'resource-expression');
 assert.equal(wealth.natalState,'checked-absent');assert.equal(wealth.state,'confirmed');assert.equal(wealth.activation,'completes-checked-absence');
 assert.equal(expression.natalState,'confirmed');assert.equal(expression.activation,'additional-witnesses');
 assert.deepEqual(group(wealth,'daeun','natal').right,['year/stem/visible','month/branch/principal']);
 assert.deepEqual(group(wealth,'daeun','natal').left,['daeun/stem/visible']);
 assert.equal(group(wealth,'daeun','natal').scope,'natal-period');
 assert.equal(group(wealth,'wolun','wolun').scope,'one-period');
 assert.equal(group(wealth,'wolun','ilun').scope,'cross-period');
});
test('all pair source groups keep distinct physical families and exact generative or restraining relationships',()=>{
 const phases=['Wood','Fire','Earth','Metal','Water'],diff=(a,b)=>(phases.indexOf(b)-phases.indexOf(a)+5)%5;
 for(const d of [first,second]){
  const x=analyzeTimingLayers(birth,d,options).balanceContext;
  for(const r of x.routes){
   assert.equal(new Set(r.sourcePairs.map(p=>p.fromSource+'/'+p.toSource)).size,r.sourcePairs.length);
   for(const p of r.sourcePairs){
    assert.ok(p.fromSource!=='natal'||p.toSource!=='natal');
    for(const aa of p.left)for(const bb of p.right){
     const a=lookup(x,aa),b=lookup(x,bb);assert.equal(a.family,r.fromFamily);assert.equal(b.family,r.toFamily);
     if(r.via==='day'){assert.equal(diff(a.phase,x.natalBasis.anchor.phase),1);assert.equal(diff(x.natalBasis.anchor.phase,b.phase),1);}
     else assert.equal(diff(a.phase,b.phase),r.relation==='generates'?1:2);
    }
   }
  }
 }
});
test('only observed active Daeun contributes, never a chosen reference or an unresolved birth-minute decade',()=>{
 const b={birthDate:'2000-01-11',birthTime:'10:10',zone:'Asia/Seoul'};
 const r=analyzeTimingLayers(b,first,options);assert.equal(r.layers.daeun.pillar.pillar,'Mu In');assert.equal(r.balanceContext.at.daeun.pillar,'Gi Myo');
 const e=analyzeTimingLayers({birthDate:'1994-04-05',birthTime:'09:31',zone:'Asia/Seoul'},first,options).balanceContext;
 assert.equal(e.at.daeun.status,'birth-minute-conditional');assert.equal(e.at.daeun.witnesses,null);
 assert.ok(e.routes.every(r=>r.sourcePairs.every(p=>p.fromSource!=='daeun'&&p.toSource!=='daeun')));
 assert.ok(e.natalBasis.natalSlots.filter(s=>s.position==='month').every(s=>s.state==='withheld'&&s.witnessIds===null));
});
test('unknown natal hour preserves observed completion without declaring prior checked absence',()=>{
 const x=analyzeTimingLayers({...birth,birthTime:''},first).balanceContext,w=route(x,'wealth-resource');
 assert.equal(w.natalState,'withheld');assert.equal(w.state,'confirmed');assert.equal(w.activation,'observed-natal-unresolved');
 assert.ok(w.uncheckedSources.wealth.includes('natal'));assert.ok(w.uncheckedSources.wealth.includes('daeun'));
 assert.ok(x.natalBasis.natalSlots.filter(s=>s.position==='hour').every(s=>s.witnessIds===null));
 const z=analyzeTimingLayers({birthDate:'1994-03-18',birthTime:'',zone:'Asia/Seoul',dayRule:'late-rat'},first).balanceContext;
 assert.equal(z.natalBasis.anchor,null);assert.ok(z.routes.every(r=>r.state==='withheld'&&r.sourcePairs.length===0));
 assert.equal(z.at.ilun.status,'anchor-withheld');assert.ok(z.at.ilun.pillar);assert.equal(z.at.ilun.witnesses,null);
});
test('same family route retains exact longer-period evidence but changes actual daily witness',()=>{
 const r=comparePersonalTimingObservations(birth,first,second,options).balanceChanges;
 const x=route(r,'wealth-resource'),y=route(r,'resource-expression');
 assert.equal(change(x,'daeun','wolun').status,'retained-exact');assert.equal(change(x,'daeun','ilun').status,'retained-changed-witness');
 assert.equal(change(x,'ilun','natal').status,'retained-changed-witness');assert.equal(change(y,'natal','ilun').status,'appeared');
});
test('a missing active decade is not a checked endpoint ending',()=>{
 const on=analyzeTimingLayers(birth,first,options).balanceContext,off=analyzeTimingLayers(birth,second).balanceContext;
 const x=compareTimingBalanceContexts(on,off),g=change(route(x,'wealth-resource'),'daeun','natal');
 assert.equal(off.at.daeun.status,'not-selected');assert.equal(g.status,'withheld');assert.equal(g.after,null);
});
test('endpoint comparisons reject different actual natal witnesses',()=>{
 const a=analyzeTimingLayers(birth,first,options).balanceContext,b=analyzeTimingLayers({...birth,birthDate:'2000-08-11'},second,options).balanceContext;
 assert.equal(compareTimingBalanceContexts(a,b).status,'incompatible-natal-basis');
});
test('full named hidden roster is used once, not confused with the visible or principal trace',()=>{
 const r=analyzeTimingLayers(birth,first,options),x=r.balanceContext.at.wolun;
 assert.equal(x.pillar,r.layers.wolun.pillar.pillar);
 const ids=Object.keys(x.witnesses),w=Object.values(x.witnesses);
 assert.equal(ids.length,new Set(ids).size);assert.equal(w.filter(x=>x.axis==='stem').length,1);assert.equal(w.filter(x=>x.slot==='principal').length,1);
 assert.equal(w.find(x=>x.slot==='principal').stem,r.layers.wolun.roleTrace.principalStem);
 assert.ok(w.some(x=>x.slot==='carryover'));assert.ok(w.some(x=>x.slot==='intermediate'));
});

test('source and endpoint classification preserve missing observations and exclude natal-only pairs',()=>{
 const src=['natal','daeun','seun','wolun','ilun'];
 const exact=Object.fromEntries(src.map(a=>[a,Object.fromEntries(src.map(b=>[b,a==='natal'&&b==='natal'?null:a==='natal'||b==='natal'?'natal-period':a===b?'one-period':'cross-period']))]));
 for(const a of src)for(const b of src)assert.equal(timingRouteSourceScope(a,b),exact[a][b]);
 assert.equal(timingRouteSourceScope('reference','seun'),null);
 for(const a of [false,true])for(const b of [false,true])for(const known of [false,true])for(const same of [false,true]){
  const expected=!a&&!b?'no-observation':!known?'withheld':a&&b?same?'retained-exact':'retained-changed-witness':a?'ended':'appeared';
  assert.equal(timingRouteGroupChange(known,a,b,same),expected);
 }
});

test('equal endpoint witnesses do not establish continuous Ilun evidence over the interval',()=>{
 const start={date:'2024-07-06',time:'12:00'},middle={date:'2024-09-03',time:'12:00'},end={date:'2024-09-04',time:'12:00'};
 const a=analyzeTimingLayers(birth,start,options).balanceContext,b=analyzeTimingLayers(birth,middle,options).balanceContext,c=analyzeTimingLayers(birth,end,options).balanceContext;
 assert.deepEqual([a.at.ilun.pillar,b.at.ilun.pillar,c.at.ilun.pillar],['Sin Mi','Gyeong O','Sin Mi']);
 const g=x=>group(route(x,'resource-expression'),'natal','ilun');
 assert.ok(g(a));assert.equal(g(b),undefined);assert.deepEqual(g(a),g(c));
 const comparison=comparePersonalTimingObservations(birth,start,end,options).balanceChanges;
 assert.equal(change(route(comparison,'resource-expression'),'natal','ilun').status,'retained-exact');
});
