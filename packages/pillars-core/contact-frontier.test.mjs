import test from 'node:test';import assert from 'node:assert/strict';
import {compareContactFrontier as compare,readContactFrontierClaim as read} from './contact-frontier.mjs';
import {prepareMultipleNatalContactClimateStrength as prepare} from './multiple-contact-climate-strength.mjs';
import {chart,natalClockCoverageFor} from './index.mjs';
import {natalInteractionsForChart} from './natal-interactions.mjs';
const rules={'stem-combination':'stem','stem-clash':'stem','six-clash':'branch'};
function contacts(p){return natalInteractionsForChart(p).events.filter(e=>Object.hasOwn(rules,e.id)&&e.participants.length===2).map(e=>({rule:e.id,participants:e.participants.map(x=>x.position)})).filter(q=>q.rule==='six-clash'||!q.participants.includes('day'));}
const cls=xs=>xs.every(x=>x===0)?'equal':xs.every(x=>x>=0)?'left-dominates':xs.every(x=>x<=0)?'right-dominates':'tradeoff',inverse={'equal':'equal','tradeoff':'tradeoff','left-dominates':'right-dominates','right-dominates':'left-dominates'};
test('profile-fixed omission alternatives preserve exact physical roots and model tradeoffs without selecting a natal chart',()=>{
 const counts={charts:0,comparisons:0,cells:0,profileSensitive:0,withheld:0,forged:0},relations=new Set();
 const objectives=[{thermal:'toward-zero',moisture:'toward-zero',strength:'increase'},{thermal:'toward-zero',moisture:'toward-zero',strength:'decrease'},{moisture:'toward-zero',strength:'preserve'}];
 for(const year of [1988,1994,2003,2024])for(const month of [1,3,6,9])for(const birthTime of ['02:10','10:10','18:10']){
  const input={birthDate:year+'-'+String(month).padStart(2,'0')+'-18',birthTime,zone:'Asia/Seoul'},p=chart(input).pillars,qs=contacts(p),m=prepare(input);counts.charts++;
  for(const q of qs){
   const left=[{...q,omitted:[q.participants[0]]}],right=[{...q,omitted:[q.participants[1]]}],a=m.query(left).rows[0],b=m.query(right).rows[0];assert.equal(a.state,'checked-counterfactual');assert.equal(b.state,'checked-counterfactual');
   for(const objective of objectives){
    const x=compare(input,left,right,objective),y=compare(input,right,left,objective);assert.equal(x.status,'checked-contact-model-frontier');assert.equal(x.comparableCharts,1);assert.equal(x.cells.length,3);assert.equal(x.actualOutcome,'not-established');
    for(const [j,c] of x.cells.entries()){const s=a.strength.profiles[j],t=b.strength.profiles[j],d=[];if(objective.thermal)d.push(Math.abs(b.climate.after.T)-Math.abs(a.climate.after.T));if(objective.moisture)d.push(Math.abs(b.climate.after.M)-Math.abs(a.climate.after.M));if(objective.strength)d.push(objective.strength==='increase'?s.after.numerator-t.after.numerator:objective.strength==='decrease'?t.after.numerator-s.after.numerator:Math.abs(t.deltaNumerator)-Math.abs(s.deltaNumerator));assert.equal(c.relation,cls(d));assert.equal(y.cells[j].relation,inverse[c.relation]);assert.deepEqual(c.basis.left.rootChanges,s.rootChanges);const proof=read(x,{cell:c.id,relation:c.relation});assert.equal(proof.status,'checked-contact-frontier-claim');assert.equal(read(structuredClone(x),{cell:c.id,relation:c.relation}).status,'rejected');assert.equal(read(x,{cell:c.id,relation:c.relation==='equal'?'tradeoff':'equal'}).status,'rejected');counts.forged+=2;counts.cells++;relations.add(c.relation);}
    counts.comparisons++;if(x.chartRows[0].profileAgreement==='profile-sensitive')counts.profileSensitive++;
   }
  }
 }
 const input={birthDate:'1994-04-05',zone:'Asia/Seoul',dayRule:'late-rat'},coverage=natalClockCoverageFor(input,{hourWindows:true}).charts,q=coverage.flatMap(contacts).find(q=>coverage.some(p=>!contacts(p).some(z=>z.rule===q.rule&&[...z.participants].sort().join()=== [...q.participants].sort().join())));assert.ok(q);
 const left=[{...q,omitted:[q.participants[0]]}],right=[{...q,omitted:[q.participants[1]]}],r=compare(input,left,right,objectives[0]);assert.equal(r.candidateCount,coverage.length);assert.ok(r.comparableCharts>0&&r.comparableCharts<r.candidateCount);assert.ok(r.chartRows.filter(x=>x.coverage==='not-comparable').every(x=>!Object.hasOwn(x,'cells')));counts.withheld=r.candidateCount-r.comparableCharts;
 assert.equal(compare(input,left,right,{}).status,'withheld');assert.equal(compare(input,left,[{...q,rule:'invalid'}],objectives[0]).status,'withheld');
 assert.ok(counts.cells>0&&relations.size>=3);console.log({counts,relations:[...relations]});
});

test('two actual interacting contacts share a physical omission only once on both sides',()=>{
 let checked=0;
 for(const month of [1,3,6,9])for(const birthTime of ['02:10','10:10','18:10']){
  const input={birthDate:'1994-'+String(month).padStart(2,'0')+'-18',birthTime,zone:'Asia/Seoul'},p=chart(input).pillars,qs=contacts(p);
  const pair=qs.flatMap((a,i)=>qs.slice(i+1).map(b=>[a,b])).find(([a,b])=>rules[a.rule]===rules[b.rule]&&a.participants.some(k=>b.participants.includes(k)));
  if(!pair)continue;
  const shared=pair[0].participants.find(k=>pair[1].participants.includes(k)),left=pair.map(q=>({...q,omitted:[shared]})),right=pair.map(q=>({...q,omitted:[q.participants.find(k=>k!==shared)]})),objective={thermal:'toward-zero',moisture:'toward-zero',strength:'preserve'};
  const x=compare(input,left,right,objective),m=prepare(input),a=m.query(left).rows[0],b=m.query(right).rows[0];assert.equal(x.status,'checked-contact-model-frontier');assert.equal(a.duplicateOmissionCount,1);assert.equal(x.cells.length,3);
  for(const c of x.cells){assert.deepEqual(c.basis.left.omittedIds,a.omittedIds);assert.equal(c.basis.left.omittedIds.length,1);assert.deepEqual(c.basis.right.omittedIds,b.omittedIds);assert.equal(c.relation,cls([c.advantages.thermal,c.advantages.moisture,c.advantages.strength]));}checked++;
  assert.equal(compare(input,left,[right[0]],objective).status,'withheld');
 }
 console.log({jointSharedWitnessChecks:checked});assert.ok(checked>0);
});
