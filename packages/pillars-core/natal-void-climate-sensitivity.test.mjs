import test from 'node:test';
import assert from 'node:assert/strict';
import {chart,natalClockCoverageFor} from './index.mjs';
import {prepareNatalVoidRootContext as prepare} from './natal-haegong-root-context.mjs';
import {natalVoidClimateSensitivity as pair,pairedClimateStructuralEnvelope as envelope} from './natal-void-climate-sensitivity.mjs';
const pos=['year','month','day','hour'];
// Independent symbolic membership roster used only by the oracle, not production.
const S={Gap:[1,0],Eul:[1,0],Byeong:[1,-1],Jeong:[1,-1],Mu:[1,-1],Gi:[-1,1],Gyeong:[-1,0],Sin:[-1,0],Im:[-1,1],Gye:[-1,1]};
const B={Ja:[-1,1],Chuk:[-1,1],In:[1,0],Myo:[1,0],Jin:[0,1],Sa:[1,-1],O:[1,-1],Mi:[1,-1],Sin:[-1,0],Yu:[-1,0],Sul:[0,-1],Hae:[-1,1]};
function oracle(p,omit){let [T,M]=B[p.month.branch].map(x=>2*x);for(const k of pos){const [t,m]=S[p[k].stem];T+=t;M+=m;if(!omit.includes(k)){const [t,m]=B[p[k].branch];T+=t;M+=m;}}const distance=Math.abs(T)+Math.abs(M);return {T,M,distance,band:distance<7?'mild':distance<13?'elevated':'extreme'};}
const sig=p=>pos.map(k=>p[k].pillar).join('|');
const dir=x=>x<0?'decrease':x>0?'increase':'unchanged';
test('432 actual charts × all sixteen physical branch omission masks reconcile independent climate arithmetic',()=>{
 let charts=0,cases=0,neutral=0,warmer=0,colder=0,distUp=0,distDown=0,distSame=0,bandChange=0;
 for(let y=1980;y<2025;y+=4)for(let m=1;m<=12;m++)for(const t of ['02:10','10:10','18:10']){
  const p=chart({birthDate:y+'-'+String(m).padStart(2,'0')+'-18',birthTime:t,zone:'Asia/Seoul'}).pillars;charts++;
  const original=oracle(p,[]);
  for(let mask=0;mask<16;mask++){
   const om=pos.filter((_,i)=>mask>>i&1),q=pair(p,om),after=oracle(p,om);
   assert.equal(q.status,'counterfactual-only');assert.deepEqual(q.baseline,original);assert.deepEqual(q.after,after);assert.deepEqual(q.difference,{T:after.T-original.T,M:after.M-original.M,distance:after.distance-original.distance});
   assert.deepEqual(q.season.vector,{T:2*B[p.month.branch][0],M:2*B[p.month.branch][1]});assert.equal(q.season.unchanged,true);assert.deepEqual(q.rows.filter(r=>r.removed).map(r=>r.id),om.map(k=>k+'/branch'));assert.equal(q.actualClimateEffect,'not-established');
   cases++;if(q.difference.T===0&&q.difference.M===0)neutral++;if(q.difference.T>0)warmer++;if(q.difference.T<0)colder++;if(q.difference.distance>0)distUp++;else if(q.difference.distance<0)distDown++;else distSame++;if(q.after.band!==q.baseline.band)bandChange++;
  }
 }
 assert.equal(charts,432);assert.equal(cases,6912);assert.ok(neutral&&warmer&&colder&&distUp&&distDown&&bandChange);console.log(JSON.stringify({charts,cases,neutral,warmer,colder,distUp,distDown,distSame,bandChange}));
});
test('only same real candidate conditions can join climate and structural directions',()=>{
 const common={zone:'Asia/Seoul',birthTime:'',dayRule:'late-rat'};
 const fixtures=[{...common,birthDate:'1994-03-18'},{...common,birthDate:'1994-04-05'},{...common,birthDate:'2000-01-01',birthLongitude:127.47},{...common,birthDate:'1988-07-01'},{...common,birthDate:'1994-03-18',birthTime:'10:10'}];
 const qs=[];for(const a of ['day','year'])for(const t of pos)for(const c of ['any','harmony','clash','punishment','noble'])qs.push({anchor:a,target:t,contact:c});
 let all=0,matched=0,duplicate=0,ambiguous=0,opposed=0,example=null,withheld=0;
 for(const b of fixtures){const p=prepare(b), charts=b.birthTime?[chart(b).pillars]:natalClockCoverageFor(b).charts, bySig=new Map(charts.map(x=>[sig(x),x]));
  const combos=qs.map(q=>[q]);for(let i=0;i<qs.length;i++)for(let j=i+1;j<qs.length;j++)if((i+j)%7===0||qs[i].target===qs[j].target&&qs[i].contact==='any'&&qs[j].contact==='any')combos.push([qs[i],qs[j]]);
  for(const q of combos){const r=p.query(q),rows=r.rows.map(x=>({...x,climate:x.joint?pair(bySig.get(x.signature),x.hypotheticalOmittedPositions):null})),e=envelope(rows),expected=new Map();
   for(const x of rows){all++;if(!x.joint)continue;matched++;const a=oracle(bySig.get(x.signature),[]),z=oracle(bySig.get(x.signature),x.hypotheticalOmittedPositions),d=z.distance-a.distance,s=x.structural.difference,k=dir(d)+'/'+dir(s);const list=expected.get(k)??[];list.push(x.signature);expected.set(k,list);if(d*s<0){opposed++;example??={birth:b.birthDate,signature:x.signature,conditions:q,climateBefore:a,climateAfter:z,structuralChange:s};}if(q.length>x.hypotheticalOmittedPositions.length)duplicate++;}
   assert.equal(e.matchedCandidateCount,r.joint);assert.equal(e.modeledCandidateCount,r.joint);assert.deepEqual(e.jointDirections.map(x=>[x.climateDistance+'/'+x.structuralUnits,x.signatures]),[...expected]);assert.equal(e.countsAreProbabilities,false);if(expected.size>1)ambiguous++;
   if(rows.some(x=>x.joint)){const bad=rows.map(x=>({...x,climate:x.joint?null:x.climate}));const w=envelope(bad);assert.equal(w.modeledCandidateCount,0);assert.equal(w.withheldCandidateCount,r.joint);assert.deepEqual(w.jointDirections,[]);withheld++;}
  }
 }
 assert.ok(all&&matched&&duplicate&&opposed&&ambiguous&&withheld);console.log(JSON.stringify({all,matched,duplicate,ambiguous,opposed,withheld,example}));
});
test('never remove the seasonal witness, create neutral missing signs, or share returned rows',()=>{
 const p=chart({birthDate:'2000-01-11',birthTime:'10:10',zone:'Asia/Seoul'}).pillars;
 assert.deepEqual(pair(p,['month','month']),pair(p,['month']));assert.throws(()=>pair(p,['bad']),/valid/);
 const unknown=structuredClone(p);delete unknown.hour;const w=pair(unknown,['hour']);assert.equal(w.status,'withheld');assert.deepEqual(w.withheld,['hour/stem','hour/branch']);
 const a=pair(p,['month']);a.season.vector.T=999;a.rows[0].before={T:999,M:999};assert.notEqual(pair(p,['month']).season.vector.T,999);
});
