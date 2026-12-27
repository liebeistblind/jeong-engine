import assert from 'node:assert/strict';
import test from 'node:test';
import {natalClockCoverageFor,natalClimateVectorPossibilitiesFor as climateVectorForBirth} from './index.mjs';
const S={Gap:[1,0],Eul:[1,0],Byeong:[1,-1],Jeong:[1,-1],Mu:[1,-1],Gi:[-1,1],Gyeong:[-1,0],Sin:[-1,0],Im:[-1,1],Gye:[-1,1]};
const B={Ja:[-1,1],Chuk:[-1,1],In:[1,0],Myo:[1,0],Jin:[0,1],Sa:[1,-1],O:[1,-1],Mi:[1,-1],Sin:[-1,0],Yu:[-1,0],Sul:[0,-1],Hae:[-1,1]};
function oracle(p){const q=Object.values(p).flatMap(x=>[S[x.stem],B[x.branch]]);const base=B[p.month.branch];return [q.reduce((s,x)=>s+x[0],2*base[0]),q.reduce((s,x)=>s+x[1],2*base[1])];}
test('all feasible charts keep their complete joint vectors and physical witnesses, no cross-pairing',()=>{
 const inputs=[
 {birthDate:'1994-04-05',zone:'Asia/Seoul'},
 {birthDate:'2024-02-04',zone:'Asia/Seoul'},
 {birthDate:'1988-07-01',zone:'Asia/Seoul',dayRule:'late-rat'},
 {birthDate:'2018-11-04',zone:'America/Sao_Paulo'},
 {birthDate:'2024-11-03',zone:'America/New_York'},
 {birthDate:'2024-04-07',zone:'Australia/Lord_Howe'},
 {birthDate:'2024-03-20',zone:'Asia/Seoul',birthLongitude:127.5}];
 let n=0, distinctVectors=0;
 for(const input of inputs){
  const expected=natalClockCoverageFor(input), x=climateVectorForBirth(input);
  assert.equal(x.baseline.result,null);
  assert.equal(x.candidates.length,expected.charts.length);
  const bySignature=new Map(x.candidates.map(c=>[c.signature,c]));
  for(const p of expected.charts){
   const key=['year','month','day','hour'].map(k=>p[k].pillar).join('|');
   const c=bySignature.get(key);assert.ok(c);assert.ok(c.recordedClockWindows.length);
   const [T,M]=oracle(p);assert.deepEqual([c.vector.result.T,c.vector.result.M],[T,M]);
   n++;
  }
  assert.equal(x.outcomes.reduce((n,v)=>n+v.chartSignatures.length,0),x.candidates.length);
  assert.equal(x.reasonTrace.weighting,'none'); distinctVectors+=x.outcomes.length;
 }
 console.log(`Independent full chart vector checks: ${n}; grouped distinct outcomes: ${distinctVectors}`);
 assert.ok(n>70);
});
test('known minute does not pretend to enumerate unknown seconds at term edges',()=>{
 const r=climateVectorForBirth({birthDate:'1994-04-05',birthTime:'09:31',zone:'Asia/Seoul'});
 assert.equal(r.mode,'recorded-minute');assert.equal(r.candidates,null);assert.equal(r.baseline.result,null);
 const known=climateVectorForBirth({birthDate:'1994-03-18',birthTime:'10:10',zone:'Asia/Seoul'});
 assert.equal(known.baseline.status,'modeled');assert.equal(known.candidates,null);
});
