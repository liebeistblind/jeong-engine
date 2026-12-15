import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeTimingLayers} from './timing-analysis.mjs';

const birth={birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul'};
const read=(date,b=birth,options={direction:'forward'})=>analyzeTimingLayers(b,{date},options).outlook.longerStructuralContrasts;
const exact=(result,wider,nearer,position)=>result.groups.find(row=>row.wider===wider&&row.nearer===nearer&&row.position===position&&row.axis==='branch');

test('The annual opposition can coexist with decade evidence while a later month adds a different contrast',()=>{
 const first=read('2024-07-05'),later=read('2024-07-07');
 const verify=row=>row.contrasts.map(x=>[x.wider.id,x.wider.observed,x.nearer.id,x.nearer.observed]);
 assert.deepEqual(verify(exact(first,'daeun','seun','year')),[['half-combination','O','six-clash','Jin']]);
 assert.deepEqual(verify(exact(later,'daeun','seun','year')),[['half-combination','O','six-clash','Jin']]);
 assert.equal(exact(first,'daeun','wolun','year'),undefined);
 assert.deepEqual(verify(exact(later,'daeun','wolun','year')),[
  ['half-combination','O','six-break','Mi'],['half-combination','O','punishment-pair','Mi'],
 ]);
 assert.ok(later.groups.every(row=>row.contrasts.every(item=>item.wider.observed!==item.nearer.observed)));
});

test('A reference decade cannot supply this comparison and missing coverage stays explicit',()=>{
 const a=read('2024-07-07',birth,{direction:'forward',order:1});
 assert.deepEqual(a,read('2024-07-07',birth,{direction:'forward',order:10}));
 const b=read('2024-07-07',birth,{});
 assert.equal(b.coverage.daeun.status,'unavailable');
 assert.ok(b.groups.every(x=>x.wider!=='daeun'&&x.nearer!=='daeun'));
 assert.ok(exact(b,'seun','wolun','month'));
 const c=read('2024-07-07',{...birth,birthTime:''},{direction:'forward'});
 assert.ok(c.coverage.seun.withheld>0);
 assert.equal(c.coverage.daeun.status,'unavailable');
 assert.equal(c.groups.some(x=>x.position==='hour'),false);
});
