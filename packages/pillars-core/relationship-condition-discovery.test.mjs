import test from 'node:test';import assert from 'node:assert/strict';
import {prepareRelationshipConditionDiscovery as prepare} from './relationship-condition-discovery.mjs';
import {preparePatternContactReserve as natal} from './pattern-contact-reserve.mjs';
import {preparePatternRelationshipDirection as analyze,readPatternRelationshipDirectionSummary as summary} from './pattern-relationship-direction.mjs';
import {hiddenStemsFor} from './index.mjs';
const base={zone:'Asia/Seoul',dayRule:'midnight'},A={...base,birthDate:'1991-10-13',birthTime:'00:10'},B={...base,birthDate:'1994-04-05',birthTime:'09:31'},C={...base,birthDate:'1994-02-14',birthTime:'10:10'},sides=['A','B'],positions=['year','month','day','hour'],slots=['visible','carryover','intermediate','principal'],coverage=['checked','checked-absent'],states=['supported','excluded','unresolved'],stems='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' '),ph=s=>Math.floor(stems.indexOf(s)/2),rel=['same-phase','generates','controls','controlled-by','generated-by'],profile='ordered-roots-base',key=(a,b)=>JSON.stringify([a,b]),other=s=>s==='A'?'B':'A',measure=x=>x.reduce((a,b)=>a+b.elapsedMs,0);
function oracle(a,b){
 const known=!!a.birthTime&&!!b.birthTime,v={A:natal(a).overview().rows,B:natal(b).overview().rows},rows=v.A.flatMap(A=>v.B.map(B=>({A,B,id:key(A.signature,B.signature),area:known?measure(A.intervals)*measure(B.intervals):null}))),cat=new Map(),fields=new Map(),natalPairs=new Map();
 const mk=ks=>({counts:Object.fromEntries(ks.map(k=>[k,0])),areaMs2:known?Object.fromEntries(ks.map(k=>[k,0])):null});
 for(const r of rows)for(const recipient of sides){
  const owner=other(recipient),p=r[recipient],q=r[owner],pairs=p.pairs.filter(x=>x.relation==='generation');
  for(const pair of pairs){const k=[recipient,pair.from,pair.to].join('/'),x=natalPairs.get(k)??{count:0,area:known?0:null,refs:[]};x.count++;if(known)x.area+=r.area;x.refs.push(r.id);natalPairs.set(k,x);}
  for(const [i,position] of positions.entries())for(const slot of slots){
   const [s,br]=q.signature.split('|')[i].split(' '),stem=slot==='visible'?s:hiddenStemsFor(br).find(h=>h.role===slot)?.stem,co=stem?'checked':'checked-absent',fk=[recipient,position,slot].join('/'),f=fields.get(fk)??mk(coverage);
   f.counts[co]++;if(known)f.areaMs2[co]+=r.area;fields.set(fk,f);if(!stem)continue;
   const witness=owner+'/'+position+'/'+(slot==='visible'?'stem':'hidden/'+slot);
   for(const pair of pairs)for(const match of ['source','target']){
    const anchor=p.candidates.find(c=>c.category===(match==='source'?pair.from:pair.to)),relation=rel[(ph(anchor.stem)-ph(stem)+5)%5],id=[recipient,pair.from,pair.to,match,position,slot,relation].join('/'),x=cat.get(id)??{count:0,area:known?0:null,refs:[]};x.count++;if(known)x.area+=r.area;
    x.refs.push({pairId:r.id,a:r.A.signature,b:r.B.signature,areaMs2:r.area,recipient,owner,position,slot,incomingStem:stem,physicalWitness:witness,anchorStem:anchor.stem,anchorSlot:anchor.slot,anchorTarget:anchor.targetId});cat.set(id,x);
   }
  }
 }
 return {rows,cat,fields,natalPairs,known};
}
test('automatic two-way source discovery matches independent stem/hidden-role oracle over exact and unknown pair domains',()=>{
 const samples=[[A,B],[B,A],[{...A,birthTime:''},B],[A,{...B,birthTime:''}],[{...A,birthTime:''},{...C,birthTime:''}],[C,A]];
 let catalogs=0,conditions=0,pairs=0,refs=0,fields=0,known=0,unknown=0;
 for(const [a,b] of samples){
  const p=prepare(a,b),actual=p.catalog(),e=oracle(a,b);assert.equal(p.status,'prepared-relationship-condition-discovery',p.reason);assert.equal(actual.status,'checked-relationship-condition-catalog');assert.equal(actual.pairCount,e.rows.length);assert.equal(actual.conditions.length,e.cat.size);assert.equal(actual.fieldCoverage.length,e.fields.size);assert.equal(actual.natalPairs.length,e.natalPairs.size);assert.equal(actual.selectedBirthSecondA,null);assert.equal(actual.selectedBirthSecondB,null);assert.equal(actual.completeDiscovery,true);assert.equal(actual.countsAreProbabilities,false);
  assert.equal(actual.totalAreaMs2,e.known?3600000000:null);assert.deepEqual(actual.pairDomain.map(r=>[r.id,r.areaMs2]),e.rows.map(r=>[r.id,r.area]));for(const r of actual.pairDomain){assert.deepEqual(r.intervalsA,e.rows.find(x=>x.id===r.id).A.intervals);assert.deepEqual(r.intervalsB,e.rows.find(x=>x.id===r.id).B.intervals);}
  for(const x of actual.fieldCoverage){assert.deepEqual({counts:x.counts,areaMs2:x.areaMs2},e.fields.get([x.recipient,x.position,x.slot].join('/')));assert.equal(x.owner,other(x.recipient));fields++;}
  for(const x of actual.natalPairs){const y=e.natalPairs.get([x.recipient,x.from,x.to].join('/'));assert.equal(x.observedPairs,y.count);assert.equal(x.observedAreaMs2,y.area);assert.deepEqual(x.references,y.refs);}
  for(const x of actual.conditions){const y=e.cat.get(x.id);assert.ok(y);assert.equal(x.discoveredPairs,y.count);assert.equal(x.discoveredAreaMs2,y.area);assert.deepEqual(x.references,y.refs);assert.ok(x.references.every(r=>r.owner!==r.recipient&&r.physicalWitness.startsWith(r.owner+'/')));assert.deepEqual(x.requirement.axes,['thermal','moisture','structure']);conditions++;refs+=x.references.length;}
  if(e.known)known++;else unknown++;pairs+=actual.pairCount;catalogs++;
 }
 assert.ok(conditions&&refs&&known&&unknown);console.log(JSON.stringify({catalogs,conditions,physicalReferences:refs,pairDomains:pairs,fieldCoverageChecks:fields,bothKnownCatalogs:known,mixedOrUnknownCatalogs:unknown}));
});
test('read every discovered scoped condition over all same pairs, preserving independent counts and exact two-minute area only when known',()=>{
 let conditions=0,pairRows=0,supported=0,excluded=0,unresolved=0,areas=0;const samples=[[A,B],[{...A,birthTime:''},B],[A,{...B,birthTime:''}],[C,A]];
 for(const [a,b] of samples)for(const axes of [['thermal'],['structure'],['thermal','structure'],['mediation']]){
  const opt={positions:['month','hour'],slots:['visible','principal'],axes},p=prepare(a,b,opt),catalog=p.catalog(),direct=analyze(a,b);assert.ok(catalog.conditions.length);
  for(const x of catalog.conditions){
   const req={profile,requirements:[x.requirement]},raw=summary(direct.query(req),req),v=p.read({conditionIds:[x.id]});assert.equal(v.status,'checked-discovered-relationship-conditions',x.id);assert.deepEqual(v.source,raw);assert.deepEqual(v.joint.counts,raw.joint);assert.deepEqual(v.individual[0].counts,raw.individual[0].counts);assert.deepEqual(v.discovery[0].references,x.references);assert.equal(v.allPairsEvaluated,true);assert.equal(v.temperatureAltered,false);assert.ok(v.joint.counts.supported<=x.discoveredPairs);
   if(catalog.totalAreaMs2!==null){const expected=Object.fromEntries(states.map(s=>[s,raw.rows.filter(r=>r.state===s).reduce((n,r)=>n+measure(r.intervalsA)*measure(r.intervalsB),0)]));assert.deepEqual(v.joint.areaMs2,expected);assert.equal(Object.values(expected).reduce((a,b)=>a+b,0),3600000000);areas++;}
   else{assert.equal(v.joint.areaMs2,null);assert.equal(v.source.minuteCoverage,null);}
   supported+=v.joint.counts.supported;excluded+=v.joint.counts.excluded;unresolved+=v.joint.counts.unresolved;pairRows+=raw.rows.length;conditions++;
  }
 }
 assert.ok(supported&&excluded&&unresolved&&areas);console.log(JSON.stringify({conditionReads:conditions,pairRows,supported,excluded,unresolved,knownAreaChecks:areas}));
});
test('known month split preserves source ownership and both direction mirrors; raw inputs and forged IDs cannot replace issued catalog',()=>{
 const opt={recipients:['A'],positions:['month'],slots:['visible'],axes:['structure']},p=prepare(A,B,opt),c=p.catalog(),x=c.conditions.find(x=>x.requirement.match==='source'&&x.requirement.relation==='generates'&&x.requirement.from==='eating-god'&&x.requirement.to==='direct-wealth'),y=c.conditions.find(x=>x.requirement.match==='source'&&x.requirement.relation==='same-phase'&&x.requirement.from==='eating-god'&&x.requirement.to==='direct-wealth');assert.ok(x&&y);
 assert.equal(x.discoveredPairs,1);assert.equal(x.discoveredAreaMs2,60000*51806);assert.equal(y.discoveredAreaMs2,60000*8194);assert.equal(x.references[0].incomingStem,'Jeong');assert.equal(y.references[0].incomingStem,'Mu');assert.ok(x.references.every(r=>r.physicalWitness==='B/month/stem'));
 const r=p.read({conditionIds:[x.id]}),both=p.read({conditionIds:[x.id,y.id]});assert.deepEqual(r.joint.counts,{supported:1,excluded:1,unresolved:0});assert.deepEqual(r.joint.areaMs2,{supported:3108360000,excluded:491640000,unresolved:0});assert.deepEqual(both.joint.areaMs2,{supported:0,excluded:3600000000,unresolved:0});
 const m=prepare(B,A,{...opt,recipients:['B']}),mx=m.catalog().conditions.find(z=>z.id==='B'+x.id.slice(1));assert.ok(mx);assert.equal(mx.discoveredAreaMs2,x.discoveredAreaMs2);assert.equal(mx.references[0].physicalWitness,'A/month/stem');assert.deepEqual(m.read({conditionIds:[mx.id]}).joint,r.joint);
 const baseline=p.catalog();c.conditions[0].references[0].incomingStem='invented';c.conditions[0].requirement.position='fake';assert.deepEqual(p.catalog(),baseline);assert.equal(p.read({conditionIds:['fake']}).status,'withheld');assert.equal(p.read({conditionIds:[x.id,x.id]}).status,'withheld');assert.equal(p.read({conditionIds:[x.id],extra:1}).status,'withheld');assert.equal(prepare(A,B,{recipients:['A','A']}).status,'withheld');assert.equal(prepare(A,B,{requireReserve:'ignore',externalRoots:true}).status,'withheld');for(const [key,value] of Object.entries({recipients:'A',positions:'month',slots:'visible',axes:'structure'}))for(const invalid of [Array(1),[value,,],[,value],[value,undefined]])assert.equal(prepare(A,B,{[key]:invalid}).status,'withheld');for(const conditionIds of [Array(1),[x.id,,],[,x.id],[x.id,undefined]])assert.equal(p.read({conditionIds}).status,'withheld');
 const q=prepare(A,B,{positions:['month','year','day'],slots:['visible'],axes:['thermal','moisture','structure']}),z=q.catalog(),ids=['month','year','day'].map(pos=>z.conditions.find(c=>c.requirement.position===pos)?.id).filter(Boolean);assert.equal(ids.length,3);assert.equal(q.read({conditionIds:ids}).reason,'at-most-six-distinct-other-owner-axis-observations');
 console.log(JSON.stringify({monthSplit:[51806,8194],knownPairArea:[3108360000,491640000],jointArea:both.joint.areaMs2,mirror:true}));
});

test('both recipients can jointly be evaluated on the exact same pair without changing profile or fabricating a probability',()=>{
 const opt={positions:['month','hour'],slots:['visible'],axes:['thermal'],profile:'principal-emphasis'},p=prepare(A,C,opt),c=p.catalog();const a=c.conditions.find(x=>x.requirement.recipient==='A'),b=c.conditions.find(x=>x.requirement.recipient==='B');assert.ok(a&&b);
 const v=p.read({conditionIds:[a.id,b.id]}),q={profile:opt.profile,requirements:[a.requirement,b.requirement]},d=analyze(A,C),raw=summary(d.query(q),q);assert.equal(v.status,'checked-discovered-relationship-conditions');assert.deepEqual(v.source,raw);assert.equal(v.profile,opt.profile);assert.equal(v.pairCount,1);assert.equal(v.countsAreProbabilities,false);assert.equal(v.temperatureAltered,false);assert.ok(v.source.rows.every(r=>r.parts[0].owner==='B'&&r.parts[1].owner==='A'));assert.equal(Object.values(v.joint.areaMs2).reduce((a,b)=>a+b,0),3600000000);
 const noB=prepare(A,B,opt).catalog();assert.ok(noB.conditions.some(x=>x.requirement.recipient==='A'));assert.ok(noB.conditions.every(x=>x.requirement.recipient==='A'));assert.ok(noB.fieldCoverage.some(x=>x.recipient==='B'));console.log(JSON.stringify({bidirectionalJointPairs:v.pairCount,sharedProfile:opt.profile,joint:v.joint.counts,emptyRecipientPathPreserved:true}));
});
