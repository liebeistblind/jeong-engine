import {CLASH_PRESETS,readClashPresetSearch,encodeClashPresetSearch} from './clash-context-presets.mjs';
import assert from 'node:assert/strict';
import test from 'node:test';
import {chart} from './index.mjs';
import {compareParallelRoots} from './parallel-root-study.mjs';

const birth=(birthDate,birthTime='10:10',more={})=>chart({birthDate,birthTime,zone:'Asia/Seoul',...more});

test('Two complete charts can have identical visible counts but different monthly roots',()=>{
 const pair=compareParallelRoots(birth('1994-02-17'),birth('1994-05-28'));
 assert.equal(pair.counts.status,'equal');
 assert.equal(pair.anchors.a.stem,'Gap');
 assert.equal(pair.anchors.b.stem,'Gap');
 assert.equal(pair.monthContexts.a.principalRole.id,'peer');
 assert.equal(pair.monthContexts.b.principalRole.id,'eating-god');
 assert.equal(pair.monthContexts.b.rosterStatus,'no-same-phase');
 assert.deepEqual(pair.rows.month.onlyA.map(r=>[r.stem,r.role,r.relation]),[['Gap','principal','same-stem']]);
 assert.deepEqual(pair.rows.month.shared,[]);
 assert.deepEqual(pair.rows.month.onlyB,[]);
 assert.deepEqual(pair.rows.day.onlyB.map(r=>r.stem),['Gap']);
});

test('Withheld is neither counted nor confused with a confirmed no-match',()=>{
 const pair=compareParallelRoots(birth('1994-02-17'),birth('2024-03-05',''));
 assert.deepEqual(pair.counts,{status:'withheld',a:null,b:null});
 assert.equal(pair.rows.month.status,'withheld');
 assert.equal(pair.rows.month.right.status,'ambiguous');
 assert.equal(pair.monthContexts.b,null);
 assert.equal(pair.rows.month.left.matches[0].stem,'Gap');
 assert.equal(pair.rows.month.onlyA,null);
 assert.equal(pair.rows.hour.right.status,'unknown');
 const split=compareParallelRoots(birth('1994-02-17'),birth('1994-03-18','',{dayRule:'late-rat'}));
 assert.equal(split.anchors.b,null);
 assert.ok(Object.values(split.rows).every(row=>row.status==='withheld'));
});

test('A record shared at the same position retains the hidden role and anchor relation',()=>{
 const example=birth('1994-03-09');
 const same=compareParallelRoots(example,example);
 assert.deepEqual(same.rows.month.shared.map(r=>[r.stem,r.role,r.relation]),[
  ['Gap','carryover','same-stem'],['Eul','principal','same-phase'],
 ]);
 assert.deepEqual(same.rows.month.onlyB,[]);
});

test('The two synthetic roots presets can be shared, but custom inputs are not preset IDs',()=>{
 const args=readClashPresetSearch('?a=gap-in-month&b=gap-sa-month');
 assert.equal(args.a,'gap-in-month');
 assert.equal(args.b,'gap-sa-month');
 const [a,b]=[args.a,args.b].map(p=>chart({...CLASH_PRESETS[p],zone:'Asia/Seoul'}));
 assert.equal(compareParallelRoots(a,b).counts.status,'equal');
 assert.equal(encodeClashPresetSearch(args.a,args.b,args.focus),'a=gap-in-month&b=gap-sa-month&focus=month%3Aday');
 assert.equal(encodeClashPresetSearch('2002-01-01',args.b,args.focus),null);
 assert.equal(readClashPresetSearch('?a=2002-01-01').a,'same-endpoint');
});
