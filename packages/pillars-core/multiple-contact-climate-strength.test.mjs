import test from 'node:test';import assert from 'node:assert/strict';
import {prepareMultipleNatalContactClimateStrength as prepare} from './multiple-contact-climate-strength.mjs';
import {prepareNatalContactClimateStrength as single} from './natal-contact-climate-strength.mjs';
import {chart,hiddenStemsFor,natalClockCoverageFor,natalClimateVectorFor} from './index.mjs';
import {natalInteractionsForChart} from './natal-interactions.mjs';
import {climateSignMembership} from './natal-climate-observation.mjs';
const pos=['year','month','day','hour'],rules={'stem-combination':'stem','stem-clash':'stem','six-clash':'branch'},phases=['Wood','Fire','Earth','Metal','Water'],models=[['ordered-roots-base',{principal:3,intermediate:2,carryover:1},[210,140,35]],['principal-emphasis',{principal:4,intermediate:2,carryover:1},[210,105,28]],['compact-middle-and-early',{principal:3,intermediate:1,carryover:1},[210,168,42]]];
const sign=(a,b)=>a===b||phases[(phases.indexOf(b)+1)%5]===a?1:-1,ids=q=>q.omitted.map(p=>p+'/'+rules[q.rule]),key=q=>q.rule+'/'+[...q.participants].sort().join('|')+'/'+[...q.omitted].sort().join('|');
function events(p){return natalInteractionsForChart(p).events.filter(e=>Object.hasOwn(rules,e.id)&&e.participants.length===2).map(e=>({rule:e.id,participants:e.participants.map(z=>z.position),omitted:e.participants.map(z=>z.position).filter(x=>e.kind==='branch'||x!=='day')})).filter(q=>q.omitted.length);}
function conditions(p){const d=new Map();for(const q of events(p))for(const omitted of [...q.omitted.map(z=>[z]),q.omitted]){const x={...q,omitted};d.set(key(x),x);}return [...d.values()];}
function strengthOracle(p,excluded,[id,weights,v]){
 const roster=pos.flatMap(k=>hiddenStemsFor(p[k].branch).map(h=>({...h,position:k}))),kept=roster.filter(h=>!excluded.includes(h.position+'/branch'));let branch=0,visible=0;
 for(const k of pos){if(excluded.includes(k+'/branch'))continue;const hs=roster.filter(x=>x.position===k),den=hs.reduce((n,h)=>n+weights[h.role],0);for(const h of hs)branch+=sign(p.day.stemElement,h.element)*weights[h.role]*420/den;}
 for(const k of ['year','month','hour'])if(!excluded.includes(k+'/stem')){const x=p[k],tier=kept.some(h=>h.stem===x.stem)?0:kept.some(h=>h.element===x.stemElement)?1:2;visible+=sign(p.day.stemElement,x.stemElement)*v[tier];}
 return {id,branch,visible,n:branch+visible};
}
function climateOracle(p,v,excluded){let T=v.T,M=v.M;const units={warm:1,cold:-1,moist:1,dry:-1};for(const id of excluded){const [k,axis]=id.split('/'),m=climateSignMembership(axis,p[k][axis]);T-=units[m.thermal]??0;M-=units[m.moisture]??0;}return {T,M,distance:Math.abs(T)+Math.abs(M)};}
test('multiple detected contacts omit each physical witness once and recompute joint root tiers without merging charts',()=>{
 let charts=0,pairs=0,duplicates=0,nonadditive=0,rootChanges=0,mixedAxes=0,unknownContradictions=0;
 for(const year of [1988,1994,2003,2024])for(const month of [1,3,6,9])for(const birthTime of ['02:10','10:10','18:10']){
  const birth={birthDate:year+'-'+String(month).padStart(2,'0')+'-18',birthTime,zone:'Asia/Seoul'},r=chart(birth),p=r.pillars,v=natalClimateVectorFor(r).result,m=prepare(birth),s=single(birth),qs=conditions(p);assert.ok(v&&m.status==='prepared-natal-contact-climate-strength');charts++;
  for(let i=0;i<qs.length;i++)for(let j=i+1;j<qs.length;j++){
   if(qs[i].rule===qs[j].rule&&[...qs[i].participants].sort().join('|')===[...qs[j].participants].sort().join('|'))continue;
   const q=[qs[i],qs[j]],expected=[...new Set(q.flatMap(ids))].sort(),x=m.query(q).rows[0];assert.equal(x.state,'checked-counterfactual');assert.deepEqual(x.omittedIds,expected);assert.equal(new Set(x.climate.removed.map(z=>z.id)).size,expected.length);assert.equal(x.duplicateOmissionCount,q.flatMap(ids).length-expected.length);
   for(const w of x.byWitness)assert.deepEqual(w.conditions,q.map((r,i)=>ids(r).includes(w.id)?i+1:null).filter(i=>i!==null));
   const a=climateOracle(p,v,expected);assert.deepEqual({T:x.climate.after.T,M:x.climate.after.M,distance:x.climate.after.distance},a);
   for(const [k,pr] of x.strength.profiles.entries()){const b=strengthOracle(p,expected,models[k]);assert.equal(pr.after.numerator,b.n);assert.equal(pr.after.branchNumerator,b.branch);assert.equal(pr.after.visibleNumerator,b.visible);const singles=q.map(z=>s.query(z).rows[0].strength.profiles[k].deltaNumerator);assert.equal(x.comparison.strength[k].summedIndividual,singles.reduce((a,b)=>a+b,0));assert.equal(x.comparison.strength[k].nonadditivity,pr.deltaNumerator-singles.reduce((a,b)=>a+b,0));if(x.comparison.strength[k].nonadditivity)nonadditive++;if(pr.rootChanges.length)rootChanges++;}
   if(x.duplicateOmissionCount)duplicates++;if(new Set(expected.map(z=>z.split('/')[1])).size>1)mixedAxes++;pairs++;
  }
 }
 const birth={birthDate:'1994-04-05',zone:'Asia/Seoul',dayRule:'late-rat'},u=prepare(birth),cs=natalClockCoverageFor(birth,{hourWindows:true}).charts,all=new Map();for(const [i,p] of cs.entries())for(const q of conditions(p)){const k=key(q),x=all.get(k)??{q,cells:new Set()};x.cells.add(i);all.set(k,x);}
 const list=[...all.values()];let found;
 outer:for(let i=0;i<list.length;i++)for(let j=i+1;j<list.length;j++)if([...list[i].cells].every(x=>!list[j].cells.has(x))){found=[list[i],list[j]];break outer;}
 assert.ok(found,'fixture must contain two individually detected contacts with no shared feasible chart');
 const x=u.query(found.map(z=>z.q));assert.equal(x.summary['checked-counterfactual'],0);assert.ok(x.individual.every(z=>z['checked-counterfactual']>0));for(const [i,row] of x.rows.entries())assert.equal(row.state,found.every(z=>z.cells.has(i))?'checked-counterfactual':'not-detected');unknownContradictions=x.rows.length;
 assert.equal(u.query([found[0].q,found[0].q]).status,'withheld');
 assert.ok(charts===48&&pairs>0&&duplicates>0&&nonadditive>0&&rootChanges>0&&mixedAxes>0&&unknownContradictions>0);console.log({charts,pairs,duplicates,nonadditive,rootChanges,mixedAxes,unknownContradictions});
});
