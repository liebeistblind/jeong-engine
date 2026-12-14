import test from 'node:test';
import assert from 'node:assert/strict';
import {chart,voidBranchesFor,VOID_BRANCHES_PROFILE} from './index.mjs';
import {commonNatalPositions} from './natal-confirmation.mjs';
import {confirmedVoidBranchesFor} from './void-branches.mjs';
const stems='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' ');
const branches='Ja Chuk In Myo Jin Sa O Mi Sin Yu Sul Hae'.split(' ');
const pairRows=['Sul Hae','Sin Yu','O Mi','Jin Sa','In Myo','Ja Chuk'];
const blockStarts=['Ja','Sul','Sin','O','Jin','In'];

test('each of the 60 legal pairs derives its own block and two absent branches',()=>{
 for(let index=0;index<60;index++){
  const branch=branches[index%12],stem=stems[index%10],block=Math.floor(index/10);
  const result=voidBranchesFor(stem,branch);
  assert.equal(result.profile,VOID_BRANCHES_PROFILE);
  assert.equal(result.blockStart.branch,blockStarts[block]);
  assert.equal(result.step,index%10);
  assert.equal(result.branches.map(p=>p.branch).join(' '),pairRows[block]);
  assert.ok(result.branches.every(p=>p.branch!==branch));
  const expectedPairs=Array.from({length:10},(_,offset)=>[stems[offset],branches[(block*10+offset)%12]]);
  assert.deepEqual(result.blockPairs.map(p=>[p.stem,p.branch]),expectedPairs);
  assert.deepEqual([result.blockPairs[result.step].stem,result.blockPairs[result.step].branch],[stem,branch]);
  assert.equal(new Set([...result.blockPairs,...result.branches].map(p=>p.branch)).size,12);
 }
 for(let s=0;s<10;s++)for(let b=0;b<12;b++)if(s%2!==b%2){
  assert.throws(()=>voidBranchesFor(stems[s],branches[b]),/valid sexagenary/);
 }
 assert.throws(()=>voidBranchesFor('constructor','Ja'),/valid sexagenary/);
});

test('year and day traces are independent; missing time and unresolved charts are explicit',()=>{
 const input={birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul'};
 const {year,day}=chart(input).voidBranches.views;
 assert.equal(year.branches.map(x=>x.branch).join(' '),'Sin Yu');
 assert.equal(day.branches.map(x=>x.branch).join(' '),'Jin Sa');
 assert.deepEqual(day.byPillar.hour,{branch:'Sa',match:true});
 assert.deepEqual(year.byPillar.hour,{branch:'Sa',match:false});
 assert.equal(year.byPillar.year.match,false);
 assert.equal(day.byPillar.day.match,false);
 const unset=chart({...input,birthTime:''}).voidBranches.views;
 assert.equal(unset.day.byPillar.hour,null);
 assert.equal(unset.year.byPillar.hour,null);
 assert.equal(chart({...input,birthDate:'2024-02-04',birthTime:''}).voidBranches,null);
});

test('identical void lists stay under their two named references',()=>{
 const {year,day}=chart({birthDate:'1994-02-17',birthTime:'16:10',zone:'Asia/Seoul'}).voidBranches.views;
 assert.deepEqual(year.branches,day.branches);
 assert.equal(year.position,'year');
 assert.equal(day.position,'day');
});

test('The worked trace explains the same actual hour under two independent blocks',()=>{
 const c=chart({birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul'});
 const {year,day}=c.voidBranches.views;
 assert.equal(c.pillars.hour.branch,'Sa');
 assert.equal(day.blockPairs.some(p=>p.branch==='Sa'),false);
 assert.equal(day.blockPairs.at(-1).stem,'Gye');
 assert.equal(day.blockPairs.at(-1).branch,'Myo');
 assert.equal(year.blockPairs.find(p=>p.branch==='Sa').stem,'Sin');
 assert.deepEqual([day.byPillar.hour.match,year.byPillar.hour.match],[true,false]);
});

test('An unresolved birth record keeps only Gongmang anchors and targets shared by every candidate',()=>{
 const cases=[
  ['1994-03-18','late-rat',{year:'Sin Yu'}],
  ['2024-02-04','midnight',{day:'Jin Sa'}],
  ['2024-03-05','midnight',{year:'In Myo',day:'Sul Hae'}],
  ['2024-02-04','late-rat',{}],
 ];
 for(const [birthDate,dayRule,expected] of cases){
  const c=chart({birthDate,dayRule,zone:'Asia/Seoul'});
  assert.equal(c.voidBranches,null);
  assert.deepEqual(c.confirmedVoidBranches.positionStatus,c.candidateAgreement.statuses);
  assert.deepEqual(Object.keys(c.confirmedVoidBranches.views),Object.keys(expected));
  for(const [ref,view] of Object.entries(c.confirmedVoidBranches.views)){
   assert.equal(view.branches.map(x=>x.branch).join(' '),expected[ref]);
   assert.equal(view.blockPairs.length,10);
   for(const [position,row] of Object.entries(view.byPillar)){
    const branch=c.candidateAgreement.signs[position].branch.value;
    assert.deepEqual(row,branch?{branch,match:expected[ref].split(' ').includes(branch)}:null);
   }
  }
 }
 const timed=chart({birthDate:'1994-03-18',birthTime:'10:10'});
 assert.equal(timed.confirmedVoidBranches,undefined);
 assert.deepEqual(Object.keys(timed.voidBranches.views),['year','day']);
});

test('A Gongmang target can agree by branch while a same-branch anchor remains unresolved',()=>{
 const pillar=(stem,branch)=>({stem,branch,pillar:stem+' '+branch});
 const year=pillar('Gap','Ja');
 const agreement=commonNatalPositions([
  {year,day:pillar('Eul','Hae'),month:pillar('Gap','In')},
  {year,day:pillar('Jeong','Hae'),month:pillar('Mu','Jin')},
 ]);
 const layer=confirmedVoidBranchesFor(agreement);
 assert.deepEqual(Object.keys(layer.views),['year']);
 assert.equal(layer.positionStatus.day,'ambiguous');
 assert.equal(layer.targetStatus.day,'confirmed');
 assert.deepEqual(layer.views.year.byPillar.day,{branch:'Hae',match:true});
 assert.equal(layer.targetStatus.month,'ambiguous');
 assert.equal(layer.views.year.byPillar.month,null);
 assert.equal(layer.targetStatus.hour,'unknown');
 assert.equal(layer.views.year.byPillar.hour,null);
});

test('A Gongmang block can agree even when the exact day and offset disagree',()=>{
 const input={birthDate:'1994-03-24',zone:'Asia/Seoul',dayRule:'late-rat'};
 const dawn=chart({...input,birthTime:'22:59'}).voidBranches.views.day;
 const late=chart({...input,birthTime:'23:00'}).voidBranches.views.day;
 assert.equal(dawn.anchor.stem,'Gi');
 assert.equal(late.anchor.stem,'Gyeong');
 assert.notEqual(dawn.step,late.step);
 const hourless=chart(input);
 assert.equal(hourless.voidBranches,null);
 const partial=hourless.confirmedVoidBranches;
 assert.equal(partial.views.day,undefined);
 const block=partial.confirmedBlocks.day;
 assert.equal(block.blockStart.branch,'Jin');
 assert.deepEqual(block.branches.map(x=>x.branch),['In','Myo']);
 assert.deepEqual(block.blockPairs,dawn.blockPairs);
 assert.deepEqual(block.blockPairs,late.blockPairs);
 assert.equal(block.anchor,undefined);
 assert.equal(block.step,undefined);
 assert.deepEqual(block.byPillar.month,{branch:'Myo',match:true});
 assert.equal(block.byPillar.day,null);
 assert.equal(block.byPillar.hour,null);
 const crossing={...input,birthDate:'1994-03-28'};
 assert.equal(chart(crossing).confirmedVoidBranches.confirmedBlocks.day,undefined);
 assert.equal(chart({...crossing,birthTime:'22:59'}).voidBranches.views.day.byPillar.month.match,true);
 assert.equal(chart({...crossing,birthTime:'23:00'}).voidBranches.views.day.byPillar.month.match,false);
});
