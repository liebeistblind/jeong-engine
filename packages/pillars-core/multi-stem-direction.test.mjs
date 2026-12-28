import test from 'node:test';import assert from 'node:assert/strict';
import {prepareMultiStemDirection as prepare,evaluateMultiStemDirection as run} from './multi-stem-direction.mjs';
import {prepareMultiAxisProfileSensitivity as matrix} from './multi-axis-profile-sensitivity.mjs';
const stems='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' '),axes=['thermal','moisture','structure','disease-remedy','mediation'];
const q=(stem,axis)=>({stem,axis}),birth=(birthDate,birthTime='')=>({birthDate,birthTime,zone:'Asia/Seoul',dayRule:'late-rat'});
function oracle(d,qs){const rows=[];for(const n of d.rows)for(const p of n.cells){
 const values=qs.map(x=>p.stems.find(s=>s.stem===x.stem).axes[x.axis].state);
 const proven=values.every(x=>x==='supports'),finiteNegative=values.includes('neutral')||values.includes('opposes');
 rows.push({chart:n.signature,profile:p.profile,status:proven?'supported':finiteNegative?'excluded':'unresolved',values});
 }return rows;}
function mins(d,qs){const conflicts=[];
 for(let mask=1;mask<2**qs.length;mask++){
  const idx=qs.map((_,i)=>i).filter(i=>mask>>i&1);
  if(oracle(d,idx.map(i=>qs[i])).some(r=>r.status!=='excluded'))continue;
  if(idx.some(skip=>oracle(d,idx.filter(i=>i!==skip).map(i=>qs[i])).every(r=>r.status==='excluded')))continue;
  conflicts.push(idx.map(i=>i+1));
 }return conflicts;}
test('multi-stem requirements retain one chart and one fixed profile, and only fully checked contradictions certify exclusion',()=>{
 const fixtures=[birth('1994-03-18'),birth('1998-03-18'),birth('1980-01-18','10:10'),birth('2024-11-03'),birth('1994-12-18','10:10')];
 let cells=0,queries=0,certified=0,unresolved=0,distinctConflict=0,distinctMinimal=0;
 for(const b of fixtures){
 const d=matrix(b).overview(),m=prepare(b);assert.equal(m.status,'prepared-multi-stem-direction');
 const qs=stems.flatMap(s=>axes.slice(0,3).map(a=>q(s,a)));const pool=[];
 for(let i=0;i<qs.length;i++)for(let j=i+1;j<qs.length;j++)if(i%3!==j%3||i%7===0)pool.push([qs[i],qs[j]]);
 pool.push([q('Gap','thermal'),q('Gye','structure'),q('Im','mediation')],[q('Byeong','thermal'),q('Eul','disease-remedy')]);
 for(const query of pool){const v=m.query(query),w=oracle(d,query);assert.equal(v.status,'conditional-multi-stem-direction');assert.deepEqual(v.rows.map(r=>[r.signature,r.profile,r.status,r.states]),w.map(r=>[r.chart,r.profile,r.status,r.values]));
  for(const k of ['supported','excluded','unresolved'])assert.equal(v.summary[k],w.filter(r=>r.status===k).length);
  assert.deepEqual(v.minimalConflicts,mins(d,query));assert.equal(v.certifiedJointExclusion,w.every(r=>r.status==='excluded'));assert.equal(v.rankingAltered,false);assert.equal(v.countsAreProbabilities,false);assert.equal(v.actualUsefulGod,'not-established');
  assert.deepEqual(v.fixedProfilesSupportingEveryChart,d.profiles.filter(p=>w.filter(r=>r.profile===p).every(r=>r.status==='supported')));
  assert.equal(v.checkedJointCharts,new Set(w.filter(r=>r.status==='supported').map(r=>r.chart)).size);
  if(v.certifiedJointExclusion)certified++;if(v.summary.unresolved)unresolved++;if(v.separatelySupported&&v.certifiedJointExclusion&&query[0].stem!==query[1].stem)distinctConflict++;
  if(v.minimalConflicts.some(x=>x.length>1))distinctMinimal++;
  queries++;cells+=w.length;
 }
 assert.equal(m.query([qs[0],qs[0]]).status,'withheld');
 const bad=structuredClone(d);bad.rows[0].cells.pop();assert.equal(run(bad,[qs[0]]).status,'withheld');
 }
 console.log({queries,cells,certified,unresolved,distinctConflict,distinctMinimal});assert.ok(certified&&unresolved&&distinctConflict&&distinctMinimal);
});
