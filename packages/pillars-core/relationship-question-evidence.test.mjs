import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeRelationship} from './relationship-analysis.mjs';
const zone='Asia/Seoul';
const a={birthDate:'1994-03-18',birthTime:'10:10',zone};
const b={birthDate:'1994-03-24',birthTime:'10:10',zone};

test('partner, work and family contexts select different verified evidence without changing the chart or temperature',()=>{
 const partner=analyzeRelationship(a,b,'partners'),work=analyzeRelationship(a,b,'collaboration'),family=analyzeRelationship(a,b,'family');
 const first=view=>view.questionEvidence.blocks[0].evidence[0];
 assert.deepEqual([first(partner).aPosition,first(partner).bPosition,first(partner).axis],['day','day','branch']);
 assert.ok(first(partner).rules.some(rule=>rule.id==='six-clash'));
 assert.deepEqual([first(work).aPosition,first(work).bPosition,first(work).axis],['month','month','stem']);
 assert.deepEqual([first(family).aPosition,first(family).bPosition,first(family).axis],['year','year','branch']);
 assert.deepEqual(partner.pairs,work.pairs);
 assert.deepEqual(partner.temperature,family.temperature);
});

test('context-specific pairs stay directional and unknown is not a non-match',()=>{
 const view=analyzeRelationship(a,{...b,birthTime:''},'partners');
 const rows=view.questionEvidence.blocks[1].evidence;
 assert.deepEqual(rows.map(x=>[x.aPosition,x.bPosition]),[['day','hour'],['hour','day']]);
 assert.equal(rows[0].status,'unconfirmed');
 assert.notEqual(rows[1].status,'unconfirmed');
 assert.deepEqual(rows[0].rules,[]);
});
