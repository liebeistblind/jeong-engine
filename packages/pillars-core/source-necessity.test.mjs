import test from 'node:test';import assert from 'node:assert/strict';
import {sourceNecessity as summarize,timingGroupSourceNecessity} from './source-necessity.mjs';
import {analyzeTimingLayers} from './timing-analysis.mjs';
const levels=['daeun','seun','wolun','ilun'],pos=['year','month','day','hour'];
const wood=['Hae','Myo','Mi'],natal={year:'Hae',month:'Myo',day:'In',hour:'Jin'};
const which=(r)=>r.minimalRoutes.map(a=>a.map(x=>x.level));
test('both substitute sources alone are sufficient, neither is necessary; existing natal meeting is independent',()=>{
 const available={daeun:'Mi',seun:'Sa',wolun:'O',ilun:'Mi'},withBoth=summarize(wood,natal,available);
 assert.equal(withBoth.status,'timing-completion');assert.deepEqual(which(withBoth),[['daeun'],['ilun']]);assert.deepEqual(withBoth.individuallySufficientAmongChecked,['daeun','ilun']);assert.deepEqual(withBoth.requiredAcrossAllLevels,[]);
 const masks=[{}, {daeun:'Mi'},{ilun:'Mi'},{daeun:'Mi',ilun:'Mi'}];
 assert.deepEqual(masks.map(q=>which(summarize(wood,natal,{...q,seun:'Sa',wolun:'O'}))),[[],[['daeun']],[['ilun']],[['daeun'],['ilun']]]);
 assert.equal(summarize(['In','Myo','Jin'],natal,available).status,'already-natal');assert.deepEqual(which(summarize(['In','Myo','Jin'],natal,available)),[[]]);
});
test('actual two missing branches require a jointly sufficient pair, including one required Ilun and substitute Daeun or Seun',()=>{
 const t=analyzeTimingLayers({birthDate:'1994-01-07',birthTime:'00:10',zone:'Asia/Seoul',dayRule:'midnight'},{date:'2024-07-07',time:'12:00'},{direction:'forward'});
 const g=timingGroupSourceNecessity(t).groups.find(x=>x.id==='three-harmony'&&x.phase==='Water');
 assert.deepEqual(which(g),[['daeun','ilun'],['seun','ilun']]);assert.deepEqual(g.requiredAmongChecked,['ilun']);assert.deepEqual(g.requiredAcrossAllLevels,['ilun']);assert.deepEqual(g.individuallySufficientAmongChecked,[]);assert.equal(g.minimumCountAmongChecked,2);
});
test('unknown natal branch or unavailable timing period never becomes global necessary evidence',()=>{
 const unknown=summarize(wood,{...natal,hour:null},{daeun:'Mi',seun:'Sa',wolun:'O',ilun:'Mi'});
 assert.equal(unknown.status,'observed-with-unresolved-natal-completion');assert.equal(unknown.requiredAmongChecked,null);assert.equal(unknown.requiredAcrossAllLevels,null);assert.equal(unknown.individuallySufficientAmongChecked,null);
 const one=summarize(wood,natal,{daeun:'Mi',seun:'Sa',wolun:'O',ilun:null});assert.deepEqual(one.requiredAmongChecked,['daeun']);assert.equal(one.requiredAcrossAllLevels,null);
 assert.equal(summarize(wood,{year:'Ja',month:'Chuk',day:'In',hour:null},{daeun:'Sa',seun:'O',wolun:'Yu',ilun:null}).status,'bounded-absent');
 const already=summarize(wood,{year:'Hae',month:'Myo',day:'Mi',hour:null},{});assert.equal(already.status,'already-natal');assert.deepEqual(already.requiredAcrossAllLevels,[]);assert.deepEqual(already.requiredAmongChecked,[]);
});
test('all 16 known-source masks over actual branch supplies agree with minimal sufficiency, not pooled witnesses',()=>{
 const all={daeun:'Mi',seun:'Hae',wolun:'O',ilun:'Mi'},cases=[natal,{year:'Myo',month:'Myo',day:'In',hour:'Jin'}];let checks=0;
 for(const chart of cases)for(let mask=0;mask<16;mask++){
  const selected=Object.fromEntries(levels.filter((_,i)=>(mask>>i)&1).map(l=>[l,all[l]]));
  const view=summarize(wood,chart,{...all});
  const truth=wood.every(s=>[...Object.values(chart),...Object.values(selected)].includes(s));
  const hasRoute=view.minimalRoutes.some(route=>route.every(x=>selected[x.level]===x.sign));
  assert.equal(hasRoute,truth);checks++;
 }
 assert.equal(checks,32);
});
test('48 known and unknown actual chart observations match confirmed physical timing routes whenever certificate is complete',()=>{
 const birthdays=[{birthDate:'1994-01-07',birthTime:'00:10',zone:'Asia/Seoul',dayRule:'midnight'},{birthDate:'1994-03-18',birthTime:'',zone:'Asia/Seoul',dayRule:'late-rat'},{birthDate:'1994-04-05',birthTime:'09:31',zone:'Asia/Seoul',dayRule:'midnight'}];
 let n=0,known=0;
 for(const b of birthdays)for(let day=1;day<=16;day++){
  const t=analyzeTimingLayers(b,{date:'2024-07-'+String(day).padStart(2,'0'),time:'12:00'},{direction:'forward'}),v=timingGroupSourceNecessity(t);n++;
  for(const g of v.groups){
   if(g.unknownNatal.length&&g.status!=='already-natal')assert.equal(g.requiredAcrossAllLevels,null);
   if(g.status!=='timing-completion')continue;
   const other=t.longFlow.groupGrounding.groups.find(x=>x.id===g.id&&x.phase===g.phase);assert.ok(other);
   const found=other.patterns.filter(p=>p.status==='observed-routes').flatMap(p=>p.routes).filter(r=>r.status==='physical-membership-observed').map(r=>r.route.map(x=>x.level).join('/'));
   assert.deepEqual(new Set(which(g).map(r=>r.join('/'))),new Set(found));known++;
  }
 }
 assert.equal(n,48);assert.ok(known>0);
});
