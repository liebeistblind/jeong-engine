import test from 'node:test';import assert from 'node:assert/strict';
import {preparePatternRelationshipDirection as prepare,readPatternRelationshipDirectionCell as read} from '@jeong-engine/pillars-core/pattern-relationship-direction';
const base={zone:'Asia/Seoul',dayRule:'midnight'},A={...base,birthDate:'1991-10-13',birthTime:'00:10'},B={...base,birthDate:'1994-04-05',birthTime:'09:31'},profile='ordered-roots-base';
const q={recipient:'A',position:'month',from:'eating-god',to:'direct-wealth',mode:'direct',requireReserve:'any-allocation',externalRoots:false,slot:'visible',match:'source',relation:'generates',axes:['structure']};
test('public relationship pattern context keeps actual owner slots and independent birth intervals',()=>{
 const r=prepare(A,B).query({profile,requirements:[q]});assert.deepEqual(r.joint,{supported:1,excluded:1,unresolved:0});
 const row=r.rows.find(x=>x.state==='supported'),v=read(r,{a:row.a,b:row.b,profile,state:row.state});assert.equal(v.parts[0].incoming.physicalWitness,'B/month/stem');assert.equal(v.intervalsA[0].elapsedMs,60000);assert.equal(v.intervalsB[0].elapsedMs,51806);assert.equal(r.temperatureAltered,false);
 const mirror=prepare(B,A).query({profile,requirements:[{...q,recipient:'B'}]});assert.deepEqual(mirror.joint,r.joint);assert.equal(mirror.rows.find(x=>x.state==='supported').parts[0].incoming.physicalWitness,'A/month/stem');
 assert.equal(prepare({...A,birthTime:''},B).query({profile,requirements:[q]}).rows.length,24);
});
