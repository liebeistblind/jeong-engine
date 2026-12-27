import assert from 'node:assert/strict';import test from 'node:test';
import {chart,natalClimateVectorFor,natalRootExposureFor,climateSignMembership,natalClimateSupportFor,natalClimateSupportPossibilitiesFor} from './index.mjs';
import {climateSupportEvidence,removalEffect,hypotheticalAdditionEffect} from './natal-climate-support.mjs';
const distance=(T,M)=>Math.abs(T)+Math.abs(M);
const view=r=>climateSupportEvidence(natalClimateVectorFor(r),natalRootExposureFor(r),r.natalInteractions?.events??r.confirmedNatalInteractions?.events,climateSignMembership);
test('unit removal and hypothetical addition preserve per-axis tradeoffs, not just distance',()=>{
 let n=0;for(let T=-10;T<=10;T++)for(let M=-10;M<=10;M++)for(let t=-1;t<=1;t++)for(let m=-1;m<=1;m++){
  const a=removalEffect({T,M},{T:t,M:m}),b=hypotheticalAdditionEffect({T,M},{T:t,M:m});
  assert.equal(a.netDistanceReduction,distance(T-t,M-m)-distance(T,M));
  assert.equal(b.netDistanceReduction,distance(T,M)-distance(T+t,M+m));
  if(a.thermalDistanceReduction*a.moistureDistanceReduction<0)assert.equal(a.kind,'mixed');
  if(b.thermalDistanceReduction*b.moistureDistanceReduction<0)assert.equal(b.kind,'mixed');n++;
 } assert.equal(n,3969);
});
test('actual chart witnesses, no hidden double count, direct contact scope and exact root source',()=>{
 let n=0,tempered=0,mixed=0,contacted=0;
 for(let y=1988;y<2025;y+=4)for(let m=1;m<=12;m++)for(const birthTime of ['10:10','18:10']){
  const r=chart({birthDate:`${y}-${String(m).padStart(2,'0')}-18`,birthTime,zone:'Asia/Seoul'}),root=natalRootExposureFor(r),v=natalClimateVectorFor(r),e=view(r);
  assert.equal(e.visibleStems.length,4);const visibleIds=new Set(e.visibleStems.map(x=>x.witness));assert.equal(visibleIds.size,4);
  for(const s of e.visibleStems){
   const w=root.witnesses[s.witness];assert.equal(w.stem,s.stem);
   const c=v.contributions.find(w=>w.id===s.witness).vector;
   assert.equal(s.existingEffect.netDistanceReduction,distance(v.result.T-c.T,v.result.M-c.M)-v.result.distance);
   if(s.existingEffect.kind==='moderates')tempered++;if(s.existingEffect.kind==='mixed')mixed++;
   for(const x of s.rootSlots){const w2=root.witnesses[x.witness];assert.equal(x.kind==='exact-stem-root'?w.stem===w2.stem:w.element===w2.element,true);}
   for(const id of s.directContacts){const event=e.contacts.find(x=>x.id===id);assert.ok(event.positions.includes(s.witness));assert.equal(event.status,'detected-only');contacted++;}
   for(const id of s.rootContacts){const event=e.contacts.find(x=>x.id===id);assert.ok(s.rootSlots.some(x=>event.positions.includes(x.branchWitness)));assert.equal(event.status,'detected-only');}
   assert.equal(s.efficacy,'not-established');
  }
  for(const h of e.hiddenStems){assert.equal(h.actualVectorContribution,null);assert.ok(h.matchingExposures.every(id=>visibleIds.has(id)&&root.witnesses[id].stem===h.stem));}
  n++;
 }
 console.log({actualCharts:n,tempered,mixed,contacted});assert.equal(n,240);assert.ok(tempered>0&&mixed>0&&contacted>0);
});
test('birth-time/term uncertainty withholds counterfactual scoring and filters nominal contacts',()=>{
 for(const input of [{birthDate:'1994-03-18'},{birthDate:'1994-04-05',birthTime:'09:31'},{birthDate:'2024-02-04',birthTime:'17:26'}]){
  const r=chart({...input,zone:'Asia/Seoul'}),v=natalClimateVectorFor(r),e=view(r);assert.equal(e.vectorStatus,'withheld');assert.equal(v.result,null);
  assert.ok(e.visibleStems.every(x=>x.existingEffect===null));assert.ok(e.hiddenStems.every(x=>x.unitHypothesis===null));
  const checked=new Set(v.contributions.filter(x=>x.status==='checked').map(x=>x.id));
  assert.ok(e.contacts.every(x=>x.positions.every(id=>checked.has(id))));
 }
});
test('same joint climate vector and visible stem can retain different exact rooting and contact evidence',()=>{
 const b={birthDate:'1990-03-18',zone:'Asia/Seoul'};
 const a=chart({...b,birthTime:'02:10'}),c=chart({...b,birthTime:'18:10'});
 assert.deepEqual(natalClimateVectorFor(a).result,natalClimateVectorFor(c).result);
 const x=view(a).visibleStems.find(s=>s.witness==='year/stem'),y=view(c).visibleStems.find(s=>s.witness==='year/stem');
 assert.equal(x.stem,'Gyeong');assert.equal(y.stem,'Gyeong');assert.deepEqual(x.existingEffect,y.existingEffect);
 assert.equal(x.rootSlots.filter(r=>r.kind==='exact-stem-root').length,0);
 assert.deepEqual(y.rootSlots.filter(r=>r.kind==='exact-stem-root').map(r=>r.witness),['hour/hidden/carryover']);
 assert.ok(x.rootContacts.every(id=>id.includes('six-harm')));assert.ok(y.rootContacts.some(id=>id.includes('six-clash')));
 assert.equal(x.efficacy,'not-established');assert.equal(y.efficacy,'not-established');
});

test('public shared API preserves exact candidate scope and does not rerank missing input',()=>{
 const birth={birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul'},reading=chart(birth);
 const full=natalClimateSupportFor(reading);assert.deepEqual(full.support,view(reading));assert.equal(full.sensitivity.stems.length,4);
 assert.ok(full.sensitivity.stems.some(x=>x.suppression!==null));assert.ok(full.remainingSupport.length>0);
 const known=natalClimateSupportPossibilitiesFor(birth);assert.equal(known.mode,'recorded-minute');assert.equal(known.candidates,null);assert.deepEqual(known.baseline,full);
 const r=natalClimateSupportPossibilitiesFor({birthDate:'1994-04-05',zone:'Asia/Seoul',dayRule:'late-rat'});
 assert.equal(r.baseline.vector.result,null);assert.equal(r.candidates.length,14);assert.equal(r.byVector.length,8);
 assert.ok(r.candidates.every(c=>c.sensitivity.stems.length===4&&c.vector.distance===Math.abs(c.vector.T)+Math.abs(c.vector.M)));
});
