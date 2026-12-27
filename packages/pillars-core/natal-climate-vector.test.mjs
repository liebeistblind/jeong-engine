import assert from 'node:assert/strict';
import test from 'node:test';
import {chart,natalClimateObservationsFor} from './index.mjs';
import {classifyVector,proposedClimateVector} from './natal-climate-vector.mjs';
const positions=['year','month','day','hour'];
const axes=['stem','branch'];
// Independently declared signs, no calls to production membership for expected values.
const S={Gap:[1,0],Eul:[1,0],Byeong:[1,-1],Jeong:[1,-1],Mu:[1,-1],Gi:[-1,1],Gyeong:[-1,0],Sin:[-1,0],Im:[-1,1],Gye:[-1,1]};
const B={Ja:[-1,1],Chuk:[-1,1],In:[1,0],Myo:[1,0],Jin:[0,1],Sa:[1,-1],O:[1,-1],Mi:[1,-1],Sin:[-1,0],Yu:[-1,0],Sul:[0,-1],Hae:[-1,1]};
function oracle(reading){
 let t=0,m=0;
 for(const position of positions){
  const pillar=reading.pillars[position];
  for(const axis of axes){
   const [x,y]=(axis==='stem'?S:B)[pillar[axis]];
   t+=x;m+=y;
  }
 }
 const [a,b]=B[reading.pillars.month.branch];
 return [t+2*a,m+2*b];
}
test('same distance does not collapse direction; all boundary bands are deterministic',()=>{
 assert.deepEqual(classifyVector(2,-4),{T:2,M:-4,distance:6,band:'mild'});
 assert.deepEqual(classifyVector(5,-1),{T:5,M:-1,distance:6,band:'mild'});
 let count=0;
 for(let t=-10;t<=10;t++)for(let m=-10;m<=10;m++){
  const n=Math.abs(t)+Math.abs(m);
  assert.deepEqual(classifyVector(t,m),{T:t,M:m,distance:n,band:n<7?'mild':n<13?'elevated':'extreme'});count++;
 }
 assert.equal(count,441);
});
test('real charts retain physical slots and seasonal witness; compare independent tables',()=>{
 let count=0;
 for(let y=1980;y<2025;y+=4)for(let month=1;month<=12;month++)for(const hour of ['02:10','10:10','18:10']){
  const r=chart({birthDate:`${y}-${String(month).padStart(2,'0')}-18`,birthTime:hour,zone:'Asia/Seoul'});
  const actual=proposedClimateVector(natalClimateObservationsFor(r)), [t,m]=oracle(r);
  assert.equal(actual.result.T,t);assert.equal(actual.result.M,m);
  assert.equal(actual.contributions.length,8);
  assert.equal(new Set(actual.contributions.map(x=>x.id)).size,8);
  assert.equal(actual.baseline.sourceWitness,'month/branch');
  count++;
 }
 assert.equal(count,432);
});
test('unknown birth and term boundary withhold vector and preserve checked components',()=>{
 for(const d of [{birthDate:'1994-03-18'},{birthDate:'1994-04-05',birthTime:'09:31'},{birthDate:'2024-02-04',birthTime:'17:26'}]){
  const o=natalClimateObservationsFor(chart({...d,zone:'Asia/Seoul'}));
  const v=proposedClimateVector(o);
  assert.equal(v.status,'withheld');assert.equal(v.result,null);
  assert.equal(v.withheld.length,o.withheld);
  assert.equal(v.contributions.filter(x=>x.vector===null).length,o.withheld);
  assert.ok(v.contributions.some(x=>x.vector!==null));
 }
});
test('no duplicate witnesses or fictitious neutral missing values',()=>{
 const r=natalClimateObservationsFor(chart({birthDate:'2000-01-11',birthTime:'10:10',zone:'Asia/Seoul'}));
 assert.throws(()=>proposedClimateVector({...r,slots:[...r.slots,r.slots[0]]}),/duplicate/);
 const partial=proposedClimateVector({...r,slots:r.slots.filter(x=>x.position!=='hour')});
 assert.equal(partial.result,null);assert.deepEqual(partial.withheld,['hour/stem','hour/branch']);
 const v=proposedClimateVector(r);
 assert.deepEqual(v.contributions.find(x=>x.id==='day/branch').vector,{T:0,M:1});
});
