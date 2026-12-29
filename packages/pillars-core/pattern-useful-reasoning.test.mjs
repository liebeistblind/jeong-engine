import test from 'node:test';import assert from 'node:assert/strict';
import {preparePatternUsefulReasoning as prepare} from './pattern-useful-reasoning.mjs';
import {preparePatternPaths} from './natal-pattern-path-evidence.mjs';
import {prepareMultiAxisProfileSensitivity as matrix} from './multi-axis-profile-sensitivity.mjs';
const roles=['direct-wealth','eating-god','direct-resource','seven-killings','hurting-officer','indirect-resource'];
const pathKinds=['same-phase','incoming-generation','incoming-control','control-of-controller','generation-bridge'];
const axisSets=[['thermal','structure'],['thermal','moisture'],['moisture','structure','mediation']];
const evalStates=states=>states.includes('opposes')||states.includes('neutral')?'excluded':states.every(s=>s==='supports')?'supported':'unresolved';
function existential(choices){return choices.some(s=>s==='supported')?'supported':choices.some(s=>s==='unresolved')?'unresolved':'excluded';}
function conjunction(choices){return choices.some(s=>s==='excluded')?'excluded':choices.every(s=>s==='supported')?'supported':'unresolved';}
function expected(row,cell,q){
 const c=row.candidates.find(x=>x.category===q.category),w=Object.fromEntries(row.witnesses.map(x=>[x.id,x]));
 if(!c)return [];
 return c.paths.filter(p=>p.kind===q.kind&&(q.visibility==='all'||p.allOuter)).flatMap(p=>{
  const pos=q.contributor==='source'?0:1,entry=w[p.witnessIds[pos]];
  if(q.position&&entry.position!==q.position||q.channel&&(q.channel==='visible')!==(entry.axis==='stem'))return [];
  const a=cell.stems.find(s=>s.stem===entry.stem),states=q.axes.map(x=>a.axes[x].state);
  return [{key:p.witnessIds.join('>'),witness:entry.id,states,state:evalStates(states),stem:entry.stem}];
 });
}
test('same-chart and same-physical-occurrence proof matches independent path and axis join',()=>{
 const base={zone:'Asia/Seoul',dayRule:'midnight'},births=[];
 for(let m=1;m<=12;m++)for(const birthTime of ['','14:10'])births.push({...base,birthDate:'1994-'+String(m).padStart(2,'0')+'-18',birthTime});
 births.push({...base,birthDate:'1994-04-05',birthTime:'09:31'});
 let queries=0,cells=0,pathChecks=0,joint=0,unresolved=0,exclusive=0,sharedPositive=0;
 for(const b of births){
  const p=prepare(b);assert.equal(p.status,'prepared-pattern-useful-reasoning',p.reason);
  const a=preparePatternPaths(b).overview(),m=matrix(b,{basis:b.birthTime?'recorded-minute':'standard'}).overview();
  for(const profile of a.profiles)for(const category of roles)for(const kind of pathKinds){
   const q={category,kind,visibility:'all',contributor:kind==='generation-bridge'?'intermediate':'source',axes:axisSets[pathKinds.indexOf(kind)%axisSets.length]};
   const r={category,kind:'same-phase',visibility:kind==='same-phase'?'outer':'all',contributor:'source',axes:q.axes};
   for(const sharedContributor of [false,true]){
    const query=p.query({profile,requirements:[q,r],sharedContributor});
    assert.equal(query.status,'checked-pattern-useful-reasoning',query.reason);assert.equal(query.selectedBirthSecond,null);assert.equal(query.ranking,null);
    assert.equal(query.rows.length,a.rows.length);queries++;
    for(const row of query.rows){
     const raw=a.rows.find(x=>x.signature===row.signature),cell=m.rows.find(x=>x.signature===row.signature).cells.find(x=>x.profile===profile),oracle=[q,r].map(req=>expected(raw,cell,req));
     for(let i=0;i<2;i++){
      const got=row.parts[i],paths=oracle[i];
      assert.deepEqual(got.paths.map(x=>({key:x.witnessIds.join('>'),witness:x.contributor,states:x.axisStates.map(s=>s.state),state:x.state,stem:x.stem})),paths);
      assert.equal(got.state,existential(paths.map(x=>x.state)));pathChecks+=paths.length;
     }
     const apart=conjunction(oracle.map(x=>existential(x.map(v=>v.state))));
     const common=[...new Set(oracle[0].map(x=>x.witness))].filter(id=>oracle[1].some(x=>x.witness===id));
     const shared=existential(common.map(id=>conjunction(oracle.map(x=>existential(x.filter(v=>v.witness===id).map(v=>v.state))))));
     assert.equal(row.independentState,apart);assert.equal(row.state,sharedContributor?shared:apart);
     if(sharedContributor){assert.deepEqual(row.sharedContributors.map(x=>x.id),common);exclusive+=apart==='supported'&&shared==='excluded';sharedPositive+=shared==='supported';}
     cells++;joint+=row.state==='supported';unresolved+=row.state==='unresolved';
    }
   }
  }
 }
 console.log({birthInputs:births.length,queries,cells,pathChecks,joint,unresolved,independentButExcludedSameContributor:exclusive,sharedPositive});
 assert.ok(joint&&unresolved&&exclusive&&sharedPositive);
});
test('input snapshot, absent category, explicit hidden/visible and unavailable axes keep guarded traces',()=>{
 const b={zone:'Asia/Seoul',dayRule:'midnight',birthDate:'1994-04-05',birthTime:'09:31'},m=prepare(b),profile='ordered-roots-base',axes=['thermal','structure'];
 const requirements=[{category:'direct-wealth',kind:'same-phase',visibility:'outer',contributor:'source',axes},{category:'eating-god',kind:'same-phase',visibility:'outer',contributor:'source',axes}];
 const q=m.query({profile,requirements,sharedContributor:false});
 assert.equal(q.rows.length,2);assert.equal(q.counts.excluded,2);assert.deepEqual(q.rows.map(x=>x.intervals[0].elapsedMs),[51806,8194]);
 b.birthDate='2000-01-01';b.birthTime='';assert.deepEqual(m.query({profile,requirements,sharedContributor:false}),q);
 for(const invalid of [[,requirements[0]],[requirements[0],,],[{...requirements[0],axes:[,'thermal']}],[{...requirements[0],axes:['thermal',,'structure']}]])assert.equal(m.query({profile,requirements:invalid}).status,'withheld');
 assert.equal(m.query({profile,requirements:[requirements[0],requirements[0]]}).status,'withheld');
 assert.equal(m.query({profile,requirements:[{...requirements[0],contributor:'intermediate'}]}).status,'withheld');
 assert.equal(m.query({profile,requirements:[requirements[0]],sharedContributor:true}).status,'withheld');
 const withheld=m.query({profile,requirements:[{...requirements[0],axes:['thermal','disease-remedy']} ]});
 assert.equal(withheld.counts.supported,0);
 for(const r of withheld.rows)for(const p of r.parts[0].paths)assert.equal(p.axisStates.find(x=>x.axis==='disease-remedy').state,'withheld');
});

test('overview retains exact month slots and exposure separately for each physical candidate',()=>{
 const model=prepare({zone:'Asia/Seoul',dayRule:'midnight',birthDate:'1994-04-05',birthTime:'09:31'}),v=model.overview();
 assert.deepEqual(v.rows.map(x=>[x.intervals[0].elapsedMs,x.eligible.map(y=>y.category)]),[[51806,['direct-wealth']],[8194,['eating-god','direct-resource']]]);
 assert.ok(v.rows.every(x=>x.roster.length&&x.roster.every(y=>!y.exactVisible.includes('day'))));
 v.rows.length=0;assert.equal(model.overview().rows.length,2);
});
