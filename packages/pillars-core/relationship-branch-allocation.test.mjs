import test from 'node:test';import assert from 'node:assert/strict';
import {chart,natalClockCoverageFor} from './index.mjs';
import {prepareRelationshipBranchAllocation as prepare} from './relationship-branch-allocation.mjs';
const keys=['year','month','day','hour'],pos=['A','B'].flatMap(p=>keys.map(k=>p+'-'+k)),signature=p=>keys.map(k=>p[k].pillar).join('|');
const exact=id=>({kind:'exact-witness',id}),broad=id=>({kind:'family-positions',id}),family=id=>id.split('/').map((s,i)=>i?s.split(':')[0]:s).join('/');
const common={zone:'Asia/Seoul',dayRule:'late-rat'},birth=(birthDate,birthTime='')=>({...common,birthDate,birthTime});
const charts=b=>b.birthTime?[chart(b).pillars]:natalClockCoverageFor(b).charts;
const pairs=[
 [0,'six-clash','Ja O|Chuk Mi|In Sin|Myo Yu|Jin Sul|Sa Hae'],
 [2,'mutual-punishment','Ja Myo'],[2,'self-punishment','Jin Jin|O O|Yu Yu|Hae Hae'],
 [2,'punishment-pair','In Sa|Sa Sin|In Sin|Chuk Sul|Sul Mi|Chuk Mi'],
 [3,'six-harmony','Ja Chuk|In Hae|Myo Sul|Jin Yu|Sa Sin|O Mi'],
 [4,'six-harm','Ja Mi|Chuk O|In Sa|Myo Jin|Sin Hae|Yu Sul'],
 [4,'six-break','Ja Yu|Chuk Jin|In Hae|Myo O|Sa Sin|Mi Sul']
];
const trios=[[1,'three-harmony','Sin Ja Jin|Hae Myo Mi|In O Sul|Sa Yu Chuk'],[1,'seasonal-meeting','In Myo Jin|Sa O Mi|Sin Yu Sul|Hae Ja Chuk'],[2,'punishment-trio','In Sa Sin|Chuk Sul Mi']];
const sorted=s=>s.split(' ').sort().join(' '),tables=Object.fromEntries([2,3].map(n=>[n,(n===2?pairs:trios).flatMap(([tier,rule,list])=>list.split('|').map(s=>({tier,rule,key:sorted(s)})))]));
function oracle(xs,scope){
 const events=[],emit=slots=>{
  const key=slots.map(i=>xs[i]).sort().join(' '),mask=slots.reduce((m,i)=>m|(1<<i),0),s=(mask&15)&&(mask&240)?'cross':(mask&15)?'A':'B';
  if(scope!=='all'&&scope!==s)return;
  for(const e of tables[slots.length])if(e.key===key)events.push({id:e.rule+'/'+slots.map(i=>pos[i]+':'+xs[i]).join('/'),tier:e.tier,mask});
 };
 for(let i=0;i<8;i++)for(let j=i+1;j<8;j++){emit([i,j]);for(let k=j+1;k<8;k++)emit([i,j,k]);}
 // Independent enumeration of all disjoint event subsets in catalog order,
 // not the engine's slot-based DP. Base five encodes max four per tier.
 let best=-1,optimal=[],leaves=0;
 const vector=()=>[0,0,0,0,0],score=v=>v.reduce((n,x)=>n*5+x,0);
 function walk(start,used,v,ids){leaves++;const n=score(v);if(n>best){best=n;optimal=[];}if(n===best)optimal.push({vector:[...v],ids:[...ids].sort()});
  for(let i=start;i<events.length;i++){const e=events[i];if(e.mask&used)continue;v[e.tier]++;ids.push(e.id);walk(i+1,used|e.mask,v,ids);ids.pop();v[e.tier]--;}
 }
 walk(0,0,vector(),[]);
 return {events,optimal,leaves};
}

function pairOracle(a,b){
 const xs=[...keys.map(k=>a[k].branch),...keys.map(k=>b[k].branch)],models=Object.fromEntries(['all','A','B','cross'].map(s=>[s,oracle(xs,s)]));
 return {a:signature(a),b:signature(b),models};
}
function match(model,qs){
 const ids=qs.map(q=>model.events.find(e=>q.kind==='exact-witness'?e.id===q.id:family(e.id)===q.id)?.id??null),needed=[...new Set(ids.filter(Boolean))];
 return {individual:ids.map(id=>id?model.optimal.filter(a=>a.ids.includes(id)).length:0),joint:ids.every(Boolean)?model.optimal.filter(a=>needed.every(id=>a.ids.includes(id))).length:0,ids};
}
function qScope(q){const owners=q.id.split('/').slice(1).map(x=>x[0]);return owners.every(x=>x==='A')?'A':owners.every(x=>x==='B')?'B':'cross';}
function separate(row,qs){return ['A','B','cross'].every(s=>{const sub=qs.filter(q=>qScope(q)===s);return !sub.length||match(row.models[s],sub).joint>0;});}
function mirrored(q){const [rule,...parts]=q.id.split('/'),swapped=parts.map(p=>(p[0]==='A'?'B':'A')+p.slice(1)).sort((a,b)=>pos.indexOf(a.split(':')[0])-pos.indexOf(b.split(':')[0]));return {...q,id:[rule,...swapped].join('/')};}
test('same A/B whole charts match independent exhaustive physical allocation, aliases, and mirrored candidates',()=>{
 const fixtures=[[birth('1994-03-18'),birth('1998-03-18','22:10')],[birth('1994-03-18'),birth('1998-03-18')],[birth('1994-03-18','00:10'),birth('1994-02-17','16:10')]];
 let evaluated=0,queries=0,conflicts=0,separateGreater=0,mirrors=0,leaves=0;
 for(const [a,b] of fixtures){
  const av=charts(a),bv=charts(b),rows=av.flatMap(A=>bv.map(B=>pairOracle(A,B))),view=prepare(a,b),reverse=prepare(b,a);
  assert.equal(view.status,'prepared-relationship-branch-allocation');assert.equal(view.coverage().candidatePairs,rows.length);leaves+=rows.reduce((n,r)=>n+Object.values(r.models).reduce((m,k)=>m+k.leaves,0),0);
  for(const scope of ['all','A','B','cross']){
   const catalog=view.catalog(scope),expected=new Map();for(const r of rows)for(const e of r.models[scope].events){
    const x=expected.get(e.id)??{detected:0,optimal:0};x.detected++;if(r.models[scope].optimal.some(a=>a.ids.includes(e.id)))x.optimal++;expected.set(e.id,x);
   }
   assert.deepEqual(new Set(catalog.exact.map(x=>x.id)),new Set(expected.keys()));
   for(const e of catalog.exact){const x=expected.get(e.id);assert.equal(e.detectedPairs,x.detected);assert.equal(e.optimalPairs,x.optimal);}
   const familyIds=catalog.families.filter(x=>x.optimalPairs).map(x=>x.id).slice(0,12),exactIds=catalog.exact.filter(x=>x.optimalPairs).map(x=>x.id);
   const conditions=familyIds.map(broad),qs=conditions.map(q=>[q]);
   for(let i=0;i<conditions.length;i++)for(let j=i+1;j<Math.min(conditions.length,i+4);j++)qs.push([conditions[i],conditions[j]]);
   const alias=exactIds.find(id=>familyIds.includes(family(id)));if(alias)qs.push([exact(alias),broad(family(alias))]);
   for(const q of qs){
    const actual=view.query(q,scope);assert.equal(actual.status,'conditional-same-pair-branch-allocation');
    let expectedJoint=0,expectedSeparate=0;
    for(let i=0;i<rows.length;i++){
     const x=rows[i],w=match(x.models[scope],q),r=actual.rows[i];assert.equal(r.a,x.a);assert.equal(r.b,x.b);
     assert.deepEqual(r.individual.map(y=>Number(y.count)),w.individual);assert.equal(Number(r.jointCount),w.joint);assert.equal(r.joint,w.joint>0);
     if(w.joint)assert.ok(x.models[scope].optimal.some(a=>JSON.stringify(a.ids)===JSON.stringify(r.jointExample)));
     if(scope==='all'){const yes=separate(x,q);assert.equal(r.separateScopesJoint,yes);expectedSeparate+=yes;}
     expectedJoint+=w.joint>0;evaluated++;
    }
    assert.equal(actual.joint,expectedJoint);if(scope==='all'){assert.equal(actual.separateScopesJoint,expectedSeparate);if(expectedSeparate>expectedJoint)separateGreater++;}
    if(actual.minimalConflict){assert.equal(actual.joint,0);assert.ok(actual.individual.every(x=>x.count>0));assert.ok(!rows.some(r=>match(r.models[scope],actual.minimalConflict.map(i=>q[i-1])).joint));conflicts++;}
    if(qs.indexOf(q)<4){
     const flipped=reverse.query(q.map(mirrored),scope==='A'?'B':scope==='B'?'A':scope);assert.equal(flipped.joint,actual.joint);assert.deepEqual(flipped.individual.map(x=>x.count),actual.individual.map(x=>x.count));mirrors++;
    }queries++;
   }
  }
 }
 assert.ok(evaluated>5000&&conflicts&&separateGreater&&mirrors);console.log({evaluated,queries,conflicts,separateGreater,mirrors,leaves});
});
test('does not infer missing chart data or accept forged physical identities; detached output',()=>{
 assert.equal(prepare(birth('1994-04-05','09:31'),birth('1998-03-18','22:10')).status,'withheld');
 const v=prepare(birth('1994-03-18'),birth('1998-03-18','22:10')),catalog=v.catalog('all'),q=broad(catalog.families.find(e=>e.optimalPairs).id),before=v.query([q]);
 const changed=v.query([q]);changed.rows[0].a='bad';assert.deepEqual(v.query([q]),before);
 for(const qs of [[],[q,q],[broad('six-clash/B-year/A-year')],[exact('six-clash/A-year:bad/B-day:Ja')],[broad('six-clash/A-unknown/B-day')]])assert.equal(v.query(qs).status,'withheld');
 const copy=v.catalog('all');copy.exact.length=0;assert.deepEqual(v.catalog('all'),catalog);
});
