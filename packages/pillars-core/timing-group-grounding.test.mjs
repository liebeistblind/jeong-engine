import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeTimingLayers} from './timing-analysis.mjs';
import {namingPhaseRelation} from './naming-review.mjs';
import {timingGroupGrounding,phaseDirection,routeContactScope,buildPhysicalBranchPairCatalog,branchContactContext} from './timing-group-grounding.mjs';
import {natalInteractionRulesFor} from './natal-interactions.mjs';
const b=(birthDate,birthTime,dayRule='midnight')=>({birthDate,birthTime,zone:'Asia/Seoul',dayRule});
const evalAt=(birth,date,time='12:00')=>timingGroupGrounding(analyzeTimingLayers(birth,{date,time},{direction:'forward'}));
test('same missing Jin supplied by two alternative levels leads to different visible stem relations, not merged witnesses',()=>{
 const birth=b('1994-01-07','00:10'),view=evalAt(birth,'2024-07-07'),g=view.groups.find(x=>x.id==='three-harmony'&&x.phase==='Water');
 assert.equal(g.patterns.length,1);const [a,c]=g.patterns[0].routes;
 assert.equal(a.status,'physical-membership-observed');assert.equal(c.status,a.status);
 assert.deepEqual(a.route,[{level:'daeun',sign:'Jin'},{level:'ilun',sign:'Sin'}]);
 assert.deepEqual(c.route,[{level:'seun',sign:'Jin'},{level:'ilun',sign:'Sin'}]);
 const aStem=a.visibleStems.find(x=>x.source==='daeun'),cStem=c.visibleStems.find(x=>x.source==='seun');
 assert.deepEqual([aStem.stem,aStem.relationToGroup],['Mu','restrains-group']);
 assert.deepEqual([cStem.stem,cStem.relationToGroup],['Gap','group-generates-stem']);
 assert.equal(aStem.contacts.find(x=>x.target==='daeun').hidden.find(x=>x.id==='daeun/branch/principal').kind,'exact-stem-root');
 assert.equal(cStem.contacts.find(x=>x.target==='seun').hidden.find(x=>x.id==='seun/branch/carryover').kind,'same-phase-root');
 assert.ok(!a.visibleStems.some(x=>x.source==='seun'));assert.ok(!c.visibleStems.some(x=>x.source==='daeun'));
 assert.ok(a.visibleStems.find(x=>x.source==='ilun').contacts.some(x=>x.target==='daeun'&&x.hidden.some(y=>y.stem==='Gye'&&y.kind==='same-phase-root')));
 assert.equal(g.transformation,'not-determined');assert.ok(!evalAt(birth,'2024-07-08').groups.some(x=>x.id===g.id&&x.phase===g.phase));
});
test('a candidate-dependent natal branch remains unconfirmed although a physical monthly source and known Year are observed',()=>{
 const v=evalAt(b('1994-03-18','','late-rat'),'2024-07-01');
 const g=v.groups.find(x=>x.id==='three-harmony'&&x.phase==='Fire');
 const x=g.patterns.flatMap(p=>p.routes).find(r=>r.route.length===1&&r.route[0].level==='wolun'&&r.sources.find(s=>s.sign==='In').status==='withheld');
 assert.equal(x.status,'physical-basis-withheld');assert.deepEqual(x.sources.find(s=>s.sign==='Sul').confirmedNatal,['year']);
 assert.ok(!x.visibleStems.some(w=>['day','hour','daeun'].includes(w.source)));assert.equal(x.visibleStems.filter(w=>w.source==='year').length,1);assert.deepEqual(v.unknownNatalPositions,['day','hour']);
});
test('a physically withheld birth Month does not become a nominal seasonal participant',()=>{
 const v=evalAt(b('1994-04-05','09:31'),'2024-07-01'),g=v.groups.find(x=>x.id==='seasonal-meeting'&&x.phase==='Wood');
 const x=g.patterns.flatMap(p=>p.routes).find(r=>r.route.some(o=>o.level==='ilun')&&r.sources.find(s=>s.sign==='Myo').status==='withheld');
 assert.equal(g.natalSeason.status,'withheld');assert.equal(g.currentSeason.status,'checked');assert.equal(x.status,'physical-basis-withheld');
 assert.ok(!x.visibleStems.some(w=>w.source==='month'));assert.deepEqual(x.visibleStems.map(w=>[w.source,w.stem,w.relationToGroup]),[['ilun','Byeong','group-generates-stem'],['seun','Gap','same-phase']]);assert.ok(v.unavailableLevels.includes('daeun'));
});
test('phase-direction classification agrees over the complete 25 phase combinations',()=>{
 const phases=['Wood','Fire','Earth','Metal','Water'],equiv={'same-phase':'same-phase','forward-generation':'generates-group','forward-restraint':'restrains-group','reverse-restraint':'group-restrains-stem','reverse-generation':'group-generates-stem'};
 for(const a of phases)for(const c of phases)assert.equal(phaseDirection(a,c),equiv[namingPhaseRelation(a,c)]);
});
test('60 synthetic observations preserve the exact route pattern and physically checked branch provenance',()=>{
 let n=0;
 for(let i=0;i<15;i++)for(const birth of [b('1994-01-07','00:10'),b('1994-04-05','09:31'),b('1994-03-18','','late-rat'),b('1994-02-04','16:10')]){
  const date=new Date(Date.UTC(2024,6,i+1)).toISOString().slice(0,10),timing=analyzeTimingLayers(birth,{date,time:'12:00'},{direction:'forward'}),g=timingGroupGrounding(timing);n++;
  for(const item of g.groups){
   const original=timing.longFlow.observedBranchRoutes.groups.find(x=>x.id===item.id&&x.signs.join('/')===item.signs.join('/'));
   assert.deepEqual(item.patterns.map(p=>({status:p.status,routes:p.routes.map(r=>r.route)})),original.patterns);
   for(const p of item.patterns)for(const r of p.routes){
    for(const s of r.sources)for(const n of s.confirmedNatal)assert.equal(timing.rootExposure.witnesses[n+'/branch'].branch,s.sign);
    for(const s of r.sources)for(const level of s.checkedPeriods)assert.equal(timing.balanceContext.at[level].pillar.split(' ')[1],s.sign);
    const sourceIds=new Set(r.sources.flatMap(s=>[...s.confirmedNatal,...s.checkedPeriods]));
    for(const w of r.visibleStems){assert.ok(sourceIds.has(w.source));for(const c of w.contacts)assert.ok(sourceIds.has(c.target));}
   }
  }
 }
 assert.equal(n,60);
});

test('a selected period source is distinguished from an equally signed outside alternative, and repeated rules stay in one pair',()=>{
 const g=evalAt(b('1994-01-07','00:10'),'2024-07-07').groups.find(x=>x.id==='three-harmony'&&x.phase==='Water');
 const [a,z]=g.patterns[0].routes;
 const pair=(r,x,y)=>r.branchContacts.rows.find(p=>p.pair.join('/')===x+'/'+y);
 assert.deepEqual(pair(a,'year','daeun'),{pair:['year','daeun'],signs:['Yu','Jin'],scope:'participant-and-outside-route',roles:[null,'storage'],rules:[{id:'six-harmony',category:'structural-relation'}]});
 assert.equal(pair(a,'year','seun'),undefined);assert.equal(pair(z,'year','daeun'),undefined);
 assert.deepEqual(pair(z,'year','seun').roles,[null,'storage']);
 assert.deepEqual(pair(a,'day','ilun').rules.map(r=>r.id),['six-harmony','six-break','punishment-pair']);
 assert.equal(a.branchContacts.rows.filter(p=>p.pair.join('/')==='day/ilun').length,1);
 assert.equal(pair(a,'year','hour').rules.find(r=>r.id==='gwimun').category,'symbolic-marker');
 assert.deepEqual(a.branchContacts.centerClashes,[]);
});
test('a Fire seasonal meeting retains simultaneous selected harmony, outside clash and punishment, and its actual center clash',()=>{
 const g=evalAt(b('1994-01-07','00:10'),'2024-07-06').groups.find(x=>x.id==='seasonal-meeting'&&x.phase==='Fire');
 const r=g.patterns[0].routes[0],pair=(a,z)=>r.branchContacts.rows.find(p=>p.pair.join('/')===a+'/'+z);
 assert.deepEqual(r.route,[{level:'wolun',sign:'O'},{level:'ilun',sign:'Mi'}]);
 assert.deepEqual(pair('month','ilun').rules.map(r=>r.id),['six-clash','punishment-pair']);
 assert.equal(pair('month','ilun').scope,'participant-and-outside-route');assert.deepEqual(pair('month','ilun').roles,[null,'turning']);
 assert.equal(pair('wolun','ilun').scope,'both-route-participants');assert.ok(pair('wolun','ilun').rules.some(r=>r.id==='six-harmony'));
 assert.deepEqual(r.branchContacts.centerClashes,[['hour','wolun']]);
 assert.equal(g.transformation,'not-determined');
});
test('withheld month, day and hour never become counterevidence; independently observed pairs remain available',()=>{
 for(const [birth,types] of [[b('1994-03-18','','late-rat'),['day','hour','daeun']],[b('1994-04-05','09:31'),['month','daeun']]]){
  const v=evalAt(birth,'2024-07-01');assert.ok(v.groups.length);
  for(const g of v.groups)for(const p of g.patterns)for(const r of p.routes){
   for(const id of types){assert.ok(r.branchContacts.withheldSources.includes(id));assert.ok(!r.branchContacts.rows.some(row=>row.pair.includes(id)));}
   if(r.branchContacts.rows.length)assert.equal(r.branchContacts.state,'observed');else assert.equal(r.branchContacts.state,'withheld');
  }
 }
});
test('all 28,672 finite position-selection masks and endpoint-known combinations enforce exact pair scope',()=>{
 let n=0;
 for(let mask=0;mask<256;mask++)for(let a=0;a<8;a++)for(let z=a+1;z<8;z++)for(const x of [false,true])for(const y of [false,true]){
  const selected=[a,z].filter(i=>mask&(1<<i));const expected=!x||!y?null:selected.length===2?'both-route-participants':selected.length===1?'participant-and-outside-route':null;
  assert.equal(routeContactScope(x,y,selected.includes(a),selected.includes(z)),expected);
  assert.equal(routeContactScope(y,x,selected.includes(z),selected.includes(a)),expected);n++;
 }
 assert.equal(n,28672);
});
test('60 actual synthetic readings independently enumerate exactly every observed pair with at least one checked route participant',()=>{
 const order=['year','month','day','hour','daeun','seun','wolun','ilun'];let cases=0,routes=0;
 for(let i=0;i<15;i++)for(const birth of [b('1994-01-07','00:10'),b('1994-04-05','09:31'),b('1994-03-18','','late-rat'),b('1994-02-04','16:10')]){
  const date=new Date(Date.UTC(2024,6,i+1)).toISOString().slice(0,10),t=analyzeTimingLayers(birth,{date,time:'12:00'},{direction:'forward'}),v=timingGroupGrounding(t);cases++;
  const natal=t.rootExposure.witnesses;
  const known=Object.fromEntries(order.map(x=>[x,natal[x+'/branch']?.branch??(t.balanceContext.at[x]?.pillar&&t.balanceContext.at[x].state!=='withheld'?t.balanceContext.at[x].pillar.split(' ')[1]:null)]));
  for(const g of v.groups)for(const p of g.patterns)for(const r of p.routes){
   routes++;const selected=new Set(r.sources.flatMap(x=>[...x.confirmedNatal,...x.checkedPeriods]));
   const expected=[];for(const a of selected)for(const z of order){if(a===z||!known[a]||!known[z])continue;const pair=[a,z].sort((x,y)=>order.indexOf(x)-order.indexOf(y));if(expected.some(x=>x.pair.join('/')===pair.join('/')))continue;
    const rules=natalInteractionRulesFor('branch',...pair.map(x=>known[x])).map(x=>({id:x.id,category:x.category}));if(rules.length)expected.push({pair,signs:pair.map(x=>known[x]),scope:pair.every(x=>selected.has(x))?'both-route-participants':'participant-and-outside-route',rules});
   }
   const sort=x=>x.sort((a,z)=>order.indexOf(a.pair[0])-order.indexOf(z.pair[0])||order.indexOf(a.pair[1])-order.indexOf(z.pair[1]));
   assert.deepEqual(sort(r.branchContacts.rows.map(({roles,...row})=>row)),sort(expected));
  }
 }
 assert.equal(cases,60);assert.ok(routes>=20);
});

test('shared physical catalog keeps separate route projections, including checked absence and withheld context',()=>{
 const order=['year','month','day','hour','daeun','seun','wolun','ilun'];
 const all=Object.fromEntries(order.map(id=>[id,{id,branch:'Ja'}]));
 const rule=natalInteractionRulesFor('branch','Sin','Ja','Jin').find(r=>r.id==='three-harmony');
 const sources=[{sign:'Sin',confirmedNatal:[],checkedPeriods:[]},{sign:'Ja',confirmedNatal:['year'],checkedPeriods:[]},{sign:'Jin',confirmedNatal:[],checkedPeriods:[]}];
 const selected=new Set(['year']);
 assert.equal(branchContactContext(buildPhysicalBranchPairCatalog(all),selected,sources,rule).state,'checked-absent');
 const masked={...all,hour:null};assert.equal(branchContactContext(buildPhysicalBranchPairCatalog(masked),selected,sources,rule).state,'withheld');
 const catalog=buildPhysicalBranchPairCatalog({...all,month:{id:'month',branch:'O'}});
 const a=branchContactContext(catalog,selected,sources,rule),z=branchContactContext(catalog,selected,sources,rule);assert.deepEqual(a,z);
 assert.ok(a.rows.length);a.rows[0].rules[0].id='modified';a.rows[0].pair[0]='modified';a.checkedSources.pop();
 assert.deepEqual(z,branchContactContext(catalog,selected,sources,rule));
});

test('an unchecked route view is explicit and does not infer a group from physical branches alone',()=>{const t=analyzeTimingLayers(b('1994-01-07','00:10'),{date:'2024-07-07',time:'12:00'},{direction:'forward'});const v=timingGroupGrounding({...t,longFlow:{...t.longFlow,observedBranchRoutes:{status:'withheld',groups:[]}}});assert.equal(v.status,'withheld');assert.deepEqual(v.groups,[]);});
