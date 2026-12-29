import test from 'node:test';import assert from 'node:assert/strict';
import {summarizeRecordedMinutePairCoverage as sum} from './recorded-minute-pair-coverage.mjs';
import {prepareRecordedMinuteRelationshipBranch as prepare,readRecordedMinuteRelationshipPair as read} from './recorded-minute-relationship-branch.mjs';
import {prepareRelationshipBranchAllocation as old} from './relationship-branch-allocation.mjs';
import {natalRecordedMinuteDomainFor} from './index.mjs';
import {preparePhysicalBranchAllocation} from './physical-branch-allocation.mjs';
const states=['supported','excluded','unresolved'],signatures=['Gap Ja|Eul Chuk|Byeong In|Jeong Myo','Mu Jin|Gi Sa|Gyeong O|Sin Mi'],epoch=Date.UTC(2020,0,1),iso=t=>new Date(t).toISOString();
function fake(offset,parts){let p=epoch+offset;return {status:'checked-recorded-minute-domain',elapsedMs:60000,selectedBirthSecond:null,countsAreProbabilities:false,startUtc:iso(p),endExclusiveUtc:iso(p+60000),rows:parts.map(([i,d])=>{const lo=p;p+=d;return {signature:signatures[i],startUtc:iso(lo),endExclusiveUtc:iso(p),elapsedMs:d};})};}
const a=fake(0,[[0,10000],[1,20000],[0,30000]]),b=fake(86400000,[[1,40000],[0,20000]]);
test('all pair cells and independent minute axes preserve exact projections, repeats, and unknowns',()=>{
 let checks=0;
 const A=[0,1,1,0,0,0],B=[1,1,1,1,0,0];
 for(let n=0;n<81;n++){
  let v=n;const cells=[];for(let i=0;i<2;i++)for(let j=0;j<2;j++){cells.push({a:signatures[i],b:signatures[j],state:states[v%3]});v=Math.floor(v/3);}
  const x=sum(a,b,cells);assert.equal(x.status,'checked-recorded-minute-pair-coverage');assert.equal(x.pairCount,4);assert.equal(x.rectangles.length,6);
  const find=(i,j)=>cells.find(c=>c.a===signatures[i]&&c.b===signatures[j]).state;
  for(const [axis,indices,rows] of [['A',A,x.conditionedA],['B',B,x.conditionedB]]){
   for(const r of rows){const fixed=signatures.indexOf(r.fixedCounterpartSignature),seq=indices.map(i=>axis==='A'?find(i,fixed):find(fixed,i));let previous=null,current=0;const totals={supported:0,excluded:0,unresolved:0},longest={...totals};
    for(const s of seq){totals[s]+=10000;current=s===previous?current+10000:10000;longest[s]=Math.max(longest[s],current);previous=s;}assert.deepEqual(r.totals,totals);assert.deepEqual(r.longest,longest);checks++;
   }
  }
  for(const x0 of A)for(const y0 of B)assert.equal(x.rectangles.find(z=>z.a.signature===signatures[x0]&&z.b.signature===signatures[y0]).state,find(x0,y0));
  assert.equal(x.countsAreProbabilities,false);assert.equal(x.selectedBirthSecondA,null);assert.equal(x.selectedBirthSecondB,null);assert.equal(x.temperatureAltered,false);
 }
 assert.equal(checks,324);console.log({allStates:81,conditionedIndependentChecks:checks,gridComparisons:81*36});
});
test('invalid, copied missing pair domain, duplicate cells, time holes and unsupported state are withheld',()=>{
 const cells=signatures.flatMap(a=>signatures.map(b=>({a,b,state:'supported'})));
 for(const invalid of [cells.slice(1),[...cells,cells[0]],[{...cells[0],state:'not-a-state'},...cells.slice(1)]])assert.equal(sum(a,b,invalid).status,'withheld');
 const hole=structuredClone(a);hole.rows[1].startUtc=iso(epoch+10001);assert.equal(sum(hole,b,cells).status,'withheld');
 assert.equal(sum({...a,selectedBirthSecond:0},b,cells).status,'withheld');
});
const birthA={birthDate:'1994-04-05',birthTime:'09:31',zone:'Asia/Seoul',dayRule:'midnight'},birthB={...birthA,birthLongitude:127.24583333333334};
test('real two and three-chart split minutes compare actual shared-pair branch allocation without guessing either second',()=>{
 const a=natalRecordedMinuteDomainFor(birthA),b=natalRecordedMinuteDomainFor(birthB);assert.equal(a.rows.length,2);assert.equal(b.rows.length,3);
 assert.equal(old(birthA,birthB).status,'withheld');const p=prepare(birthA,birthB);assert.equal(p.status,'prepared-recorded-minute-relationship-branch');assert.equal(p.pairCount,6);
 const catalog=p.catalog('cross'),f=catalog.families.filter(x=>x.optimalPairs>0&&x.optimalPairs<6);assert.ok(f.length);
 const q=f.slice(0,8).map(x=>({kind:'family-positions',id:x.id})),positions=['year','month','day','hour'],slots=['A','B'].flatMap(z=>positions.map(k=>z+'-'+k));let exact=0,canonical=0;
 for(const x of q){
  const r=p.query([x],'cross');assert.equal(r.status,'checked-recorded-minute-relationship-branch');assert.ok(r.joint>0&&r.joint<6);assert.equal(r.coverage.pairCount,6);assert.equal(r.allocation.status,'conditional-same-pair-branch-allocation');assert.equal(r.allocation.candidatePairs,6);assert.equal(r.allocation.joint,r.joint);
  for(const aa of a.rows)for(const bb of b.rows){
   const roster=Object.fromEntries(slots.map(s=>{const [owner,k]=s.split('-');return [s,(owner==='A'?aa:bb).pillars[k].branch];}));
   const m=preparePhysicalBranchAllocation(roster,'cross',{positions:slots,groups:['A','B']});assert.equal(m.status,'prepared-physical-branch-priority-hypothesis');
   const event=m.overview().events.find(e=>e.rule+'/'+e.positions.join('/')===x.id&&e.scope==='cross'&&e.tier!==null);
   const state=event&&m.query([event.id]).jointCount!=='0'?'supported':'excluded';
   const rect=r.coverage.rectangles.find(z=>z.a.signature===aa.signature&&z.b.signature===bb.signature);assert.equal(rect.state,state);assert.equal(rect.a.elapsedMs,aa.elapsedMs);assert.equal(rect.b.elapsedMs,bb.elapsedMs);exact++;
   const witness=read(r,{a:aa.signature,b:bb.signature,state});assert.equal(witness.status,'checked-recorded-minute-relationship-pair');assert.equal(witness.rectangles[0].state,state);assert.equal(read(r,{a:aa.signature,b:bb.signature,state:state==='supported'?'excluded':'supported'}).status,'withheld');assert.equal(read(structuredClone(r),{a:aa.signature,b:bb.signature,state}).status,'withheld');canonical++;
  }
 }
 const mirror=prepare(birthB,birthA);assert.equal(mirror.status,'prepared-recorded-minute-relationship-branch');
 const mirrorQuestions=q.slice(0,2).map(x=>{const [rule,...ps]=x.id.split('/');const swapped=ps.map(s=>(s[0]==='A'?'B':'A')+s.slice(1)).sort((a,b)=>slots.indexOf(a)-slots.indexOf(b));return {kind:x.kind,id:[rule,...swapped].join('/')};});
 const joint=p.query(q.slice(0,2),'cross'),reflected=mirror.query(mirrorQuestions,'cross');assert.equal(reflected.status,'checked-recorded-minute-relationship-branch');
 assert.equal(reflected.joint,joint.joint);assert.deepEqual(reflected.individual.map(x=>x.count),joint.individual.map(x=>x.count));
 for(const [x,y] of [[joint.coverage,reflected.coverage],...joint.individualCoverage.map((x,i)=>[x.coverage,reflected.individualCoverage[i].coverage])]){
  assert.deepEqual(x.conditionedA,y.conditionedB);assert.deepEqual(x.conditionedB,y.conditionedA);
  for(const r of x.rectangles)assert.deepEqual(y.rectangles.find(q=>q.a.signature===r.b.signature&&q.b.signature===r.a.signature&&q.a.startUtc===r.b.startUtc&&q.b.startUtc===r.a.startUtc),{a:r.b,b:r.a,state:r.state});
 }assert.equal(joint.status,'checked-recorded-minute-relationship-branch');
 assert.equal(joint.joint,0);assert.deepEqual(joint.minimalConflict,[1,2]);assert.ok(joint.individual.every(x=>x.count>0));
 for(const [i,item] of joint.individualCoverage.entries())assert.deepEqual(item.coverage,p.query([q[i]],'cross').coverage);
 assert.equal(joint.coverage.pairCounts.supported,joint.joint);assert.equal(joint.coverage.pairCounts.supported+joint.coverage.pairCounts.excluded,6);
 assert.ok(joint.coverage.conditionedA.every(z=>Object.values(z.totals).reduce((x,y)=>x+y,0)===60000));
 assert.ok(joint.coverage.conditionedB.every(z=>Object.values(z.totals).reduce((x,y)=>x+y,0)===60000));
 const canonicalRect=structuredClone(joint.coverage.rectangles[0]);joint.coverage.rectangles[0].state='supported';joint.coverage.rectangles[0].a.signature='forged';
 const kept=read(joint,{a:canonicalRect.a.signature,b:canonicalRect.b.signature,state:canonicalRect.state});assert.equal(kept.status,'checked-recorded-minute-relationship-pair');assert.deepEqual(kept.rectangles[0],canonicalRect);
 joint.coverage.rectangles[0]=canonicalRect;

 console.log(JSON.stringify({realPairs:6,conditionalFamilies:f.length,exact,canonical,pairJoint:joint.joint,individualPairCounts:joint.individual.map(x=>x.count),individualConditionedA:joint.individualCoverage.map(x=>x.coverage.conditionedA.map(z=>z.totals)),conditionedA:joint.coverage.conditionedA.map(x=>x.totals),conditionedB:joint.coverage.conditionedB.map(x=>x.totals),mirrorRectanglesAndProjections:true}));
});
test('both entered minutes must be resolved, default boundary withholding and unknown birth time remain',()=>{
 assert.equal(prepare({...birthA,birthTime:''},birthB).status,'withheld');
 assert.equal(prepare({birthDate:'2024-11-03',birthTime:'01:30',zone:'America/New_York'},birthB).status,'withheld');
 assert.equal(prepare({birthDate:'2024-03-10',birthTime:'02:30',zone:'America/New_York'},birthB).status,'withheld');
 assert.equal(old(birthA,birthB).status,'withheld');
});
test('when only one entered minute splits, the stable counterpart remains one exact whole chart',()=>{
 const stable={...birthA,birthDate:'1994-04-06',birthTime:'10:10'};
 const d=natalRecordedMinuteDomainFor(stable);assert.equal(d.status,'checked-recorded-minute-domain');assert.equal(d.rows.length,1);
 assert.equal(old(stable,birthB).status,'withheld');
 const m=prepare(stable,birthB);assert.equal(m.status,'prepared-recorded-minute-relationship-branch');assert.equal(m.candidateCountA,1);assert.equal(m.candidateCountB,3);assert.equal(m.pairCount,3);
 const c=m.catalog('cross').families.find(x=>x.optimalPairs>0);assert.ok(c);
 const q=m.query([{kind:'family-positions',id:c.id}],'cross');assert.equal(q.status,'checked-recorded-minute-relationship-branch');
 assert.ok(q.coverage.conditionedA.every(x=>x.totals.supported===60000||x.totals.excluded===60000));
 assert.equal(q.coverage.conditionedB.length,1);
 const stableOnly=prepare(stable,{...stable,birthDate:'1998-03-18'});assert.equal(stableOnly.pairCount,1);
});
