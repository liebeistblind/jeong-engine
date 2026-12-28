import test from 'node:test';import assert from 'node:assert/strict';import {prepareMultiStemDirection as prepare} from './multi-stem-direction.mjs';import {multiStemDirectionReadout as read} from './multi-stem-direction-readout.mjs';
const b=(birthDate,birthTime='')=>({birthDate,birthTime,zone:'Asia/Seoul',dayRule:'late-rat'});
const q=(stem,axis)=>({stem,axis}),stems='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' '),axes=['thermal','moisture','structure'];
const qs=stems.flatMap(s=>axes.map(a=>q(s,a)));
const checks=rows=>Object.fromEntries(['supported','excluded','unresolved'].map(k=>[k,rows.filter(r=>r.status===k).length]));
test('selection remains a view over the intact source matrix and does not synthesize a candidate',()=>{
 let cases=0,cells=0,conflicts=0;
 for(const birth of [b('1994-03-18'),b('1998-03-18'),b('1980-01-18','10:10')]){
  const m=prepare(birth);
  const querySets=[];for(let i=0;i<qs.length;i+=2)for(let j=i+1;j<qs.length;j+=3)querySets.push([qs[i],qs[j]]);
  querySets.push([q('Gap','thermal'),q('Im','mediation')]);
  for(const q of querySets){
   const r=m.query(q),orig=JSON.stringify(r),all=read(r);assert.equal(all.status,'compared-direction');assert.equal(all.selectedCell,null);assert.deepEqual(all.joint,checks(r.rows));
   for(const signature of [null,...all.charts])for(const profile of [null,...all.profiles]){
    const v=read(r,{signature,profile}),rows=r.rows.filter(x=>(signature==null||x.signature===signature)&&(profile==null||x.profile===profile));
    assert.deepEqual(v.joint,checks(rows));assert.equal(v.cellCount,rows.length);assert.equal(v.wholeCellCount,r.rows.length);
    if(signature&&profile)assert.deepEqual(v.selectedCell,rows[0]);else assert.equal(v.selectedCell,null);
    assert.equal(v.countsAreProbabilities,false);assert.equal(v.actualUsefulGod,'not-established');
    if(v.minimalConflicts.length){conflicts++;assert.equal(v.joint.excluded,rows.length);}
    cases++;cells+=rows.length;
   }
   assert.equal(JSON.stringify(r),orig);assert.equal(read(r,{signature:'invented'}).status,'withheld');
  }
 }
 console.log({cases,cells,conflicts});assert.ok(conflicts&&cases&&cells);
});
