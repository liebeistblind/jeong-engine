import assert from 'node:assert/strict';
import {test} from 'node:test';
import {analyzeRelationship,relationshipPairPossibilities} from './relationship-analysis.mjs';
const zone='Asia/Seoul';
const a={birthDate:'1998-03-18',zone},b={birthDate:'1994-03-18',birthTime:'10:10',zone};
const positions={aPosition:'hour',bPosition:'day'};
const ruleKey=row=>[row.stem.map(x=>x.id).join('+'),row.branch.map(x=>x.id).join('+')].join('|');

test('One withheld pair keeps attainable stem and branch patterns together',()=>{
 const before=analyzeRelationship(a,b);
 const p=relationshipPairPossibilities(a,b,positions);
 assert.equal(p.status,'multiple-patterns');
 assert.deepEqual(p.existing,{stem:'withheld',branch:'withheld'});
 const keys=new Set(p.outcomes.map(ruleKey));
 assert.equal(keys.size,8);
 assert.ok(keys.has('stem-combination|six-harm'));
 assert.ok(keys.has('|six-harmony'));
 assert.ok(keys.has('|'));
 assert.ok(!keys.has('stem-combination|six-harmony'));
 assert.equal(before.pairs.find(p=>p.aPosition==='hour'&&p.bPosition==='day').branch.status,'withheld');
 assert.deepEqual(analyzeRelationship(a,b),before);
 assert.deepEqual(new Set(relationshipPairPossibilities(b,a,{aPosition:'day',bPosition:'hour'}).outcomes.map(ruleKey)),keys);
 assert.equal('temperature' in p,false);
});
test('Known visible pairs stay in the existing checked comparison',()=>{
 assert.equal(relationshipPairPossibilities(a,b,{aPosition:'year',bPosition:'day'}).status,'already-checked');
 assert.equal(relationshipPairPossibilities({...a,birthTime:'10:10'},b,positions).status,'already-checked');
 assert.throws(()=>relationshipPairPossibilities(a,b,{aPosition:'minute',bPosition:'day'}),/supported position/);
});
