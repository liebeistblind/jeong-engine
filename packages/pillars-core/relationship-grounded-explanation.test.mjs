import test from 'node:test';import assert from 'node:assert/strict';
import {prepareRelationshipGroundedExplanation as prepare} from './relationship-grounded-explanation.mjs';
import {prepareRelationshipConditionDiscovery as discover} from './relationship-condition-discovery.mjs';
const base={zone:'Asia/Seoul',dayRule:'midnight'},A={...base,birthDate:'1991-10-13',birthTime:'00:10'},B={...base,birthDate:'1994-04-05',birthTime:'09:31'},C={...base,birthDate:'1994-02-14',birthTime:'10:10'},key=(a,b)=>JSON.stringify([a,b]),counts=x=>Object.fromEntries(x.map(c=>[c.state,c.pairCount])),areas=x=>Object.fromEntries(x.map(c=>[c.state,c.areaMs2]));
test('source-bound relationship explanation preserves exact known birth-minute pair area and directional ownership in three languages',()=>{
 const opt={recipients:['A'],positions:['month'],slots:['visible'],axes:['structure']},p=prepare(A,B,opt),cat=p.catalog(),a=cat.conditions.find(x=>x.requirement.match==='source'&&x.requirement.relation==='generates'),b=cat.conditions.find(x=>x.requirement.match==='source'&&x.requirement.relation==='same-phase');assert.ok(a&&b);
 for(const locale of ['en','ko','ja']){const v=p.read({conditionIds:[a.id,b.id],locale,detail:'witnesses'});assert.equal(v.status,'checked-relationship-grounded-explanation');assert.deepEqual(counts(v.conditions[0].coverage),{supported:1,excluded:1,unresolved:0});assert.deepEqual(areas(v.conditions[0].coverage),{supported:3108360000,excluded:491640000,unresolved:0});assert.deepEqual(areas(v.joint.coverage),{supported:0,excluded:3600000000,unresolved:0});assert.equal(v.joint.groups.length,2);assert.ok(v.conditions[0].groups.every(x=>x.owner==='B'&&x.recipient==='A'&&x.witness==='B/month/stem'));assert.deepEqual(v.conditions[0].groups.map(x=>x.stem),['Jeong','Mu']);assert.equal(v.temperatureAltered,false);assert.equal(v.countsAreProbabilities,false);}
 console.log(JSON.stringify({knownArea:[3108360000,491640000],jointArea:0,localized:3}));
});
test('each localized group and individual axis exactly matches raw same-pair evidence, including unknown-hour candidates',()=>{
 let conditions=0,pairRows=0,axisReads=0,reasonRows=0,unknown=0,known=0;const opts={positions:['month','hour'],slots:['visible'],axes:['thermal','structure']};
 for(const [a,b] of [[A,B],[{...A,birthTime:''},B],[A,{...C,birthTime:''}],[C,A]]){
  const p=prepare(a,b,opts),src=discover(a,b,opts),cat=src.catalog(),axes=Object.fromEntries(opts.axes.map(x=>[x,discover(a,b,{...opts,axes:[x]})]));
  for(const x of cat.conditions)for(const locale of ['ko','en','ja']){
   const v=p.read({conditionIds:[x.id],locale,detail:'witnesses'}),r=src.read({conditionIds:[x.id]});assert.equal(v.status,'checked-relationship-grounded-explanation',x.id);assert.deepEqual(v.source,r.source);assert.deepEqual(counts(v.conditions[0].coverage),r.joint.counts);assert.deepEqual(counts(v.joint.coverage),r.joint.counts);assert.equal(v.pairCount,cat.pairCount);
   const g=v.conditions[0].groups,ids=g.flatMap(r=>r.references.map(r=>r.id)).sort();assert.deepEqual(ids,r.source.rows.map(r=>key(r.a,r.b)).sort());const noLatin=locale==='en'?/[가-힣ぁ-ゟ゠-ヿ]/u:/[a-zA-Z]{2,}/;
   for(const x of g){assert.ok([x.sourceText,x.anchorText,x.relationText,x.requiredRelationText,...x.axisText.flatMap(a=>[a.title,a.direction,a.state]),...x.reasonText].filter(Boolean).every(t=>!noLatin.test(t)));for(const ref of x.references){const p=r.source.rows.find(z=>key(z.a,z.b)===ref.id).parts[0];assert.equal(x.stem,p.incoming.stem);assert.equal(x.witness,p.incoming.physicalWitness);assert.equal(x.recipient,p.recipient);assert.equal(x.owner,p.owner);assert.equal(x.state,p.state);assert.equal(x.anchor,p.pattern.selectedCandidate?.stem??null);assert.deepEqual(x.axes.map(a=>a.direction),p.direction.axes.map(a=>a.state));pairRows++;reasonRows+=x.reasons.length;}}
   for(const ax of v.conditions[0].axisResults){const raw=axes[ax.axis].read({conditionIds:[x.id]});assert.deepEqual(counts(ax.coverage),raw.joint.counts);if(cat.totalAreaMs2!==null)assert.deepEqual(areas(ax.coverage),raw.joint.areaMs2);axisReads++;}
   if(cat.totalAreaMs2===null){assert.ok(v.joint.coverage.every(x=>x.areaMs2===null));unknown++;}else{assert.deepEqual(areas(v.joint.coverage),r.joint.areaMs2);known++;}conditions++;
  }
 }
 assert.ok(conditions&&pairRows&&known&&unknown);console.log(JSON.stringify({localizedConditions:conditions,pairRows,axisReads,reasonRows,knownReads:known,mixedReads:unknown}));
});
test('mutated returned source, wrong locale and noncanonical selection are rejected without affecting the session',()=>{
 const p=prepare(A,C,{positions:['month'],slots:['visible'],axes:['thermal']}),c=p.catalog(),a=c.conditions.find(x=>x.requirement.recipient==='A'),b=c.conditions.find(x=>x.requirement.recipient==='B');assert.ok(a&&b);const q={conditionIds:[a.id,b.id],locale:'ko',detail:'witnesses'},v=p.read(q),good=structuredClone(v);assert.equal(v.status,'checked-relationship-grounded-explanation');v.source.rows[0].parts[0].incoming.physicalWitness='invented';v.conditions[0].groups[0].stem='invented';assert.deepEqual(p.read(q),good);assert.equal(p.read({conditionIds:[a.id],locale:'zh'}).status,'withheld');assert.equal(p.read({conditionIds:['fake']}).status,'withheld');assert.equal(p.read({conditionIds:[a.id,a.id]}).status,'withheld');assert.equal(p.read({conditionIds:[a.id],freeFormText:'fake'}).status,'withheld');
});

test('unresolved direction and physical absence are not converted into compatibility judgments',()=>{
 const opt={recipients:['A'],positions:['month','hour'],slots:['visible','intermediate'],axes:['mediation']},p=prepare(A,B,opt),src=discover(A,B,opt);let checked=0,unresolved=0;
 for(const c of p.catalog().conditions)for(const locale of ['en','ko','ja']){const x=p.read({conditionIds:[c.id],locale}),r=src.read({conditionIds:[c.id]});assert.equal(x.status,'checked-relationship-grounded-explanation');assert.deepEqual(counts(x.joint.coverage),r.joint.counts);assert.deepEqual(areas(x.joint.coverage),r.joint.areaMs2);unresolved+=r.joint.counts.unresolved;checked++;}assert.ok(unresolved>0);console.log(JSON.stringify({mediationReads:checked,unresolvedPairEvidence:unresolved}));
});
