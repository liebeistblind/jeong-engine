import test from 'node:test';import assert from 'node:assert/strict';
import {prepareNatalVoidRootContext as prepare} from './natal-haegong-root-context.mjs';
import {chart,natalClockCoverageFor,hiddenStemsFor} from './index.mjs';
const positions=['year','month','day','hour'],stems='Gap Eul Byeong Jeong Mu Gi Gyeong Sin Im Gye'.split(' '),branches='Ja Chuk In Myo Jin Sa O Mi Sin Yu Sul Hae'.split(' ');
const phase=s=>stems.indexOf(s)>>1,sig=p=>positions.map(k=>p[k].pillar).join('|');
const code=s=>s.split(' ').map(x=>branches.indexOf(x)).sort((a,b)=>a-b).join(',');
const defs={harmony:['Ja Chuk','In Hae','Myo Sul','Jin Yu','Sa Sin','O Mi','Sin Ja Jin','Hae Myo Mi','In O Sul','Sa Yu Chuk','In Myo Jin','Sa O Mi','Sin Yu Sul','Hae Ja Chuk'],clash:['Ja O','Chuk Mi','In Sin','Myo Yu','Jin Sul','Sa Hae'],punishment:['Ja Myo','Jin Jin','O O','Yu Yu','Hae Hae','In Sa Sin','Chuk Sul Mi']};const rules=Object.fromEntries(Object.entries(defs).map(([k,v])=>[k,new Set(v.map(code))]));
const noble={Gap:['Chuk','Mi'],Mu:['Chuk','Mi'],Gyeong:['Chuk','Mi'],Eul:['Ja','Sin'],Gi:['Ja','Sin'],Byeong:['Hae','Yu'],Jeong:['Hae','Yu'],Sin:['In','O'],Im:['Myo','Sa'],Gye:['Myo','Sa']};
function met(p,q){
 const a=p[q.anchor],first=(12+branches.indexOf(a.branch)-stems.indexOf(a.stem))%12,voidPair=[branches[(first+10)%12],branches[(first+11)%12]],target=p[q.target].branch;
 if(!voidPair.includes(target))return false;if(q.contact==='any')return true;if(q.contact==='noble')return noble[p.day.stem].includes(target);
 for(let mask=1;mask<16;mask++){const ids=positions.filter((_,i)=>mask>>i&1);if(!ids.includes(q.target)||ids.length<2||ids.length>3)continue;if(rules[q.contact].has(code(ids.map(k=>p[k].branch).join(' '))))return true;}return false;
}
function expectedRoots(p,stem,omitted){
 const s=p[stem].stem,rows=positions.flatMap(k=>hiddenStemsFor(p[k].branch).map(h=>({id:k+'/hidden/'+h.role,position:k,stem:h.stem})));
 const make=rows=>({baseline:rows,atHypotheticallyOmittedPositions:rows.filter(r=>omitted.includes(r.position)),retained:rows.filter(r=>!omitted.includes(r.position)),conditionalState:rows.some(r=>!omitted.includes(r.position))?'retained':rows.length?'no-retained-root-under-hypothesis':'no-root-in-baseline'});
 return {stem:s,exact:make(rows.filter(r=>r.stem===s)),samePhase:make(rows.filter(r=>r.stem!==s&&phase(r.stem)===phase(s)))};
}
const qs=[];for(const anchor of ['year','day'])for(const target of positions)for(const contact of ['any','harmony','clash','punishment','noble'])qs.push({anchor,target,contact});
const b={birthDate:'1994-03-18',birthTime:'',zone:'Asia/Seoul',dayRule:'late-rat'};
const fixtures=[{...b,birthTime:'10:10'},b,{...b,birthDate:'1994-04-05'},{...b,birthDate:'2000-01-01',birthLongitude:127.47},{...b,birthDate:'1988-07-01'},{...b,birthDate:'2000-03-01'}];
test('actual physical root witnesses are retained or omitted once only under an explicit same-chart void/contact hypothesis',()=>{
 let single=0,joint=0,removed=0,retained=0,duplicates=0,conflicts=0,example=null;
 for(const birth of fixtures){
  const view=prepare(birth),charts=birth.birthTime?[chart(birth).pillars]:natalClockCoverageFor(birth).charts;assert.equal(view.status,'prepared-natal-void-root-context');assert.equal(view.candidateCount,charts.length);
  const combos=qs.map((_,i)=>[i]);for(let i=0;i<qs.length;i++)for(let j=i+1;j<qs.length;j++)if((i+j)%5===0||qs[i].target===qs[j].target&&qs[i].contact==='any'&&qs[j].contact==='any')combos.push([i,j]);combos.push([0,5,13],[4,12,23,30]);
  for(const ids of combos)for(const stem of ['day','month']){
   const q=ids.map(i=>qs[i]),result=view.query(q,stem);assert.equal(result.status,'conditional-root-omission-evidence');assert.equal(result.actualRootSuppression,'not-established');
   for(const [i,row] of result.rows.entries()){
    const p=charts[i],individual=q.map(x=>met(p,x)),all=individual.every(Boolean);assert.equal(row.signature,sig(p));assert.deepEqual(row.individual,individual);assert.equal(row.joint,all);assert.deepEqual(row.baseline,expectedRoots(p,stem,[]));
    if(all){const omitted=positions.filter(k=>q.some(x=>x.target===k));assert.deepEqual(row.hypotheticalOmittedPositions,omitted);assert.deepEqual(row.roots,expectedRoots(p,stem,omitted));if(q.length>omitted.length)duplicates++;
     if(row.roots.exact.atHypotheticallyOmittedPositions.length){removed++;if(row.roots.exact.retained.length)retained++;example??={birth:birth.birthDate,signature:row.signature,conditions:q,stem,omitted,roots:row.roots.exact};}
    }else{assert.equal(row.hypotheticalOmittedPositions,null);assert.equal(row.roots,null);}
    if(ids.length===1)single++;else joint++;
   }
   if(result.minimalConflict){assert.equal(result.joint,0);assert.ok(result.individual.every(n=>n>0));conflicts++;}
  }
 }
 assert.ok(single&&joint&&removed&&duplicates);console.log(JSON.stringify({single,joint,removed,retained,duplicates,conflicts,example}));
});
test('recorded boundary uncertainty is withheld and view mutation does not change future actual roots',()=>{
 assert.equal(prepare({...b,birthDate:'1994-04-05',birthTime:'09:31'}).status,'withheld');
 const p=prepare(b),q={anchor:'year',target:'hour',contact:'any'},r=p.query([q]),copy=structuredClone(r);r.rows[0].baseline.stem='bad';assert.deepEqual(p.query([q]),copy);assert.equal(p.query([q,q]).status,'withheld');
});
