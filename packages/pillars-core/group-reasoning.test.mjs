import test from 'node:test';import assert from 'node:assert/strict';
import {analyzeTimingLayers} from './timing-analysis.mjs';
import {synthesizeRouteConditions} from './condition-synthesis.mjs';
import {timingGroupReasoning} from './group-reasoning.mjs';
const birth={birthDate:'1994-01-07',birthTime:'00:10',zone:'Asia/Seoul',dayRule:'midnight'};
const read=(date,b=birth)=>analyzeTimingLayers(b,{date,time:'12:00'},{direction:'forward'});
const group=(v,id,phase)=>v.groups.find(g=>g.id===id&&g.phase===phase);
test('actual Water harmony identifies one necessary source and two substitutes; exact physical contrast remains route-specific',()=>{
 const t=read('2024-07-07'),g=group(timingGroupReasoning(t,t.longFlow.groupGrounding),'three-harmony','Water');
 assert.deepEqual(g.requirements.requiredAcrossAllLevels,['ilun']);assert.equal(g.requirements.minimumCountAmongChecked,2);
 assert.deepEqual(g.requirements.suppliers,[{sign:'Sin',levels:['ilun']},{sign:'Jin',levels:['daeun','seun']}]);
 assert.deepEqual(g.patterns[0].routes.map(r=>r.routeKey),['daeun/Jin|ilun/Sin','seun/Jin|ilun/Sin']);
 for(const r of g.patterns[0].routes){assert.equal(r.contrast,'aligned-root-no-checked-center-clash');assert.equal(r.exactRoot,'observed');assert.equal(r.membership,'observed');}
 assert.deepEqual(g.patterns[0].routes[0].exactRootWitnesses,g.patterns[0].routes[1].exactRootWitnesses);
 assert.deepEqual(g.patterns[0].routes[0].visibleRelationSources.restraining,[['daeun','Mu']]);assert.deepEqual(g.patterns[0].routes[1].visibleRelationSources.output,[['seun','Gap']]);
});
test('actual Wood route retains exact Gap roots and center clash simultaneously',()=>{
 const t=read('2024-07-02',{...birth,birthDate:'1994-02-04',birthTime:'16:10'}),g=group(timingGroupReasoning(t,t.longFlow.groupGrounding),'seasonal-meeting','Wood'),r=g.patterns.flatMap(p=>p.routes).find(r=>r.routeKey==='seun/Jin|ilun/Myo');
 // Identify exact route by physical levels if the first sign differs.
 const exact=r??g.patterns.flatMap(p=>p.routes).find(r=>r.routeKey.startsWith('seun/')&&r.routeKey.includes('|ilun/'));
 assert.equal(exact.contrast,'aligned-root-and-center-clash');assert.deepEqual(exact.exactRootWitnesses,[['seun','month/hidden/principal'],['seun','ilun/branch/carryover']]);assert.deepEqual(exact.centerClashPairs,[['day','ilun']]);
});
test('unknown birth evidence never turns into a global required level or checked negative physical membership',()=>{
 const t=read('2024-07-01',{...birth,birthDate:'1994-03-18',birthTime:'',dayRule:'late-rat'}),g=group(timingGroupReasoning(t,t.longFlow.groupGrounding),'three-harmony','Fire');
 assert.equal(g.requirements.requiredAcrossAllLevels,null);assert.equal(g.requirements.requiredAmongChecked,null);
 const routes=g.patterns.flatMap(p=>p.routes),r=routes.find(r=>r.routeKey==='wolun/O');assert.equal(r.contrast,'membership-withheld');assert.equal(r.membership,'withheld');
 const observed=routes.find(r=>r.routeKey==='wolun/O|ilun/In');assert.equal(observed.membership,'observed');assert.equal(observed.centerClash,'withheld');
});
test('60 actual observations preserve exact route-level source references, no altered ground evidence, no added scores',()=>{
 const births=[birth,{...birth,birthDate:'1994-02-04',birthTime:'16:10'},{...birth,birthDate:'1994-03-18',birthTime:'',dayRule:'late-rat'},{...birth,birthDate:'1994-04-05',birthTime:'09:31'}];
 let cases=0,routes=0;
 for(const b of births)for(let i=1;i<=15;i++){
  const t=read('2024-07-'+String(i).padStart(2,'0'),b),original=t.longFlow.groupGrounding,before=JSON.stringify(original),v=timingGroupReasoning(t,original);cases++;
  assert.equal(JSON.stringify(original),before);assert.deepEqual(t.longFlow.groupReasoning,v);
  for(const [i,g] of v.groups.entries())for(const [j,p] of g.patterns.entries())for(const [k,r] of p.routes.entries()){
   const ref=original.groups[i].patterns[j].routes[k],expanded=synthesizeRouteConditions(original.groups[i],ref);routes++;
   assert.equal(r.contrast,expanded.contrast);assert.deepEqual(r.exactRootWitnesses,expanded.findings.find(x=>x.id==='aligned-physical-root').witnesses.map(x=>[x.visible,x.hidden]));
   assert.deepEqual(r.centerClashPairs,expanded.findings.find(x=>x.id==='center-clash').witnesses.map(x=>x.pair));assert.ok(!Object.hasOwn(r,'score'));assert.equal(r.transformation,'not-determined');
  }
 }
 assert.equal(cases,60);assert.ok(routes>20);
});

test('an unresolved solar-term Month can expose a possible Wood group without any confirmed natal member',()=>{
 const b={...birth,birthDate:'1994-04-05',birthTime:'09:31'};
 const t=read('2024-07-01',b),g=group(t.longFlow.groupReasoning,'seasonal-meeting','Wood');
 assert.equal(t.rootExposure.witnesses['month/branch'],undefined);
 assert.equal(g.requirements.status,'withheld');assert.deepEqual(g.requirements.unknownNatal,['month']);
 assert.deepEqual(g.requirements.suppliers,[{sign:'In',levels:['ilun']},{sign:'Myo',levels:[]},{sign:'Jin',levels:['seun']}]);
 assert.equal(g.requirements.requiredAcrossAllLevels,null);assert.equal(g.requirements.requiredAmongChecked,null);
 assert.deepEqual(g.requirements.missingDespiteAllChecked,['Myo']);
 assert.ok(g.patterns.flatMap(p=>p.routes).every(r=>r.membership==='withheld'));
 const follow=group(read('2024-07-10',b).longFlow.groupReasoning,'three-harmony','Wood');
 assert.equal(follow.requirements.status,'withheld');assert.ok(follow.requirements.uncheckedLevels.includes('daeun'));
 assert.deepEqual(follow.requirements.suppliers,[{sign:'Hae',levels:['ilun']},{sign:'Myo',levels:[]},{sign:'Mi',levels:['wolun']}]);
 assert.equal(follow.requirements.requiredAcrossAllLevels,null);
});
