import assert from 'node:assert/strict';
import test from 'node:test';
import {stemAllocationGraph} from './natal-stem-allocation.mjs';
import {chart,natalClockCoverageFor,natalStemAllocationFor,natalStemAllocationPossibilitiesFor,jointStemAllocation} from './index.mjs';
const stems=['Gap','Eul','Byeong','Jeong','Mu','Gi','Gyeong','Sin','Im','Gye'];
const pos=['year','month','day','hour'];
const expectedPhase=['Earth','Metal','Water','Wood','Fire'];
function oracle(p,adjacentOnly){
 const vertices=pos.map((k,i)=>p[k]?i:-1).filter(x=>x>=0);
 function walk(v){
  if(!v.length)return [[]];
  const [a,...other]=v,result=walk(other);
  for(const b of other){
   const x=stems.indexOf(p[pos[a]].stem),y=stems.indexOf(p[pos[b]].stem);
   if(Math.abs(x-y)!==5||(adjacentOnly&&b-a!==1))continue;
   const key=pos[a]+'/'+pos[b]+'/'+expectedPhase[Math.min(x,y)];
   for(const route of walk(other.filter(k=>k!==b)))result.push([key,...route]);
  }
  return result;
 }
 const paths=walk(vertices),best=Math.max(...paths.map(x=>x.length));
 return {size:best,assignments:paths.filter(x=>x.length===best)};
}
const stable=xs=>xs.map(a=>a.slice().sort().join('|')).sort();
function compare(p){
 const q=stemAllocationGraph(p);
 for(const [name,direct] of [['direct',true],['all',false]]){
  const ref=oracle(p,direct);assert.equal(q[name].size,ref.size);
  assert.deepEqual(stable(q[name].assignments),stable(ref.assignments));
 }
 for(const x of q.edges){
  assert.equal(x.actualEffect,'conditional-unresolved');
  assert.equal(x.adjacent,pos.indexOf(x.positions[1])-pos.indexOf(x.positions[0])===1);
  assert.equal(x.competeWith,undefined);
  for(const qid of x.competesWith)assert.ok(q.edges.find(y=>y.id===qid).positions.some(p=>x.positions.includes(p)));
 }
 return q;
}
test('every synthetic visible-stem arrangement plus missing-hour arrangements',()=>{
 let competition=0,different=0,clash=0,checks=0;
 for(let n=0;n<10000;n++){
  const p=Object.fromEntries(pos.map((k,i)=>[k,{stem:stems[Math.floor(n/10**i)%10],branch:'Ja'}]));
  const q=compare(p);
  competition+=+q.hasCompetition;different+=+(JSON.stringify(stable(q.direct.assignments))!==JSON.stringify(stable(q.all.assignments)));
  clash+=+q.edges.some(e=>e.coexistingClashes.length);checks++;
  if(n<1000){delete p.hour;const u=compare(p);assert.deepEqual(u.unknownPositions,['hour']);assert.equal(u.scope,'visible-stems-only');checks++;}
 }
 assert.ok(competition&&different&&clash);console.log({checks,competition,different,clash});
});
test('actual calendar charts and whole unknown-hour candidates remain separate',()=>{
 let charts=0,competition=0,searches=0,alternatives=0,example;
 for(let y=1988;y<=2024;y+=4)for(let m=1;m<=12;m++)for(const birthTime of ['02:10','10:10','18:10']){
  const birthDate=y+'-'+String(m).padStart(2,'0')+'-18';const c=chart({birthDate,birthTime,zone:'Asia/Seoul'}),q=compare(c.pillars);charts++;
  if(q.hasCompetition){competition++;example??={birthDate,birthTime,pillars:c.pillars,edges:q.edges,all:q.all};}
  alternatives+=+(q.all.assignments.length>1);
 }
 for(const birthDate of ['1994-03-18','2024-02-04','1988-07-01','2026-12-27']){
  const c=natalClockCoverageFor({birthDate,zone:'Asia/Seoul'});
  const signatures=new Set();for(const p of c.charts){
   const sig=pos.map(k=>p[k].pillar).join('|');assert.ok(!signatures.has(sig));signatures.add(sig);compare(p);searches++;
  }
 }
 assert.ok(competition&&alternatives&&searches);console.log({charts,competition,alternatives,searches,example:example&&{birthDate:example.birthDate,birthTime:example.birthTime,edges:example.edges,all:example.all}});
});

test('public API uses the recorded solar-minute boundary and does not select an unknown birth chart',()=>{
 const input={birthDate:'1994-04-05',zone:'Asia/Seoul'};
 const edge=natalStemAllocationFor(chart({...input,birthTime:'09:31'}));
 assert.ok(edge.unknownPositions.includes('month'));
 assert.equal(edge.complete,false);
 assert.ok(edge.edges.every(e=>!e.positions.includes('month')));
 const full=natalStemAllocationPossibilitiesFor(input);
 const coverage=natalClockCoverageFor(input);
 assert.equal(full.candidates.length,coverage.charts.length);
 assert.equal(new Set(full.candidates.map(c=>c.signature)).size,full.candidates.length);
 for(const {signature,graph} of full.candidates){
   const candidate=coverage.charts.find(p=>['year','month','day','hour'].map(k=>p[k].pillar).join('|')===signature);
   assert.deepEqual(graph,stemAllocationGraph(candidate));
   assert.equal(graph.complete,true);
 }
 assert.equal(natalStemAllocationPossibilitiesFor({...input,birthTime:'09:31'}).candidates,null);
});

test('joint allocation cannot use the same physical stem twice, including whole-chart candidates',()=>{
 const input={birthDate:'1988-02-18',birthTime:'02:10',zone:'Asia/Seoul'};
 const domain=natalStemAllocationPossibilitiesFor(input);
 const ids=domain.baseline.edges.map(e=>e.id);
 assert.equal(ids.length,2);
 assert.equal(jointStemAllocation({candidates:[]},ids).status,'withheld');
 const result=jointStemAllocation(domain,ids);
 assert.ok(result.individual.every(x=>x.possible.length===1));
 assert.deepEqual(result.joint,{possible:[],excluded:['recorded-birth-chart'],withheld:[]});
 const edge=natalStemAllocationPossibilitiesFor({birthDate:'1994-04-05',birthTime:'09:31',zone:'Asia/Seoul'});
 assert.deepEqual(jointStemAllocation(edge,ids).joint,{possible:[],excluded:[],withheld:['recorded-birth-chart']});
 let cases=0,queries=0,disjoint=0;
 for(let y=1994;y<=2024;y+=3)for(const m of [1,2,4,7,10]){
  const d=natalStemAllocationPossibilitiesFor({birthDate:`${y}-${String(m).padStart(2,'0')}-04`,zone:'Asia/Seoul'});cases++;
  const ids=[...new Set(d.candidates.flatMap(c=>c.graph.edges.map(e=>e.id)))];
  for(let i=0;i<ids.length;i++)for(let j=i+1;j<ids.length;j++)for(const model of ['all','direct']){
   const q=[ids[i],ids[j]],v=jointStemAllocation(d,q,{model});queries++;
   const oracle=d.candidates.filter(c=>c.graph[model].assignments.some(a=>a.includes(q[0])&&a.includes(q[1]))).map(c=>c.signature);
   assert.deepEqual(v.joint.possible,oracle);
   assert.equal(v.joint.possible.length+v.joint.excluded.length+v.joint.withheld.length,v.expected);
   if(v.individual.every(x=>x.possible.length)&&!oracle.length)disjoint++;
  }
 }
 assert.ok(queries>0&&disjoint>0);console.log({cases,queries,disjoint});
});
