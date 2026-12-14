import {test} from 'node:test';
import assert from 'node:assert/strict';
import {chart,YEOKMA_PROFILE} from './index.mjs';
import {yeokmaForChart} from './yeokma.mjs';

test('Yeokma retains distinct group and auxiliary reasons across four hour inputs',()=>{
 const read=birthTime=>chart({birthDate:'1998-03-18',birthTime,zone:'Asia/Seoul'}).yeokma;
 const a=read('16:10');
 assert.equal(a.profile,YEOKMA_PROFILE);
 assert.deepEqual(a.targets,{dayGroupTarget:'In',yearGroupTarget:'Sin',dayStemBranches:['In','Hae']});
 assert.deepEqual(a.byPillar.year.reasons,['day-branch-group','day-stem-roster','fixed-opening-branch']);
 assert.deepEqual(a.byPillar.hour.reasons,['year-branch-group','fixed-opening-branch']);
 assert.deepEqual(read('22:10').byPillar.hour.reasons,['day-stem-roster','fixed-opening-branch']);
 assert.deepEqual(read('20:10').byPillar.hour.reasons,[]);
 assert.equal(read('').byPillar.hour,null);
});
test('An empty auxiliary roster does not suppress either branch group',()=>{
 const a=yeokmaForChart({day:{stem:'Eul',branch:'Hae'},year:{stem:'Im',branch:'Sin'},hour:{stem:'Im',branch:'Sa'}});
 assert.deepEqual(a.targets,{dayGroupTarget:'Sa',yearGroupTarget:'In',dayStemBranches:[]});
 assert.deepEqual(a.byPillar.hour.reasons,['day-branch-group','fixed-opening-branch']);
 assert.equal(yeokmaForChart(null),null);
});
