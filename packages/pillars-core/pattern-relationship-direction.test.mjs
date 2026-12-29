import test from 'node:test';import assert from 'node:assert/strict';
import {preparePatternRelationshipDirection as prepare,readPatternRelationshipDirectionCell as read} from './pattern-relationship-direction.mjs';
import {preparePatternContactReserve as reserve} from './pattern-contact-reserve.mjs';
import {prepareRelationshipDirectionMatrix as matrix} from './relationship-direction-matrix.mjs';
const base={zone:'Asia/Seoul',dayRule:'midnight'},A={...base,birthDate:'1991-10-13',birthTime:'00:10'},B={...base,birthDate:'1994-04-05',birthTime:'09:31'},profile='ordered-roots-base';
const q={recipient:'A',position:'month',from:'eating-god',to:'direct-wealth',mode:'direct',requireReserve:'any-allocation',externalRoots:false,slot:'visible',match:'source',relation:'generates',axes:['structure']};
const stems='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' '),ph=s=>Math.floor(stems.indexOf(s)/2),names=['same-phase','generates','controls','controlled-by','generated-by'];
test('recipient A gets only B actual split-month source, with exact pair rectangles and mirror',()=>{
 const m=prepare(A,B),r=m.query({profile,requirements:[q]});assert.equal(r.status,'checked-pattern-relationship-direction');assert.deepEqual(r.joint,{supported:1,excluded:1,unresolved:0});
 assert.deepEqual(r.minuteCoverage.rectangles.map(x=>[x.a.elapsedMs,x.b.elapsedMs,x.state]),[[60000,51806,'supported'],[60000,8194,'excluded']]);assert.ok(r.rows.every(x=>x.parts[0].recipient==='A'&&x.parts[0].owner==='B'&&x.parts[0].incoming.physicalWitness==='B/month/stem'));assert.deepEqual(r.rows.map(x=>x.parts[0].incoming.stem),['Jeong','Mu']);assert.equal(r.temperatureAltered,false);
 const mirror=prepare(B,A).query({profile,requirements:[{...q,recipient:'B'}]});assert.deepEqual(mirror.joint,r.joint);assert.deepEqual(mirror.minuteCoverage.rectangles.map(x=>[x.b.elapsedMs,x.a.elapsedMs,x.state]),[[60000,51806,'supported'],[60000,8194,'excluded']]);assert.ok(mirror.rows.every(x=>x.parts[0].incoming.physicalWitness==='A/month/stem'));
 const block=m.query({profile,requirements:[{...q,mode:'all'}]});assert.deepEqual(block.joint,{supported:0,excluded:2,unresolved:0});
 const mixed=prepare({...A,birthTime:''},B).query({profile,requirements:[q]});assert.equal(mixed.rows.length,24);assert.equal(mixed.minuteCoverage,null);assert.ok(mixed.rows.every(row=>row.intervalsA===null&&row.intervalsB.length===1));assert.deepEqual([...new Set(mixed.rows.map(row=>row.intervalsB[0].elapsedMs))],[51806,8194]);assert.ok(mixed.rows.some(x=>x.state==='supported'));assert.equal(mixed.selectedBirthSecondA,null);
 console.log({recordedRects:r.minuteCoverage.rectangles.map(x=>[x.a.elapsedMs,x.b.elapsedMs,x.state]),mirror:true,mixedPairs:24});
});
test('independent same-pair owner and physical slot oracle for actual known/unknown/mixed chart pairs',()=>{
 const pairs=[[A,B],[{...A,birthTime:''},B],[A,{...B,birthTime:''}],[{...A,birthTime:''},{...B,birthTime:''}],[{...base,birthDate:'1994-02-14',birthTime:''},A],[A,{...base,birthDate:'1994-02-14',birthTime:''}]];
 let queries=0,cells=0,counts={supported:0,excluded:0,unresolved:0};
 for(const [a,b] of pairs){const m=prepare(a,b),refs={A:reserve(a),B:reserve(b)},t=matrix(a,b,{basisA:a.birthTime?'recorded-minute':'standard',basisB:b.birthTime?'recorded-minute':'standard'});assert.equal(m.status,'prepared-pattern-relationship-direction');
  for(const recipient of ['A','B']){
   const owner=recipient==='A'?'B':'A',view=refs[recipient].overview(),possible=[...new Map(view.rows.flatMap(r=>r.pairs.filter(p=>p.relation==='generation')).map(x=>[x.from+'/'+x.to,[x.from,x.to]])).values()];if(!possible.length)possible.push([q.from,q.to]);
   for(const [from,to] of possible)for(const profile of ['ordered-roots-base','principal-emphasis','compact-middle-and-early'])for(const [i,position] of ['year','month','day','hour'].entries())for(const [j,slot] of ['visible','carryover','intermediate','principal'].entries()){
    const s={...q,recipient,position,from,to,slot,relation:names[(i+j)%5],axes:j%2?['thermal','structure']:['moisture'],mode:i%2?'all':'direct',requireReserve:j===0?'ignore':j===1?'any-allocation':'all-allocations',externalRoots:j===3,match:i%2?'source':'target'};
    const out=m.query({profile,requirements:[s]}),e=t.query(s.axes.map(axis=>({recipient,position,slot,axis}))),res=refs[recipient].query({mode:s.mode,from,to,externalRoots:s.externalRoots});assert.equal(out.status,'checked-pattern-relationship-direction');queries++;
    for(const x of out.rows){const sig=recipient==='A'?x.a:x.b,raw=view.rows.find(r=>r.signature===sig),cover=res.rows.find(r=>r.signature===sig),a=e.rows.find(r=>r.a===x.a&&r.b===x.b&&r.profile===profile),first=a.evidence[0],c=raw.candidates.find(r=>r.category===(s.match==='source'?s.from:s.to));
     let state='excluded';if(cover.observedGeneration&&c&&(s.requireReserve==='ignore'||s.requireReserve==='any-allocation'&&cover.joint>0||s.requireReserve==='all-allocations'&&cover.joint===cover.allocationCount)&&first.coverage==='checked'&&names[(ph(c.stem)-ph(first.stem)+5)%5]===s.relation){state=a.states.some(x=>['opposes','neutral','checked-absent'].includes(x))?'excluded':a.states.every(x=>x==='supports')?'supported':'unresolved';}
     assert.equal(x.state,state);assert.equal(x.parts[0].owner,owner);assert.equal(x.parts[0].incoming.stem,first.stem);assert.equal(x.parts[0].incoming.physicalWitness,first.witness);counts[state]++;cells++;
    }
   }
  }
 }
 assert.ok(counts.supported&&counts.excluded&&counts.unresolved);console.log({pairs:pairs.length,queries,cells,counts});
});
test('immutable canonical readback and same-pair conjunction reject mixed owner evidence',()=>{
 const m=prepare(A,B),r=m.query({profile,requirements:[q,{...q,mode:'all'}]});assert.equal(r.joint.excluded,2);assert.equal(r.individual[0].counts.supported,1);
 const x=r.rows[0],request={a:x.a,b:x.b,profile:x.profile,state:x.state},canon=read(r,request);assert.equal(canon.status,'checked-pattern-relationship-direction-cell');r.rows[0].parts[0].incoming.owner='A';assert.deepEqual(read(r,request),canon);assert.equal(read(structuredClone(r),request).status,'withheld');for(const requirements of [[,q],[q,,],[{...q,axes:[,'thermal']}]])assert.equal(m.query({profile,requirements}).status,'withheld');assert.equal(m.query({profile,requirements:[q,q]}).status,'withheld');assert.equal(m.query({profile,requirements:[{...q,recipient:'C'}]}).status,'withheld');
});
