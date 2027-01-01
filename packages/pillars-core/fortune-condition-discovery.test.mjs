import test from 'node:test';import assert from 'node:assert/strict';
import {prepareFortuneConditionDiscovery as prepare} from './fortune-condition-discovery.mjs';
import {preparePatternContactReserve as natal} from './pattern-contact-reserve.mjs';
import {prepareFortuneGroundedExplanation as explain} from './fortune-grounded-explanation.mjs';
import {recordedMinuteDaeunObservationDomainFor,timingAt,hiddenStemsFor} from './index.mjs';
const levels=['daeun','seun','wolun','ilun'],slots=['visible','carryover','intermediate','principal'],base={birthDate:'1991-10-13',birthTime:'00:10',zone:'Asia/Seoul',dayRule:'midnight'},edge={zone:base.zone,date:'2000-07-17',time:'18:26'},future={...edge,date:'2024-01-01',time:'12:00'},stems='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' '),ph=s=>Math.floor(stems.indexOf(s)/2),relNames=['same-phase','generates','controls','controlled-by','generated-by'],profile='ordered-roots-base',states=['checked','checked-absent','inactive','withheld'];
function observe(birth,o){
 const v=natal(birth).overview(),t=timingAt({...o,dayRule:birth.dayRule,allowPartialSolarRange:true});
 if(birth.birthTime){const d=recordedMinuteDaeunObservationDomainFor(birth,t.observationUtc,{direction:'forward'});assert.equal(d.status,'checked-recorded-minute-daeun-observation-domain');return d.rows.map(r=>({id:r.id,signature:r.signature,measure:r.elapsedMs,natal:v.rows.find(x=>x.signature===r.signature),interval:{startUtc:r.startUtc,endExclusiveUtc:r.endExclusiveUtc},period:l=>l==='daeun'?{pillar:r.daeun.pillar,inactive:['before-birth','before-first'].includes(r.daeun.status)}:{pillar:t[l]?.pillar,inactive:false}}));}
 return v.rows.map(r=>({id:r.signature,signature:r.signature,measure:1,natal:r,interval:null,period:l=>({pillar:l==='daeun'?null:t[l]?.pillar,inactive:false})}));
}
function oracle(b,o,ls=levels,ss=slots){
 const rows=observe(b,o),c=new Map(),p=new Map(),pairs=new Map();
 for(const r of rows){
  for(const pair of r.natal.pairs.filter(x=>x.relation==='generation')){const k=pair.from+'/'+pair.to,prev=pairs.get(k)??{m:0,ids:[]};prev.m+=r.measure;prev.ids.push(r.id);pairs.set(k,prev);}
  for(const l of ls)for(const s of ss){
   const a=r.period(l),pill=a.pillar,stem=pill?(s==='visible'?pill.stem:hiddenStemsFor(pill.branch).find(h=>h.role===s)?.stem):null,coverage=!pill?(a.inactive?'inactive':'withheld'):stem?'checked':'checked-absent',k=l+'/'+s,z=p.get(k)??Object.fromEntries(states.map(x=>[x,0]));z[coverage]+=r.measure;p.set(k,z);
   if(coverage!=='checked')continue;
   for(const pair of r.natal.pairs.filter(x=>x.relation==='generation'))for(const m of ['source','target']){
    const anchor=r.natal.candidates.find(x=>x.category===(m==='source'?pair.from:pair.to)),rel=relNames[(ph(anchor.stem)-ph(stem)+5)%5],id=[pair.from,pair.to,m,l,s,rel].join('/'),v=c.get(id)??{m:0,refs:[]};v.m+=r.measure;v.refs.push({id:r.id,signature:r.signature,measure:r.measure,interval:r.interval,incomingStem:stem,incomingPillar:pill.pillar,anchorStem:anchor.stem,anchorSlot:anchor.slot,anchorTarget:anchor.targetId});c.set(id,v);
   }
  }
 }
 return {rows,c,p,pairs};
}
test('discover every observed physical relation without choosing a positive direction; no unknown decade is invented',()=>{
 let catalogs=0,conditions=0,refs=0,positions=0;const reasons=new Set();
 for(const birth of [base,{...base,birthDate:'1994-04-05',birthTime:'09:31'},{...base,birthTime:''},{...base,birthDate:'1994-04-05',birthTime:''}])for(const o of [edge,future]){
  const d=prepare(birth,o,{direction:'forward'});assert.equal(d.status,'prepared-fortune-condition-discovery',d.reason);const a=d.catalog(),b=oracle(birth,o);
  assert.equal(a.completeDiscovery,true);assert.equal(a.selectedBirthSecond,null);assert.equal(a.countsAreProbabilities,false);assert.equal(a.totalMeasure,b.rows.reduce((n,r)=>n+r.measure,0));assert.equal(a.conditions.length,b.c.size);assert.equal(a.periodCoverage.length,b.p.size);assert.equal(a.natalPairs.length,b.pairs.size);
  for(const row of a.periodCoverage){assert.deepEqual(row.coverage,b.p.get(row.level+'/'+row.slot));positions++;for(const [k,v] of Object.entries(row.coverage))if(v)reasons.add(k);}
  for(const row of a.natalPairs){const x=b.pairs.get(row.from+'/'+row.to);assert.equal(row.observedMeasure,x.m);assert.deepEqual(row.references,x.ids);}
  for(const x of a.conditions){const y=b.c.get(x.id);assert.ok(y);assert.equal(x.discoveryMeasure,y.m);assert.deepEqual(x.references,y.refs);assert.deepEqual(x.requirement.axes,['thermal','moisture','structure']);refs+=x.references.length;conditions++;}
  if(!birth.birthTime){assert.ok(a.periodCoverage.filter(p=>p.level==='daeun').every(x=>x.coverage.withheld===a.totalMeasure));assert.ok(a.conditions.every(x=>x.requirement.level!=='daeun'));}catalogs++;
 }
 assert.deepEqual([...reasons].sort(),[...states].sort());assert.ok(conditions>0);console.log(JSON.stringify({catalogs,conditions,physicalReferences:refs,positionCoverage:positions,allFourCoverageStates:true}));
});
test('each discovered condition is re-evaluated over all candidates in three languages, including contrary evidence',()=>{
 let reads=0,contrary=0,partial=0,confirmed=0,emptyCatalogs=0;const locales=['ko','en','ja'];
 for(const b of [base,{...base,birthTime:''},{...base,birthDate:'1994-04-05',birthTime:'09:31'},{...base,birthDate:'1994-02-14',birthTime:'10:10'}]){
  const o=b.birthTime?edge:future,opts={direction:'forward',levels:['daeun','seun','wolun','ilun'],slots:['visible'],axes:['thermal']},p=prepare(b,o,opts),a=p.catalog(),r=explain(b,o,{direction:'forward'});
  assert.equal(a.status,'checked-fortune-condition-catalog');if(!a.conditions.length){assert.equal(a.natalPairs.length,0);emptyCatalogs++;continue;}
  for(const x of a.conditions){
   const request={profile,requirements:[x.requirement]};
   for(const locale of locales){
    const expected=r.read(request,{locale}),result=p.read({conditionIds:[x.id],locale});assert.equal(result.status,'checked-fortune-grounded-explanation',x.id);const {discovery,...actual}=result;assert.deepEqual(actual,expected);assert.deepEqual(discovery.selected[0].references,x.references);assert.equal(discovery.allCandidatesEvaluated,true);
    const coverage=Object.fromEntries(actual.joint.coverage.map(v=>[v.state,v.measure]));
    assert.equal(Object.values(coverage).reduce((n,v)=>n+v,0),a.totalMeasure);assert.ok(coverage.supported<=x.discoveryMeasure);if(coverage.excluded===a.totalMeasure)contrary++;if(coverage.supported>0&&coverage.supported<a.totalMeasure)partial++;if(coverage.supported===a.totalMeasure)confirmed++;reads++;
   }
  }
 }
 assert.ok(contrary&&partial&&confirmed&&emptyCatalogs===1);console.log(JSON.stringify({localizedReads:reads,fullyExcluded:contrary,partiallySupported:partial,fullySupported:confirmed,emptyCatalogs}));
});
test('bounded discovery scopes, multiple compatible catalog selections and forged or mutated evidence are handled explicitly',()=>{
 const p=prepare(base,edge,{direction:'forward',levels:['daeun','ilun'],slots:['visible'],axes:['thermal']}),a=p.catalog(),x=a.conditions.find(c=>c.requirement.level==='daeun'),y=a.conditions.find(c=>c.requirement.level==='ilun');assert.ok(x&&y);
 const both=p.read({conditionIds:[x.id,y.id],locale:'ko'}),direct=explain(base,edge,{direction:'forward'}).read({profile,requirements:[x.requirement,y.requirement]},{locale:'ko'});assert.equal(both.status,'checked-fortune-grounded-explanation');const {discovery,...out}=both;assert.deepEqual(out,direct);assert.equal(discovery.selected.length,2);
 const baseline=structuredClone(a);a.conditions[0].requirement.relation='invented';a.conditions[0].references[0].incomingStem='invented';assert.deepEqual(p.catalog(),baseline);assert.equal(p.read({conditionIds:['unknown']}).status,'withheld');assert.equal(p.read({conditionIds:[x.id,x.id]}).status,'withheld');assert.equal(p.read({conditionIds:[x.id],extra:'fake'}).status,'withheld');
 assert.equal(prepare(base,edge,{slots:['visible','visible']}).status,'withheld');assert.equal(prepare(base,edge,{axes:['fake']}).status,'withheld');assert.equal(prepare(base,edge,{profile:'fake'}).status,'withheld');assert.equal(prepare(base,edge,{requireReserve:'ignore',externalRoots:true}).status,'withheld');for(const [key,value] of Object.entries({levels:'daeun',slots:'visible',axes:'thermal'}))for(const invalid of [Array(1),[value,,],[,value],[value,undefined]])assert.equal(prepare(base,edge,{[key]:invalid}).status,'withheld');for(const conditionIds of [Array(1),[x.id,,],[,x.id],[x.id,undefined]])assert.equal(p.read({conditionIds}).status,'withheld');
 const q=prepare(base,edge,{direction:'forward',slots:['visible'],axes:['thermal','moisture','structure']}),z=q.catalog(),ids=levels.map(l=>z.conditions.find(x=>x.requirement.level===l)?.id).filter(Boolean).slice(0,3);assert.equal(ids.length,3);const allowed=q.read({conditionIds:ids.slice(0,2),locale:'ja'});assert.equal(allowed.status,'checked-fortune-grounded-explanation');assert.deepEqual(allowed.conditions.map(c=>c.requirement.axes),[['thermal','moisture','structure'],['thermal','moisture','structure']]);const rejected=q.read({conditionIds:ids});assert.equal(rejected.status,'withheld');assert.equal(rejected.reason,'at-most-six-distinct-period-axis-observations');
});

test('an actual second-Daeun boundary discovers two different incoming stems and retains their mutually exclusive birth ranges',()=>{
 const o={date:'2010-07-18',time:'04:00',zone:base.zone},p=prepare(base,o,{direction:'forward',levels:['daeun'],slots:['visible'],axes:['thermal']}),a=p.catalog();
 const old=a.conditions.find(c=>c.requirement.match==='source'&&c.requirement.relation==='same-phase'),next=a.conditions.find(c=>c.requirement.match==='source'&&c.requirement.relation==='generated-by');
 assert.equal(old.discoveryMeasure,49008);assert.equal(next.discoveryMeasure,10992);assert.equal(old.references[0].incomingPillar,'Gi Hae');assert.equal(next.references[0].incomingPillar,'Gyeong Ja');assert.equal(old.references[0].interval.endExclusiveUtc,next.references[0].interval.startUtc);
 const v=p.read({conditionIds:[old.id,next.id],locale:'ko'});assert.equal(v.status,'checked-fortune-grounded-explanation');const count=x=>Object.fromEntries(x.map(y=>[y.state,y.measure]));assert.deepEqual(v.conditions.map(c=>count(c.coverage)),[{supported:49008,excluded:10992,unresolved:0},{supported:10992,excluded:49008,unresolved:0}]);assert.deepEqual(count(v.joint.coverage),{supported:0,excluded:60000,unresolved:0});assert.equal(v.joint.cause,'same-chart-different-period-slices');assert.equal(v.selectedBirthSecond,null);
 console.log(JSON.stringify({secondDaeun:{previous:49008,next:10992,joint:0,previousPillar:old.references[0].incomingPillar,nextPillar:next.references[0].incomingPillar}}));
});
