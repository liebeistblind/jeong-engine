import assert from 'node:assert/strict';import {spawnSync} from 'node:child_process';import {fileURLToPath} from 'node:url';
import {preparePatternRelationshipDirection as prepare} from '../packages/pillars-core/pattern-relationship-direction.mjs';
const x=spawnSync('lean',[fileURLToPath(new URL('./PatternRelationshipDirection.lean',import.meta.url))],{encoding:'utf8',timeout:90000,maxBuffer:1e6});assert.equal(x.status,0,x.stderr+'\n'+x.stdout);
const base={zone:'Asia/Seoul',dayRule:'midnight'},A={...base,birthDate:'1991-10-13',birthTime:'00:10'},B={...base,birthDate:'1994-04-05',birthTime:'09:31'},profile='ordered-roots-base';
const q={recipient:'A',position:'month',from:'eating-god',to:'direct-wealth',mode:'direct',requireReserve:'any-allocation',externalRoots:false,slot:'visible',match:'source',relation:'generates',axes:['structure']};
const r=prepare(A,B).query({profile,requirements:[q]});assert.deepEqual(r.joint,{supported:1,excluded:1,unresolved:0});assert.deepEqual(r.minuteCoverage.rectangles.map(x=>[x.a.elapsedMs,x.b.elapsedMs,x.state]),[[60000,51806,'supported'],[60000,8194,'excluded']]);
const j=prepare(A,B).query({profile,requirements:[q,{...q,mode:'all'}]});assert.equal(j.joint.excluded,2);
const mirror=prepare(B,A).query({profile,requirements:[{...q,recipient:'B'}]});assert.deepEqual(mirror.joint,r.joint);
const mixed=prepare({...A,birthTime:''},B).query({profile,requirements:[q]});assert.equal(mixed.rows.length,24);assert.equal(mixed.minuteCoverage,null);assert.ok(mixed.rows.every(x=>x.intervalsA===null));console.log(JSON.stringify({theorems:5,pair:r.joint,jointExcluded:2,mirror:true,mixedPairs:24}));
