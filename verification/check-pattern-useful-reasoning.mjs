import assert from 'node:assert/strict';import {spawnSync} from 'node:child_process';import {fileURLToPath} from 'node:url';
import {preparePatternUsefulReasoning as prepare} from '../packages/pillars-core/pattern-useful-reasoning.mjs';
const files=['NatalPatternEvidence.lean','PatternStructuralPaths.lean','UsefulAxisAgreement.lean','PatternUsefulReasoning.lean'];
for(const f of files){const x=spawnSync('lean',[fileURLToPath(new URL('./'+f,import.meta.url))],{encoding:'utf8',timeout:90000,maxBuffer:1e6});assert.equal(x.status,0,x.stderr+'\n'+x.stdout);}
const profile='ordered-roots-base',base={zone:'Asia/Seoul',dayRule:'midnight',birthTime:''};
const c=(category,kind,visibility,axes)=>({category,kind,visibility,axes,contributor:'source'});
const negative=prepare({...base,birthDate:'1994-01-18'}),requirements=[c('direct-wealth','incoming-generation','all',['thermal','moisture']),c('direct-wealth','same-phase','all',['thermal','moisture'])];
const individual=negative.query({profile,requirements}),joint=negative.query({profile,requirements,sharedContributor:true});assert.ok(individual.counts.supported>0);assert.deepEqual(joint.counts,{supported:0,excluded:12,unresolved:0});
const positive=prepare({...base,birthDate:'1994-04-18'}).query({profile,requirements:[c('direct-resource','same-phase','all',['thermal','structure']),c('direct-resource','same-phase','outer',['thermal','structure'])],sharedContributor:true});assert.deepEqual(positive.counts,{supported:1,excluded:11,unresolved:0});assert.equal(positive.rows.find(r=>r.state==='supported').sharedContributors[0].id,'hour/stem/visible');
const split=prepare({...base,birthDate:'1994-04-05',birthTime:'09:31'}).overview();assert.deepEqual(split.rows.map(x=>x.intervals[0].elapsedMs),[51806,8194]);assert.equal(split.actualPattern,'not-established');
console.log(JSON.stringify({theorems:25,independentSupport:individual.counts.supported,joint:0,sharedPositive:1,recordedMinute:[51806,8194]}));
