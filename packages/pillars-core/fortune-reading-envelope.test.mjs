import test from 'node:test';import assert from 'node:assert/strict';
import {prepareFortuneReadingEnvelope as prepare} from './fortune-reading-envelope.mjs';
import {prepareFortuneAutomaticReading as automatic} from './fortune-automatic-reading.mjs';
const base={birthDate:'1991-10-13',birthTime:'00:10',zone:'Asia/Seoul',dayRule:'midnight'},edge={zone:base.zone,date:'2000-07-17',time:'18:26'},future={...edge,date:'2024-01-01',time:'12:00'},second={...edge,date:'2010-07-18',time:'04:00'},states=['supported','excluded','unresolved'],kinds=['all','partial','excluded','withheld','mixed-no-confirmed'],period=['checked','checked-absent','inactive','withheld'],and=(a,b)=>a===1||b===1?1:a===0&&b===0?0:2,dir=s=>s==='supports'?0:['opposes','neutral','inactive','checked-absent'].includes(s)?1:2,vec=(rs,ks=states)=>ks.map(k=>{const r=rs.find(x=>x.state===k);return r.measure??r.count;}),obj=(v,ks=states)=>ks.map(k=>v[k]),items=r=>r.levels.flatMap(l=>l.conditions);
const bytes=x=>Buffer.byteLength(JSON.stringify(x)),sortIds=a=>[...a].sort();
function decode(e,c){
 const rows=c.rows.map((x,i)=>({id:e.rowDomain[i][0],measure:e.rowDomain[i][1],state:states[x[0]],axes:Object.fromEntries(e.dictionary.axisOrder.map((a,j)=>[a,states[x[j+1]]])),reasons:e.dictionary.reasonBitOrder.filter((_,j)=>x.at(-1)&(1<<j))}));return rows;
}
test('compact issued envelope preserves every condition, actual row, axis and reason against full source reading',()=>{
 let cases=0,conditions=0,rowChecks=0,axisChecks=0,reasonChecks=0,emptyCases=0,compactBytes=0,fullBytes=0,minSavings=1,maxSavings=0;
 for(const b of [base,{...base,birthTime:''},{...base,birthDate:'1994-02-14',birthTime:'10:10'},{...base,birthDate:'1994-02-14',birthTime:''},{...base,birthDate:'1994-04-05',birthTime:'09:31'}])for(const o of [edge,future]){
  const opt={direction:'forward'},p=prepare(b,o,opt),a=automatic(b,o,opt),i=p.issue(),e=i.envelope(),r=a.readAll({locale:'en',detail:'witnesses'}),c=a.catalog(),full=items(r);
  assert.equal(i.status,'issued-fortune-reading-envelope');assert.equal(e.status,'checked-fortune-reading-envelope');assert.equal(e.totalMeasure,c.totalMeasure);assert.equal(e.candidateCount,c.candidateCount);assert.equal(e.complete,true);assert.equal(e.selectedBirthSecond,null);assert.equal(e.freeFormTextVerified,false);assert.equal(e.conditions.length,full.length);assert.deepEqual(e.conditionIds,full.map(x=>x.id));
  assert.deepEqual(e.periodCoverage,c.periodCoverage.map(p=>[p.level,p.slot,...obj(p.coverage,period)]));assert.deepEqual(e.conditionCounts,vec(r.conditionCounts,kinds));assert.deepEqual(e.axisConditionCounts,r.axisConditionCounts.map(x=>vec(x.counts,kinds)));assert.deepEqual(e.levels.map(l=>l.level),r.levels.map(l=>l.level));
  if(!full.length){assert.equal(e.rowDomainAvailable,false);assert.equal(e.rowDomain.length,0);emptyCases++;}else{const rs=full[0].witness.groups.flatMap(g=>g.references),begin=b.birthTime?Math.min(...rs.map(r=>Date.parse(r.interval.startUtc))):null;for(const [j,row] of e.rowDomain.entries()){const r=rs.find(x=>x.id===row[0]);assert.equal(row[1],r.measure);if(b.birthTime){assert.deepEqual(row.slice(2),[Date.parse(r.interval.startUtc)-begin,Date.parse(r.interval.endExclusiveUtc)-begin]);if(j)assert.equal(e.rowDomain[j-1][3],row[2]);}else{assert.equal(row.length,2);assert.equal(r.interval,null);}}}
  for(const [j,p] of c.natalPairs.entries()){const q=e.natalPairs[j];assert.equal(q.from,p.from);assert.equal(q.to,p.to);assert.equal(q.observed,p.observedMeasure);assert.deepEqual(q.refs.map(i=>e.rowDomainAvailable?e.rowDomain[i][0]:i),p.references);}
  for(const [j,x] of full.entries()){
   const q=e.conditions[j],w=x.witness;assert.equal(q.id,j);assert.equal(q.observed,x.discoveryMeasure);assert.deepEqual(q.coverage,vec(x.coverage));assert.deepEqual(q.axes,x.axisResults.map(a=>vec(a.coverage)));assert.deepEqual(sortIds(q.origins.map(i=>e.rowDomain[i][0])),sortIds(x.discoveryReferences.map(r=>r.id)));
   for(const row of decode(e,q)){
    const g=w.groups.find(g=>g.references.some(r=>r.id===row.id)),ref=g.references.find(r=>r.id===row.id);assert.equal(ref.measure,row.measure);assert.equal(g.state,row.state);assert.deepEqual(sortIds(g.reasons),sortIds(row.reasons));reasonChecks+=g.reasons.length;
    const baseState=and(and(states.indexOf(g.patternState),states.indexOf(g.reserveState)),states.indexOf(g.incomingState));for(const a of g.axes){assert.equal(row.axes[a.axis],states[and(baseState,dir(a.state))]);axisChecks++;}
    rowChecks++;
   }
   // Raw prose and physical stems cannot be fabricated by consumers of the
   // numeric envelope; the original canonical record is read back by ID.
   const read=i.readCondition({conditionId:x.id,locale:'en'});assert.equal(read.status,'checked-fortune-envelope-condition');assert.deepEqual(read.condition,x);conditions++;
  }
  for(const [j,l] of r.levels.entries()){assert.deepEqual(e.levels[j].ids.map(i=>e.conditionIds[i]),l.conditions.map(x=>x.id));assert.deepEqual(e.levels[j].counts,vec(l.conditionCounts,kinds));assert.deepEqual(e.levels[j].axes,l.axisConditionCounts.map(a=>vec(a.counts,kinds)));}
  const aBytes=bytes(a.readAll({locale:'en'})),eBytes=bytes(e);compactBytes+=eBytes;fullBytes+=aBytes;if(full.length){assert.ok(eBytes<aBytes*.5);const savings=1-eBytes/aBytes;minSavings=Math.min(minSavings,savings);maxSavings=Math.max(maxSavings,savings);}cases++;
 }
 assert.ok(conditions&&emptyCases&&rowChecks>0&&axisChecks>0&&reasonChecks>0);console.log(JSON.stringify({cases,conditions,rowChecks,axisChecks,reasonChecks,emptyCases,compactBytes,fullBytes,minSavings,maxSavings}));
});
test('second Daeun alternative compact intersection is exact and original typed witness is available in every locale',()=>{
 const opt={direction:'forward',levels:['daeun'],slots:['visible'],axes:['thermal']},p=prepare(base,second,opt),issued=p.issue(),e=issued.envelope(),r=automatic(base,second,opt).readAll({locale:'en',detail:'witnesses'});
 assert.equal(e.rowDomain.length,2);assert.deepEqual(e.rowDomain.map(r=>r.slice(1)),[[49008,0,49008],[10992,49008,60000]]);assert.equal(e.alternatives.length,2);
 for(const q of e.alternatives){const [a,b]=q.ids.map(i=>e.conditions[i]);assert.deepEqual([a.coverage[0],b.coverage[0]].sort((x,y)=>x-y),[10992,49008]);assert.deepEqual(q.joint,[0,60000,0]);assert.deepEqual(q.axes,[[0,60000,0]]);const ids=q.ids.map(i=>e.conditionIds[i]);const actual=issued.readAlternative({conditionIds:ids});assert.equal(actual.status,'checked-fortune-envelope-alternative');assert.deepEqual(actual.comparison,r.alternatives.flatMap(x=>x.comparisons).find(x=>JSON.stringify(x.conditionIds)===JSON.stringify(ids)));assert.deepEqual(issued.readAlternative({conditionIds:[...ids].reverse()}),actual);for(const locale of ['en','ko','ja'])for(const id of ids){const x=issued.readCondition({conditionId:id,locale});assert.equal(x.locale,locale);assert.equal(x.conditionId,id);assert.equal(x.condition.id,id);assert.equal(x.condition.groups.flatMap(g=>g.references).reduce((n,r)=>n+r.measure,0),60000);}}
 console.log(JSON.stringify({secondDaeunAlternativePairs:e.alternatives.length,independent:[10992,49008],joint:0,exactLocales:3}));
});
test('unknown/empty domain, explicit budget, forged IDs and mutable returned envelope cannot become trusted claims',()=>{
 const p=prepare({...base,birthTime:''},future,{direction:'forward',levels:['daeun'],slots:['visible'],axes:['mediation']}),i=p.issue(),e=i.envelope();assert.equal(e.complete,true);assert.equal(e.conditions.length,0);assert.equal(e.rowDomainAvailable,false);assert.equal(e.dictionary.natalPairRefType,'source-reference-id');assert.deepEqual(e.periodCoverage,[['daeun','visible',0,0,0,12]]);assert.ok(e.natalPairs.length&&e.natalPairs.every(p=>p.refs.length>0&&typeof p.refs[0]==='string'));
 const q=prepare(base,edge,{direction:'forward',slots:['visible']}),budget=q.issue({maxConditions:1});assert.equal(budget.status,'budget-required');assert.equal(budget.complete,false);assert.equal(budget.envelope,undefined);
 const s=q.issue(),good=s.envelope(),copy=s.envelope();copy.conditions[0].coverage[0]=60000;copy.conditionIds[0]='invented';copy.rowDomain[0][1]=1;assert.deepEqual(s.envelope(),good);assert.equal(s.readCondition({conditionId:'invented'}).status,'withheld');assert.equal(s.readCondition({conditionId:good.conditionIds[0],claim:'true'}).status,'withheld');assert.equal(s.readCondition({conditionId:good.conditionIds[0],locale:'zh'}).status,'withheld');assert.equal(s.readAlternative({conditionIds:[good.conditionIds[0],good.conditionIds[0]]}).status,'withheld');assert.equal(q.issue({text:'invented'}).status,'withheld');assert.equal(q.issue({maxConditions:-1}).status,'withheld');
 const u=prepare(base,edge,{direction:'forward',slots:['visible'],axes:['thermal','mediation']}).issue().envelope();assert.ok(u.conditions.some(c=>c.coverage[2]>0));assert.ok(u.conditions.some(c=>c.coverage[1]>0&&c.coverage[2]>0));assert.ok(u.conditions.some(c=>c.axes[0][0]>0&&c.axes[1][2]>0));
});

test('all-axis alternative envelope preserves independent and joint triples and reason bits for the same canonical row',()=>{
 const opt={direction:'forward',levels:['daeun'],slots:['visible'],axes:['thermal','moisture','structure']},p=prepare(base,second,opt),i=p.issue(),e=i.envelope(),r=automatic(base,second,opt).readAll({locale:'en',detail:'witnesses'});
 assert.equal(e.alternatives.length,2);let axes=0;
 for(const q of e.alternatives){const ids=q.ids.map(j=>e.conditionIds[j]),d=r.alternatives.flatMap(g=>g.comparisons).find(x=>JSON.stringify(x.conditionIds)===JSON.stringify(ids));assert.deepEqual(q.joint,obj(d.joint));assert.deepEqual(q.axes,d.axisComparisons.map(a=>obj(a.joint)));assert.ok(q.axes.every(x=>x[0]===0));axes+=q.axes.length;}
 assert.equal(axes,6);console.log(JSON.stringify({multiAxisAlternatives:e.alternatives.length,axisJointTriples:axes,allSameRowVerified:true}));
});
