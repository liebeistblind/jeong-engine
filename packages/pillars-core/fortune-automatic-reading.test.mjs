import test from 'node:test';import assert from 'node:assert/strict';
import {prepareFortuneAutomaticReading as prepare} from './fortune-automatic-reading.mjs';
import {prepareFortuneConditionDiscovery as discover} from './fortune-condition-discovery.mjs';
const base={birthDate:'1991-10-13',birthTime:'00:10',zone:'Asia/Seoul',dayRule:'midnight'},edge={zone:base.zone,date:'2000-07-17',time:'18:26'},future={...edge,date:'2024-01-01',time:'12:00'},second={...edge,date:'2010-07-18',time:'04:00'},levels=['daeun','seun','wolun','ilun'],kinds=['all','partial','excluded','withheld','mixed-no-confirmed'],states=['supported','excluded','unresolved'],count=x=>Object.fromEntries(x.map(v=>[v.state,v.measure])),cs=x=>Object.fromEntries(x.map(v=>[v.state,v.count])),items=o=>o.levels.flatMap(l=>l.conditions);
function type(x,n){return x.supported===n?'all':x.supported>0?'partial':x.excluded===n?'excluded':x.unresolved===n?'withheld':'mixed-no-confirmed';}
test('automatic complete reading retains all discovered records, contrary evidence and uncertainty in three languages',()=>{
 let catalogs=0,results=0,checked=0,refs=0,empty=0,unknown=0,axisReads=0,axisPositiveJointExcluded=0;const stateSet=new Set(),axisStateSet=new Set();
 for(const b of [base,{...base,birthTime:''},{...base,birthDate:'1994-04-05',birthTime:'09:31'},{...base,birthDate:'1994-04-05',birthTime:''}])for(const o of [edge,future]){
  const opt={direction:'forward'},p=prepare(b,o,opt),src=discover(b,o,opt),catalog=src.catalog(),axisSources=Object.fromEntries(catalog.criteria.axes.map(axis=>[axis,discover(b,o,{...opt,axes:[axis]})]));assert.equal(p.status,'prepared-automatic-fortune-reading');assert.deepEqual(p.catalog(),catalog);catalogs++;
  for(const locale of ['ko','en','ja']){
   const v=p.readAll({locale}),all=items(v);assert.equal(v.status,'checked-automatic-fortune-reading');assert.equal(v.complete,true);assert.equal(v.remainingCount,0);assert.equal(v.evaluatedCount,catalog.conditions.length);assert.deepEqual(v.levels.map(x=>x.level),levels);assert.equal(v.crossConditionJointNotInferred,true);assert.equal(v.selectedBirthSecond,null);
   assert.deepEqual(all.map(x=>x.id),catalog.conditions.map(x=>x.id));const totals=Object.fromEntries(kinds.map(x=>[x,0])),axisTotals=Object.fromEntries(catalog.criteria.axes.map(a=>[a,Object.fromEntries(kinds.map(x=>[x,0]))])),noLatin=locale==='en'?/[가-힣ぁ-ゟ゠-ヿ]/u:/[a-zA-Z]{2,}/;
   for(const x of all){
    const raw=src.read({conditionIds:[x.id],locale}),y=raw.conditions[0],c=count(y.coverage);assert.equal(x.state,type(c,catalog.totalMeasure));assert.deepEqual(x.coverage,y.coverage);assert.deepEqual(x.discoveryReferences,catalog.conditions.find(z=>z.id===x.id).references);totals[x.state]++;stateSet.add(x.state);assert.equal(x.jointAxesRequired,true);assert.deepEqual(x.axisResults.map(a=>a.axis),catalog.criteria.axes);for(const a of x.axisResults){const v=axisSources[a.axis].read({conditionIds:[x.id],locale}),cov=count(v.conditions[0].coverage);assert.deepEqual(a.coverage,v.conditions[0].coverage);assert.equal(a.state,type(cov,catalog.totalMeasure));axisTotals[a.axis][a.state]++;axisStateSet.add(a.state);if(x.state==='excluded'&&cov.supported>0)axisPositiveJointExcluded++;assert.ok([a.title,a.label,...a.coverage.map(c=>c.text)].every(t=>!noLatin.test(t)));axisReads++;}
    assert.deepEqual(x.groups.map(g=>({state:g.state,measure:g.measure,references:g.references})),y.groups.map(g=>({state:g.state,measure:g.measure,references:g.references})));
    assert.equal(x.groups.flatMap(g=>g.references).reduce((a,r)=>a+r.measure,0),catalog.totalMeasure);assert.ok([x.title,x.label,...x.groups.flatMap(g=>[g.sourceText,g.anchorText,g.anchorRoleText,g.relationText,...g.reasonText])].filter(Boolean).every(t=>!noLatin.test(t)));
    checked++;refs+=x.groups.flatMap(g=>g.references).length;
   }
   assert.deepEqual(cs(v.conditionCounts),totals);assert.deepEqual(Object.fromEntries(v.axisConditionCounts.map(a=>[a.axis,cs(a.counts)])),axisTotals);assert.ok([v.headline,v.scope,v.unitText,...v.axisConditionCounts.flatMap(a=>[a.title,a.text]),...v.levels.flatMap(l=>[l.title,l.note,...l.axisConditionCounts.flatMap(a=>[a.title,a.text])])].filter(Boolean).every(t=>!noLatin.test(t)));
   for(const l of v.levels){assert.equal(l.evaluatedCount,l.discoveredCount);assert.equal(Object.values(cs(l.conditionCounts)).reduce((a,b)=>a+b,0),l.evaluatedCount);assert.deepEqual(l.scope,catalog.periodCoverage.filter(p=>p.level===l.level));}
   if(!catalog.conditions.length){assert.equal(all.length,0);empty++;}
   if(!b.birthTime){const l=v.levels.find(x=>x.level==='daeun');assert.equal(l.discoveredCount,0);assert.ok(l.note&&l.scope.every(x=>x.coverage.withheld===catalog.totalMeasure));unknown++;}results++;
  }
 }
 assert.ok(checked&&empty&&unknown&&stateSet.has('excluded')&&axisPositiveJointExcluded>0&&axisStateSet.has('all')&&axisStateSet.has('partial')&&axisStateSet.has('excluded'));console.log(JSON.stringify({catalogs,localizedCompleteReadings:results,conditionReads:checked,sourceReferences:refs,emptyReadings:empty,unknownDaeunReadings:unknown,states:[...stateSet].sort(),axisReads,axisPositiveJointExcluded,axisStates:[...axisStateSet].sort()}));
});
test('automatic same-anchor relation alternatives retain exact joint contradiction across the second Daeun transition',()=>{
 const opt={direction:'forward',levels:['daeun'],slots:['visible'],axes:['thermal']},p=prepare(base,second,opt),d=discover(base,second,opt),r=p.readAll({locale:'ko',detail:'witnesses'});assert.equal(r.status,'checked-automatic-fortune-reading');assert.equal(r.discoveredCount,4);assert.equal(r.alternatives.length,2);
 let verified=0;
 for(const g of r.alternatives)for(const c of g.comparisons){const direct=d.read({conditionIds:c.conditionIds,locale:'ko'});assert.equal(direct.status,'checked-fortune-grounded-explanation');assert.deepEqual(c.joint,count(direct.joint.coverage));assert.deepEqual(c.independent,direct.conditions.map(x=>count(x.coverage)));assert.equal(c.confirmedMutualExclusion,true);assert.deepEqual(c.joint,{supported:0,excluded:60000,unresolved:0});assert.deepEqual(c.independent.map(x=>x.supported).sort((a,b)=>a-b),[10992,49008]);assert.equal(c.rows.length,2);assert.deepEqual(c.axisComparisons,[{axis:'thermal',joint:c.joint,independent:c.independent}]);assert.ok(c.rows.every(x=>x.axes.thermal===x.state));verified++;}
 assert.equal(verified,2);assert.equal(items(r).every(i=>i.witness&&i.coverage===i.coverage),true);console.log(JSON.stringify({secondDaeunAlternativePairs:verified,independent:[10992,49008],jointSupported:0}));
});
test('bounded reads are never reported as a complete catalog, and every batch matches corresponding complete rows',()=>{
 const opt={direction:'forward',slots:['visible'],axes:['thermal']},p=prepare(base,edge,opt),all=p.readAll({locale:'ja'}),n=all.discoveredCount;assert.ok(n>3);
 const limited=p.readAll({maxConditions:3});assert.equal(limited.status,'budget-required');assert.equal(limited.discoveredCount,n);assert.equal(limited.complete,false);assert.equal(limited.levels,undefined);
 const chunks=[];for(let start=0;start<n;){const v=p.readBatch({start,count:3,locale:'ja'});assert.equal(v.status,'checked-partial-automatic-fortune-reading');assert.equal(v.complete,false);assert.equal(v.discoveredCount,n);assert.equal(v.alternativesScope,'evaluated-conditions-only');assert.equal(v.batch.remainingAfter,n-v.batch.endExclusive);chunks.push(...items(v));if(v.batch.nextStart===null)break;assert.ok(v.batch.nextStart>start);start=v.batch.nextStart;}
 assert.deepEqual(chunks,items(all));assert.equal(p.readBatch({start:n+1,count:1}).status,'withheld');assert.equal(p.readBatch({count:65}).status,'withheld');assert.equal(p.readAll({locale:'zh'}).status,'withheld');
 const x=p.readAll({locale:'en'}),before=structuredClone(x);x.levels[0].conditions[0].coverage[0].measure=0;x.levels[0].scope[0].coverage.checked=0;assert.deepEqual(p.readAll({locale:'en'}),before);
 const rich=p.readAll({locale:'en',detail:'witnesses'});assert.deepEqual(items(rich).map(({witness,...r})=>r),items(before));assert.ok(items(rich).every(x=>x.witness&&Array.isArray(x.witness.groups)));
 console.log(JSON.stringify({boundedCatalog:n,assembledItems:chunks.length,fullReadBudgetRejected:true}));
});

test('unresolved mediation is never converted into absence or an all-negative interpretation',()=>{
 const opt={direction:'forward',slots:['visible'],axes:['thermal','mediation']},p=prepare(base,edge,opt),t=discover(base,edge,{...opt,axes:['thermal']}),m=discover(base,edge,{...opt,axes:['mediation']});
 let reads=0;for(const locale of ['ko','en','ja']){
  const r=p.readAll({locale});assert.equal(r.complete,true);assert.deepEqual(cs(r.conditionCounts),{all:0,partial:0,excluded:2,withheld:4,'mixed-no-confirmed':2});
  for(const x of items(r)){const thermal=t.read({conditionIds:[x.id],locale}),mediation=m.read({conditionIds:[x.id],locale});assert.deepEqual(x.axisResults[0].coverage,thermal.conditions[0].coverage);assert.deepEqual(x.axisResults[1].coverage,mediation.conditions[0].coverage);assert.ok(x.axisResults[1].coverage.some(c=>c.state==='unresolved'&&c.measure>0));reads++;}
 }
 const u=prepare({...base,birthTime:''},future,{...opt,axes:['mediation']}).readAll({locale:'ja'});assert.equal(u.complete,true);assert.deepEqual(cs(u.conditionCounts),{all:0,partial:0,excluded:0,withheld:6,'mixed-no-confirmed':0});assert.equal(u.levels[0].discoveredCount,0);
 console.log(JSON.stringify({unresolvedAxisReads:reads,knownCombinedExcluded:2,knownCombinedWithheld:4,knownCombinedMixed:2,unknownMediationWithheld:6}));
});
