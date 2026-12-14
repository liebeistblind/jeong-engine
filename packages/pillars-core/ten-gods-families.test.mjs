import test from 'node:test';
import assert from 'node:assert/strict';
import {chart} from './index.mjs';
const input={birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul'};

test('Family counts separate visible stems and one principal slot per branch',()=>{
 const counts=chart(input).tenGods.familyCounts;
 assert.deepEqual(counts,{
  visible:{Peer:0,Output:1,Wealth:2,Authority:0,Resource:0},
  principal:{Peer:0,Output:2,Wealth:1,Authority:1,Resource:0},
  unknownPositions:[],
 });
 const roles=chart(input).tenGods.byPillar.year.hidden;
 assert.ok(roles.some(row=>row.id==='indirect-resource'));
 assert.equal(counts.principal.Resource,0);
});

test('Counts hold out the day anchor and both slots of an unknown hour',()=>{
 assert.deepEqual(chart({...input,birthTime:''}).tenGods.familyCounts,{
  visible:{Peer:0,Output:1,Wealth:1,Authority:0,Resource:0},
  principal:{Peer:0,Output:2,Wealth:0,Authority:1,Resource:0},
  unknownPositions:['hour'],
 });
 assert.equal(chart({...input,birthDate:'2024-02-04',birthTime:''}).tenGods,null);
});
