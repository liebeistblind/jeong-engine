import test from 'node:test';import assert from 'node:assert/strict';
import {preparePatternRelationshipDirection as prepare,readPatternRelationshipDirectionSummary as read} from './pattern-relationship-direction.mjs';import {projectPatternRelationshipOwner as project} from './pattern-relationship-owner-projection.mjs';
const base={zone:'Asia/Seoul',dayRule:'midnight'},A={...base,birthDate:'1991-10-13',birthTime:'00:10'},B={...base,birthDate:'1994-04-05',birthTime:'09:31'},profile='ordered-roots-base',q={recipient:'A',position:'month',from:'eating-god',to:'direct-wealth',mode:'direct',requireReserve:'any-allocation',externalRoots:false,slot:'visible',match:'source',relation:'generates',axes:['structure']};
const run=(a,b,qs,owner)=>{const req={profile,requirements:qs},r=prepare(a,b).query(req),x=project(r,req,owner);assert.equal(x.status,'checked-pattern-relationship-owner-projection',x.reason);return {r,x,req};};
test('recipient A has both a supporting and an excluded B chart, so 60 seconds remain unresolved',()=>{
 const {x,r,req}=run(A,B,[q],'A');assert.deepEqual(x.joint,{supported:0,excluded:0,unresolved:60000});assert.deepEqual(x.rows[0].counterpartCounts,{supported:1,excluded:1,unresolved:0});assert.equal(x.quantifier,'all-counterpart-charts');assert.equal(x.reasonCoverage['counterpart-candidates-disagree'],60000);assert.equal(x.counterpartElapsedMs,60000);
 assert.deepEqual(x.rows[0].counterpartPairs.map(v=>[v.intervals[0].elapsedMs,v.state]),[[51806,'supported'],[8194,'excluded']]);assert.ok(x.rows[0].counterpartPairs.every(v=>v.parts[0].incoming.physicalWitness==='B/month/stem'));
 const y=project(r,req,'B');assert.deepEqual(y.joint,{supported:51806,excluded:8194,unresolved:0});assert.equal(y.counterpartElapsedMs,60000);assert.equal(y.independentAxes,true);
 const mirrored=run(B,A,[{...q,recipient:'B'}],'B').x;assert.deepEqual(mirrored.joint,x.joint);assert.ok(mirrored.rows[0].counterpartPairs.every(v=>v.parts[0].incoming.physicalWitness==='A/month/stem'));
 r.rows[0].state='excluded';assert.deepEqual(project(r,req,'A'),x);assert.equal(project(structuredClone(r),req,'A').status,'withheld');assert.equal(project(r,{...req,extra:true},'A').status,'withheld');assert.equal(project(r,req,'C').status,'withheld');assert.equal(read(r,{...req,requirements:[{...q,position:'hour'}]}).status,'withheld');const qq={...q,mode:'all'},p=prepare(A,B),complete={profile,requirements:[q,qq]},result=p.query(complete);for(const requirements of [Array(2),[q,,],[,qq],[q,undefined],[undefined,qq],[{...q,axes:[,'structure']},qq]]){const invalid={profile,requirements};assert.equal(p.query(invalid).status,'withheld');assert.equal(read(result,invalid).status,'withheld');assert.equal(project(result,invalid,'A').status,'withheld');}
});
test('unknown counterpart uses whole chart counts, not time; all excluded and all supported remain distinct',()=>{
 const {x}=run(A,{...B,birthTime:''},[q],'A');assert.deepEqual(x.joint,{supported:0,excluded:0,unresolved:60000});assert.equal(x.counterpartUnit,'whole-chart-candidate');assert.equal(x.counterpartElapsedMs,null);assert.equal(x.counterpartCandidateCount,14);
 assert.deepEqual(x.rows[0].counterpartCounts,{supported:6,excluded:8,unresolved:0});
 const y=run(A,B,[{...q,mode:'all'}],'A').x;assert.equal(y.joint.excluded,60000);
 const u=run(A,B,[{...q,axes:['mediation']}],'A').x;assert.equal(u.joint.unresolved,60000);assert.equal(u.reasonCoverage['counterpart-evidence-withheld'],60000);assert.equal(u.reasonCoverage['counterpart-candidates-disagree'],undefined);
 const z=run(A,{...B,birthTime:'09:30'},[q],'A').x;assert.equal(z.joint.supported,60000);
 const unknown=run({...A,birthTime:''},B,[q],'A').x;assert.equal(unknown.elapsedMs,null);assert.equal(unknown.unit,'whole-chart-candidate');assert.equal(Object.values(unknown.joint).reduce((s,v)=>s+v,0),unknown.candidateCount);
});
test('complete pair-domain projections independently recompute each selected owner and counterpart state',()=>{
 const births=[[A,B],[{...A,birthTime:''},B],[A,{...B,birthTime:''}],[{...A,birthTime:''},{...B,birthTime:''}]];
 const qs=[q,{...q,mode:'all'},{...q,axes:['mediation']},{...q,recipient:'B'},{...q,position:'hour',slot:'principal'}],sets=qs.map(a=>[a]).concat([[q,qs[1]],[q,qs[2]],[q,qs[3]]]);let groups=0,pairs=0;
 for(const [a,b] of births){const p=prepare(a,b);for(const requirements of sets){const request={profile,requirements},r=p.query(request);
  for(const owner of ['A','B']){const x=project(r,request,owner);assert.equal(x.status,'checked-pattern-relationship-owner-projection',x.reason);const k=owner.toLowerCase(),other=owner==='A'?'b':'a';for(const row of x.rows){const rs=r.rows.filter(v=>v[k]===row.signature);assert.deepEqual(row.counterpartPairs.map(v=>[v.signature,v.state]),rs.map(v=>[v[other],v.state]));const state=rs.every(v=>v.state==='supported')?'supported':rs.every(v=>v.state==='excluded')?'excluded':'unresolved';assert.equal(row.state,state);pairs+=rs.length;}groups++;}
 }}
 console.log({groups,pairs});assert.equal(groups,64);assert.ok(pairs>1000);
});
